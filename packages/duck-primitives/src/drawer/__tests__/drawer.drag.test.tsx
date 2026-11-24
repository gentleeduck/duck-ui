import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { createPortal } from 'react-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { freshDom, scrollable } from '../../__tests__/dom'
import { DRAWER_TRANSITION, OVERLAY_TRANSITION } from '../drawer.constants'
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

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function openDrawer(props: IHarnessProps = {}, box?: Parameters<typeof layout>[1]) {
  const view = render(<Harness defaultOpen {...props} />)
  layout(content(), box)
  settle()
  return view
}

const pointer = (y: number, x = 0, pointerType = 'mouse') => ({ clientX: x, clientY: y, pointerId: 1, pointerType })

describe('dragging a drawer', () => {
  it('closes after a slow drag past a quarter of it, and tells onRelease it is closing', () => {
    const onOpenChange = vi.fn()
    const onRelease = vi.fn()
    openDrawer({ onOpenChange, onRelease })

    drag(content(), 0, 150)

    expect(onOpenChange.mock.calls).toEqual([[false]])
    expect(onRelease.mock.calls[0]?.[1]).toBe(false)
  })

  it('follows the pointer while it drags, without a transition, and marks itself dragging', () => {
    openDrawer()

    drag(content(), 0, 80, { release: false })

    expect(transformOf(content())).toBe('translate3d(0, 80px, 0)')
    expect(content().style.transition).toBe('none')
    expect(content().dataset.dragging).toBe('')
  })

  it('goes back with its transition after a short slow drag, and tells onRelease it stays', () => {
    const onRelease = vi.fn()
    openDrawer({ onRelease })

    drag(content(), 0, 50)

    expect(queryContent()).not.toBeNull()
    expect(transformOf(content())).toBe('translate3d(0, 0px, 0)')
    expect(content().style.transition).toBe(DRAWER_TRANSITION)
    expect([overlay().style.opacity, overlay().style.transition]).toEqual(['1', OVERLAY_TRANSITION])
    expect(onRelease.mock.calls[0]?.[1]).toBe(true)
    expect(content().dataset.dragging).toBeUndefined()
  })

  it('closes on a fast flick however short it is', () => {
    openDrawer()

    drag(content(), 0, 30, { ms: 40 })

    expect(queryContent()).toBeNull()
  })

  it('takes a larger closeThreshold before closing', () => {
    openDrawer({ closeThreshold: 0.5 })

    drag(content(), 0, 150)

    expect(queryContent()).not.toBeNull()
  })

  it('stretches toward its open edge with growing resistance, then springs back', () => {
    openDrawer()
    fireEvent.pointerDown(content(), pointer(100))
    fireEvent.pointerMove(content(), pointer(120))
    fireEvent.pointerMove(content(), pointer(40))
    const near = Number.parseFloat(transformOf(content()).split(', ')[1] ?? '')
    fireEvent.pointerMove(content(), pointer(-100))
    const far = Number.parseFloat(transformOf(content()).split(', ')[1] ?? '')
    fireEvent.pointerUp(content(), pointer(-100))

    expect(near).toBeLessThan(0)
    expect(far).toBeLessThan(near)
    expect(Math.abs(far)).toBeLessThan(200)
    expect(transformOf(content())).toBe('translate3d(0, 0px, 0)')
  })

  it('fades the overlay as it goes, and tells onDrag how far every move has gone (vaul #629)', () => {
    const onDrag = vi.fn()
    openDrawer({ onDrag })

    drag(content(), 0, 100, { release: false, steps: 2 })

    expect(onDrag.mock.calls.map(([, progress]) => progress)).toEqual([0.125, 0.25])
    expect(overlay().style.opacity).toBe('0.75')
  })

  it('slides along x from a side', () => {
    openDrawer({ direction: 'right' })

    drag(content(), 0, 150, { axis: 'x' })

    expect(queryContent()).toBeNull()
  })

  it('lets a drag that starts toward the open edge scroll instead', () => {
    openDrawer()

    drag(content(), 100, 20)

    expect(transformOf(content())).toBe('')
    expect(queryContent()).not.toBeNull()
  })

  it('starts nothing from a press that never moves', () => {
    const onRelease = vi.fn()
    openDrawer({ onRelease })

    fireEvent.pointerDown(content(), pointer(0))
    fireEvent.pointerUp(content(), pointer(0))

    expect(onRelease).not.toHaveBeenCalled()
  })

  it('ignores a release with no press, and a move with no press', () => {
    openDrawer()

    fireEvent.pointerMove(content(), pointer(200))
    fireEvent.pointerUp(content(), pointer(200))

    expect(transformOf(content())).toBe('')
  })

  it('never drags one that cannot be dismissed and has no snap points', () => {
    openDrawer({ dismissible: false })

    drag(content(), 0, 200)

    expect(transformOf(content())).toBe('')
  })

  it.each([
    ['a field', <input aria-label="Name" key="field" />, 'textbox'],
    ['a slider', <div aria-label="Volume" aria-valuenow={1} key="slider" role="slider" tabIndex={0} />, 'slider'],
    [
      'a marked element',
      <button data-drawer-no-drag="" key="marked" type="button">
        Marked
      </button>,
      'button',
    ],
  ] as const)('never starts from %s, which keeps its own gesture (vaul #391, #293)', (_, inside, role) => {
    openDrawer({ inside })
    const target = screen.getAllByRole(role).find((element) => element.textContent !== 'Close') as HTMLElement

    drag(target, 0, 200)

    expect(queryContent()).not.toBeNull()
    expect(transformOf(content())).toBe('')
  })

  it('ignores a press from a portalled child, which React bubbles through the drawer (vaul #482)', () => {
    function Portalled() {
      return createPortal(<div data-testid="portalled">Menu</div>, document.body)
    }
    openDrawer({ inside: <Portalled /> })

    drag(screen.getByTestId('portalled'), 0, 200)

    expect(queryContent()).not.toBeNull()
  })

  it('needs a longer first move from a finger to pick its axis', () => {
    openDrawer()
    fireEvent.pointerDown(content(), pointer(0, 0, 'touch'))
    fireEvent.pointerMove(content(), pointer(3, 6, 'touch'))

    expect(transformOf(content())).toBe('')

    fireEvent.pointerMove(content(), pointer(40, 6, 'touch'))

    expect(transformOf(content())).toBe('translate3d(0, 40px, 0)')
  })

  it('waits half a second after opening, while its content may still scroll', () => {
    render(<Harness defaultOpen />)
    layout(content())

    drag(content(), 0, 200, { ms: 200, steps: 2 })

    expect(queryContent()).not.toBeNull()
  })

  it('keeps out of the way of selected text', () => {
    openDrawer()
    const range = document.createRange()
    range.selectNodeContents(screen.getByText('Title'))
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)

    expect(window.getSelection()?.toString()).toBe('Title')

    drag(content(), 0, 200)

    expect(queryContent()).not.toBeNull()
    window.getSelection()?.removeAllRanges()
  })

  it('stops before a field it reaches when the drag never started', () => {
    openDrawer({ inside: <input aria-label="Name" /> })
    fireEvent.pointerDown(content(), pointer(0))

    fireEvent.pointerMove(screen.getByRole('textbox', { name: 'Name' }), pointer(80))

    expect(content().dataset.dragging).toBeUndefined()
  })

  describe('over scrolled content', () => {
    function scroller() {
      const node = screen.getByTestId('scroller')
      scrollable(node)
      return node
    }

    it('scrolls until the content is back at its top, then drags', () => {
      openDrawer({ inside: <div data-testid="scroller">Rows</div> })
      const node = scroller()
      node.scrollTop = 20

      drag(node, 0, 200)

      expect(queryContent()).not.toBeNull()
      expect(transformOf(content())).toBe('')

      node.scrollTop = 0
      act(() => vi.advanceTimersByTime(200))
      drag(node, 0, 200)

      expect(queryContent()).toBeNull()
    })

    it('stays a scroll for scrollLockTimeout after one, once the drawer is back in place', () => {
      openDrawer({ inside: <div data-testid="scroller">Rows</div> })
      const node = scroller()
      drag(node, 0, 20)
      node.scrollTop = 20
      drag(node, 0, 20)
      node.scrollTop = 0
      const now = Date.now()

      fireEvent.pointerDown(node, pointer(0))
      vi.setSystemTime(now + 50)
      fireEvent.pointerMove(node, pointer(30))

      expect(content().dataset.dragging).toBeUndefined()

      vi.setSystemTime(now + 250)
      fireEvent.pointerMove(node, pointer(60))

      expect(content().dataset.dragging).toBe('')
    })

    it('drags a scrolled content itself only once it is back at its top', () => {
      openDrawer()
      scrollable(content())
      content().scrollTop = 5

      drag(content(), 0, 200)

      expect(queryContent()).not.toBeNull()
    })

    it('is not held by a page scrolled behind a drawer that is not fixed (vaul #654)', () => {
      const page = document.body.appendChild(document.createElement('div'))
      scrollable(page)
      page.scrollTop = 40
      openDrawer({ container: page })

      drag(content(), 0, 200)

      expect(queryContent()).toBeNull()
      page.remove()
    })
  })

  describe('ending a drag', () => {
    it('ends where the pointer last was when it leaves the drawer', () => {
      openDrawer()
      fireEvent.pointerDown(content(), pointer(0))
      fireEvent.pointerMove(content(), pointer(150))

      fireEvent.pointerOut(content())

      expect(queryContent()).toBeNull()
    })

    it('lets go of a press that leaves before it moved', () => {
      openDrawer()
      fireEvent.pointerDown(content(), pointer(0))

      fireEvent.pointerOut(content())
      fireEvent.pointerMove(content(), pointer(150))

      expect(transformOf(content())).toBe('')
    })

    it('ends on a context menu', () => {
      openDrawer()
      fireEvent.pointerDown(content(), pointer(0))
      fireEvent.pointerMove(content(), pointer(150))

      fireEvent.contextMenu(content())

      expect(queryContent()).toBeNull()
    })

    it('ends when it lets go over the overlay', () => {
      openDrawer()
      drag(content(), 0, 150, { release: false })

      fireEvent.pointerUp(overlay(), pointer(150))

      expect(queryContent()).toBeNull()
    })

    it('captures the pointer where the browser can, so a drag past the drawer stays its own', () => {
      const capture = vi.fn()
      Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', { configurable: true, value: capture })
      openDrawer()

      fireEvent.pointerDown(content(), pointer(0))

      expect(capture).toHaveBeenCalledWith(1)
      Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture')
    })

    it('on iOS, hands the drag back once the touch ends, since no pointerup follows a scroll', () => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')
      openDrawer()
      fireEvent.pointerDown(content(), pointer(0, 0, 'touch'))
      fireEvent.pointerMove(content(), pointer(150, 0, 'touch'))

      window.dispatchEvent(new Event('touchend'))
      fireEvent.pointerUp(content(), pointer(150, 0, 'touch'))

      expect(queryContent()).not.toBeNull()
    })
  })

  describe('handleOnly', () => {
    it('moves only from the handle', () => {
      openDrawer({ handle: {}, handleOnly: true })

      drag(content(), 0, 200)

      expect(queryContent()).not.toBeNull()

      drag(screen.getByTestId('handle'), 0, 200)

      expect(queryContent()).toBeNull()
    })
  })
})

describe('scaling the page behind', () => {
  function Page({ children }: { children: React.ReactNode }) {
    return <div data-drawer-wrapper="">{children}</div>
  }

  it('follows the drag back toward full size, and settles back scaled when the drag lets go', () => {
    render(
      <Page>
        <Harness defaultOpen shouldScaleBackground />
      </Page>,
    )
    layout(content())
    settle()
    const wrapper = document.querySelector<HTMLElement>('[data-drawer-wrapper]') as HTMLElement

    drag(content(), 0, 40, { release: false })

    expect(wrapper.style.transition).toBe('none')
    expect(Number.parseFloat(wrapper.style.borderRadius)).toBeLessThan(8)

    fireEvent.pointerUp(content(), pointer(40))

    expect(wrapper.style.borderRadius).toBe('8px')
    expect(wrapper.style.transition).toContain('border-radius')
  })
})

describe('a drawer its owner keeps open', () => {
  it('springs back with its transition after a drag that would close it, given open and no onOpenChange', () => {
    openDrawer({ open: true })

    drag(content(), 0, 150)
    act(() => vi.advanceTimersByTime(0))

    expect(queryContent()).not.toBeNull()
    expect(transformOf(content())).toBe('translate3d(0, 0px, 0)')
    expect(content().style.transition).toBe(DRAWER_TRANSITION)
    expect([overlay().style.opacity, overlay().style.transition]).toEqual(['1', OVERLAY_TRANSITION])
  })

  it('closes for an owner that takes the close', () => {
    const onOpenChange = vi.fn()
    function Owned() {
      const [open, setOpen] = React.useState(true)
      return (
        <Harness
          onOpenChange={(next) => {
            onOpenChange(next)
            setOpen(next)
          }}
          open={open}
        />
      )
    }
    render(<Owned />)
    layout(content())
    settle()

    drag(content(), 0, 150)
    act(() => vi.advanceTimersByTime(0))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(queryContent()).toBeNull()
  })
})
