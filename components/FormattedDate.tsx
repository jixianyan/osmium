import { useConfig } from '@/contexts/config'

type Props = {
  date: number
  /** Omit the year, for places where it's already known */
  short?: boolean
  className?: string
}

export default function FormattedDate ({ date, short = false, className }: Props) {
  const { lang, timezone } = useConfig()

  // Always use the site's timezone. Otherwise, the date depends on where the code runs
  const text = new Intl.DateTimeFormat(lang, {
    ...short ? { month: 'short', day: 'numeric' } : { dateStyle: 'medium' },
    timeZone: timezone || undefined,
  }).format(date)

  return <time dateTime={new Date(date).toISOString()} className={className}>{text}</time>
}
