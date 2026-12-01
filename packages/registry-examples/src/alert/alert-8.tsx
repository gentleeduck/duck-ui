'use client'

import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { Button } from '@gentleduck/registry-ui/button'
import { CircleCheckIcon, XIcon } from 'lucide-react'
import * as React from 'react'

export default function Alert8() {
  const [open, setOpen] = React.useState(true)
  const toggled = React.useRef(false)

  // The pressed button unmounts, so focus moves to the one that takes its place, but never on page load.
  const focusOnMount = React.useCallback((node: HTMLButtonElement | null) => {
    if (node && toggled.current) node.focus()
  }, [])

  function toggle(next: boolean) {
    toggled.current = true
    setOpen(next)
  }

  if (!open) {
    return (
      <Button onClick={() => toggle(true)} ref={focusOnMount} size="sm" variant="outline">
        Show the alert again
      </Button>
    )
  }

  return (
    <Alert className="max-w-xl pe-12" variant="success">
      <CircleCheckIcon aria-hidden="true" />
      <AlertTitle>Profile updated</AlertTitle>
      <AlertDescription>Your new name and photo are visible to your team.</AlertDescription>
      <Button
        aria-label="Dismiss"
        className="absolute end-2 top-2"
        onClick={() => toggle(false)}
        ref={focusOnMount}
        size="icon-sm"
        variant="ghost">
        <XIcon aria-hidden="true" />
      </Button>
    </Alert>
  )
}
