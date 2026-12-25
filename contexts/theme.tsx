'use client'

import { createContext, useContext, useEffect, useState } from 'react'

import { THEME_KEY } from '@/consts'
import { useConfig } from '@/contexts/config'

type Theme = 'light' | 'dark' | 'system'
type Scheme = 'light' | 'dark'
type Context = {
  theme: Theme
  setTheme: (value: Theme) => void
  scheme: Scheme
}

const ThemeContext = createContext<Context>(undefined as any)

export function ThemeProvider ({ children }: BasicProps) {
  const { appearance, lightBackground, darkBackground } = useConfig()

  const [theme, _setTheme] = useState<Theme>(appearance === 'auto' ? 'system' : appearance)

  const [prefersDark, setPrefersDark] = useState<boolean>()

  // Neither the media query nor the storage is available on server-side. Thus, it is easier to manage
  // the state by avoiding running the detection on server
  useEffect(() => {
    const savedTheme = appearance === 'auto' && loadTheme()
    if (savedTheme) _setTheme(savedTheme)

    return onPrefersDark(setPrefersDark)
  }, [appearance])

  const scheme: Scheme = theme === 'dark' || (theme === 'system' && prefersDark) ? 'dark' : 'light'

  useEffect(() => {
    // `prefersDark` being undefined means the client-side detection has not yet started
    if (typeof prefersDark === 'boolean') {
      document.documentElement.classList.toggle('dark', scheme === 'dark')
      document.documentElement.classList.remove('color-scheme-unset')

      // Make the browser UI match the page even if the theme differs from the system one
      for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
        const metaScheme = theme === 'system' && meta.media ? /dark|light/.exec(meta.media)![0] : scheme
        meta.content = metaScheme === 'dark' ? darkBackground : lightBackground
      }
    }
  }, [theme, prefersDark, scheme, lightBackground, darkBackground])

  function setTheme (value: Theme) {
    _setTheme(value)
    saveTheme(value)
  }

  const data = {
    theme,
    setTheme,
    scheme,
  }

  return (
    <ThemeContext.Provider value={data}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme () {
  return useContext(ThemeContext)
}

function onPrefersDark (handler: (prefersDark: boolean) => void) {
  const mql = matchMedia('(prefers-color-scheme: dark)')
  const listener = (ev: MediaQueryListEvent) => handler(ev.matches)
  handler(mql.matches)
  mql.addEventListener('change', listener)
  return () => mql.removeEventListener('change', listener)
}

// The storage could be unavailable, e.g. when cookies are blocked

function loadTheme () {
  try {
    return localStorage.getItem(THEME_KEY) as Theme | null
  } catch {
    return null
  }
}

function saveTheme (theme: Theme) {
  try {
    if (theme === 'system') {
      localStorage.removeItem(THEME_KEY)
    } else {
      localStorage.setItem(THEME_KEY, theme)
    }
  } catch {}
}
