import { useState, useEffect } from 'react'
import { serialize } from 'next-mdx-remote/serialize'
import { Box, Grid, Flex, Heading, Text, Input } from 'theme-ui'
import Icon from '@hackclub/icons'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import InfoCard from '../components/Card'
import FancyCard from '../components/FancyCard'
import Nav from '../components/Nav'
import Hero from '../components/Hero'
import Footer from '../components/Footer'
import Wave from '../components/Wave'
import { filter } from 'fuzzaldrin'
import { everything, categories } from '../lib/content'
import MDXContent from '../components/mdx/MDXContent'
import { buildRoute } from '../lib/utils'

const Map = dynamic(() => import('../components/Map'), { ssr: false })

const isMobile = () => {
  let check = false
  ;(function (a) {
    if (
      /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i.test(
        a
      ) ||
      /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(
        a.substr(0, 4)
      )
    )
      check = true
  })(navigator.userAgent || navigator.vendor || window.opera)
  return check
}

const eyebrowSx = {
  fontFamily: 'body',
  fontSize: 1,
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.18em',
  color: 'var(--red-text)',
  m: 0,
  mb: 1
}

const sectionHeadingSx = {
  fontSize: [4, 5],
  lineHeight: 1.05,
  letterSpacing: '-0.02em',
  m: 0
}

const chipSx = active => ({
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: 1,
  fontWeight: 500,
  border: '1px solid',
  borderColor: active ? 'transparent' : 'border',
  bg: active ? 'var(--red)' : 'surface',
  color: active ? '#ffffff' : 'text',
  borderRadius: 'var(--radius-pill)',
  px: 3,
  py: '7px',
  transition: `background-color var(--duration-base) ease, color var(--duration-base) ease, border-color var(--duration-base) ease`,
  ':hover': { borderColor: 'var(--red)' }
})

function SidebarItem({
  active,
  onClick,
  href,
  target,
  rel,
  icon,
  color,
  iconColor = '#ffffff',
  label
}) {
  const isLink = Boolean(href)
  return (
    <Flex
      as={isLink ? 'a' : 'button'}
      type={isLink ? undefined : 'button'}
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      sx={{
        alignItems: 'center',
        gap: 2,
        width: '100%',
        cursor: 'pointer',
        border: 'none',
        bg: active ? 'surfaceHover' : 'transparent',
        color: active ? 'var(--red-text)' : 'text',
        textAlign: 'left',
        fontFamily: 'inherit',
        fontSize: 2,
        fontWeight: 600,
        px: 2,
        py: '7px',
        mt: 1,
        borderRadius: '10px',
        textDecoration: 'none',
        transition: 'background .15s, color .15s',
        ':hover': { bg: 'surfaceHover' }
      }}
    >
      <Flex
        sx={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: '8px',
          bg: color,
          color: iconColor,
          flexShrink: 0
        }}
      >
        <Icon glyph={icon} size={20} color="currentColor" />
      </Flex>
      <Box as="span">{label}</Box>
    </Flex>
  )
}

export default function Index({ everything = [], menu, source }) {
  const router = useRouter()

  const [onMobile, setMobile] = useState(null)
  useEffect(() => {
    if (onMobile === null) setMobile(isMobile())
  }, [onMobile])

  const [, setHover] = useState('')

  const [items, setItems] = useState(() =>
    everything.length ? everything : []
  )
  const updateItems = (categories, query) => {
    let newItems = categories.length
      ? everything.filter(item => categories.includes(item.category))
      : everything
    if (query)
      newItems = Array.from(
        new Set([
          ...filter(newItems, query, { key: 'category' }),
          ...filter(newItems, query, { key: 'name' }),
          ...filter(newItems, query, { key: 'description' }),
          ...filter(newItems, query, { key: 'url' })
        ])
      )
    setItems(newItems)
  }

  const [categories, setCategories] = useState([])

  // Update list state immediately and keep the URL in sync. Relying only on
  // the router.query effect made filter clicks lag behind the URL change.
  const applyRoute = ({
    nextCategories = categories,
    nextQuery = query,
    push = false
  } = {}) => {
    setCategories(nextCategories)
    setQuery(nextQuery)
    updateItems(nextCategories, nextQuery)
    const url = buildRoute({ categories: nextCategories, query: nextQuery })
    const options = {
      ...(router.query.slug === 'home' && { shallow: true }),
      scroll: false
    }
    if (push) router.push(url, undefined, options)
    else router.replace(url, undefined, options)
  }

  const selectCategory = category => applyRoute({ nextCategories: [category] })

  const removeCategory = category =>
    applyRoute({ nextCategories: categories.filter(x => x !== category) })

  const clearCategories = () => applyRoute({ nextCategories: [] })

  const [query, setQuery] = useState('')
  const updateQuery = newQuery => applyRoute({ nextQuery: newQuery })

  useEffect(() => {
    const queryCategories = router.query.category
      ? router.query.category.split(',')
      : []
    const queryQuery = router.query.query ? router.query.query : ''
    setCategories(queryCategories)
    setQuery(queryQuery)
    setHover('')
    updateItems(queryCategories, queryQuery)
  }, [router.query])

  const isHome = everything.length > 0

  return (
    <Box sx={{ minHeight: '100vh', bg: 'background', color: 'text' }}>
      <Nav />
      <Hero compact={!isHome} />
<<<<<<< HEAD
      <Box sx={{ bg: 'var(--hc-red)', mt: '-1px', lineHeight: 0 }}>
        <Wave fill="var(--hc-background)" />
      </Box>
=======
>>>>>>> bdf2f4b (Anchor hero wave inside hero section)

      <Box as="main" id="main">
        {isHome && (
          <Box
            id="clubs"
            sx={{
              maxWidth: 'var(--max-width)',
              mx: 'auto',
              px: 'var(--gutter)',
              pt: [5, 6]
            }}
          >
            <Flex
              sx={{
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 3,
                mb: 3,
                flexWrap: 'wrap'
              }}
            >
              <Box>
                <Text as="p" sx={eyebrowSx}>
                  Club map
                </Text>
                <Heading as="h2" sx={sectionHeadingSx}>
                  Find a Hack Club near you
                </Heading>
              </Box>
              <Text
                as="p"
                sx={{ color: 'muted', maxWidth: '42ch', fontSize: 2, mb: 0 }}
              >
                Hundreds of teen-led coding clubs around the world. Double-click
                the map to explore it full screen.
              </Text>
            </Flex>
            <Map />
          </Box>
        )}

        <Box
          id="resources"
          sx={{
            maxWidth: 'var(--max-width)',
            mx: 'auto',
            px: 'var(--gutter)',
            pt: [5, 6],
            pb: [6, 6]
          }}
        >
          {!isHome ? (
            <Box sx={{ maxWidth: '780px', mx: 'auto' }}>
              <MDXContent
                source={source}
                categories={categories}
                query={query}
              />
            </Box>
          ) : (
            <>
              <Flex
                sx={{
                  display: ['flex', 'flex', 'none'],
                  flexWrap: 'wrap',
                  gap: 1,
                  mb: 3
                }}
              >
                <Box
                  as="button"
                  type="button"
                  onClick={clearCategories}
                  sx={chipSx(categories.length === 0)}
                >
                  All
                </Box>
                {menu.map((category, idx) => {
                  const active = categories.includes(category.category)
                  return (
                    <Box
                      as="button"
                      type="button"
                      key={idx}
                      onClick={() =>
                        active
                          ? removeCategory(category.category)
                          : selectCategory(category.category)
                      }
                      sx={chipSx(active)}
                    >
                      {category.category}
                      {active && <span> &times;</span>}
                    </Box>
                  )
                })}
              </Flex>

              <Grid
                columns={['1fr', '1fr', '220px minmax(0, 1fr)']}
                sx={{ gap: [4, 4, 4] }}
              >
                <Box sx={{ display: ['none', 'none', 'block'] }}>
                  <Box sx={{ position: 'sticky', top: '88px' }}>
                    <Box
                      sx={{
                        bg: 'surface',
                        border: '1px solid',
                        borderColor: 'border',
                        borderRadius: 'var(--radius-card)',
                        boxShadow: 'var(--shadow-card)',
                        p: 3
                      }}
                    >
                      <Text as="h3" sx={{ ...eyebrowSx, mb: 2 }}>
                        Categories
                      </Text>
                      <SidebarItem
                        active={categories.length === 0}
                        onClick={clearCategories}
                        icon="list"
                        color="var(--red)"
                        label="All"
                      />
                      {menu.map((category, idx) => (
                        <SidebarItem
                          key={idx}
                          active={categories.includes(category.category)}
                          onClick={() =>
                            categories.includes(category.category)
                              ? removeCategory(category.category)
                              : selectCategory(category.category)
                          }
                          icon={category.icon}
                          color={category.color}
                          label={category.category}
                        />
                      ))}
                      <Box
                        sx={{
                          borderTop: '1px solid',
                          borderColor: 'border',
                          mt: 3,
                          pt: 3
                        }}
                      >
                        <SidebarItem
                          href="https://github.com/hackclub/toolbox/issues"
                          target="_blank"
                          rel="noopener"
                          icon="plus"
                          color="surfaceHover"
                          iconColor="var(--foreground)"
                          label="Suggest a resource"
                        />
                      </Box>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Flex
                    sx={{
                      alignItems: 'center',
                      gap: 2,
                      bg: 'surface',
                      border: '1px solid',
                      borderColor: 'border',
                      borderRadius: 'var(--radius-pill)',
                      px: 3,
                      py: '10px',
                      mb: 3,
                      transition: `border-color var(--duration-base) ease, box-shadow var(--duration-base) ease`,
                      ':focus-within': {
                        borderColor: 'var(--red)',
                        boxShadow: '0 0 0 3px rgba(236, 55, 80, 0.15)'
                      }
                    }}
                  >
                    <Box
                      sx={{ color: 'muted', display: 'flex', flexShrink: 0 }}
                    >
                      <Icon glyph="search" size={20} color="currentColor" />
                    </Box>
                    <Input
                      placeholder="Search resources…"
                      aria-label="Search resources"
                      onChange={event => updateQuery(event.target.value)}
                      sx={{
                        border: 'none',
                        bg: 'transparent',
                        p: 0,
                        fontSize: 2,
                        color: 'text',
                        outline: 'none',
                        boxShadow: 'none',
                        flexGrow: 1,
                        '::placeholder': { color: 'muted' },
                        '&:focus': { boxShadow: 'none' }
                      }}
                      value={query}
                    />
                  </Flex>

                  <Flex
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 2,
                      flexWrap: 'wrap',
                      mb: 3
                    }}
                  >
                    <Text sx={{ fontSize: 1, color: 'muted' }}>
                      Showing{' '}
                      <Box as="strong" sx={{ color: 'text' }}>
                        {items.length}
                      </Box>{' '}
                      of {everything.length} resources
                    </Text>
                    {categories.length > 0 && (
                      <Text sx={{ fontSize: 1, color: 'muted' }}>
                        Filtered by {categories.join(', ')}
                      </Text>
                    )}
                  </Flex>

                  {items.length > 0 ? (
                    <Grid
                      sx={{
                        gap: 3,
                        gridTemplateColumns: '1fr',
                        '@media screen and (min-width: 32em)': {
                          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))'
                        },
                        '@media screen and (min-width: 64em)': {
                          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))'
                        }
                      }}
                    >
                      {items.map((item, idx) => {
                        if (item.fancy)
                          return (
                            <FancyCard
                              onMobile={onMobile}
                              onHover={() => setHover(item.category)}
                              onHoverLeave={() => setHover('')}
                              key={idx}
                              item={item}
                              sx={{ height: '100%' }}
                            />
                          )
                        return (
                          <InfoCard
                            onMobile={onMobile}
                            onHover={() => setHover(item.category)}
                            onHoverLeave={() => setHover('')}
                            key={idx}
                            item={item}
                            categories={categories}
                            query={query}
                            sx={{ height: '100%' }}
                          />
                        )
                      })}
                    </Grid>
                  ) : (
                    <Box
                      sx={{
                        bg: 'surface',
                        border: '1px solid',
                        borderColor: 'border',
                        borderRadius: 'var(--radius-card)',
                        boxShadow: 'var(--shadow-card)',
                        p: [4, 5],
                        textAlign: 'center'
                      }}
                    >
                      <Heading as="h2" sx={{ fontSize: [3, 4], mb: 2 }}>
                        No matches
                      </Heading>
                      <Text as="p" sx={{ color: 'muted', mb: 0 }}>
                        Couldn't find what you were looking for. Try a different
                        search or{' '}
                        <Box
                          as="a"
                          href="https://github.com/hackclub/toolbox/issues"
                          target="_blank"
                          rel="noopener"
                          sx={{ color: 'var(--red-text)', fontWeight: 600 }}
                        >
                          suggest a resource
                        </Box>
                        .
                      </Text>
                    </Box>
                  )}
                </Box>
              </Grid>
            </>
          )}
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}

export const getStaticPaths = async () => {
  const paths = (await everything())
    .filter(item => !item.external)
    .map(item => ({
      params: {
        slug: item.url.replace('/', '').replace('.mdx', '')
      }
    }))
  return {
    paths: [...paths, { params: { slug: 'home' } }],
    fallback: false
  }
}

export const getStaticProps = async ({ params }) => {
  const { slug } = params
  if (slug && slug !== 'home') {
    const fs = require('fs')
    const path = require('path')
    const source = fs.readFileSync(
      path.join(process.cwd(), 'content', `${slug}.mdx`)
    )
    return {
      props: {
        source: await serialize(source),
        menu: (await categories()).filter(cat => cat.category !== 'Highlighted') // don't show highlighted on the sidebar
      }
    }
  }
  return {
    props: {
      everything: await everything(),
      menu: (await categories()).filter(cat => cat.category !== 'Highlighted') // don't show highlighted on the sidebar
    },
    revalidate: 60 * 60 * 24
  }
}
