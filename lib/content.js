import { getRawFileFromRepo } from './github'
import { shuffle } from './utils'
import { upcomingHackathonItems } from './hackathons'
import { upcomingYsWsEvents } from './ysws-events'
import manifest from '../manifest'

export const everything = async () => {
  // for now, just disable fetching the carousel from the main site-- those
  // cards will likely just be moved to stay inside manifest.json
  // const everything = await getRawFileFromRepo('lib/carousel.json')
  const items = [
    /*
    ...JSON.parse(everything).map(item => ({
      ...item,
      name: item.title,
      url: item.link.startsWith('/')
        ? `https://hackclub.com${item.link}`
        : item.link,
      category: 'Current',
      external: item.external ? item.external : true
    })),
    */
    ...manifest.flatMap(category => {
      return category.items.map(item => ({
        ...item,
        color: category.color,
        category: category.category,
        url: item.external ? item.url : item.url.replace('.mdx', '')
      }))
    })
  ]

  // Hackathons come from the Hack Club Hackathons backend, so swap the
  // hand-maintained fancy cards for live upcoming events when we have them.
  // Non-fancy entries in that category (e.g. the GitHub link) are kept.
  const upcoming = await upcomingHackathonItems()
  const withHackathons = upcoming.length
    ? [
        ...items.filter(
          item => !(item.category === 'Hackathons' && item.fancy)
        ),
        ...upcoming.map(item => ({
          ...item,
          color: '#FF2800',
          category: 'Hackathons'
        }))
      ]
    : items

  // YSWS events come from the Hack Club Events API (the Unified YSWS table)
  // and are added to the YSWSs category as live cards.
  const yswsEvents = await upcomingYsWsEvents()
  const withYsWsEvents = yswsEvents.length
    ? [
        ...withHackathons,
        ...yswsEvents.map(item => ({
          ...item,
          color: 'green',
          category: 'YSWSs'
        }))
      ]
    : withHackathons

  return withYsWsEvents.sort((a, b) => (a.current === true ? -1 : 1))
}

export const categories = async () => {
  return [
    ...manifest.map(category => ({
      category: category.category,
      color: category.color,
      icon: category.icon
    }))
  ]
}
