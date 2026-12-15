import theme from '@hackclub/theme'
import Meta from '@hackclub/meta'
import Head from 'next/head'
import { ThemeProvider } from 'theme-ui'
import { SessionProvider } from 'next-auth/react'
import Plausible from '../components/Plausible'
import '@hackclub/tokens/tokens.css'
import '../public/scrollbar.css'
import '../styles/globals.css'
import '../styles/hackclub-components.css'

const toolboxTheme = {
  ...theme,
  config: {
    ...theme.config,
    initialColorModeName: 'light',
    // Theme changes are driven by the `.dark` class + CSS variables set in
    // pages/_document.js, so Theme UI should not manage color modes itself.
    useColorSchemeMediaQuery: false,
    useRootStyles: false,
    useLocalStorage: false
  },
  colors: {
    ...theme.colors,
    // Semantic tokens resolve to hackclub.com CSS variables so they switch
    // automatically with the `.dark` class.
    text: 'var(--foreground)',
    background: 'var(--background)',
    elevated: 'var(--background)',
    sheet: 'var(--surface)',
    surface: 'var(--surface)',
    surfaceHover: 'var(--surface-hover)',
    sunken: 'var(--surface-hover)',
    border: 'var(--border)',
    placeholder: 'var(--muted)',
    secondary: 'var(--foreground)',
    muted: 'var(--muted)',
    primary: 'var(--red)',
    redText: 'var(--red-text)',
    accent: 'var(--blue)',
    ink: 'var(--ink)',
    paper: 'var(--paper)',
    cream: 'var(--cream)',
    modes: {}
  },
  fonts: {
    ...theme.fonts,
    heading: 'var(--font-display)',
    body: 'var(--font-phantom)'
  },
  shadows: {
    ...theme.shadows,
    card: 'var(--shadow-card)',
    elevated: 'var(--shadow-raised)'
  },
  buttons: {
    ...theme.buttons,
    brandSmall: {
      ...theme.buttons.primary,
      bg: 'var(--red)',
      color: '#ffffff',
      boxShadow: 'none',
      fontWeight: 500,
      fontSize: 1,
      px: 3,
      py: '8px',
      letterSpacing: 0,
      borderRadius: 'var(--radius-pill)',
      transition: `background-color var(--duration-base) ease, transform var(--duration-base) var(--ease-out)`,
      ':focus,:hover': {
        bg: 'var(--red-text)',
        transform: 'translateY(-1px)',
        boxShadow: 'none'
      }
    },
    heroPrimary: {
      ...theme.buttons.primary,
      bg: 'var(--cream)',
      color: 'var(--ink)',
      boxShadow: 'none',
      fontWeight: 500,
      fontSize: 2,
      px: 4,
      py: '10px',
      letterSpacing: 0,
      borderRadius: 'var(--radius-pill)',
      transition: `background-color var(--duration-base) ease, transform var(--duration-base) var(--ease-out)`,
      ':focus,:hover': {
        bg: '#ffffff',
        transform: 'translateY(-2px)',
        boxShadow: 'none'
      }
    },
    heroGhost: {
      ...theme.buttons.primary,
      bg: 'transparent',
      color: 'var(--cream)',
      border: '2px solid rgba(255, 246, 235, 0.75)',
      boxShadow: 'none',
      fontWeight: 500,
      fontSize: 2,
      px: 4,
      py: '8px',
      letterSpacing: 0,
      borderRadius: 'var(--radius-pill)',
      transition: `background-color var(--duration-base) ease, border-color var(--duration-base) ease, transform var(--duration-base) var(--ease-out)`,
      ':focus,:hover': {
        bg: 'rgba(255, 246, 235, 0.14)',
        borderColor: 'var(--cream)',
        transform: 'translateY(-2px)',
        boxShadow: 'none'
      }
    }
  },
  styles: {
    ...theme.styles,
    root: {
      ...theme.styles.root,
      fontFamily: 'body',
      color: 'text',
      bg: 'background'
    },
    h1: {
      ...theme.styles.h1,
      fontFamily: 'heading',
      fontWeight: 400,
      lineHeight: 0.92,
      letterSpacing: '-0.02em'
    },
    h2: {
      ...theme.styles.h2,
      fontFamily: 'heading',
      fontWeight: 400,
      lineHeight: 1,
      letterSpacing: '-0.02em'
    },
    h3: {
      ...theme.styles.h3,
      fontFamily: 'heading',
      fontWeight: 400,
      lineHeight: 1.1,
      letterSpacing: '-0.01em'
    },
    h4: {
      ...theme.styles.h4,
      fontFamily: 'heading',
      fontWeight: 400,
      lineHeight: 1.2,
      letterSpacing: 0
    },
    code: {
      fontFamily: 'monospace',
      fontSize: 'inherit',
      color: 'text',
      bg: 'sunken',
      border: '1px solid',
      borderColor: 'border',
      borderRadius: 'small',
      mx: 1,
      px: 1
    }
  }
}

export default function App({
  Component,
  pageProps: { session, ...pageProps }
}) {
  return (
    <ThemeProvider theme={toolboxTheme}>
      <SessionProvider session={session}>
        <Meta
          as={Head}
          name="Hack Club"
          title="Toolbox"
          description="Tools for hacking, learning, and leading."
          image="https://cloud-n8brj3kg9-hack-club-bot.vercel.app/0toolbox_meta.png"
          color="#ec3750"
        />
        <Component {...pageProps} />
        <Plausible />
      </SessionProvider>
    </ThemeProvider>
  )
}
