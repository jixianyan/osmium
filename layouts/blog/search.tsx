import Link from 'next/link'
import { useState } from 'react'

import css from './styles.module.scss'
import type { PageMeta } from '@/lib/server/page'
import { useLocale } from '@/contexts/locale'
import PostList from '@/components/PostList'

export type Props = {
  tags: Record<string, number>
  activeTag?: string
  posts?: PageMeta[]
}

export default function SearchLayout ({ tags, activeTag, posts = [] }: Props) {
  const [searchValue, setSearchValue] = useState('')
  const keyword = searchValue.trim().toLowerCase()

  // TODO: Improve performance
  const results = posts.filter(p => {
    const searchTarget = [p.title, p.summary, ...p.tags].join(' ').toLowerCase()
    return searchTarget.includes(keyword)
  })

  const locale = useLocale()
  const placeholder = activeTag
    ? locale.PAGE.SEARCH.INPUT_PLACEHOLDER.SEARCH_IN_TAG.replace('%s', activeTag)
    : locale.PAGE.SEARCH.INPUT_PLACEHOLDER.SEARCH_ARTICLES

  return <>
    <h1 className="sr-only">{activeTag ? '#' + activeTag : locale.NAV.SEARCH}</h1>
    <label className={css.search_input}>
      <i/>
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={searchValue}
        onChange={ev => setSearchValue(ev.target.value)}
      />
    </label>
    <ul className={css.search_tag_list}>
      {Object.entries(tags).map(([tag, count]) => (
        <li key={tag}>
          <Tag tag={tag} count={count} active={tag === activeTag}/>
        </li>
      ))}
    </ul>
    {results.length > 0
      ? <PostList posts={results}/>
      : <p className={css.search_no_data}>{locale.PAGE.SEARCH.NO_DATA}</p>
    }
  </>
}

type TagProps = BasicProps & {
  tag: string
  count?: number
  active?: boolean
}

function Tag ({ tag, count = 0, active = false }: TagProps) {
  const href = active ? '/search' : `/tag/${encodeURIComponent(tag)}`
  return (
    <Link href={href} aria-current={active || undefined} className={css.search_tag_link}>
      {tag}
      {count > 0 && <span>{count}</span>}
    </Link>
  )
}
