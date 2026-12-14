import { Box, Flex, Link, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import ThemeToggle from './ThemeToggle'

const footerLinkSx = {
  display: 'inline-block',
  color: 'var(--cream)',
  opacity: 0.75,
  fontSize: 1,
  textDecoration: 'none',
  transition: `opacity var(--duration-base) ease, color var(--duration-base) ease`,
  ':hover': { opacity: 1, color: '#ffffff', textDecoration: 'underline' }
}

const columnSx = {
  fontFamily: 'body',
  fontSize: '12px',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.2em',
  mb: 2,
  color: 'rgba(255,246,235,0.55)'
}

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Resources', href: '/#resources' },
      { label: 'Hackathons', href: '/?category=Hackathons' },
      { label: 'Club map', href: '/#clubs' },
      {
        label: 'Suggest a resource',
        href: 'https://github.com/hackclub/toolbox/issues',
        external: true
      }
    ]
  },
  {
    title: 'Hack Club',
    links: [
      { label: 'hackclub.com', href: 'https://hackclub.com', external: true },
      { label: 'Clubs', href: 'https://hackclub.com/clubs', external: true },
      {
        label: 'HCB fiscal sponsorship',
        href: 'https://hackclub.com/fiscal-sponsorship',
        external: true
      },
      {
        label: 'Donate',
        href: 'https://hackclub.com/philanthropy',
        external: true
      }
    ]
  },
  {
    title: 'Community',
    links: [
      { label: 'Slack', href: 'https://slack.hackclub.com', external: true },
      { label: 'GitHub', href: 'https://github.com/hackclub', external: true },
      {
        label: 'Scrapbook',
        href: 'https://scrapbook.hackclub.com',
        external: true
      },
      {
        label: 'Events',
        href: 'https://events.hackclub.com',
        external: true
      }
    ]
  }
]

export default function Footer() {
  return (
    <Box
      as="footer"
      sx={{
        bg: 'var(--footer-bg)',
        color: 'var(--cream)',
        mt: 0,
        px: 'var(--gutter)',
        pt: ['64px', '96px', '120px'],
        pb: ['40px', '48px', '60px']
      }}
    >
      <Box sx={{ maxWidth: 'var(--max-width)', mx: 'auto' }}>
        <Flex
          sx={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: [5, 6],
            flexWrap: 'wrap'
          }}
        >
          <Box sx={{ maxWidth: '36ch' }}>
            <Flex sx={{ alignItems: 'center', gap: 2 }}>
              <Box
                as="img"
                src="https://assets.hackclub.com/icon-rounded.svg"
                alt=""
                aria-hidden="true"
                sx={{ width: 34, height: 34 }}
              />
              <Text
                sx={{
                  fontFamily: 'heading',
                  fontWeight: 400,
                  fontSize: 4,
                  lineHeight: 1
                }}
              >
                Toolbox
              </Text>
            </Flex>
            <Text
              as="p"
              sx={{
                mt: 3,
                color: 'rgba(255,246,235,0.7)',
                fontSize: 2,
                lineHeight: 1.5
              }}
            >
              A collection of tools, resources, and programs for Hack Clubbers
              around the world.
            </Text>
            <Text
              as="p"
              sx={{
                mt: 2,
                color: 'rgba(255,246,235,0.45)',
                fontSize: 1
              }}
            >
              For teens, by teens.
            </Text>
          </Box>

          <Flex sx={{ gap: [5, 6], flexWrap: 'wrap' }}>
            {columns.map(column => (
              <Box key={column.title}>
                <Text as="h2" sx={columnSx}>
                  {column.title}
                </Text>
                <Flex sx={{ flexDirection: 'column', gap: 1 }}>
                  {column.links.map(link => (
                    <Link
                      key={link.label}
                      href={link.href}
                      {...(link.external && {
                        target: '_blank',
                        rel: 'noopener'
                      })}
                      sx={footerLinkSx}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Flex>
              </Box>
            ))}
          </Flex>
        </Flex>

        <Flex
          sx={{
            mt: [6, 7],
            pt: 4,
            borderTop: '1px solid',
            borderColor: 'rgba(255,255,255,0.12)',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 3,
            flexWrap: 'wrap'
          }}
        >
          <Text
            sx={{
              fontSize: '13px',
              color: 'rgba(255,246,235,0.5)',
              maxWidth: '70ch'
            }}
          >
            © 2026 Hack Club. Registered under The Hack Foundation, a 501(c)(3)
            nonprofit (EIN: 81-2908499).
          </Text>
          <Flex sx={{ alignItems: 'center', gap: 3 }}>
            <ThemeToggle variant="footer" />
            <Link
              href="https://github.com/hackclub/toolbox"
              target="_blank"
              rel="noopener"
              aria-label="Toolbox on GitHub"
              sx={{ ...footerLinkSx, display: 'flex', alignItems: 'center' }}
            >
              <Icon glyph="github" size={18} color="currentColor" />
            </Link>
          </Flex>
        </Flex>
      </Box>
    </Box>
  )
}
