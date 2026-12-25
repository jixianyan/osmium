import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import cn from 'classnames'

import css from './styles.module.scss'
import DottedText from './dotted-text'
import Rig from './rig'

// Once is enough, unless the page gets reloaded
let isPlayed = false

type Props = {
  text: string
  className?: string
}

/**
 * A large title whose i's get their dots from a hook
 *
 * The hook comes from the top of the closest positioned ancestor. Knock a dot off by clicking the letter to see it
 * again.
 */
export default forwardRef<HTMLHeadingElement, Props>(function HookedTitle ({ text, className }, ref) {
  const root = useRef<HTMLHeadingElement>(null)
  useImperativeHandle(ref, () => root.current!, [])

  const rig = useRef<Rig>()
  // From now on the attribute belongs to the rig, so React shouldn't see it changing
  const [initialDots] = useState(isPlayed ? undefined : 'pending')

  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return

    const title = root.current!
    let isUnmounted = false

    // Don't start until someone is watching
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      visibility.disconnect()
      isPlayed = true
      rig.current!.play()
    }, { threshold: 0.5 })

    if (!isPlayed) title.dataset.dots = 'delivering'

    // The hook has to know where the dots are, which depends on the font
    Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 3000)),
    ]).then(() => {
      if (isUnmounted) return
      rig.current = new Rig(title)
      if (!isPlayed) visibility.observe(title)
    })

    return () => {
      isUnmounted = true
      visibility.disconnect()
      rig.current?.finish()
      rig.current = undefined
    }
  }, [text])

  function knock (ev: MouseEvent) {
    const letter = (ev.target as Element).closest<HTMLElement>('.' + css.tittle)
    if (!letter) return
    const { left, width } = letter.getBoundingClientRect()
    rig.current?.knock(letter, ev.clientX < left + width / 2 ? 1 : -1)
  }

  return (
    <h1
      ref={root}
      aria-label={text}
      data-dots={initialDots}
      className={cn(css.hooked_title, className)}
      style={{ '--title-width': estimateWidth(text) } as CSSProperties}
      onClick={knock}
    >
      <span aria-hidden="true">
        <DottedText text={text}/>
      </span>
      <span aria-hidden="true" data-part="area" className={css.rig}>
        <svg viewBox="0 0 100 100">
          {/* The ring goes through the hook, so half of it is behind */}
          <path data-part="ring" className={css.ring} d="M0 -3.5A3 7.5 0 0 1 0 11.5"/>
          <path data-part="cable" className={css.cable}/>
          <g data-part="hook">
            <rect x="-5" y="-40" width="10" height="13" rx="4"/>
            <path d="M0 -29V-20C0 -15.5 6.8 -14 6.8 -6.8A6.8 6.8 0 0 1 -6.8 -6.8V-8.4"/>
          </g>
          <path data-part="ring" className={css.ring} d="M0 -3.5A3 7.5 0 0 0 0 11.5"/>
        </svg>
        <span data-part="load" className={css.dot}/>
      </span>
    </h1>
  )
})

/**
 * Roughly calculate how wide a text is in `em`, so the title is able to fill the line without measuring it first
 *
 * The numbers are based on Comic Sans, which is wider than most fonts.
 */
function estimateWidth (text: string) {
  let width = 0
  for (const char of text) {
    switch (true) {
      case /[\u2e80-\uffff]/.test(char): width += 1; break
      case /[mwMW@]/.test(char): width += 0.9; break
      case /[A-Z]/.test(char): width += 0.7; break
      case /[ijl]/.test(char): width += 0.28; break
      case /[\s.,:;!'’]/.test(char): width += 0.44; break
      default: width += 0.56
    }
  }
  return Math.max(width, 1).toFixed(2)
}
