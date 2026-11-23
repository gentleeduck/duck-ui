import { useCallbackRef } from './use-callback-ref'
import { useLayoutEffect } from './use-layout-effect'

/** Calls `onResize` with the element each time it resizes, with no re-render, so a size can be written straight onto a node. */
export function useResizeObserver(element: HTMLElement | null, onResize: (element: HTMLElement) => void) {
  const handleResize = useCallbackRef(onResize)
  useLayoutEffect(() => {
    if (!element) return
    let rAF = 0
    let reported = false
    // The first report arrives before the first paint, so it is acted on at once and nothing is painted unmeasured.
    // Later ones are coalesced into a frame to dodge "ResizeObserver loop completed with undelivered
    // notifications". https://github.com/WICG/resize-observer/issues/38
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(rAF)
      if (reported) rAF = window.requestAnimationFrame(() => handleResize(element))
      else {
        reported = true
        handleResize(element)
      }
    })
    resizeObserver.observe(element)
    return () => {
      window.cancelAnimationFrame(rAF)
      resizeObserver.unobserve(element)
    }
  }, [element, handleResize])
}
