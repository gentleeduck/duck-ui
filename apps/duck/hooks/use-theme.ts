import { useTheme as useNextTheme } from 'next-themes'
import * as React from 'react'

/**
 * next-themes, with every transition held for the frame the colours change in, so nothing fades from one mode to the
 * other. The provider's `disableTransitionOnChange` does the same, but on every load too, where restyling every element
 * twice cost a doc page a third of its blocking time.
 */
export function useTheme() {
  const theme = useNextTheme()
  const { setTheme: apply } = theme
  const setTheme = React.useCallback(
    (mode: string) => {
      const hold = document.createElement('style')
      hold.textContent = '*,*::before,*::after{transition:none!important}'
      document.head.append(hold)
      apply(mode)
      requestAnimationFrame(() => requestAnimationFrame(() => hold.remove()))
    },
    [apply],
  )
  return { ...theme, setTheme }
}
