import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clickOutside, freshDom, wait } from '../../__tests__/dom'
import { DirectionProvider } from '../../direction'
import * as Drawer from '../index'
import { content, Harness, overlay, queryContent } from './harness'

freshDom()

describe('Drawer', () => {
  it('opens from its trigger as a named dialog with focus inside, and its close button closes it', async () => {
    const onOpenChange = vi.fn()
    render(<Harness onOpenChange={onOpenChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByRole('dialog', { name: 'Title' })).toBe(content())
    expect(content().contains(document.activeElement)).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(queryContent()).toBeNull()
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])

    await wait(0)

    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }))
  })

  it('marks its parts for styling: the edge, the state and the slots', () => {
    render(<Harness defaultOpen direction="top" />)

    expect(content().dataset).toMatchObject({ direction: 'top', slot: 'drawer-content', state: 'open' })
    expect(overlay().dataset).toMatchObject({ slot: 'drawer-overlay', state: 'open' })
    expect(content().dataset.snapPoints).toBeUndefined()
    expect(overlay().dataset.overlayShown).toBe('')
    expect(content().style.touchAction).toBe('none')
  })

  it.each([
    ['start', 'ltr', 'left'],
    ['start', 'rtl', 'right'],
    ['end', 'rtl', 'left'],
  ] as const)('a %s drawer in %s slides from the %s edge', (direction, dir, side) => {
    render(
      <DirectionProvider dir={dir}>
        <Harness defaultOpen direction={direction} />
      </DirectionProvider>,
    )

    expect(content().dataset.direction).toBe(side)
  })

  it('appears in place when open from the start, and animates every later opening', () => {
    render(<Harness defaultOpen />)

    expect(content().style.animationDuration).toBe('0s')

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(content().style.animationDuration).toBe('')
  })

  it('closes on Escape and on a press outside', async () => {
    render(<Harness defaultOpen />)

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

    expect(queryContent()).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    await act(async () => clickOutside(document.body))

    expect(queryContent()).toBeNull()
  })

  it('stays on Escape and a press outside when it cannot be dismissed, and still closes from its button', async () => {
    const onOpenChange = vi.fn()
    render(<Harness defaultOpen dismissible={false} onOpenChange={onOpenChange} />)

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })
    await act(async () => clickOutside(document.body))

    expect(content()).toBeTruthy()
    expect(onOpenChange).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(onOpenChange.mock.calls).toEqual([[false]])
  })

  it('calls onClose as it starts closing, however it closes', () => {
    const onClose = vi.fn()
    render(<Harness defaultOpen onClose={onClose} />)

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps focus on the trigger when autoFocus is off', () => {
    render(<Harness autoFocus={false} />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    trigger.focus()

    fireEvent.click(trigger)

    expect(document.activeElement).toBe(trigger)
  })

  it('takes the page out of smooth scrolling while open, and gives it back', () => {
    document.documentElement.style.scrollBehavior = 'smooth'
    render(<Harness />)

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(document.documentElement.style.scrollBehavior).toBe('auto')

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(document.documentElement.style.scrollBehavior).toBe('smooth')
    document.documentElement.style.scrollBehavior = ''
  })

  it('renders into its container, or into a portal container of its own', () => {
    const frame = document.body.appendChild(document.createElement('section'))
    const own = document.body.appendChild(document.createElement('aside'))
    const { unmount } = render(<Harness container={frame} defaultOpen />)

    expect(frame.contains(content())).toBe(true)
    expect(content().dataset.customContainer).toBe('')
    unmount()

    render(
      <Drawer.Root container={frame} defaultOpen>
        <Drawer.Portal container={own}>
          <Drawer.Content aria-describedby={undefined} data-testid="content">
            <Drawer.Title>Title</Drawer.Title>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>,
    )

    expect(own.contains(content())).toBe(true)
    frame.remove()
    own.remove()
  })

  it('passes refs through to every part it renders', () => {
    const refs = {
      content: React.createRef<HTMLDivElement>(),
      handle: React.createRef<HTMLDivElement>(),
      overlay: React.createRef<HTMLDivElement>(),
    }
    render(
      <Drawer.Root defaultOpen>
        <Drawer.Portal>
          <Drawer.Overlay ref={refs.overlay} />
          <Drawer.Content aria-describedby={undefined} ref={refs.content}>
            <Drawer.Title>Title</Drawer.Title>
            <Drawer.Handle ref={refs.handle} />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>,
    )

    expect([
      refs.content.current?.dataset.slot,
      refs.handle.current?.dataset.slot,
      refs.overlay.current?.dataset.slot,
    ]).toEqual(['drawer-content', 'drawer-handle', 'drawer-overlay'])
  })

  it('renders its closed parts on the server as nothing but the trigger', async () => {
    const { renderToString } = await import('react-dom/server')

    expect(renderToString(<Harness />)).not.toContain('drawer-content')
  })

  describe('onAnimationEnd', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('hears the end of the opening animation, and of the closing one (vaul #520, #558)', () => {
      const onAnimationEnd = vi.fn()
      const { rerender } = render(<Harness onAnimationEnd={onAnimationEnd} open={false} />)

      rerender(<Harness onAnimationEnd={onAnimationEnd} open />)
      fireEvent.animationEnd(content().querySelector('h2') as Element)

      expect(onAnimationEnd).not.toHaveBeenCalled()

      fireEvent.animationEnd(content())

      expect(onAnimationEnd.mock.calls).toEqual([[true]])

      act(() => vi.advanceTimersByTime(600))

      expect(onAnimationEnd.mock.calls).toEqual([[true]])

      rerender(<Harness onAnimationEnd={onAnimationEnd} open={false} />)
      act(() => vi.advanceTimersByTime(600))

      expect(onAnimationEnd.mock.calls).toEqual([[true], [false]])
    })

    it('takes a transform transition as the end, and ignores any other property', () => {
      const onAnimationEnd = vi.fn()
      const { rerender } = render(<Harness onAnimationEnd={onAnimationEnd} open={false} />)
      rerender(<Harness onAnimationEnd={onAnimationEnd} open />)

      content().dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'opacity' }))

      expect(onAnimationEnd).not.toHaveBeenCalled()

      content().dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' }))

      expect(onAnimationEnd.mock.calls).toEqual([[true]])
    })

    it('still answers for a root with no content to animate', () => {
      const onAnimationEnd = vi.fn()
      const { rerender } = render(<Drawer.Root onAnimationEnd={onAnimationEnd} open={false} />)

      rerender(<Drawer.Root onAnimationEnd={onAnimationEnd} open />)
      act(() => vi.advanceTimersByTime(500))

      expect(onAnimationEnd.mock.calls).toEqual([[true]])
    })
  })

  describe('controlled', () => {
    it('opens and closes through open, and reports a request through onOpenChange (vaul #492)', () => {
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <>
            <button onClick={() => setOpen((value) => !value)} type="button">
              Toggle
            </button>
            <Harness modal={false} onOpenChange={setOpen} open={open} />
          </>
        )
      }
      render(<Controlled />)

      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }))

      expect(content()).toBeTruthy()

      fireEvent.click(screen.getByRole('button', { name: 'Close' }))

      expect(queryContent()).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'Open' }))
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }))

      expect(queryContent()).toBeNull()
    })
  })

  describe('not modal', () => {
    it('leaves the page reachable, focusable and clickable while open (vaul #497, #509, #496, #534, #577, #582)', async () => {
      const outside = vi.fn()
      render(
        <>
          <button onClick={outside} type="button">
            Outside
          </button>
          <input aria-label="Search" />
          <Harness defaultOpen modal={false} />
        </>,
      )
      const button = screen.getByRole('button', { name: 'Outside' })

      expect(button.closest('[aria-hidden]')).toBeNull()
      expect(document.body.style.pointerEvents).toBe('')
      expect(screen.queryByTestId('overlay')).toBeNull()

      await act(async () => clickOutside(button, { focus: true }))

      expect(outside).toHaveBeenCalledTimes(1)
      expect(document.activeElement).toBe(button)
      expect(content()).toBeTruthy()

      act(() => screen.getByRole('textbox', { name: 'Search' }).focus())

      expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' }))
      expect(content()).toBeTruthy()
    })
  })

  describe('modal', () => {
    it('hides the page from screen readers only once focus has moved inside (vaul #517)', () => {
      render(
        <>
          <p>Page</p>
          <Harness />
        </>,
      )

      fireEvent.click(screen.getByRole('button', { name: 'Open' }))

      expect(screen.getByText('Page').closest('[aria-hidden="true"]')).not.toBeNull()
      expect(document.activeElement?.closest('[aria-hidden="true"]')).toBeNull()
    })
  })

  it('keeps a modal drawer open when focus leaves it with the trap off', () => {
    render(
      <>
        <input aria-label="Outside" />
        <Harness content={{ trapFocus: false }} defaultOpen />
      </>,
    )

    act(() => screen.getByRole('textbox', { hidden: true, name: 'Outside' }).focus())

    expect(content()).toBeTruthy()
  })

  describe('DrawerNestedRoot', () => {
    it('is refused outside another drawer', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => render(<Drawer.NestedRoot />)).toThrow('DrawerNestedRoot must be placed in another drawer')
    })
  })
})
