import css from './PostList.module.scss'
import type { PageMeta } from '@/lib/server/page'
import { useConfig } from '@/contexts/config'
import PostListItem from '@/components/PostListItem'

type Props = {
  posts?: PageMeta[]
}

export default function PostList ({ posts = [] }: Props) {
  const { timezone } = useConfig()

  return (
    <div>
      {groupByYear(posts, timezone).map(({ year, posts }) => (
        <section key={posts[0].id} className={css.group}>
          <h2 className={css.year}>{year}</h2>
          <ul className={css.list}>
            {posts.map(post => (
              <li key={post.id}>
                <PostListItem post={post}/>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

type Group = {
  year: string
  posts: PageMeta[]
}

// The order of posts is up to the database, so only group the adjacent ones
function groupByYear (posts: PageMeta[], timeZone?: string): Group[] {
  const format = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: timeZone || undefined })

  return posts.reduce<Group[]>((groups, post) => {
    const year = format.format(post.date)
    const lastGroup = groups[groups.length - 1]
    if (lastGroup?.year === year) {
      lastGroup.posts.push(post)
    } else {
      groups.push({ year, posts: [post] })
    }
    return groups
  }, [])
}
