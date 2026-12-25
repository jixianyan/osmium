import { useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/router'
import cn from 'classnames'

import css from './styles.module.scss'
import { useData } from '@/contexts/data'
import { HeadingProvider } from './heading'
import LayoutHead from './head'
import Header from './header'
import Footer from './footer'

export default function BlogLayout ({ children }: { children: ReactNode }) {
  const { current: post, pages } = useData()
  const { pathname } = useRouter()
  const [heading, setHeading] = useState<HTMLElement | null>(null)

  // The home page starts with the site title, unless it's replaced by a page from Notion
  const hasHero = pathname === '/' && !pages.some(page => page.slug === 'index')

  return <>
    <LayoutHead post={post}/>
    <div className="wrapper">
      <Header
        title={post?.title}
        heading={heading}
        hasHero={hasHero}
        fullWidth={post?.fullWidth}
      />
      <main className={cn(css.main, !post && css.column, hasHero && css.has_hero)}>
        <HeadingProvider value={setHeading}>
          {children}
        </HeadingProvider>
      </main>
      <Footer fullWidth={post?.fullWidth}/>
    </div>
  </>
}
