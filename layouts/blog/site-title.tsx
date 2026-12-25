import { useRouter } from 'next/router'
import Link from 'next/link'
import Image from 'next/image'
import { joinURL } from 'ufo'
import cn from 'classnames'

import css from './styles.module.scss'
import { useConfig } from '@/contexts/config'
import { useLocale } from '@/contexts/locale'
import DottedText from '@/components/dotted-title/dotted-text'

type Props = {
  pageTitle?: string
  visibleTitle?: 'site' | 'page'
}

export default function SiteTitle ({ pageTitle, visibleTitle }: Props) {
  // Not `asPath`, which can be something else for the home page: `/?foo=bar` in a browser, or `/index` on Vercel
  const { pathname } = useRouter()
  const config = useConfig()
  const locale = useLocale()

  return (
    <Link href="/" aria-label={config.title} className={css.site_title}>
      {config.logo && (
        <Image
          src={joinURL(config.path, config.logo)}
          alt=""
          width={32}
          height={32}
          className={cn(css.site_logo, config.logoIsDark && css.is_dark)}
        />
      )}
      <span aria-hidden="true" data-visible={visibleTitle} className={css.site_title_text}>
        <span className={css.site_name}><DottedText text={config.title}/></span>
        {pageTitle && <span className={css.page_title}>{pageTitle}</span>}
        {pathname !== '/' && <span className={css.back_to_home}>← {locale.NAV.BACK_TO_HOME}</span>}
      </span>
    </Link>
  )
}
