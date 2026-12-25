import { FONTS_MONO, FONTS_SANS, FONTS_SANS_CJK, FONTS_SERIF } from '@/consts'

const isComic = (font: string = '') => /comic sans/i.test(font)

/**
 * Turn the `font` config into a complete font stack
 *
 * A custom font may not exist on every device (e.g. there is no Comic Sans on phones), so it always
 * needs something to fall back on.
 */
export function getFontFamily (font?: string): string {
  switch (true) {
    case font === 'sans-serif':
      return FONTS_SANS.join(',')
    case font === 'serif':
      return FONTS_SERIF.join(',')
    case isComic(font):
      // Comic Relief has the same metrics as Comic Sans, so the layout doesn't change along with the font
      return [font, '"Comic Relief"', ...FONTS_SANS_CJK].join(',')
    default:
      return [...font ? [font] : [], ...FONTS_SANS].join(',')
  }
}

/**
 * Get the font stack for code that goes well with the `font` config
 */
export function getMonoFontFamily (font?: string): string {
  return [...isComic(font) ? ['"Comic Mono"'] : [], ...FONTS_MONO].join(',')
}
