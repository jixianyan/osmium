import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import type { ExtendedRecordMap, PageBlock } from 'notion-types'
import { getPageTableOfContents, uuidToId } from 'notion-utils'
import cn from 'classnames'

import css from './TableOfContents.module.scss'
import { useLocale } from '@/contexts/locale'

type Props = BasicProps & {
  recordMap: ExtendedRecordMap
  /** Render a collapsed box, for places where the list would be in the way */
  collapsible?: boolean
}

export default function TableOfContents ({ recordMap, collapsible = false, className, style }: Props) {
  const locale = useLocale()

  const nodes = useMemo(() => {
    // The page itself always comes first
    const page = Object.values(recordMap.block)[0].value as PageBlock
    const content = unwrapSyncedBlocks(page.content, recordMap)
    return getPageTableOfContents({ ...page, content }, recordMap).map(node => ({ ...node, id: uuidToId(node.id) }))
  }, [recordMap])

  const activeId = useActiveHeading(nodes)
  const nav = useRef<HTMLElement>(null)
  useActiveLinkInSight(nav, activeId)

  // A box for one or two headings only gets in the way
  if (nodes.length < (collapsible ? 3 : 1)) return null

  const list = (
    <ol className={css.list}>
      {nodes.map(node => (
        <li key={node.id} style={{ '--indent': node.indentLevel } as CSSProperties}>
          <a href={'#' + node.id} aria-current={node.id === activeId ? 'location' : undefined}>
            {node.text}
          </a>
        </li>
      ))}
    </ol>
  )

  return collapsible
    ? (
      <details className={cn(css.toc, css.collapsible, className)} style={style}>
        <summary>{locale.PAGE.POST.TOC}</summary>
        {list}
      </details>
    )
    : (
      <nav ref={nav} className={cn(css.toc, className)} style={style} aria-label={locale.PAGE.POST.TOC}>
        <p className={css.title}>{locale.PAGE.POST.TOC}</p>
        {list}
      </nav>
    )
}

/**
 * Replace synced blocks with what's inside of them, because there could be headings
 */
function unwrapSyncedBlocks (ids: string[] = [], recordMap: ExtendedRecordMap): string[] {
  return ids.flatMap(id => {
    const block = recordMap.block[id]?.value
    switch (block?.type) {
      case 'transclusion_container':
        return unwrapSyncedBlocks(block.content, recordMap)
      case 'transclusion_reference':
        return unwrapSyncedBlocks([block.format?.transclusion_reference_pointer?.id], recordMap)
      default:
        return id
    }
  })
}

/**
 * Find out which section is being read
 */
function useActiveHeading (nodes: { id: string }[]): string | undefined {
  const [activeId, setActiveId] = useState<string>()

  useEffect(() => {
    let frame = 0

    function update () {
      frame = 0
      const { scrollHeight } = document.documentElement
      const isAtBottom = window.scrollY + window.innerHeight >= scrollHeight - 2
      // The last sections could be too short to reach the upper part of the screen
      const limit = window.innerHeight * (isAtBottom ? 1 : 0.3)
      const passed = nodes.filter(({ id }) => {
        const rect = document.getElementById(id)?.getClientRects()[0]
        return rect && rect.top < limit
      })
      setActiveId(passed[passed.length - 1]?.id)
    }

    function onScroll () {
      frame ||= requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [nodes])

  return activeId
}

/**
 * Scroll a list that is longer than the screen to the current section
 */
function useActiveLinkInSight (nav: RefObject<HTMLElement>, activeId?: string) {
  useEffect(() => {
    // Wait until it settles, because a click on a link may pass by lots of sections
    const timer = setTimeout(() => {
      if (!nav.current) return
      if (!activeId) return nav.current.scrollTo(0, 0)

      const list = nav.current.getBoundingClientRect()
      const link = nav.current.querySelector('[aria-current]')!.getBoundingClientRect()
      if (link.top < list.top || link.bottom > list.bottom) {
        nav.current.scrollBy(0, (link.top + link.bottom - list.top - list.bottom) / 2)
      }
    }, 150)
    return () => clearTimeout(timer)
  }, [nav, activeId])
}
