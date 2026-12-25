import Link from 'next/link'

import css from './styles.module.scss'
import type { PageMeta } from '@/lib/server/page'
import { useData } from '@/contexts/data'
import { useLocale } from '@/contexts/locale'

type Props = {
  post: PageMeta
}

/**
 * Links to the adjacent posts
 */
export default function PostNav ({ post }: Props) {
  const locale = useLocale()
  const { pages } = useData()

  const posts = pages.filter(it => it.type !== 'Page' && it.hasContent)
  const index = posts.findIndex(it => it.id === post.id)
  const prev = posts[index - 1]
  const next = posts[index + 1]

  if (index < 0 || (!prev && !next)) return null

  return (
    <nav className={css.post_nav}>
      {prev && (
        <Link href={'/' + (prev.slug || prev.hash)} rel="prev">
          <span>← {locale.PAGINATION.PREV}</span>
          {prev.title}
        </Link>
      )}
      {next && (
        <Link href={'/' + (next.slug || next.hash)} rel="next">
          <span>{locale.PAGINATION.NEXT} →</span>
          {next.title}
        </Link>
      )}
    </nav>
  )
}
