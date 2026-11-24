import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { freshDom, scrollable } from '../../__tests__/dom'
import { DRAWER_TRANSITION } from '../drawer.constants'
import type { IDrawer } from '../drawer.types'
import {
  content,
  drag,
  Harness,
  type IHarnessProps,
  layout,
  overlay,
  queryContent,
  settle,
  transformOf,
} from './harness'

freshDom()

// jsdom's window is 1024 by 768, so these rest at 576px, 384px and 0px from the bottom edge.
const POINTS = [0.25, 0.5, 1]

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function Snapping({ initial = POINTS[0], ...props }: IHarnessProps & { initial?: IDrawer.SnapPoint | null }) {
  const [active, setActive] = React.useState<IDrawer.SnapPoint | null>(initial ?? null)
  return (
    <>
      <output data-testid="active">{String(active)}</output>
      <Harness activeSnapPoint={active} setActiveSnapPoint={setActive} snapPoints={POINTS} {...props} />
    </>
  )
}

const active = () => screen.getByTestId('active').textContent

function openSnapping(props: React.ComponentProps<typeof Snapping> = {}) {
  render(<Snapping defaultOpen {...props} />)
  layout(content(), { height: 768, top: 0 })
  settle()
}

describe('snap points', () => {
  it('opens from off screen to its first snap point, with the overlay hidden below fadeFromIndex', () => {
    const writes: string[] = []
    const setProperty = CSSStyleDeclaration.prototype.setProperty
    vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(function (
      this: CSSStyleDeclaration,
      name,
      value,
      priority,
    ) {
      if (name === 'transform') writes.push(String(value))
      return setProperty.call(this, name, value, priority)
    })
    render(<Snapping />)

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(writes).toEqual(['translate3d(0, 100%, 0)', 'translate3d(0, 576px, 0)'])
    expect(content().style.transition).toBe(DRAWER_TRANSITION)
    expect(overlay().style.opacity).toBe('0')
    expect(content().dataset.snapPoints).toBe('')
    expect(overlay().dataset.overlayShown).toBeUndefined()
  })

  it('appears at its snap point without sliding when open from the start', () => {
    openSnapping()

    expect(transformOf(content())).toBe('translate3d(0, 576px, 0)')
    expect(content().style.transition).toBe('none')
  })

  it('slides in from a side by its own width', () => {
    const writes: string[] = []
    const setProperty = CSSStyleDeclaration.prototype.setProperty
    vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(function (
      this: CSSStyleDeclaration,
      name,
      value,
      priority,
    ) {
      if (name === 'transform') writes.push(String(value))
      return setProperty.call(this, name, value, priority)
    })
    render(<Snapping direction="left" />)

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(writes).toEqual(['translate3d(-100%, 0, 0)', 'translate3d(-768px, 0, 0)'])
  })

  it('moves to a snap point set from outside, and shows the overlay from fadeFromIndex', () => {
    function Outside() {
      const [point, setPoint] = React.useState<IDrawer.SnapPoint | null>(0.25)
      return (
        <>
          <button onClick={() => setPoint(1)} type="button">
            Expand
          </button>
          <Harness
            activeSnapPoint={point}
            defaultOpen
            fadeFromIndex={1}
            setActiveSnapPoint={setPoint}
            snapPoints={POINTS}
          />
        </>
      )
    }
    render(<Outside />)

    fireEvent.click(screen.getByText('Expand'))

    expect(transformOf(content())).toBe('translate3d(0, 0px, 0)')
    expect(overlay().style.opacity).toBe('1')
    expect(overlay().dataset.overlayShown).toBe('')
  })

  it('lands a slow drag on the nearest snap point and reports it', () => {
    openSnapping()

    drag(content(), 0, -200)

    expect(active()).toBe('0.5')
    expect(transformOf(content())).toBe('translate3d(0, 384px, 0)')
  })

  it('goes back to its snap point, and keeps it, after a drag that would close it, given open and no onOpenChange', () => {
    openSnapping({ initial: 0.5, open: true })

    drag(content(), 0, 200, { ms: 40 })
    act(() => vi.advanceTimersByTime(500))

    expect(queryContent()).not.toBeNull()
    expect(transformOf(content())).toBe('translate3d(0, 384px, 0)')
    expect(active()).toBe('0.5')
  })

  it('drags between snap points even over scrolled content', () => {
    openSnapping({ inside: <div data-testid="scroller">Rows</div> })
    const node = screen.getByTestId('scroller')
    scrollable(node)
    node.scrollTop = 30

    drag(node, 0, -200)

    expect(active()).toBe('0.5')
  })

  it('jumps a fast flick to the last snap point, or one at a time with snapToSequentialPoint', () => {
    openSnapping()

    drag(content(), 0, -100, { ms: 20 })

    expect(active()).toBe('1')

    act(() => vi.advanceTimersByTime(600))
    drag(content(), 0, 40, { ms: 10 })

    expect(queryContent()).toBeNull()
  })

  it('moves one snap point at a time with snapToSequentialPoint', () => {
    openSnapping({ snapToSequentialPoint: true })

    drag(content(), 0, -100, { ms: 20 })

    expect(active()).toBe('0.5')
  })

  it('closes from the first snap point and is back at it for the next opening', () => {
    openSnapping({ initial: 0.5 })

    drag(content(), 0, 500, { ms: 100 })

    expect(queryContent()).toBeNull()

    act(() => vi.advanceTimersByTime(500))

    expect(active()).toBe('0.25')
  })

  it('cannot be dragged below the first snap point while it cannot be dismissed (vaul #628)', () => {
    openSnapping({ dismissible: false })

    drag(content(), 0, 300, { ms: 40 })

    expect(queryContent()).not.toBeNull()
    expect(transformOf(content())).toBe('translate3d(0, 576px, 0)')
  })

  it('from a higher point, stops a drag that cannot dismiss at the first point and snaps back to it', () => {
    openSnapping({ dismissible: false, initial: 0.5 })

    drag(content(), 0, 400, { release: false })

    expect(transformOf(content())).toBe('translate3d(0, 576px, 0)')

    fireEvent.pointerUp(content(), { clientY: 400, pointerId: 1, pointerType: 'mouse' })

    expect(active()).toBe('0.25')
    expect(queryContent()).not.toBeNull()
  })

  it('stops at the last snap point when dragged past it', () => {
    openSnapping({ initial: 0.5 })

    drag(content(), 0, -500, { release: false })

    expect(transformOf(content())).toBe('translate3d(0, 0px, 0)')
  })

  it('fades the overlay across the step into fadeFromIndex, from either side', () => {
    openSnapping({ fadeFromIndex: 1, initial: 0.5 })

    drag(content(), 0, 96, { release: false, steps: 1 })

    expect(overlay().style.opacity).toBe('0.5')

    fireEvent.pointerUp(content(), { clientY: 96, pointerId: 1, pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(600))
  })

  it('fades the overlay in from the point below fadeFromIndex', () => {
    openSnapping({ fadeFromIndex: 1 })

    drag(content(), 0, -96, { release: false, steps: 1 })

    expect(overlay().style.opacity).toBe('0.5')
  })

  it('keeps the overlay as it is when dragging elsewhere', () => {
    openSnapping({ fadeFromIndex: 1, initial: 1 })
    const before = overlay().style.opacity

    drag(content(), 0, 96, { release: false, steps: 1 })

    expect(overlay().style.opacity).toBe(before)
  })

  it('lets the content scroll for half a second after reaching the last snap point', () => {
    openSnapping({ initial: 0.5 })
    drag(content(), 0, -400)

    expect(active()).toBe('1')

    drag(content(), 0, 300, { ms: 100, steps: 1 })

    expect(queryContent()).not.toBeNull()
  })

  it('measures its snap points against its container, and again when the window resizes', () => {
    const frame = document.body.appendChild(document.createElement('section'))
    layout(frame, { height: 400, top: 0 })
    render(<Snapping container={frame} defaultOpen />)

    expect(transformOf(content())).toBe('translate3d(0, 300px, 0)')

    layout(frame, { height: 800, top: 0 })
    act(() => window.dispatchEvent(new Event('resize')))

    expect(transformOf(content())).toBe('translate3d(0, 600px, 0)')
    frame.remove()
  })

  it('places nothing while its container has no size, or its snap point is not one of them', () => {
    const frame = document.body.appendChild(document.createElement('section'))
    layout(frame, { height: 0, top: 0, width: 0 })
    const { unmount } = render(<Snapping container={frame} defaultOpen />)

    expect(transformOf(content())).toBe('')
    unmount()

    render(<Snapping defaultOpen initial={0.75} />)

    expect(transformOf(content())).toBe('')
    frame.remove()
  })

  it('does not drag while its snap point is not one of them, or is null', () => {
    openSnapping({ initial: 0.75 })

    drag(content(), 0, -200)

    expect(content().dataset.dragging).toBeUndefined()
    expect(active()).toBe('0.75')
  })

  it('treats a null snap point as none', () => {
    openSnapping({ initial: null })

    expect(transformOf(content())).toBe('')
  })

  it('snaps along x from a side', () => {
    render(<Snapping defaultOpen direction="right" />)
    layout(content(), { height: 768, top: 0, width: 1024 })
    settle()

    drag(content(), 0, -300, { axis: 'x' })

    expect(active()).toBe('0.5')
  })

  it('holds fadeFromIndex inside its snap points', () => {
    const { unmount } = render(<Snapping defaultOpen fadeFromIndex={9} initial={1} />)

    expect(overlay().style.opacity).toBe('1')
    unmount()

    render(<Snapping defaultOpen fadeFromIndex={-3} />)

    expect(overlay().style.opacity).toBe('1')
  })

  it('moves between snap points left to itself, with no one listening', () => {
    render(<Harness defaultOpen snapPoints={POINTS} />)
    layout(content(), { height: 768, top: 0 })
    settle()

    drag(content(), 0, -200)

    expect(transformOf(content())).toBe('translate3d(0, 384px, 0)')
  })

  it('starts at the first snap point when left to itself', () => {
    render(<Harness defaultOpen snapPoints={POINTS} />)

    expect(transformOf(content())).toBe('translate3d(0, 576px, 0)')
  })
})

describe('DrawerHandle', () => {
  const handle = () => screen.getByTestId('handle')

  it('is hidden and inert without snap points', () => {
    render(<Harness defaultOpen handle={{}} />)

    expect(handle().getAttribute('aria-hidden')).toBe('true')
    expect(handle().getAttribute('role')).toBeNull()

    fireEvent.click(handle())
    fireEvent.keyDown(handle(), { key: 'Enter' })
    act(() => vi.advanceTimersByTime(200))

    expect(queryContent()).not.toBeNull()
  })

  it('is a named button with snap points, its name translatable', () => {
    openSnapping({ handle: {} })

    expect(screen.getByRole('button', { name: 'Resize Drawer' })).toBe(handle())
    expect(handle().tabIndex).toBe(0)
    expect(handle().querySelector('[data-slot="drawer-handle-hitarea"]')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('takes a name of its own', () => {
    openSnapping({ handle: { 'aria-label': 'Taille' } })

    expect(screen.getByRole('button', { name: 'Taille' })).toBe(handle())
  })

  it('moves to the next snap point on a tap, once a double tap is ruled out', () => {
    openSnapping({ handle: {} })

    fireEvent.click(handle())

    expect(active()).toBe('0.25')

    act(() => vi.advanceTimersByTime(120))

    expect(active()).toBe('0.5')
  })

  it('moves nothing on a double tap', () => {
    openSnapping({ handle: {} })

    fireEvent.click(handle())
    fireEvent.click(handle())
    act(() => vi.advanceTimersByTime(200))

    expect(active()).toBe('0.25')
  })

  it('moves nothing on a long press', () => {
    openSnapping({ handle: {} })

    fireEvent.pointerDown(handle(), { pointerId: 1 })
    act(() => vi.advanceTimersByTime(300))
    fireEvent.click(handle())
    act(() => vi.advanceTimersByTime(200))

    expect(active()).toBe('0.25')
  })

  it('forgets a long press the pointer cancelled', () => {
    openSnapping({ handle: {} })

    fireEvent.pointerDown(handle(), { pointerId: 1 })
    act(() => vi.advanceTimersByTime(100))
    fireEvent.pointerCancel(handle())
    act(() => vi.advanceTimersByTime(300))
    fireEvent.click(handle())
    act(() => vi.advanceTimersByTime(200))

    expect(active()).toBe('0.5')
  })

  it('moves on Enter and Space at once, and ignores other keys', () => {
    openSnapping({ handle: {} })

    fireEvent.keyDown(handle(), { key: 'Enter' })

    expect(active()).toBe('0.5')

    fireEvent.keyDown(handle(), { key: ' ' })

    expect(active()).toBe('1')

    fireEvent.keyDown(handle(), { key: 'a' })

    expect(active()).toBe('1')
  })

  it('closes from the last snap point, or starts over when it cannot be dismissed', () => {
    const { unmount } = render(<Snapping defaultOpen handle={{}} initial={1} />)

    fireEvent.keyDown(handle(), { key: 'Enter' })

    expect(queryContent()).toBeNull()
    unmount()

    render(<Snapping defaultOpen dismissible={false} handle={{}} initial={1} />)
    fireEvent.keyDown(handle(), { key: 'Enter' })

    expect(active()).toBe('0.25')
  })

  it('moves nothing with preventCycle, or while a drag is under way', () => {
    openSnapping({ handle: { preventCycle: true } })

    fireEvent.keyDown(handle(), { key: 'Enter' })

    expect(active()).toBe('0.25')
  })

  it('moves nothing while the drawer is being dragged', () => {
    openSnapping({ handle: {} })
    drag(content(), 0, -40, { release: false })

    fireEvent.keyDown(handle(), { key: 'Enter' })

    expect(content().dataset.dragging).toBe('')
    expect(transformOf(content())).not.toBe('translate3d(0, 384px, 0)')
  })

  it('passes a drag over it on to the drawer when the whole drawer drags', () => {
    openSnapping({ handle: {} })

    drag(handle(), 0, -200)

    expect(active()).toBe('0.5')
  })

  it('leaves no tap waiting once it unmounts', () => {
    const { unmount } = render(<Snapping defaultOpen handle={{}} />)
    fireEvent.pointerDown(handle(), { pointerId: 1 })
    fireEvent.click(handle())

    unmount()

    expect(() => act(() => vi.advanceTimersByTime(500))).not.toThrow()
  })
})
