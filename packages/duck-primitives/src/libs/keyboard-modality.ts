/** Whether the last input was a key rather than a pointer, kept while at least one `trackKeyboard` is mounted. */
export const isUsingKeyboardRef = { current: false }
let trackers = 0

function handlePointer() {
  isUsingKeyboardRef.current = false
}

function handleKeyDown() {
  isUsingKeyboardRef.current = true
  document.addEventListener('pointerdown', handlePointer, { capture: true, once: true })
  document.addEventListener('pointermove', handlePointer, { capture: true, once: true })
}

// One listener for every mounted root: a menubar or a table of row menus mounts a root per menu.
export function trackKeyboard() {
  if (trackers++ === 0) document.addEventListener('keydown', handleKeyDown, true)
  return () => {
    if (--trackers > 0) return
    document.removeEventListener('keydown', handleKeyDown, true)
    isUsingKeyboardRef.current = false
  }
}

/**
 * Focuses a trigger with its ring only after a key. A trigger the mouse opens keeps from taking focus, so the browser
 * takes any focus a script gives it afterwards as a keyboard's and rings it.
 */
export function focusTrigger(element: HTMLElement | null | undefined, options?: FocusOptions) {
  element?.focus({ ...options, focusVisible: isUsingKeyboardRef.current })
}
