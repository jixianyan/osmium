import cn from 'classnames'

import css from './styles.module.scss'
import SiteFooterText from '@/components/site-footer-text'
import SiteFooterVersion from '@/components/site-footer-version'

type Props = {
  fullWidth?: boolean
}

export default function Footer ({ fullWidth = false }: Props) {
  return (
    <footer className={cn(css.footer, css.column, fullWidth && css.full_width)}>
      <div>
        <SiteFooterText/>
        <SiteFooterVersion/>
      </div>
    </footer>
  )
}
