import * as React from 'react'

/**
 * Props that let a box scrolled only by a pointer take focus for the arrow keys, while it overflows. It becomes a
 * region, and regions on one page need different names, so it is named for the heading above it.
 */
export function useScrollRegion(ref: React.RefObject<HTMLElement | null>, noun: string, kind: string) {
  const [label, setLabel] = React.useState<string | null>(null)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () =>
      setLabel(
        node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight ? nameFor(node, noun, kind) : null,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    if (node.firstElementChild) observer.observe(node.firstElementChild)
    return () => observer.disconnect()
  }, [ref, noun, kind])
  return label ? ({ 'aria-label': label, role: 'region', tabIndex: 0 } as const) : null
}

function nameFor(node: HTMLElement, noun: string, kind: string) {
  let before = 0
  for (let level: HTMLElement | null = node; level && level.tagName !== 'ARTICLE'; level = level.parentElement) {
    for (let sibling = level.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
      if (/^H[1-6]$/.test(sibling.tagName)) {
        return `${sibling.textContent?.trim()} ${noun}${before ? ` ${before + 1}` : ''}`
      }
      before += sibling.matches(kind) ? 1 : sibling.querySelectorAll(kind).length
    }
  }
  return noun.charAt(0).toUpperCase() + noun.slice(1)
}
