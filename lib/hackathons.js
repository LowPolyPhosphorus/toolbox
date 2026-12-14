// Pulls upcoming hackathons from the Hack Club Hackathons backend so the
// "Hackathons" category stays current without hand-editing the manifest.
//
// API docs / source: https://github.com/hackclub/hackathons-backend
// Front-end that consumes it: https://github.com/hackclub/hackathons

const API_BASE = (
  process.env.NEXT_PUBLIC_HACKATHONS_API_URL ||
  'https://dash.hackathons.hackclub.com/api'
).replace(/\/$/, '')

const MAX_PAGES = 40
const TIMEOUT_MS = 10000

const getJSON = async url => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`Hackathons API returned ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

const fetchAllEvents = async () => {
  let url = `${API_BASE}/v1/hackathons`
  const events = []

  // The API paginates via `links.next`; follow it until we run out (or hit
  // MAX_PAGES, which keeps builds fast if the dataset grows a lot).
  for (let page = 0; page < MAX_PAGES && url; page++) {
    const json = await getJSON(url)
    if (Array.isArray(json.data)) events.push(...json.data)
    url = json.links?.next
  }

  return events
}

const monthDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC'
})

const formatDateRange = (startsAt, endsAt) => {
  const start = new Date(startsAt)
  const end = new Date(endsAt || startsAt)
  if (Number.isNaN(start.getTime())) return ''

  const startYear = start.getUTCFullYear()
  const endYear = end.getUTCFullYear()
  const sameDay =
    start.toISOString().slice(0, 10) === end.toISOString().slice(0, 10)

  if (sameDay || Number.isNaN(end.getTime())) {
    return `${monthDay.format(start)}, ${startYear}`
  }
  if (startYear === endYear) {
    return start.getUTCMonth() === end.getUTCMonth()
      ? `${monthDay.format(start)}–${end.getUTCDate()}, ${startYear}`
      : `${monthDay.format(start)} – ${monthDay.format(end)}, ${startYear}`
  }
  return `${monthDay.format(start)}, ${startYear} – ${monthDay.format(end)}, ${endYear}`
}

const formatLocation = event => {
  const location = event.location || {}
  if (event.modality === 'online') return 'Online'
  const place = [location.city, location.country].filter(Boolean).join(', ')
  const suffix = event.modality === 'hybrid' ? ' (hybrid)' : ''
  return place ? `${place}${suffix}` : `In person${suffix}`
}

const withUtm = url => {
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('utm_source', 'toolbox')
    return parsed.toString()
  } catch {
    return url
  }
}

// Map an API event into the shape our manifest / FancyCard expects.
const toItem = event => {
  const date = formatDateRange(event.starts_at, event.ends_at)
  const location = formatLocation(event)
  const banner = event.banner_url

  return {
    name: event.name,
    description: [date, location].filter(Boolean).join(' · '),
    ...(event.logo_url ? { img: event.logo_url } : { icon: 'event-code' }),
    background: banner
      ? `linear-gradient(180deg, rgba(10,10,14,0.12) 0%, rgba(10,10,14,0.76) 100%), url("${banner}") center/cover no-repeat`
      : 'linear-gradient(135deg, #ec3750 0%, #a633d6 100%)',
    titleColor: '#ffffff',
    descriptionColor: '#ffffff',
    arrowColor: '#ffffff',
    external: true,
    fancy: true,
    url: withUtm(event.website),
    // Used by lib/content.js to keep these out of search/filter duplication
    hackathon: true
  }
}

let cachedItems = null

export const upcomingHackathonItems = async (limit = Infinity) => {
  if (!cachedItems) {
    cachedItems = (async () => {
      try {
        const events = await fetchAllEvents()
        const now = Date.now()

        return events
          .filter(event => {
            if (!event.website || !event.starts_at) return false
            const start = new Date(event.starts_at).getTime()
            return !Number.isNaN(start) && start > now
          })
          .sort(
            (a, b) =>
              new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
          )
          .slice(0, limit)
          .map(toItem)
      } catch (error) {
        // Never break a build because the hackathon API is down.
        console.warn(`Could not load hackathons: ${error.message}`)
        return []
      }
    })()
  }

  return cachedItems
}
