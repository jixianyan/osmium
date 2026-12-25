import type { MouseEvent } from 'react'
import { parseURL } from 'ufo'
import cn from 'classnames'

import css from './styles.module.scss'
import { useData } from '@/contexts/data'
import { useLocale } from '@/contexts/locale'
import SiteNav, { SearchLink } from '@/components/site-nav'
import { useIsAbove } from './heading'
import SiteTitle from './site-title'

type Props = {
  /** Title of the current page */
  title?: string
  /** The element showing the title of the current page */
  heading: HTMLElement | null
  /** Whether the heading is actually the site title */
  hasHero?: boolean
  fullWidth?: boolean
}

export default function Header ({ title, heading, hasHero = false, fullWidth = false }: Props) {
  // Don't repeat what is already visible in the heading
  const isHeadingAbove = useIsAbove(heading)
  const visibleTitle = hasHero
    ? isHeadingAbove ? 'site' : undefined
    : isHeadingAbove && title ? 'page' : 'site'

  function handleClick (ev: MouseEvent) {
    if (!(ev.target as Element).closest('a, button')) {
      window.scrollTo({ top: 0 })
    }
  }

  /* Nav Items */

  const locale = useLocale()
  const { pages } = useData()
  const navItems = [
    { label: locale.NAV.INDEX, href: '/page/1' },
    ...pages
      .filter(p => (
        p.type === 'Page' &&
        p.slug !== 'index'
      ))
      .map(p => {
        const external = Boolean(parseURL(p.slug).protocol)
        return {
          label: p.title,
          href: external ? p.slug! : '/' + (p.slug || p.hash),
        }
      }),
  ]

  return (
    <header className={css.header} onClick={handleClick}>
      <div className={cn(css.header_content, fullWidth && css.full_width)}>
        <SiteTitle pageTitle={title} visibleTitle={visibleTitle}/>
        <SiteNav items={navItems} className={css.header_nav}>
          <SearchLink/>
        </SiteNav>
      </div>
    </header>
  )
}
