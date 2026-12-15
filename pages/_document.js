import { Html, Head, Main, NextScript } from 'next/document'

// Runs before first paint so the correct theme is applied without a flash.
// Stores "light" | "dark" | "system" under `hc-site-theme`, matching
// hackclub.com. When no preference is stored (or "system"), follow the OS.
const themeScript = `(function(){try{var s=localStorage.getItem('hc-site-theme'),m=s==='dark'||s==='light'?s:'system',dark=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),r=document.documentElement;r.classList.toggle('dark',dark);r.dataset.theme=dark?'dark':'light';r.style.colorScheme=dark?'dark':'light';}catch(_){}})();`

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
