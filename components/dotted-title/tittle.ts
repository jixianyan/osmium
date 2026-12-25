import css from './styles.module.scss'

/**
 * The dot of an i or a j is called a tittle
 *
 * All values are in `em`, and relative to the top left corner of the letter's box.
 */
export type Tittle = {
  el: HTMLElement
  char: string
  /** The line between the dot and the stem */
  cut: number
  /** Center of the dot */
  x: number
  y: number
  /** Radius of the dot */
  r: number
}

type Metrics = Pick<Tittle, 'cut' | 'x' | 'y' | 'r'>

/**
 * Split every i and j inside of an element exactly between its dot and stem
 */
export function fitTittles (root: HTMLElement): Tittle[] {
  const tittles: Tittle[] = []

  for (const el of root.querySelectorAll<HTMLElement>('.' + css.tittle)) {
    const char = el.dataset.char!
    const metrics = measure(el, char)

    // The letter has no separate dot in this font, so leave it in one piece
    if (!metrics) {
      el.style.setProperty('--cut', '-1em')
      continue
    }

    el.style.setProperty('--cut', metrics.cut + 'em')
    el.style.setProperty('--dot-x', metrics.x + 'em')
    el.style.setProperty('--dot-y', metrics.y + 'em')
    tittles.push({ el, char, ...metrics })
  }

  return tittles
}

const cache = new Map<string, Metrics | undefined>()

/**
 * Fonts don't tell where the dot of a letter is, so draw the letter and look for it
 */
function measure (el: HTMLElement, char: string): Metrics | undefined {
  const { fontStyle, fontWeight, fontFamily, fontSize } = getComputedStyle(el)

  const key = [char, fontStyle, fontWeight, fontFamily].join()
  if (cache.has(key)) return cache.get(key)

  const SIZE = 200
  const WIDTH = SIZE * 1.5
  const HEIGHT = SIZE * 1.5
  const LEFT = SIZE * 0.5
  const BASELINE = SIZE * 1.1

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  ctx.font = `${fontStyle} ${fontWeight} ${SIZE}px ${fontFamily}`
  ctx.fillText(char, LEFT, BASELINE)
  const { data } = ctx.getImageData(0, 0, WIDTH, HEIGHT)

  // The leftmost and the rightmost pixel of a row
  function scan (y: number): [number, number] | undefined {
    let left = -1
    let right = -1
    for (let x = 0; x < WIDTH; x++) {
      if (data[(y * WIDTH + x) * 4 + 3] > 127) {
        if (left < 0) left = x
        right = x + 1
      }
    }
    return left < 0 ? undefined : [left, right]
  }

  // From top to bottom, there should be a dot, a gap, and a stem
  let y = 0
  while (y < BASELINE && !scan(y)) y++
  const top = y
  let left = WIDTH
  let right = 0
  for (let row; y < BASELINE && (row = scan(y)); y++) {
    left = Math.min(left, row[0])
    right = Math.max(right, row[1])
  }
  const bottom = y
  while (y < BASELINE && !scan(y)) y++
  const stem = y

  let metrics: Metrics | undefined
  if (stem < BASELINE) {
    // Find out where the baseline is in the actual box
    const probe = document.createElement('span')
    probe.style.display = 'inline-block'
    el.append(probe)
    const baseline = (probe.getBoundingClientRect().bottom - el.getBoundingClientRect().top) / parseFloat(fontSize)
    probe.remove()

    const toBoxY = (y: number) => baseline + (y - BASELINE) / SIZE
    metrics = {
      cut: toBoxY((bottom + stem) / 2),
      x: ((left + right) / 2 - LEFT) / SIZE,
      y: toBoxY((top + bottom) / 2),
      r: (right - left + bottom - top) / 4 / SIZE,
    }
  }

  // The result isn't reliable if the font is still on its way
  if (document.fonts.status === 'loaded') cache.set(key, metrics)
  return metrics
}
