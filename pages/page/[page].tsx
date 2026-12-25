import { readConfigRaw } from '@/lib/server/config'
import Database from '@/lib/server/database'

import type { InferGetStaticPropsType } from 'next'

import { useLocale } from '@/contexts/locale'
import PostList from '@/components/PostList'
import Pagination from '@/components/pagination'

export async function getStaticPaths () {
  const config = readConfigRaw()

  const db = new Database(config.databaseId)
  await db.sync()
  const posts = [...db.posts.values()].map(post => post.json())
  const totalPages = Math.ceil(posts.length / config.postsPerPage)

  return {
    paths: Array.from({ length: totalPages }, (_, idx) => ({
      params: { page: String(idx + 1) },
    })),
    fallback: 'blocking',
  }
}

export async function getStaticProps ({ params: { page } }: { params: Record<string, string> }) {
  const config = readConfigRaw()

  const pageNum = +page

  const db = new Database(config.databaseId)
  await db.sync()
  const posts = [...db.posts.values()]
    .slice(...[pageNum - 1, pageNum].map(n => n * config.postsPerPage))
    .map(p => p.json())
  console.log(db.posts.size, config.postsPerPage, posts.length)
  const showNext = db.posts.size > pageNum * config.postsPerPage

  return {
    props: { posts, pageNum, showNext },
    revalidate: 1,
  }
}

export default function PagePage ({ posts, pageNum, showNext }: InferGetStaticPropsType<typeof getStaticProps>) {
  const locale = useLocale()

  return <>
    <h1 className="mb-10 text-3xl font-bold text-ink">{locale.NAV.INDEX}</h1>
    <PostList posts={posts}/>
    <Pagination page={pageNum} showNext={showNext}/>
  </>
}
