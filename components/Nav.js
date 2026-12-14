import { useEffect, useState } from 'react'
import { Box, Flex, Link, Button } from 'theme-ui'
import Icon from '@hackclub/icons'
import ThemeToggle from './ThemeToggle'

const navLinkSx = {
  fontSize: 2,
  fontWeight: 400,
  color: 'muted',
  textDecoration: 'none',
  px: 2,
  py: 1,
  borderRadius: 'var(--radius-pill)',
  transition: `color var(--duration-base) ease, background-color var(--duration-base) ease`,
  whiteSpace: 'nowrap',
  ':hover': { color: 'var(--foreground)', background: 'surface' }
}

const mobileLinkSx = {
  ...navLinkSx,
  display: 'block',
  fontSize: 3,
  px: 2,
  py: 2
}

const links = [
  { label: 'Resources', href: '/#resources' },
  { label: 'Hackathons', href: '/?category=Hackathons' },
  { label: 'Clubs', href: '/#clubs' }
]

export default function Nav() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = event => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <Box
      as="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        bg: 'var(--nav-bg)',
        backdropFilter: 'saturate(180%) blur(18px)',
        WebkitBackdropFilter: 'saturate(180%) blur(18px)',
        borderBottom: '1px solid',
        borderColor: 'border'
      }}
    >
      <Box
        as="a"
        href="#resources"
        sx={{
          position: 'absolute',
          left: 3,
          top: 2,
          zIndex: 2000,
          transform: 'translateY(-200%)',
          bg: 'var(--red)',
          color: '#ffffff',
          fontWeight: 600,
          fontSize: 1,
          textDecoration: 'none',
          px: 3,
          py: 2,
          borderRadius: 'var(--radius-pill)',
          transition: 'transform .15s',
          ':focus': { transform: 'translateY(0)' }
        }}
      >
        Skip to resources
      </Box>

      <Flex
        sx={{
          maxWidth: 'var(--max-width)',
          mx: 'auto',
          height: [64, 72, 80],
          px: ['16px', '24px', '32px'],
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 3
        }}
      >
        <Link
          href="/"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            textDecoration: 'none',
            color: 'text',
            flexShrink: 0
          }}
        >
          <Box
            as="img"
            src="https://assets.hackclub.com/icon-rounded.svg"
            alt="Hack Club"
            sx={{ width: [30, 34], height: [30, 34], display: 'block' }}
          />
          <Box
            as="span"
            sx={{
              fontFamily: 'heading',
              fontWeight: 400,
              fontSize: [3, 3, 4],
              letterSpacing: '-0.02em',
              lineHeight: 1
            }}
          >
            Toolbox
          </Box>
        </Link>

        <Flex sx={{ alignItems: 'center', gap: [1, 2] }}>
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              sx={{
                ...navLinkSx,
                display: ['none', 'none', 'none', 'inline-flex']
              }}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="https://github.com/hackclub/toolbox"
            target="_blank"
            rel="noopener"
            aria-label="Toolbox on GitHub"
            sx={{
              ...navLinkSx,
              display: ['none', 'inline-flex', 'inline-flex'],
              px: 1
            }}
          >
            <Icon glyph="github" size={20} color="currentColor" />
          </Link>
          <Button
            as="a"
            href="https://slack.hackclub.com/"
            target="_blank"
            rel="noopener"
            variant="brandSmall"
            sx={{ display: ['none', 'inline-flex', 'inline-flex'] }}
          >
            Join Slack
          </Button>
          <ThemeToggle />
          <Box
            as="button"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(value => !value)}
            sx={{
              display: ['inline-flex', 'inline-flex', 'inline-flex', 'none'],
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              p: 0,
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              bg: open ? 'surface' : 'transparent',
              color: 'text',
              cursor: 'pointer',
              ':hover': { bg: 'surface' }
            }}
          >
            <Icon
              glyph={open ? 'view-close' : 'menu'}
              size={24}
              color="currentColor"
            />
          </Box>
        </Flex>
      </Flex>

      {open && (
        <Box
          id="mobile-menu"
          sx={{
            display: ['block', 'block', 'block', 'none'],
            borderTop: '1px solid',
            borderColor: 'border',
            bg: 'background',
            px: 'var(--gutter)',
            py: 3
          }}
        >
          <Flex sx={{ flexDirection: 'column', gap: 1 }}>
            {links.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                sx={mobileLinkSx}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="https://github.com/hackclub/toolbox"
              target="_blank"
              rel="noopener"
              onClick={() => setOpen(false)}
              sx={mobileLinkSx}
            >
              Toolbox on GitHub
            </Link>
            <Button
              as="a"
              href="https://slack.hackclub.com/"
              target="_blank"
              rel="noopener"
              variant="brandSmall"
              sx={{ mt: 2, alignSelf: 'flex-start' }}
            >
              Join Slack
            </Button>
          </Flex>
        </Box>
      )}
    </Box>
  )
}
