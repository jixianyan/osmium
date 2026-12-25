import { createContext, useContext, useEffect, useState } from 'react'

const HeadingContext = createContext<(el: HTMLElement | null) => void>(() => {})

export const HeadingProvider = HeadingContext.Provider

/**
 * Get a ref for the main heading of the page. Once the heading is scrolled out of view, the header takes over its job
 */
export const useHeadingRef = () => useContext(HeadingContext)

/**
 * Find out if an element is above the visible part of the page, i.e. behind the header or even higher
 */
export function useIsAbove (el: HTMLElement | null): boolean {
  const [isAbove, setIsAbove] = useState(false)

  useEffect(() => {
    if (!el) return setIsAbove(false)

    const headerHeight = getComputedStyle(document.documentElement).getPropertyValue('--header-height')
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect }]) => setIsAbove(!isIntersecting && boundingClientRect.top < 0),
      { rootMargin: `-${toPixels(headerHeight)}px 0px 0px` },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [el])

  return isAbove
}

// IntersectionObserver only accepts pixels and percentages
function toPixels (rem: string) {
  return parseFloat(rem) * parseFloat(getComputedStyle(document.documentElement).fontSize)
}
