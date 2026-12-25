import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import cn from 'classnames'

import css from './site-nav.module.scss'
import { stopPropa } from '@/lib/utils'
import { useConfig } from '@/contexts/config'
import { useTheme } from '@/contexts/theme'
import { useLocale } from '@/contexts/locale'

type NavItem = {
  label: string
  href: string
  icon?: string
}

type Props = BasicProps & {
  items: NavItem[]
}

export default function SiteNav ({ items, className, children }: Props) {
  const config = useConfig()
  const locale = useLocale()
  const { asPath } = useRouter()
  const menu = useMenu<HTMLElement>()

  return (
    <nav
      ref={menu.ref}
      data-menu-open={menu.isOpen || null}
      data-crowded={items.length > 4 || null}
      className={cn(className, css.nav)}
    >
      <ul className={css.list}>
        {items.map((it, idx) => (
          <li key={idx}>
            <Link
              href={it.href}
              target={/^\w+:\/\//.test(it.href) ? '_blank' : undefined}
              aria-current={it.href === asPath ? 'page' : undefined}
              className={css.link}
            >
              {it.icon && <i className={it.icon}/>}
              <span className={css.label}>{it.label}</span>
            </Link>
          </li>
        ))}
        {config.rss && (
          <li className={css.feed}>
            <Link href="/-/feed" title={locale.NAV.RSS} target="_blank" className={css.link}>
              <span className={css.label}>{locale.NAV.RSS}</span>
              <i className={css.icon_feed}/>
            </Link>
          </li>
        )}
        {config.appearance === 'auto' && <ThemeSwitch/>}
      </ul>
      {children}
      <button
        type="button"
        aria-label={locale.NAV.MENU}
        aria-expanded={menu.isOpen}
        className={cn(css.button, css.more)}
        onClick={stopPropa(() => menu.setIsOpen(!menu.isOpen))}
      >
        <i className={css.icon_more}/>
      </button>
    </nav>
  )
}

export function SearchLink () {
  const locale = useLocale()

  return (
    <Link href="/search" title={locale.NAV.SEARCH} aria-label={locale.NAV.SEARCH} className={css.button}>
      <i className={css.icon_search}/>
    </Link>
  )
}

const THEMES = ['light', 'dark', 'system'] as const

function ThemeSwitch () {
  const { theme, setTheme } = useTheme()
  const locale = useLocale()
  const menu = useMenu<HTMLLIElement>()

  return (
    <li ref={menu.ref} data-menu-open={menu.isOpen || null} className={css.theme_switch}>
      <button
        type="button"
        title={locale.NAV.THEME}
        aria-label={locale.NAV.THEME}
        aria-expanded={menu.isOpen}
        className={css.button}
        onClick={stopPropa(() => menu.setIsOpen(!menu.isOpen))}
      >
        <i className={css[`icon_${theme}`]}/>
      </button>
      <ul className={css.theme_list}>
        {THEMES.map(it => (
          <li key={it}>
            <button
              type="button"
              aria-pressed={it === theme}
              className={css.theme_option}
              onClick={stopPropa(() => {
                setTheme(it)
                menu.setIsOpen(false)
              })}
            >
              <span>{locale.THEME[it.toUpperCase()]}</span>
              <i className={css[`icon_${it}`]}/>
            </button>
          </li>
        ))}
      </ul>
    </li>
  )
}

/**
 * State of a menu which gets closed by clicking outside, pressing Esc, or going to another page
 */
function useMenu<E extends Element> () {
  const ref = useRef<E>(null)
  const [isOpen, setIsOpen] = useState(false)
  const { asPath } = useRouter()

  useEffect(() => setIsOpen(false), [asPath])

  useEffect(() => {
    if (!isOpen) return

    function onClick (ev: MouseEvent) {
      if (!ev.composedPath().includes(ref.current!)) setIsOpen(false)
    }

    function onKeyDown (ev: KeyboardEvent) {
      if (ev.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  return { ref, isOpen, setIsOpen }
}
