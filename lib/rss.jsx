import { Feed } from 'feed'
import ReactDOMServer from 'react-dom/server'
import { clientConfig, config } from '@/lib/server/config'
import api from '@/lib/server/notion-client'
import { ConfigProvider } from '@/contexts/config'
import { DataProvider } from '@/contexts/data'
import { action as getData } from '@/pages/api/data'
import NotionRenderer from '@/components/NotionRenderer'

const createFeedContent = async (post, data) => {
  const content = ReactDOMServer.renderToString(
    <ConfigProvider value={clientConfig}>
      <DataProvider data={data} noRouter>
        <NotionRenderer recordMap={await api.getPage(post.id)}/>
      </DataProvider>
    </ConfigProvider>
  )
  // FIXME: Need a better solution
  const regexExp = /<div class="notion-collection-row"><div class="notion-collection-row-body"><div class="notion-collection-row-property"><div class="notion-collection-column-title"><svg.*?class="notion-collection-column-title-icon">.*?<\/svg><div class="notion-collection-column-title-body">.*?<\/div><\/div><div class="notion-collection-row-value">.*?<\/div><\/div><\/div><\/div>/g
  return content.replace(regexExp, '')
}

export async function generateRss (posts) {
  const year = new Date().getFullYear()
  const feed = new Feed({
    title: config.title,
    description: config.description,
    // FIXME: Need to normalize
    id: `${config.link}/${config.path || ''}`,
    link: `${config.link}/${config.path || ''}`,
    language: config.lang,
    favicon: `${config.link}/favicon.svg`,
    copyright: `All rights reserved ${year}, ${config.author}`,
    author: {
      name: config.author,
      email: config.email,
      link: config.link,
    },
  })

  // Fetch all posts at once. One after another would take around 10 seconds, which is too long for some serverless
  // functions
  const data = await getData()
  const contents = await Promise.all(posts.map(post => createFeedContent(post, data)))

  for (const [idx, post] of posts.entries()) {
    const link = `${config.link}/${post.slug || post.hash}`
    feed.addItem({
      title: post.title,
      id: link,
      link,
      description: post.summary,
      content: contents[idx],
      date: new Date(post.date),
    })
  }
  return feed.atom1()
}
