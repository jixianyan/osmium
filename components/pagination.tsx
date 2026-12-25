import Link from 'next/link'

import { useLocale } from '@/contexts/locale'

type Props = {
  page: string | number
  showNext?: boolean
}

export default function Pagination ({ page, showNext }: Props) {
  const locale = useLocale()

  const currentPage = +page

  return (
    <nav className="flex justify-between mt-16 font-bold text-ink">
      {currentPage > 1 && (
        <Link href={`/page/${currentPage - 1}`} rel="prev" className="hover:text-dot transition-colors duration-100">
          ← {locale.PAGINATION.PREV}
        </Link>
      )}
      {showNext && (
        <Link href={`/page/${currentPage + 1}`} rel="next" className="ml-auto hover:text-dot transition-colors duration-100">
          {locale.PAGINATION.NEXT} →
        </Link>
      )}
    </nav>
  )
}
