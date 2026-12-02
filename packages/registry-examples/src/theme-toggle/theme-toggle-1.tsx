'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import React from 'react'

export default function ThemeToggle1() {
  const { setTheme, resolvedTheme } = useTheme()

  const toggleTheme = React.useCallback(() => {
    const color = resolvedTheme === 'dark' ? 'light' : 'dark'
    setTheme(color)
  }, [resolvedTheme, setTheme])

  return (
    <Button
      aria-label="toggle theme"
      className="group/toggle"
      icon={
        <>
          <SunIcon aria-hidden="true" className="hidden [html.dark_&]:block" />
          <MoonIcon aria-hidden="true" className="hidden [html.light_&]:block" />
        </>
      }
      onClick={toggleTheme}
      size={'icon'}
      variant="ghost"
    />
  )
}
