import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

const LocaleContext = createContext<Osmium.LocaleData | undefined>(undefined)

type Props = {
  value: Osmium.LocaleData
  children: ReactNode
}

export function LocaleProvider ({ value, children }: Props) {
  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = () => useContext(LocaleContext)!
