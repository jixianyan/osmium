import { Head, Html, Main, NextScript } from 'next/document'
import cn from 'classnames'
import { joinURL } from 'ufo'

import { THEME_KEY } from '@/consts'
import { getFontFamily, getMonoFontFamily } from '@/lib/font'
import { config } from '@/lib/server/config'

// Runs before the first paint, so nothing flashes in the wrong color scheme
const initScript = `
(function (root) {
  if (root.classList.contains('color-scheme-unset')) {
    var theme
    try { theme = localStorage.getItem('${THEME_KEY}') } catch (e) {}
    var dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.remove('color-scheme-unset')
    root.classList.toggle('dark', dark)
  }
  // Animations are opt-in: visitors without JavaScript or preferring reduced motion get the final state
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    root.classList.add('motion')
  }
})(document.documentElement)
`

const getDescriptionFontFace = () => `
@font-face {
  font-family: 'Site Description';
  src: url('${joinURL('/', config.path, config.descriptionFont)}') format('woff2');
  font-display: swap;
}
`

export default function MyDocument () {
  const initialColorScheme = {
    auto: 'color-scheme-unset',
    dark: 'dark',
  }[config.appearance]

  return (
    <Html lang={config.lang} className={cn(initialColorScheme)}>
      <Head>
        <link rel="icon" href="/favicon.png"/>
        <link rel="alternate" type="application/rss+xml" title="RSS 2.0" href="/-/feed"></link>
        {config.appearance === 'auto'
          ? (
            <>
              <meta name="theme-color" content={config.lightBackground} media="(prefers-color-scheme: light)"/>
              <meta name="theme-color" content={config.darkBackground} media="(prefers-color-scheme: dark)"/>
            </>
          )
          : (
            <meta name="theme-color" content={config.appearance === 'dark' ? config.darkBackground : config.lightBackground}/>
          )
        }
        <script dangerouslySetInnerHTML={{ __html: initScript }}/>
        {config.descriptionFont && (
          <style dangerouslySetInnerHTML={{ __html: getDescriptionFontFace() }}/>
        )}
      </Head>
      <body
        style={{
          'fontFamily': 'var(--font)',
          '--font': getFontFamily(config.font),
          '--font-mono': getMonoFontFamily(config.font),
        }}
      >
        <Main/>
        <NextScript/>
      </body>
    </Html>
  )
}
