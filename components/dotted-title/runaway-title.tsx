import { useEffect, useRef } from 'react'
import cn from 'classnames'

import css from './styles.module.scss'
import DottedText from './dotted-text'
import { fitTittles } from './tittle'

type Props = {
  text: string
  className?: string
}

/**
 * A title whose first i has lost its dot, which rolls away and ends up as the period
 */
export default function RunawayTitle ({ text, className }: Props) {
  const root = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const title = root.current!
    let animation: Animation | undefined
    let isUnmounted = false

    document.fonts.ready.then(() => {
      delete title.dataset.dots
      if (!isUnmounted && document.documentElement.classList.contains('motion')) {
        animation = runAway(title)
      }
    })

    return () => {
      isUnmounted = true
      animation?.cancel()
    }
  }, [text])

  return (
    <h1 ref={root} aria-label={text} data-dots="pending" className={cn(css.runaway_title, className)}>
      <span aria-hidden="true">
        <DottedText text={text} isFirstDotMissing/>
        <span className={css.period}/>
      </span>
    </h1>
  )
}

function runAway (title: HTMLElement): Animation | undefined {
  const [tittle] = fitTittles(title)
  const period = title.querySelector<HTMLElement>('.' + css.period)!
  if (!tittle) return

  // Where the dot belongs, relative to where it ends up
  const fontSize = parseFloat(getComputedStyle(title).fontSize)
  const from = tittle.el.getBoundingClientRect()
  const to = period.getBoundingClientRect()
  const x = (from.left - to.left) / fontSize + tittle.x - tittle.r
  const y = (from.top - to.top) / fontSize + tittle.y - tittle.r

  // Hop off the letter, bounce on the ground until there is no energy left, and keep rolling
  const GRAVITY = 30
  const DURATION = 1.9
  const FPS = 60
  const keyframes = [{ transform: `translate(${x}em, ${y}em)` }]
  let height = y
  let speed = -3.6
  for (let frame = 1; frame <= DURATION * FPS; frame++) {
    speed += GRAVITY / FPS
    height += speed / FPS
    if (height > 0) {
      height = 0
      speed = Math.abs(speed) < 1 ? 0 : speed * -0.5
    }
    const remaining = (1 - frame / FPS / DURATION) ** 2
    keyframes.push({ transform: `translate(${x * remaining}em, ${height}em)` })
  }

  return period.animate(keyframes, { duration: DURATION * 1000, delay: 900, fill: 'backwards' })
}
