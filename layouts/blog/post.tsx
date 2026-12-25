import type { ExtendedRecordMap } from 'notion-types'
import cn from 'classnames'

import css from './styles.module.scss'
import type { PageMeta } from '@/lib/server/page'
import { useConfig } from '@/contexts/config'
import { useTheme } from '@/contexts/theme'
import NotionRenderer from '@/components/NotionRenderer'
import TableOfContents from '@/components/TableOfContents'
import UserAvatar from '@/components/UserAvatar'
import FormattedDate from '@/components/FormattedDate'
import TagItem from '@/components/TagItem'
import Comments from '@/components/comments'
import { useHeadingRef } from './heading'
import PostNav from './post-nav'

type Props = {
  post: PageMeta
  recordMap: ExtendedRecordMap
}

export default function PostLayout ({ post, recordMap }: Props) {
  const { scheme } = useTheme()
  const headingRef = useHeadingRef()

  const { title, type, date, tags, fullWidth } = post

  return <>
    <div className={cn(css.post_layout, fullWidth && css.full_width)}>
      <article>
        <h1 ref={headingRef} className={css.post_title}>{title}</h1>
        {type !== 'Page' && (
          <div className={css.post_info}>
            <Author/>
            <FormattedDate date={date}/>
            {tags.map(tag => (
              <TagItem key={tag} tag={tag}/>
            ))}
          </div>
        )}
        <div className={css.post_content}>
          <NotionRenderer recordMap={recordMap} fullPage={false} darkMode={scheme === 'dark'}/>
        </div>
      </article>
      <aside>
        <TableOfContents collapsible recordMap={recordMap} className={css.post_toc_collapsed}/>
        <TableOfContents recordMap={recordMap} className={css.post_toc}/>
      </aside>
    </div>
    <div className={cn(css.post_footer, css.column, fullWidth && css.full_width)}>
      {/* @ts-ignore */}
      <Comments post={post}/>
      {type !== 'Page' && <PostNav post={post}/>}
    </div>
  </>
}

function Author () {
  const { author, socialLink } = useConfig()

  const content = <>
    <UserAvatar/>
    {author}
  </>

  return socialLink
    ? <a href={socialLink} className={css.post_author}>{content}</a>
    : <span className={css.post_author}>{content}</span>
}
