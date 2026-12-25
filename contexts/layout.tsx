import { createContext, useContext, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import dynamic from 'next/dynamic'
import type { ExtendedRecordMap } from 'notion-types'

import type { PageMeta } from '@/lib/server/page'
import { useConfig } from '@/contexts/config'
import type { Props as SearchLayoutProps } from '@/layouts/blog/search'
import BlogRoot from '@/layouts/blog/root'
import DocsRoot from '@/layouts/docs/root'
import BlankRoot from '@/layouts/blank/root'

type Layout = {
  Root: ComponentType<{ children: ReactNode }>
  Index: ComponentType<Partial<{ posts: PageMeta[], total: number }>>
  Post: ComponentType<Partial<{ post: PageMeta, recordMap: ExtendedRecordMap }>>
  Search: ComponentType<SearchLayoutProps>
}

const Nothing = () => null

/*
 * Next.js only renders lazy-loaded components on the server when it's able to find out what they are at build time. So
 * keep them on the top level of the module, and don't replace the paths with variables.
 */
const layouts: Record<string, Layout> = {
  blog: {
    Root: BlogRoot,
    Index: dynamic<any>(() => import('@/layouts/blog/index')),
    Post: dynamic<any>(() => import('@/layouts/blog/post')),
    Search: dynamic<any>(() => import('@/layouts/blog/search')),
  },
  docs: {
    Root: DocsRoot,
    Index: dynamic<any>(() => import('@/layouts/docs/index')),
    Post: dynamic<any>(() => import('@/layouts/docs/post')),
    Search: Nothing,
  },
  blank: {
    Root: BlankRoot as Layout['Root'],
    Index: Nothing,
    Post: Nothing,
    Search: Nothing,
  },
}

type Context = {
  layout: string
  setLayout: (layout: string) => void
  Layout: Layout
}

const LayoutContext = createContext<Context>(undefined as any)

export function LayoutProvider ({ children }: { children: ReactNode }) {
  const config = useConfig()
  const [layout, setLayout] = useState(config.layout)
  const Layout = layouts[layout]

  return (
    <LayoutContext.Provider value={{ layout, setLayout, Layout }}>
      <Layout.Root>
        {children}
      </Layout.Root>
    </LayoutContext.Provider>
  )
}

export const useLayout = () => useContext(LayoutContext)
