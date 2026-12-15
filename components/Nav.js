import { useEffect, useState } from 'react'
import { Box } from 'theme-ui'
import Icon from '@hackclub/icons'
import ThemeToggle from './ThemeToggle'

const links = [
  { label: 'Resources', href: '/#resources' },
  { label: 'Hackathons', href: '/?category=Hackathons' },
  { label: 'Clubs', href: '/#clubs' },
  {
    label: 'GitHub',
    href: 'https://github.com/hackclub/toolbox',
    external: true,
    icon: 'github'
  }
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = event => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <Box
      as="header"
      className="hc-nav"
      data-sticky="true"
      data-scrolled={scrolled ? 'true' : 'false'}
      data-open={open ? 'true' : 'false'}
    >
      <a className="hc-skip" href="#resources">
        Skip to resources
      </a>

      <div className="hc-nav-bar">
        <a className="hc-nav-logo" href="/">
          <img
            src="https://assets.hackclub.com/flag-standalone.svg"
            alt="Hack Club"
          />
          <span>Toolbox</span>
        </a>

        <button
          className="hc-nav-toggle"
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open ? 'true' : 'false'}
          aria-controls="hc-nav-menu"
          onClick={() => setOpen(value => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className="hc-nav-menu"
          id="hc-nav-menu"
          aria-label="Main"
          onClick={event => {
            const anchor = event.target.closest && event.target.closest('a')
            if (anchor) setOpen(false)
          }}
        >
          {links.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={link.icon ? 'hc-nav-github' : undefined}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              aria-label={link.icon ? 'Toolbox on GitHub' : undefined}
            >
              {link.icon ? (
                <Icon glyph={link.icon} size={24} color="currentColor" />
              ) : (
                link.label
              )}
            </a>
          ))}

          <a
            className="hc-button hc-button--sm hc-button--red"
            href="https://slack.hackclub.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Join community
          </a>

          <span className="hc-nav-end">
            <ThemeToggle />
          </span>
        </nav>
      </div>
    </Box>
  )
}
