import { Html, Head, Main, NextScript } from 'next/document'

// Runs before first paint so the correct theme is applied without a flash.
// Stores "light" | "dark" | "system" under `hc-site-theme`, matching
// hackclub.com. When no preference is stored (or "system"), follow the OS.
const themeScript = `(function(){try{var s=localStorage.getItem('hc-site-theme'),t=s==='dark'||s==='light'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),r=document.documentElement;if(t==='dark')r.classList.add('dark');r.style.colorScheme=t;}catch(_){}})();`

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link
          rel="preconnect"
          href="https://assets.hackclub.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://assets.hackclub.com" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
