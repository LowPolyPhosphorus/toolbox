import Icon from '@hackclub/icons'
import ThemeToggle from './ThemeToggle'

const columns = [
  {
    title: 'Hack Club',
    links: [
      { label: 'Slack', href: 'https://hackclub.com/slack', external: true },
      {
        label: 'Workshops',
        href: 'https://workshops.hackclub.com',
        external: true
      },
      {
        label: 'Scrapbook',
        href: 'https://scrapbook.hackclub.com',
        external: true
      },
      {
        label: 'Code of Conduct',
        href: 'https://hackclub.com/conduct/',
        external: true
      }
    ]
  },
  {
    title: 'Resources',
    links: [
      {
        label: 'Brand guide',
        href: 'https://hackclub.com/brand/',
        external: true
      },
      { label: 'Press', href: 'https://hackclub.com/press/', external: true },
      {
        label: 'Philosophy',
        href: 'https://hackclub.com/philosophy/',
        external: true
      },
      { label: 'Team', href: 'https://hackclub.com/team/', external: true }
    ]
  }
]

const socials = [
  { label: 'GitHub', href: 'https://github.com/hackclub', glyph: 'github' },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/c/HackClubHQ',
    glyph: 'youtube'
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/starthackclub',
    glyph: 'instagram'
  },
  { label: 'Email', href: 'mailto:team@hackclub.com', glyph: 'email' }
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="hc-footer">
      <div className="hc-footer-inner">
        <div className="hc-footer-top">
          <div className="hc-footer-brand">
            <a
              className="hc-footer-logo"
              href="https://hackclub.com"
              aria-label="Hack Club"
            >
              <img
                src="https://assets.hackclub.com/flag-standalone-bw.svg"
                alt="Hack Club"
              />
            </a>
            <div className="hc-footer-about">
              <p>For teens, by teens.</p>
            </div>
            <div className="hc-footer-social">
              {socials.map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={
                    social.href.startsWith('http')
                      ? 'noopener noreferrer'
                      : undefined
                  }
                >
                  <Icon glyph={social.glyph} size={48} color="currentColor" />
                </a>
              ))}
            </div>
          </div>

          <div className="hc-footer-columns">
            {columns.map(column => (
              <div className="hc-footer-column" key={column.title}>
                <h2>{column.title}</h2>
                <div className="hc-footer-links">
                  {column.links.map(link => (
                    <a
                      key={link.label}
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hc-footer-bottom">
          <div className="hc-footer-legal">
            <p>
              {'\u00A9'} {year} Hack Club. Registered under{' '}
              <a
                href="https://the.hackfoundation.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                The Hack Foundation
              </a>
              , a 501(c)(3) nonprofit (EIN: 81-2908499).
            </p>
          </div>
          <div className="hc-footer-end">
            <ThemeToggle variant="footer" />
          </div>
        </div>
      </div>
    </footer>
  )
}
