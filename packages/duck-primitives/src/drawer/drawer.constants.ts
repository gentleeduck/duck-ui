// vaul's timing and thresholds, kept so the drawer moves the way people already know.
export const DRAWER_DURATION_MS = 500
export const DRAWER_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'
export const DRAWER_TRANSITION = `transform ${DRAWER_DURATION_MS}ms ${DRAWER_EASE}`
export const OVERLAY_TRANSITION = `opacity ${DRAWER_DURATION_MS}ms ${DRAWER_EASE}`

/** ms. The shortest and longest a drawer let go of to close takes to leave. */
export const LET_GO_EXIT_MS = { max: 200, min: 150 }

/** px per ms. A release faster than this closes, or moves one snap point. */
export const VELOCITY_THRESHOLD = 0.4
/** px per ms. A release faster than this jumps straight to the first or last snap point. */
export const SNAP_JUMP_VELOCITY = 2
/** A fast release moves one snap point only while it covered less than this share of the screen. */
export const SNAP_STEP_LIMIT = 0.4
/** The share of the drawer a slow release has to cover to close it. */
export const CLOSE_THRESHOLD = 0.25
/** ms after a scroll inside the drawer during which a drag scrolls rather than moves the drawer. */
export const SCROLL_LOCK_TIMEOUT = 100
/** ms after opening, or reaching the last snap point, during which a drag scrolls rather than moves the drawer. */
export const OPEN_SCROLL_GRACE_MS = 500
/** px a pointer moves before a drag picks its axis: a finger wobbles more than a mouse. */
export const SWIPE_START_THRESHOLD = { mouse: 2, touch: 10 }

export const BORDER_RADIUS = 8
export const NESTED_DISPLACEMENT = 16
export const WINDOW_TOP_OFFSET = 26
/** px of `visualViewport` change that counts as the on-screen keyboard opening or closing, not a toolbar settling. */
export const KEYBOARD_CHANGE_THRESHOLD = 60

export const LONG_HANDLE_PRESS_MS = 250
export const DOUBLE_TAP_MS = 120

// vaul's and shadcn's wrapper attributes still count, so an app moving over keeps its scaled background.
export const WRAPPER_SELECTOR = '[data-drawer-wrapper], [data-vaul-drawer-wrapper], [vaul-drawer-wrapper]'
export const NO_DRAG_SELECTOR =
  '[data-drawer-no-drag], [data-vaul-no-drag], input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="slider"]'
