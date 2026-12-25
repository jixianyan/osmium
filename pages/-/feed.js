import { config } from '@/lib/server/config'
import Database from '@/lib/server/database'
import { generateRss } from '@/lib/rss'

const NOTHING = { props: {} }

export async function getServerSideProps ({ res }) {
  const { rss } = config

  if (!rss) {
    res.statusCode = 204
    res.end()
    return NOTHING
  }

  const db = new Database()
  await db.sync()

  const posts = [...db.posts.values()].map(post => post.json())
  const xmlFeed = await generateRss(posts.slice(0, 10))
  res.setHeader('Content-Type', 'text/xml')
  // It takes dozens of requests to Notion, and feed readers come often. So let the CDN keep it for 10 minutes
  res.setHeader('Cache-Control', 's-maxage=600')
  res.write(xmlFeed)
  res.end()
  return NOTHING
}

export default function TheFeed () {}
