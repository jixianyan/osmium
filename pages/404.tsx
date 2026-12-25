import { useLocale } from '@/contexts/locale'
import RunawayTitle from '@/components/dotted-title/runaway-title'

export default function Page404 () {
  const locale = useLocale()

  return (
    <div className="py-24 text-center">
      <p className="mb-6 text-xl text-muted">404</p>
      <RunawayTitle text={locale.PAGE.ERROR_404.MESSAGE}/>
    </div>
  )
}
