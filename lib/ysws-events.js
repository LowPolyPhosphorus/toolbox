// Pulls YSWS events from the Hack Club Events API so the YSWSs category
// stays current without hand-editing the manifest.
//
// API docs: https://hackclub.com/api/v1/docs#description/introduction
// Endpoints:
// - https://hackclub.com/api/v1/events?status=ongoing
// - https://hackclub.com/api/v1/events?status=upcoming
//
// The API fetches directly from Hack Club's internal Airtables (the Unified
// YSWS table). Image URLs are signed and only last ~2 hours, so we only use
// them at build time (revalidate: 1 day).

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

const fetchEvents = async status => {
  const url = `${API_BASE}/events?status=${status}&sort=startDate&order=asc&limit=100`
  const json = await getJSON(url)
  return Array.isArray(json.data) ? json.data : []
}

const WEBDEV_SERIES = new Set([
  'boba-drops',
  'swirl',
  'toppings',
  'flavorless',
  'waffles',
  'reactive',
  'polygon',
  'grub',
  'zoo',
  'boba-olympics',
  'slushies'
])

const CAD_SERIES = new Set(['bakebuild', 'fusering', 'construct'])

const EXCLUDED_YSWS = new Set([...WEBDEV_SERIES, ...CAD_SERIES])

const toItem = (event, status) => {
  const background = event.background
  const theme = event.theme
  const isFancy = Boolean(background || event.logoUrl)
  const bgValue =
    background?.type === 'image' && background?.imageUrl
      ? background.imageUrl
      : background?.color || '#000000'

  return {
    name: event.name,
    description: event.description || 'A Hack Club YSWS event.',
    url: event.url || `https://hackclub.com/programs/${event.slug}`,
    external: true,
    fancy: isFancy,
    status,
    upcoming: status === 'upcoming',
    ...(event.logoUrl ? { img: event.logoUrl } : {}),
    ...(background
      ? {
          background: bgValue,
          backgroundColor: background?.color || null
        }
      : {}),
    ...(theme?.text ? { titleColor: theme.text } : {}),
    ...(theme?.accent ? { arrowColor: theme.accent } : {}),
    forUseBy: 'everyone'
  }
}

const keyFor = event => event.slug || event.id || event.url || event.name

let cachedItems = null

export const upcomingYsWsEvents = async () => {
  if (!cachedItems) {
    cachedItems = (async () => {
      try {
        const [ongoing, upcoming] = await Promise.all([
          fetchEvents('ongoing'),
          fetchEvents('upcoming')
        ])

        const seen = new Set()
        const items = []

        for (const [status, list] of [
          ['ongoing', ongoing],
          ['upcoming', upcoming]
        ]) {
          for (const event of list) {
            if (!event.url && !event.slug) continue
            const slug = (event.slug || '').toLowerCase()
            if (EXCLUDED_YSWS.has(slug)) continue
            const key = keyFor(event)
            if (seen.has(key)) continue
            seen.add(key)
            items.push(toItem(event, status))
          }
        }

        return items
      } catch (error) {
        // Never break a build because the events API is down.
        console.warn(`Could not load YSWS events: ${error.message}`)
        return []
      }
    })()
  }

  return cachedItems
}
