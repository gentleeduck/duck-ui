'use client'

import { type Event, trackEvent } from '@duck-docs/lib/events'
import { cn } from '@gentleduck/libs/cn'
import { Button, type ButtonProps } from '@gentleduck/registry-ui/button'
import { CheckIcon, Copy } from 'lucide-react'
import * as React from 'react'

const COPY_RESET_MS = 3000

// A page served over plain http from a network address, as the dev server is to a phone or another machine, has no
// Clipboard API. Selected text still copies there, and into the focused element's parent so a focus trap keeps it.
function copyBySelection(value: string) {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.style.cssText = 'position: fixed; top: 0; left: 0; opacity: 0; pointer-events: none'
  ;(focused?.parentElement ?? document.body).append(area)
  area.select()
  const copied = document.execCommand('copy')
  area.remove()
  focused?.focus()
  return copied
}

/** Copies `value`, and reports whether it did, so the button only says so when it is true. */
export async function copyToClipboardWithMeta(value: string, event?: Event) {
  const copied = navigator.clipboard
    ? await navigator.clipboard.writeText(value).then(
        () => true,
        () => false,
      )
    : copyBySelection(value)
  if (copied && event) trackEvent(event)
  return copied
}

export type ICopyButtonProps = ButtonProps & {
  value: string
  event?: Event['name']
}

export function CopyButton({ value, className, variant = 'ghost', event, ...props }: ICopyButtonProps) {
  const [hasCopied, setHasCopied] = React.useState(false)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <Button
      aria-label={hasCopied ? 'Copied' : 'Copy'}
      className={cn('size-7 rounded-sm shadow-none [&_svg]:size-3.5!', className)}
      icon={hasCopied ? <CheckIcon aria-hidden="true" /> : <Copy aria-hidden="true" />}
      onClick={async () => {
        const copied = await copyToClipboardWithMeta(
          value,
          event
            ? {
                name: event,
                properties: {
                  code: value,
                },
              }
            : undefined,
        )
        if (!copied) return
        setHasCopied(true)
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(() => setHasCopied(false), COPY_RESET_MS)
      }}
      size="icon"
      variant={variant}
      {...props}
    />
  )
}
