import { useEffect, useRef } from 'react'

import css from './styles.module.scss'
import { fitTittles } from './tittle'

// A run of characters containing at least one i or j. Neither spaces nor CJK characters can be a part of it
const RE_DOTTED_WORD = /([^\s\u2e80-\uffff]*[ij][^\s\u2e80-\uffff]*)/

type Props = {
  text: string
  /** Leave the first letter dotless */
  isFirstDotMissing?: boolean
}

/**
 * Give the dots of i's and j's their own color
 *
 * Each letter is rendered twice, with one having everything but the dot cut away, and one the opposite. Only the
 * latter is a pseudo element, so the text can still be selected, copied and indexed as usual.
 */
export default function DottedText ({ text, isFirstDotMissing = false }: Props) {
  const root = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    // The position of the dots depends on the font
    document.fonts.ready.then(() => {
      if (root.current) fitTittles(root.current)
    })
  }, [text])

  let isDotMissing = isFirstDotMissing

  function renderWord (word: string) {
    return word.split(/([ij])/).map((part, idx) => {
      if (idx % 2 === 0) return part

      const dot = !isDotMissing && <span data-char={part} className={css.dot}/>
      isDotMissing = false
      return (
        <span key={idx} data-char={part} className={css.tittle}>
          <span className={css.stem}>{part}</span>
          {dot}
        </span>
      )
    })
  }

  return (
    <span ref={root}>
      {text.split(RE_DOTTED_WORD).map((part, idx) => (
        idx % 2 === 0
          ? part
          : <span key={idx} className={css.word}>{renderWord(part)}</span>
      ))}
    </span>
  )
}
