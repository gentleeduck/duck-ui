// From vaul, test/tests/*.spec.ts and their pages in test/src/app. MIT, see src/__tests__/vaul/LICENSE. vaul drives
// each page in a browser; these render it in jsdom, with the layout a page would have given. Three snap point cases
// vaul keeps commented out run here. Left out: with-redirect, which checks the body position trick this drawer does
// not use; drawer.vaul.e2e.ts drives the same pages in a browser.

import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clickOutside, freshDom } from '../../__tests__/dom'
import * as Drawer from '../index'
import { drag, layout, settle } from './harness'

freshDom()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})

afterEach(() => {
  vi.useRealTimers()
})

const content = () => screen.queryByTestId('content')

function Page({ children, ...props }: Drawer.IDrawer.IProps) {
  return (
    <div data-vaul-drawer-wrapper="">
      <Drawer.Root {...props}>
        <Drawer.Trigger data-testid="trigger">Open Drawer</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay data-testid="overlay" />
          <Drawer.Content aria-describedby={undefined} data-testid="content">
            <Drawer.Title>Unstyled drawer for React.</Drawer.Title>
            <Drawer.Close data-testid="drawer-close">Close</Drawer.Close>
            {children}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}

function open() {
  fireEvent.click(screen.getByTestId('trigger'))
  layout(screen.getByTestId('content'), { height: 400, top: 368 })
  vi.setSystemTime(Date.now() + 600)
}

describe('vaul: base', () => {
  it('should open drawer', async () => {
    render(<Page />)

    expect(content()).toBeNull()

    open()

    expect(content()).not.toBeNull()
  })

  it('should close on background interaction', async () => {
    render(<Page />)
    open()

    await act(async () => clickOutside(screen.getByTestId('overlay')))

    expect(content()).toBeNull()
  })

  it('should close when `Drawer.Close` is clicked', async () => {
    render(<Page />)
    open()

    fireEvent.click(screen.getByTestId('drawer-close'))

    expect(content()).toBeNull()
  })

  it('should close when controlled', async () => {
    function Controlled() {
      const [isOpen, setIsOpen] = React.useState(false)
      return (
        <Page onOpenChange={setIsOpen} open={isOpen}>
          <button data-testid="controlled-close" onClick={() => setIsOpen(false)} type="button">
            Close
          </button>
        </Page>
      )
    }
    render(<Controlled />)
    open()

    fireEvent.click(screen.getByTestId('controlled-close'))

    expect(content()).toBeNull()
  })

  it('should be open by default when `defaultOpen` is true', () => {
    render(<Page defaultOpen />)

    expect(content()).not.toBeNull()
  })

  it('should close when dragged down', async () => {
    render(<Page />)
    open()

    drag(screen.getByTestId('content'), 368, 800, { ms: 200 })

    expect(content()).toBeNull()
  })

  it('should not close when dragged up', async () => {
    render(<Page />)
    open()

    drag(screen.getByTestId('content'), 368, -800, { ms: 200 })

    expect(content()).not.toBeNull()
  })
})

describe('vaul: controlled', () => {
  it('should not close when clicked on overlay and only the open prop is passed', async () => {
    function OnlyOpen() {
      const [isOpen, setIsOpen] = React.useState(false)
      return (
        <>
          <button data-testid="trigger" onClick={() => setIsOpen(true)} type="button">
            Open
          </button>
          <Drawer.Root open={isOpen}>
            <Drawer.Portal>
              <Drawer.Overlay data-testid="overlay" />
              <Drawer.Content aria-describedby={undefined} data-testid="content">
                <Drawer.Title>Only open</Drawer.Title>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
        </>
      )
    }
    render(<OnlyOpen />)
    fireEvent.click(screen.getByTestId('trigger'))

    await act(async () => clickOutside(screen.getByTestId('overlay')))

    expect(content()).not.toBeNull()
  })

  it('should close when clicked on overlay and open and onOpenChange props are passed', async () => {
    function FullyControlled() {
      const [isOpen, setIsOpen] = React.useState(false)
      return <Page onOpenChange={setIsOpen} open={isOpen} />
    }
    render(<FullyControlled />)
    open()

    await act(async () => clickOutside(screen.getByTestId('overlay')))

    expect(content()).toBeNull()
  })
})

describe('vaul: initial snap', () => {
  const POINTS = ['148px', '355px', 1]

  function InitialSnap() {
    const [snap, setSnap] = React.useState<Drawer.IDrawer.SnapPoint | null>(POINTS[1]!)
    return (
      <>
        <output data-testid="active-snap-index">{POINTS.findIndex((point) => point === snap)}</output>
        <Page activeSnapPoint={snap} defaultOpen setActiveSnapPoint={setSnap} snapPoints={POINTS} />
      </>
    )
  }

  const index = () => screen.getByTestId('active-snap-index').textContent

  function snapped() {
    render(<InitialSnap />)
    layout(screen.getByTestId('content'), { height: 768, top: 0 })
    settle()
  }

  it('should be open and snapped on initial load', () => {
    snapped()

    expect(content()).not.toBeNull()
    expect(index()).toBe('1')
  })

  it('should snap to next snap point when dragged up (commented out in vaul)', () => {
    snapped()

    drag(screen.getByTestId('content'), 400, 120)

    expect(index()).toBe('2')
  })

  it('should snap to last snap point when dragged up far (commented out in vaul)', () => {
    snapped()

    drag(screen.getByTestId('content'), 400, 0, { ms: 100 })

    expect(index()).toBe('2')
  })

  it('should close when dragged down from the first snap point (commented out in vaul)', () => {
    snapped()
    drag(screen.getByTestId('content'), 400, 610)

    expect(index()).toBe('0')

    drag(screen.getByTestId('content'), 400, 800, { ms: 100 })

    expect(content()).toBeNull()
  })
})

describe('vaul: nested', () => {
  it('should open and close nested drawer', async () => {
    render(
      <Page>
        <Drawer.NestedRoot>
          <Drawer.Trigger data-testid="nested-trigger">Open Second Drawer</Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Content aria-describedby={undefined} data-testid="nested-content">
              <Drawer.Title>This drawer is nested.</Drawer.Title>
              <Drawer.Close data-testid="nested-close">Close</Drawer.Close>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.NestedRoot>
      </Page>,
    )
    open()

    fireEvent.click(screen.getByTestId('nested-trigger'))

    expect(screen.queryByTestId('nested-content')).not.toBeNull()

    fireEvent.click(screen.getByTestId('nested-close'))

    expect(screen.queryByTestId('nested-content')).toBeNull()
    expect(content()).not.toBeNull()
  })
})

describe('vaul: non-dismissible', () => {
  function NonDismissible() {
    const [isOpen, setIsOpen] = React.useState(false)
    return (
      <Page dismissible={false} onOpenChange={setIsOpen} open={isOpen}>
        <button data-testid="dismiss-button" onClick={() => setIsOpen(false)} type="button">
          Dismiss
        </button>
      </Page>
    )
  }

  it('should not close on background interaction', async () => {
    render(<NonDismissible />)
    open()

    await act(async () => clickOutside(screen.getByTestId('overlay')))

    expect(content()).not.toBeNull()
  })

  it('should not close when dragged down', async () => {
    render(<NonDismissible />)
    open()

    drag(screen.getByTestId('content'), 368, 800, { ms: 200 })

    expect(content()).not.toBeNull()
  })

  it('should close when the dismiss button is clicked', async () => {
    render(<NonDismissible />)
    open()

    fireEvent.click(screen.getByTestId('dismiss-button'))

    expect(content()).toBeNull()
  })
})

describe('vaul: with handle', () => {
  it('click should cycle to the next snap point', async () => {
    vi.useFakeTimers()
    const POINTS = [0.25, 0.5, 1]
    function WithHandle() {
      const [snap, setSnap] = React.useState<Drawer.IDrawer.SnapPoint | null>(POINTS[0]!)
      return (
        <>
          <output data-testid="active-snap-index">{POINTS.findIndex((point) => point === snap)}</output>
          <Page activeSnapPoint={snap} setActiveSnapPoint={setSnap} snapPoints={POINTS}>
            <Drawer.Handle data-testid="handle" />
          </Page>
        </>
      )
    }
    render(<WithHandle />)
    open()

    expect(screen.getByTestId('active-snap-index').textContent).toBe('0')

    fireEvent.click(screen.getByTestId('handle'))
    act(() => vi.advanceTimersByTime(120))

    expect(screen.getByTestId('active-snap-index').textContent).toBe('1')
  })
})

describe('vaul: scaled background', () => {
  const wrapper = () => document.querySelector<HTMLElement>('[data-vaul-drawer-wrapper]') as HTMLElement

  it('should scale background', async () => {
    render(<Page shouldScaleBackground />)

    expect(wrapper().style.transform).toBe('')

    open()

    expect(wrapper().style.transform).toContain('scale(')
  })

  it('should scale background when dragging', async () => {
    render(<Page shouldScaleBackground />)
    open()

    drag(screen.getByTestId('content'), 368, 418, { release: false })

    expect(wrapper().style.transform).toContain('scale(')

    fireEvent.pointerUp(screen.getByTestId('content'), { clientY: 418, pointerId: 1 })

    expect(wrapper().style.transform).toContain('scale(')
  })

  it('should not scale background', async () => {
    render(<Page />)
    open()

    expect(wrapper().style.transform).toBe('')
  })
})
