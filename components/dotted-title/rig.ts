import css from './styles.module.scss'
import { fitTittles } from './tittle'
import type { Tittle } from './tittle'

/*
 * Lengths are in `em` of the title and relative to the area where the hook works. Durations are in seconds.
 */

/** The cable hangs from somewhere above the area, which can't be seen */
const PIVOT = -1.5
/** Distance between the hook and the dot, which is taken by the ring */
const RING = 0.11
/** How much lower the top of a dot gets when it hits the letter */
const SQUASH = 0.04

const DURATION = {
  // The entrance should be a bit slower to get noticed
  enter: 0.85,
  lower: 0.52,
  land: 0.08,
  unhook: 0.16,
  raise: 0.28,
}

type Tween = {
  start: number
  duration: number
  onUpdate: (progress: number) => void
  onEnd: () => void
}

/**
 * A little crane bringing the dots to the i's
 */
export default class Rig {
  private readonly area: HTMLElement
  private readonly cable: SVGPathElement
  private readonly hook: SVGGElement
  private readonly rings: SVGPathElement[]
  private readonly load: HTMLElement

  private readonly tittles: Tittle[]
  /** The ones waiting for a dot */
  private readonly queue: Tittle[] = []

  // The upper end of the cable moves horizontally, dragging the hook along
  private x = 0
  private lastX = 0
  private destination?: Tittle
  private length = 0
  // Horizontal position and speed of the hook if the cable had an infinite length
  private hookX = 0
  private hookSpeed = 0
  /** How hard the hook tries not to swing: from 0 (freely) to 1 (rigidly) */
  private steadiness = 0
  /** The dot on the hook, or the one it has just let go */
  private carrying?: Tittle
  private released?: { x: number, y: number, drop: number, scale: number }

  private isRunning = false
  private frame = 0
  private lastTime = 0
  private now = 0
  private readonly tweens = new Set<Tween>()

  private width = 0
  // The letters move when the width changes, which makes the hook miss
  private readonly resizeObserver = new ResizeObserver(([entry]) => {
    if (this.isRunning && Math.abs(entry.contentRect.width - this.width) > 1) this.finish()
  })

  constructor (private readonly title: HTMLElement) {
    const find = <E extends Element>(part: string) => title.querySelectorAll<E>(`[data-part=${part}]`)
    this.area = find<HTMLElement>('area')[0]
    this.cable = find<SVGPathElement>('cable')[0]
    this.hook = find<SVGGElement>('hook')[0]
    this.rings = [...find<SVGPathElement>('ring')]
    this.load = find<HTMLElement>('load')[0]

    this.tittles = fitTittles(title)
  }

  /**
   * Bring all the dots
   */
  play () {
    this.deliver(...this.tittles)
  }

  /**
   * Knock the dot off a letter. The hook will come and bring a new one
   *
   * @param el        - The letter
   * @param direction - Where the dot flies to: -1 for left, 1 for right
   */
  knock (el: HTMLElement, direction: number) {
    const tittle = this.tittles.find(it => it.el === el)
    if (!tittle || this.queue.includes(tittle)) return

    const dot = el.querySelector<HTMLElement>('.' + css.dot)!
    const { left, top } = dot.getBoundingClientRect()
    const flyingDot = dot.cloneNode() as HTMLElement
    flyingDot.classList.add(css.flying)
    flyingDot.style.cssText = `${el.style.cssText}; left: ${left}px; top: ${top}px`
    this.title.append(flyingDot)

    // Hop aside, then fall off the screen
    const GRAVITY = 34
    const SPEED_X = direction * (2 + Math.random() * 2)
    const SPEED_Y = -5 - Math.random() * 3
    const distance = (window.innerHeight - top) / this.fontSize + 1
    const duration = (-SPEED_Y + Math.sqrt(SPEED_Y ** 2 + 2 * GRAVITY * distance)) / GRAVITY
    const keyframes = Array.from({ length: 31 }, (_, idx) => {
      const t = idx / 30 * duration
      return { transform: `translate(${SPEED_X * t}em, ${SPEED_Y * t + GRAVITY * t ** 2 / 2}em)` }
    })
    flyingDot.animate(keyframes, { duration: duration * 1000 }).onfinish = () => flyingDot.remove()

    this.deliver(tittle)
  }

  /**
   * Skip the remaining part of the animation
   */
  finish () {
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.tweens.clear()
    this.queue.length = 0
    this.destination = undefined
    this.carrying = undefined
    this.released = undefined
    this.isRunning = false
    delete this.title.dataset.dots
    delete this.area.dataset.active
  }

  private deliver (...tittles: Tittle[]) {
    // Dots are hidden unless they have been delivered
    if (!this.isRunning) {
      this.title.dataset.dots = 'delivering'
      for (const { el } of this.tittles) {
        el.dataset.dotted = 'true'
      }
    }
    for (const { el } of tittles) {
      delete el.dataset.dotted
    }

    this.queue.push(...tittles)
    if (!this.isRunning) this.run()
  }

  private async run () {
    if (!this.queue.length) return this.finish()

    this.isRunning = true
    this.width = this.area.clientWidth
    this.resizeObserver.observe(this.area)

    // Swing into the area from the right
    this.x = this.lastX = this.locate(this.queue[0]).x + 0.6
    this.hookX = this.x + 0.35
    this.hookSpeed = 0
    this.length = this.getHiddenLength(this.queue[0])
    this.moveTo(this.queue[0], 0.55)

    // Put everything in place before showing it
    this.carry(this.queue[0])
    this.render()
    this.area.dataset.active = 'true'

    this.lastTime = performance.now()
    this.frame = requestAnimationFrame(this.tick)

    for (let isFirst = true; this.queue.length; isFirst = false) {
      const tittle = this.queue[0]
      const { x, y } = this.locate(tittle)
      const lengthAtTop = this.getHiddenLength(tittle)
      const lengthAtBottom = y - tittle.r - RING - PIVOT

      // This one could have been added at the last moment
      if (this.destination !== tittle) this.moveTo(tittle, DURATION.lower * 0.62)
      this.carry(tittle)
      await this.tween(isFirst ? DURATION.enter : DURATION.lower, p => {
        this.length = lerp(lengthAtTop, lengthAtBottom, 1 - (1 - p) ** 2.6)
        this.steadiness = p
      })

      this.release()
      await this.tween(DURATION.land, p => {
        this.length = lengthAtBottom + SQUASH * p
        this.released!.drop = SQUASH * p
      })

      // Loosen the ring, then get out of it. The opening of the hook is on the left
      await this.tween(DURATION.unhook, p => {
        this.x = x + 0.16 * easeInOut(p)
        this.length = lengthAtBottom + SQUASH + 0.045 * Math.sin(p * Math.PI)
        this.released!.scale = 1 - p
      })
      this.released = undefined

      this.queue.shift()
      if (this.queue.length) {
        // Set off before the hook is completely raised, and arrive before it is completely lowered
        this.moveTo(this.queue[0], DURATION.raise * 0.65 + DURATION.lower * 0.62, DURATION.raise * 0.35)
      }
      this.steadiness = 0
      const start = this.length
      await this.tween(DURATION.raise, p => {
        this.length = lerp(start, lengthAtTop, easeInOut(p))
      })
    }

    this.finish()
  }

  /* Actions */

  private moveTo (tittle: Tittle, duration: number, delay = 0) {
    this.destination = tittle
    const start = this.x
    const { x } = this.locate(tittle)
    this.tween(duration, p => {
      this.x = lerp(start, x, easeInOut(p))
    }, delay)
  }

  private carry (tittle: Tittle) {
    this.carrying = tittle
    this.load.dataset.char = tittle.char
    this.load.style.setProperty('--cut', tittle.cut + 'em')
    this.load.style.transformOrigin = `${tittle.x}em ${tittle.y - tittle.r - RING}em`
  }

  private release () {
    const { el } = this.carrying!
    this.carrying = undefined
    const { x, y } = this.getHookPosition()
    this.released = { x, y, drop: 0, scale: 1 }
    el.dataset.dotted = 'true'

    // The dot bounces, and the letter feels its weight
    el.querySelector('.' + css.dot)!.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(0.01em) scale(1.18, 0.78)', offset: 0.2 },
        { transform: 'translateY(-0.012em) scale(0.93, 1.1)', offset: 0.5 },
        { transform: 'scale(1.04, 0.97)', offset: 0.78 },
        { transform: 'none' },
      ],
      { duration: DURATION.land * 5000, easing: 'ease-out' },
    )
    el.querySelector('.' + css.stem)!.animate(
      [
        { transform: 'none' },
        { transform: 'scaleY(0.93)', offset: 0.25 },
        { transform: 'scaleY(1.02)', offset: 0.6 },
        { transform: 'none' },
      ],
      { duration: 360, easing: 'ease-out' },
    )
  }

  /* Geometry */

  private get fontSize () {
    return parseFloat(getComputedStyle(this.title).fontSize)
  }

  private locate ({ el, x, y }: Tittle) {
    const { fontSize } = this
    const area = this.area.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    return {
      x: (box.left - area.left) / fontSize + x,
      y: (box.top - area.top) / fontSize + y,
    }
  }

  private getHiddenLength ({ r }: Tittle) {
    return -PIVOT - RING - r * 2 - 0.12
  }

  private getHookPosition () {
    // Make sure the hook is vertical when it arrives
    const offset = (this.hookX - this.x) * (1 - easeInOut(clamp((this.steadiness - 0.7) / 0.3)))
    const angle = Math.asin(clamp(offset / this.length, -0.5, 0.5))
    return {
      x: this.x + this.length * Math.sin(angle),
      y: PIVOT + this.length * Math.cos(angle),
      angle,
    }
  }

  /* Rendering */

  private tween (duration: number, onUpdate: Tween['onUpdate'], delay = 0): Promise<void> {
    return new Promise(resolve => {
      this.tweens.add({ start: this.now + delay, duration, onUpdate, onEnd: resolve })
    })
  }

  private readonly tick = (time: number) => {
    // Time stands still while the page is in background
    const dt = clamp((time - this.lastTime) / 1000, 0.001, 0.034)
    this.lastTime = time
    this.now += dt

    for (const tween of this.tweens) {
      const progress = (this.now - tween.start) / tween.duration
      if (progress < 0) continue
      tween.onUpdate(Math.min(progress, 1))
      if (progress >= 1) {
        this.tweens.delete(tween)
        tween.onEnd()
      }
    }

    this.swing(dt)
    this.render()
    this.frame = requestAnimationFrame(this.tick)
  }

  private swing (dt: number) {
    const speed = (this.x - this.lastX) / dt
    this.lastX = this.x

    if (this.steadiness === 1) {
      this.hookX = this.x
      this.hookSpeed = speed
      return
    }

    // The hook follows the cable like a pendulum, which gradually becomes critically damped
    const stiffness = lerp(80, 160, this.steadiness)
    const damping = lerp(3, 2 * Math.sqrt(stiffness), this.steadiness)

    const STEPS = 6
    for (let i = 0; i < STEPS; i++) {
      this.hookSpeed += (stiffness * (this.x - this.hookX) + damping * (speed - this.hookSpeed)) * dt / STEPS
      this.hookX += this.hookSpeed * dt / STEPS
    }
  }

  private render () {
    const { x, y, angle } = this.getHookPosition()
    const deg = -angle * 180 / Math.PI

    // 1em is 100 units in the SVG
    this.hook.setAttribute('transform', `translate(${x * 100} ${y * 100}) rotate(${deg})`)
    this.cable.setAttribute('d', `M${this.x * 100} ${PIVOT * 100}L${(x - 0.39 * Math.sin(angle)) * 100} ${(y - 0.39 * Math.cos(angle)) * 100}`)

    const { carrying, released } = this
    const ring = carrying
      ? `translate(${x * 100} ${y * 100}) rotate(${deg})`
      : released
        // Sink into the dot
        ? `translate(${released.x * 100} ${(released.y + released.drop + RING + 0.05 * (1 - released.scale)) * 100}) scale(${released.scale}) translate(0 ${-RING * 100})`
        : 'scale(0)'
    for (const el of this.rings) {
      el.setAttribute('transform', ring)
    }

    this.load.style.transform = carrying
      ? `translate(${x - carrying.x}em, ${y + RING + carrying.r - carrying.y}em) rotate(${deg}deg)`
      : 'scale(0)'
  }
}

function clamp (value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max)
}

function lerp (from: number, to: number, progress: number) {
  return from + (to - from) * progress
}

function easeInOut (progress: number) {
  return (1 - Math.cos(progress * Math.PI)) / 2
}
