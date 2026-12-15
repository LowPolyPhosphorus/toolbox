import { useCallback, useEffect, useState } from 'react'
import { Box } from 'theme-ui'
import Icon from '@hackclub/icons'

const STORAGE_KEY = 'hc-site-theme'
const MODES = ['light', 'system', 'dark']

function systemPrefersDark() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyTheme(mode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const isDark = mode === 'dark' || (mode === 'system' && systemPrefersDark())
  root.classList.toggle('dark', isDark)
  root.dataset.theme = isDark ? 'dark' : 'light'
  root.style.colorScheme = isDark ? 'dark' : 'light'
  try {
    root.dataset.hcSiteTheme = mode
  } catch (_) {}
}

function readStored() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return MODES.includes(value) ? value : 'system'
  } catch (_) {
    return 'system'
  }
}

const nextMode = mode =>
  mode === 'light' ? 'system' : mode === 'system' ? 'dark' : 'light'

const label = mode =>
  mode === 'dark'
    ? 'Switch to light mode'
    : mode === 'system'
      ? 'Switch to dark mode'
      : 'Use system theme'

/**
 * Cycles light -> system -> dark -> light, persisting the choice in
 * localStorage under `hc-site-theme` (shared with hackclub.com).
 */
export default function ThemeToggle({ variant = 'nav' }) {
  const [mode, setMode] = useState('system')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = readStored()
    setMode(stored)
    applyTheme(stored)
    setMounted(true)
    document.documentElement.classList.add('theme-ready')

    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (readStored() === 'system') applyTheme('system')
    }
    if (mql.addEventListener) mql.addEventListener('change', onChange)
    else mql.addListener(onChange)
    return () => {
      if (mql.removeEventListener) mql.removeEventListener('change', onChange)
      else mql.removeListener(onChange)
    }
  }, [])

  const choose = useCallback(next => {
    setMode(next)
    applyTheme(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch (_) {}
    try {
      document.documentElement.dispatchEvent(
        new CustomEvent('hc-theme-changed')
      )
    } catch (_) {}
  }, [])

  const icon = !mounted
    ? 'contrast'
    : mode === 'dark'
      ? 'moon'
      : mode === 'light'
        ? 'sun'
        : 'contrast'

  const isFooter = variant === 'footer'

  return (
    <Box
      as="button"
      type="button"
      onClick={() => choose(nextMode(mode))}
      aria-label={mounted ? label(mode) : 'Toggle theme'}
      title={mounted ? label(mode) : 'Toggle theme'}
      sx={
        isFooter
          ? {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: 'var(--cream)',
              opacity: 0.85,
              fontFamily: 'inherit',
              fontSize: 1,
              p: 0,
              transition: 'opacity .15s',
              ':hover': { opacity: 1 }
            }
          : {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              flexShrink: 0,
              border: '1px solid',
              borderColor: 'border',
              borderRadius: 'circle',
              background: 'surface',
              color: 'text',
              cursor: 'pointer',
              p: 0,
              transition: 'background .15s, border-color .15s, transform .15s',
              ':hover': {
                bg: 'sunken',
                borderColor: 'var(--red)',
                transform: 'translateY(-1px)'
              }
            }
      }
    >
      <span suppressHydrationWarning style={{ display: 'flex' }}>
        <Icon glyph={icon} size={isFooter ? 18 : 20} color="currentColor" />
      </span>
      {isFooter && (
        <span suppressHydrationWarning>
          {!mounted
            ? 'Theme'
            : mode === 'dark'
              ? 'Dark mode'
              : mode === 'light'
                ? 'Light mode'
                : 'System theme'}
        </span>
      )}
    </Box>
  )
}
