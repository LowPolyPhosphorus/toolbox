// Pulls upcoming YSWS events from the Hack Club Events API so the YSWSs
// category stays current without hand-editing the manifest.
//
// API docs: https://hackclub.com/api/v1/docs#description/introduction
// Endpoint: https://hackclub.com/api/v1/events?status=upcoming
//
// The API fetches directly from Hack Club's internal Airtables (the Unified
// YSWS table) and is the single source of truth for events. Results are
// cached for 5 minutes max; image URLs are signed and only last ~2 hours,
// so we only use them at build time (revalidate: 1 day).

const API_BASE = (
  process.env.NEXT_PUBLIC_EVENTS_API_URL || 'https://hackclub.com/api/v1'
).replace(/\/$/, '')

const TIMEOUT_MS = 10000

const getJSON = async url => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`Events API returned ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

const fetchAllEvents = async () => {
  const url = `${API_BASE}/events?status=upcoming&sort=startDate&order=asc&limit=100`
  const json = await getJSON(url)
  return Array.isArray(json.data) ? json.data : []
}

const toItem = event => {
  const background = event.background
  const theme = event.theme
  const isFancy = Boolean(background || event.logoUrl)

  return {
    name: event.name,
    description: event.description || 'A Hack Club YSWS event.',
    url: event.url || `https://hackclub.com/programs/${event.slug}`,
    external: true,
    fancy: isFancy,
    ...(event.logoUrl ? { img: event.logoUrl } : {}),
    ...(background
      ? {
          background:
            background.type === 'image' && background.imageUrl
              ? background.imageUrl
              : background.color || '#000000',
          titleColor: theme?.text ?? '#ffffff',
          descriptionColor: theme?.text ? '#ffffff' : '#ffffff'
        }
      : {}),
    ...(theme
      ? {
          titleColor: theme.text,
          descriptionColor: '#ffffff',
          ...(theme.accent ? { arrowColor: theme.accent } : {})
        }
      : {}),
    forUseBy: 'everyone'
  }
}

let cachedItems = null

export const upcomingYsWsEvents = async () => {
  if (!cachedItems) {
    cachedItems = (async () => {
      try {
        const events = await fetchAllEvents()
        const now = Date.now()

        return events
          .filter(event => {
            if (!event.url && !event.slug) return false
            const start = event.startDate ? new Date(event.startDate).getTime() : NaN
            return !Number.isNaN(start) && start > now
          })
          .sort(
            (a, b) =>
              new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
          )
          .map(toItem)
      } catch (error) {
        // Never break a build because the events API is down.
        console.warn(`Could not load YSWS events: ${error.message}`)
        return []
      }
    })()
  }

  return cachedItems
}
