import { createElement, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { UseAnnouncer } from './use-announcer.types'

const DEBOUNCE_MS = 150

const HIDDEN_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  borderWidth: 0,
}

type Channel = ReturnType<typeof createChannel>

// The message is kept outside React state, so an announcement renders the live region alone, never the calendar
// holding it and its every day.
function createChannel() {
  let message = ''
  const listeners = new Set<() => void>()
  return {
    read: () => message,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    write(next: string) {
      message = next
      for (const listener of listeners) listener()
    },
  }
}

function LiveRegion({ channel }: { channel: Channel }) {
  const text = useSyncExternalStore(channel.subscribe, channel.read, channel.read)
  return createElement(
    'div',
    { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', 'aria-relevant': 'text', style: HIDDEN_STYLE },
    text,
  )
}

export function useAnnouncer(): UseAnnouncer.IAnnouncerReturn {
  const [channel] = useState(createChannel)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current)
    }
  }, [])

  const announce = useCallback(
    (next: string) => {
      if (timerRef.current !== null) clearTimeout(timerRef.current)

      channel.write('')

      timerRef.current = setTimeout(() => {
        timerRef.current = null
        channel.write(next)
      }, DEBOUNCE_MS)
    },
    [channel],
  )

  const AnnouncerPortal: React.FC = useCallback(() => createElement(LiveRegion, { channel }), [channel])

  return { announce, AnnouncerPortal }
}

export function buildMonthNavigationMessage(month: string, year: string): string {
  return `${month} ${year}`
}

export function buildDateSelectedMessage(date: string): string {
  return `${date} selected`
}

export function buildRangeSelectedMessage(from: string, to: string): string {
  return `Range: ${from} to ${to}`
}

export function buildDateDisabledMessage(date: string): string {
  return `${date} is unavailable`
}
