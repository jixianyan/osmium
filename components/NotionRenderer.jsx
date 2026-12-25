import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { NotionRenderer as Renderer, defaultMapImageUrl } from 'react-notion-x'
import { getTextContent } from 'notion-utils'

import { useData } from '@/contexts/data'
import Block from '@/components/notion-blocks'

const customBlockRenderer = ({ block, children }) => <Block block={block}>{children}</Block>

const CodeBlock = dynamic(() => import('./notion-blocks/code'))
const MermaidBlock = dynamic(() => import('./notion-blocks/Mermaid'), { ssr: false })

// Lazy-load some heavy components & override the renderers of some block types
const components = {
  /* Lazy-load */

  // Code block
  Code: props => {
    switch (getTextContent(props.block.properties?.language)) {
      case 'Mermaid':
        return <MermaidBlock {...props}/>
      default:
        return <CodeBlock {...props}/>
    }
  },
  // Database block
  Collection: dynamic(() => {
    return import('react-notion-x/build/third-party/collection').then(module => module.Collection)
  }),
  // Equation block & inline variant
  Equation: dynamic(() => {
    return Promise.all([
      import('react-notion-x/build/third-party/equation'),
      import('katex/dist/katex.min.css'),
    ]).then(([module]) => module.Equation)
  }),
  // PDF (Embed block)
  Pdf: dynamic(() => {
    return import('react-notion-x/build/third-party/pdf').then(module => module.Pdf)
  }, { ssr: false }),
  // Tweet block
  Tweet: dynamic(() => {
    return import('react-tweet-embed').then(module => {
      const { default: TweetEmbed } = module
      return function Tweet ({ id }) {
        return <TweetEmbed tweetId={id} options={{ theme: 'dark' }}/>
      }
    })
  }),

  /* Overrides */

  PageLink: Link,
  Image: NotionImage,

  toggle_osmium: customBlockRenderer,
  bulleted_list_osmium: customBlockRenderer,
  numbered_list_osmium: customBlockRenderer,
  quote_osmium: customBlockRenderer,
}

/**
 * Notion page renderer
 *
 * A wrapper of react-notion-x/NotionRenderer with predefined `components` and `mapPageUrl`
 *
 * @param props - Anything that react-notion-x/NotionRenderer supports
 */
export default function NotionRenderer (props) {
  if (props.recordMap) {
    // Prevent page properties from being rendered
    for (const it of Object.values(props.recordMap.collection)[0]?.value?.format?.property_visibility || []) {
      it.visibility = 'hide'
    }
    for (const { value: block } of Object.values(props.recordMap.block)) {
      switch (block?.type) {
        // Mark block types to be custom rendered by appending a suffix
        case 'toggle':
        case 'bulleted_list':
        case 'numbered_list':
        case 'quote':
          block.type += '_osmium'
          break
        case 'external_object_instance':
          convertToBookmark(block)
          break
      }
    }
    // Filled while images are being rendered. See `mapImageUrl`
    props.recordMap.preview_images ??= {}
  }

  const { slugMap } = useData()
  const mapPageUrl = id => {
    return slugMap[id] || 'https://notion.so/' + id.replaceAll('-', '')
  }

  // The renderer looks for the size of an image in the record of its preview, by the URL we return here
  const mapImageUrl = (url, block) => {
    const src = defaultMapImageUrl(url, block)
    const { block_width: width, block_aspect_ratio: ratio } = block?.format ?? {}
    if (block?.type === 'image' && width && ratio) {
      props.recordMap.preview_images[src] = {
        originalWidth: width,
        originalHeight: Math.round(width * ratio),
      }
    }
    return src
  }

  return (
    <Renderer
      components={components}
      mapPageUrl={mapPageUrl}
      mapImageUrl={mapImageUrl}
      previewImages
      forceCustomImages
      {...props}
    />
  )
}

/**
 * An image which takes up its space before it's loaded, so the content below doesn't move
 */
function NotionImage ({ src, alt, className, style, width, height, onLoad }) {
  const image = useRef(null)
  const [isBroken, setIsBroken] = useState(false)

  useEffect(() => {
    // All it does is making the image zoomable, so there is no need to wait
    onLoad({ target: image.current })
    // It may have failed before we were able to listen
    if (image.current.complete && !image.current.naturalWidth) setIsBroken(true)
  }, [onLoad])

  return (
    // Notion has already optimized the image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={image}
      src={src}
      alt={alt}
      className={className}
      style={style}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      data-broken={isBroken || undefined}
      onError={() => setIsBroken(true)}
    />
  )
}

/**
 * GitHub is the only integration that can be rendered. Show others as a link instead of leaving them out
 */
function convertToBookmark (block) {
  const { domain, original_url: url, attributes } = block.format ?? {}
  if (!url || domain === 'github.com') return

  const title = attributes?.find(it => it.id === 'title')?.values?.[0]
  block.type = 'bookmark'
  block.properties = {
    title: [[typeof title === 'string' ? title : url]],
    link: [[url]],
  }
}
