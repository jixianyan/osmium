import css from './styles.module.scss'
import type { PageMeta } from '@/lib/server/page'
import { useConfig } from '@/contexts/config'
import HookedTitle from '@/components/dotted-title/hooked-title'
import PostList from '@/components/PostList'
import Pagination from '@/components/pagination'
import { useHeadingRef } from './heading'

type Props = {
  posts: PageMeta[]
  total: number
}

export default function IndexLayout ({ posts, total }: Props) {
  const config = useConfig()
  const headingRef = useHeadingRef()

  const showNext = total > config.postsPerPage

  return <>
    <section className={css.hero}>
      <HookedTitle ref={headingRef} text={config.title}/>
      {config.description && <p className={css.hero_description}>{config.description}</p>}
    </section>
    <PostList posts={posts}/>
    {showNext && <Pagination page={1} showNext={showNext}/>}
  </>
}
