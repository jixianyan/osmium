import Link from 'next/link'

import css from './PostList.module.scss'
import { useConfig } from '@/contexts/config'
import type { PageMeta } from '@/lib/server/page'
import FormattedDate from '@/components/FormattedDate'
import TagItem from '@/components/TagItem'
import UserAvatar from '@/components/UserAvatar'

type Props = {
  post: PageMeta
}

export default function PostListItem ({ post }: Props) {
  const { hasContent } = post
  switch (hasContent) {
    case false:
      return <ProverbPost post={post}/>
    default:
      return <NormalPost post={post}/>
  }
}

function NormalPost ({ post }: Props) {
  return (
    <article className={css.post}>
      <h3 className={css.title}>
        <Link href={'/' + (post.slug || post.hash)}>{post.title}</Link>
      </h3>
      <FormattedDate short date={post.date} className={css.date}/>
      {post.summary && <p className={css.summary}>{post.summary}</p>}
      {post.tags.length > 0 && (
        <p className={css.tags}>
          {post.tags.map(tag => (
            <TagItem key={tag} tag={tag}/>
          ))}
        </p>
      )}
    </article>
  )
}

function ProverbPost ({ post }: Props) {
  const { author } = useConfig()

  return (
    <article className={css.proverb}>
      <UserAvatar className={css.avatar}/>
      <p className={css.bubble}>
        <span className="sr-only">{author}: </span>
        {post.title}
      </p>
      <FormattedDate short date={post.date} className={css.date}/>
    </article>
  )
}
