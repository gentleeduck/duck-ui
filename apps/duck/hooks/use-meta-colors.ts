import { useTheme } from 'next-themes'
import * as React from 'react'
import { siteConfig } from '~/config/site'

export function useMetaColor() {
  const { resolvedTheme } = useTheme()
  const metaThemeColors = siteConfig.metaThemeColors

  const metaColor = React.useMemo(() => {
    return resolvedTheme !== 'dark' ? metaThemeColors.light : metaThemeColors.dark
  }, [resolvedTheme])

  // The page ships one per colour scheme, and a theme picked against the system's has to override both.
  const setMetaColor = React.useCallback((color: string) => {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute('content', color)
  }, [])

  return {
    metaColor,
    setMetaColor,
  }
}
