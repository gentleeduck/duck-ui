import * as React from 'react'

const waiting = new Set<() => void>()
let drawing = 0
let asked = false

function startNext() {
  asked = false
  if (drawing > 0) return
  const [start] = waiting
  if (!start) return
  waiting.delete(start)
  start()
}

function ask() {
  if (asked || drawing > 0 || waiting.size === 0) return
  asked = true
  // Safari has no `requestIdleCallback`.
  const idle = () =>
    typeof requestIdleCallback === 'function'
      ? requestIdleCallback(startNext, { timeout: 1000 })
      : setTimeout(startNext, 16)
  if (document.readyState === 'complete') idle()
  else addEventListener('load', idle, { once: true })
}

/**
 * Whether an example renders. One near the screen renders at once. The rest wait for the page's load, then render one at
 * a time in the order they mounted, each once the browser is idle and nothing started before it is still drawing: a
 * transition outranks a Suspense retry, so one started early keeps the one on screen from drawing, and starting them all
 * at once commits them in one long task. `drawn` is called once the example shows.
 */
export function useExampleTurn(near: boolean) {
  const [turn, setTurn] = React.useState(false)
  const stage = React.useRef<'waiting' | 'drawing' | 'drawn'>('waiting')
  const shown = near || turn

  const drawn = React.useCallback(() => {
    if (stage.current === 'drawing') {
      drawing--
      ask()
    }
    stage.current = 'drawn'
  }, [])

  React.useEffect(() => {
    if (!shown) {
      const start = () => {
        stage.current = 'drawing'
        drawing++
        React.startTransition(() => setTurn(true))
      }
      waiting.add(start)
      ask()
      return () => {
        waiting.delete(start)
      }
    }
    // An example that drew in this commit already ran `drawn`, since a child's effect runs before its parent's.
    if (near && stage.current === 'waiting') {
      stage.current = 'drawing'
      drawing++
    }
  }, [near, shown])

  React.useEffect(() => drawn, [drawn])

  return { drawn, shown }
}
