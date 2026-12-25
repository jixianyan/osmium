import Image from 'next/image'
import cn from 'classnames'

import { useConfig } from '@/contexts/config'

type Props = {
  className?: string
}

export default function UserAvatar ({ className }: Props) {
  const { emailHash } = useConfig()

  if (!emailHash) return null

  const src = `https://gravatar.com/avatar/${emailHash}`

  // The author's name is always next to it, so there's no need to repeat that in `alt`
  return (
    <Image src={src} alt="" width={24} height={24} className={cn('flex-none w-6 h-6 bg-soft rounded-full', className)}/>
  )
}
