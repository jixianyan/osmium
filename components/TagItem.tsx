import Link from 'next/link'

type Props = {
  tag: string
}

const TagItem = ({ tag }: Props) => (
  <Link
    href={`/tag/${encodeURIComponent(tag)}`}
    className="text-sm leading-7 text-muted hover:text-dot whitespace-nowrap transition-colors duration-100"
  >
    #{tag}
  </Link>
)

export default TagItem
