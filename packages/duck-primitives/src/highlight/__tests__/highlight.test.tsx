import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { freshDom } from '../../__tests__/dom'
import { Highlight } from '../highlight'

freshDom()

const frame = () => act(() => new Promise((resolve) => requestAnimationFrame(resolve)))

function List({ pointer }: { pointer?: boolean }) {
  return (
    <div data-testid="list">
      <Highlight data-testid="highlight" items="button" pointer={pointer} />
      <button type="button">Mallard</button>
      <button type="button">Teal</button>
      <button disabled type="button">
        Swan
      </button>
      <button data-hidden="" type="button">
        Heron
      </button>
      <span>Not an item</span>
    </div>
  )
}

function Bar({ open, hold }: { open?: string; hold?: boolean }) {
  const widths: Record<string, number> = { Edit: 40, File: 30 }
  return (
    <div data-testid="bar">
      <Highlight data-testid="highlight" hold={hold} items="button" />
      {Object.entries(widths).map(([name, width]) => (
        <button
          aria-expanded={open === name}
          key={name}
          ref={(node) => {
            if (node) Object.defineProperty(node, 'offsetWidth', { configurable: true, value: width })
          }}
          type="button">
          {name}
        </button>
      ))}
    </div>
  )
}

const mutations = () => act(() => Promise.resolve())
const highlight = () => screen.getByTestId('highlight')
const shown = () => highlight().hasAttribute('data-visible')

describe('Highlight', () => {
  it('sits out of the flow and out of the accessibility tree', () => {
    render(<List />)

    expect(highlight().getAttribute('aria-hidden')).toBe('true')
    expect(highlight().getAttribute('data-slot')).toBe('highlight')
    expect(highlight().style.position).toBe('absolute')
    expect(highlight().style.pointerEvents).toBe('none')
  })

  it('lands on the first item the pointer is over, then moves from item to item', () => {
    render(<List />)

    fireEvent.pointerOver(screen.getByText('Mallard'))
    expect(shown()).toBe(true)
    expect(highlight().hasAttribute('data-instant')).toBe(true)

    fireEvent.pointerOver(screen.getByText('Teal'))
    expect(highlight().hasAttribute('data-instant')).toBe(false)
  })

  it('takes the `data-variant` of the item it sits on, so a destructive item can colour it, and drops it on one with none', () => {
    render(
      <div>
        <Highlight data-testid="highlight" items="button" />
        <button type="button">Rename</button>
        <button data-variant="destructive" type="button">
          Delete
        </button>
      </div>,
    )
    const seen = []

    fireEvent.pointerOver(screen.getByText('Delete'))
    seen.push(highlight().getAttribute('data-variant'))
    fireEvent.pointerOver(screen.getByText('Rename'))
    seen.push(highlight().getAttribute('data-variant'))

    expect(seen).toEqual(['destructive', null])
  })

  it('passes over a disabled or hidden item, and ignores what is not an item', async () => {
    render(<List />)
    fireEvent.pointerOver(screen.getByText('Mallard'))

    fireEvent.pointerOver(screen.getByText('Not an item'))
    await frame()
    expect(shown()).toBe(true)

    fireEvent.pointerOver(screen.getByText('Swan'))
    await frame()
    expect(shown()).toBe(false)

    fireEvent.pointerOver(screen.getByText('Mallard'))
    fireEvent.pointerOver(screen.getByText('Heron'))
    await frame()
    expect(shown()).toBe(false)

    screen.getByText('Heron').focus()
    expect(shown()).toBe(false)
  })

  it('follows the keyboard, and keeps to the focused item when the pointer leaves', async () => {
    render(<List />)
    const list = screen.getByTestId('list')
    screen.getByText('Teal').focus()
    expect(shown()).toBe(true)

    fireEvent.pointerEnter(list)
    fireEvent.pointerOver(screen.getByText('Mallard'))
    fireEvent.pointerLeave(list)
    await frame()

    expect(shown()).toBe(true)
  })

  it('goes a frame after the pointer leaves with nothing focused, or focus leaves the list', async () => {
    render(
      <>
        <List />
        <button type="button">Outside</button>
      </>,
    )
    const list = screen.getByTestId('list')

    fireEvent.pointerEnter(list)
    fireEvent.pointerOver(screen.getByText('Mallard'))
    fireEvent.pointerLeave(list)
    expect(shown()).toBe(true)
    await frame()
    expect(shown()).toBe(false)

    screen.getByText('Mallard').focus()
    screen.getByText('Teal').focus()
    await frame()
    expect(shown()).toBe(true)

    screen.getByText('Outside').focus()
    await frame()
    expect(shown()).toBe(false)

    screen.getByText('Teal').focus()
    screen.getByText('Teal').blur()
    await frame()
    expect(shown()).toBe(false)
  })

  it('fades out over an item still shown, and lets go of the box of one a filter took away', async () => {
    render(<List />)
    const list = screen.getByTestId('list')
    const mallard = screen.getByText('Mallard')
    const lay = (offsetParent: HTMLElement | null) => {
      Object.defineProperty(mallard, 'offsetParent', { configurable: true, value: offsetParent })
      Object.defineProperty(mallard, 'offsetWidth', { configurable: true, value: 80 })
    }
    const leave = async () => {
      fireEvent.pointerEnter(list)
      fireEvent.pointerOver(mallard)
      fireEvent.pointerLeave(list)
      await frame()
      return [shown(), highlight().style.width]
    }

    lay(list)
    const stillShown = await leave()
    lay(null)

    expect([stillShown, await leave()]).toEqual([
      [false, '80px'],
      [false, ''],
    ])
  })

  it('with `pointer` off, follows only the keyboard, and goes when focus leaves while the pointer is inside', async () => {
    render(<List pointer={false} />)
    fireEvent.pointerEnter(screen.getByTestId('list'))
    fireEvent.pointerOver(screen.getByText('Mallard'))
    expect(shown()).toBe(false)

    screen.getByText('Teal').focus()
    expect(shown()).toBe(true)

    screen.getByText('Teal').blur()
    await frame()
    expect(shown()).toBe(false)
  })

  it('leaves a list nested in it to its own highlight, and stays on the item that opened that list', async () => {
    render(<Nested />)
    const menu = screen.getByTestId('menu')
    const submenu = screen.getByTestId('submenu')
    for (const [name, width] of [
      ['More ducks', 120],
      ['Wigeon', 60],
    ] as const)
      Object.defineProperty(screen.getByText(name), 'offsetWidth', { configurable: true, value: width })
    const widths = () => [highlight().style.width, screen.getByTestId('sub-highlight').style.width]

    fireEvent.pointerEnter(menu)
    fireEvent.pointerOver(screen.getByText('More ducks'))
    fireEvent.pointerEnter(submenu)
    fireEvent.pointerOver(screen.getByText('Wigeon'))
    const underPointer = widths()

    screen.getByText('Wigeon').focus()
    fireEvent.pointerLeave(submenu)
    fireEvent.pointerLeave(menu)
    const pointerGone = widths()

    screen.getByText('More ducks').focus()
    submenu.focus()
    await frame()
    const onSubmenu = [highlight().style.width, shown()]

    screen.getByText('Wigeon').focus()
    await frame()

    expect([underPointer, pointerGone, onSubmenu, widths(), shown()]).toEqual([
      ['120px', '60px'],
      ['120px', '60px'],
      ['120px', true],
      ['120px', '60px'],
      true,
    ])
  })

  it('lets go as the pointer moves into a list nested in it that none of its items opened, as a sidebar sub-menu', async () => {
    render(
      <div data-testid="menu">
        <Highlight data-testid="highlight" items="[data-item]" />
        <button data-item="" type="button">
          Inbox
        </button>
        <div data-testid="submenu">
          <Highlight data-testid="sub-highlight" items="[data-sub-item]" />
          <button data-sub-item="" type="button">
            Unread
          </button>
        </div>
      </div>,
    )

    fireEvent.pointerEnter(screen.getByTestId('menu'))
    fireEvent.pointerOver(screen.getByText('Inbox'))
    const onInbox = shown()
    fireEvent.pointerEnter(screen.getByTestId('submenu'))
    fireEvent.pointerOver(screen.getByText('Unread'))
    await frame()

    expect([onInbox, shown(), screen.getByTestId('sub-highlight').hasAttribute('data-visible')]).toEqual([
      true,
      false,
      true,
    ])
  })

  it('keeps to the item that opened a list while the pointer crosses others on its way there, until one takes focus', () => {
    render(<Nested />)
    for (const [name, width] of [
      ['More ducks', 120],
      ['Mallard', 40],
    ] as const)
      Object.defineProperty(screen.getByText(name), 'offsetWidth', { configurable: true, value: width })

    fireEvent.pointerEnter(screen.getByTestId('menu'))
    fireEvent.pointerOver(screen.getByText('More ducks'))
    fireEvent.pointerOver(screen.getByText('Mallard'))
    const crossing = highlight().style.width

    screen.getByText('Mallard').focus()

    expect([crossing, highlight().style.width]).toEqual(['120px', '40px'])
  })

  it('keeps to the item that opened a list rendered apart from it, while focus is in that list', async () => {
    render(<Nested apart />)
    const menu = screen.getByTestId('menu')
    Object.defineProperty(screen.getByText('More ducks'), 'offsetWidth', { configurable: true, value: 120 })
    const seen = () => [shown(), highlight().style.width]

    fireEvent.pointerEnter(menu)
    fireEvent.pointerOver(screen.getByText('More ducks'))
    screen.getByText('Wigeon').focus()
    fireEvent.pointerLeave(menu)
    await frame()
    const pointerGone = seen()

    screen.getByText('More ducks').focus()
    screen.getByText('Teal').focus()
    await frame()

    expect([pointerGone, seen()]).toEqual([
      [true, '120px'],
      [true, '120px'],
    ])
  })

  it('moves to the item that opens something, as a menubar moves its open menu, and goes when it closes', async () => {
    const { rerender } = render(<Bar />)
    const seen = () => [shown(), highlight().style.width]

    rerender(<Bar open="File" />)
    await mutations()
    const opened = seen()
    rerender(<Bar open="Edit" />)
    await mutations()
    const moved = seen()
    rerender(<Bar />)
    await mutations()
    await frame()

    expect([opened, moved, shown()]).toEqual([[true, '30px'], [true, '40px'], false])
  })

  it('closing what an item opened, goes to the item the pointer is over', async () => {
    const { rerender } = render(<Bar open="File" />)
    await mutations()
    fireEvent.pointerEnter(screen.getByTestId('bar'))
    fireEvent.pointerOver(screen.getByText('Edit'))
    const held = highlight().style.width

    rerender(<Bar />)
    await mutations()

    expect([held, highlight().style.width]).toEqual(['30px', '40px'])
  })

  it('closing what an item opened with the pointer away, stays on the item focus is on, as a menu closed by Escape', async () => {
    const { rerender } = render(<Bar open="File" />)
    await mutations()
    act(() => screen.getByText('File').focus())

    rerender(<Bar />)
    await mutations()
    await frame()

    expect([shown(), highlight().style.width]).toEqual([true, '30px'])
  })

  it('without `hold`, an item left expanded, as a sidebar group open in place, lets the pointer take it elsewhere', async () => {
    render(<Bar hold={false} open="File" />)
    await mutations()
    const atMount = shown()
    fireEvent.pointerEnter(screen.getByTestId('bar'))
    fireEvent.pointerOver(screen.getByText('Edit'))

    expect([atMount, highlight().style.width]).toEqual([false, '40px'])
  })

  it("writes the item's corners to `--gentleduck-highlight-radius`, for a list whose items are shaped by place", () => {
    render(
      <div data-testid="bar">
        <Highlight data-testid="highlight" items="button" />
        <button style={{ borderRadius: '6px 0px 0px 6px' }} type="button">
          Start
        </button>
        <button style={{ borderRadius: '0px' }} type="button">
          Middle
        </button>
      </div>,
    )
    const corners = () => highlight().style.getPropertyValue('--gentleduck-highlight-radius')

    fireEvent.pointerOver(screen.getByText('Start'))
    const start = corners()
    fireEvent.pointerOver(screen.getByText('Middle'))

    expect([start, corners()]).toEqual(['6px 0px 0px 6px', '0px'])
  })

  it('with `active`, sits on the item the list marks, follows the mark, and goes when nothing is marked', async () => {
    const { rerender } = render(<Marked marked="Mallard" />)
    expect(shown()).toBe(true)

    rerender(<Marked marked="Teal" />)
    await act(async () => {})
    expect([shown(), highlight().hasAttribute('data-instant')]).toEqual([true, false])

    rerender(<Marked />)
    await act(async () => {})
    await frame()
    expect(shown()).toBe(false)
  })

  it('with `active`, takes the size the marked item grows to, as when a font loads or a hidden list is shown', async () => {
    const observers: Watching[] = []
    class Watching {
      constructor(readonly callback: ResizeObserverCallback) {
        observers.push(this)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', Watching)
    render(<Marked marked="Teal" />)
    const teal = screen.getByText('Teal')
    const before = highlight().style.width

    Object.defineProperty(teal, 'offsetWidth', { configurable: true, value: 64 })
    act(() => {
      for (const observer of observers) observer.callback([], observer)
    })
    vi.unstubAllGlobals()

    expect([before, highlight().style.width]).toEqual(['0px', '64px'])
  })

  it('with `active`, passes over a marked item that is disabled, and takes no notice of the pointer', async () => {
    const { rerender } = render(<Marked />)
    fireEvent.pointerOver(screen.getByText('Mallard'))
    expect(shown()).toBe(false)

    rerender(<Marked marked="Swan" />)
    await act(async () => {})
    await frame()
    expect(shown()).toBe(false)
  })
})

function Nested({ apart }: { apart?: boolean }) {
  const submenu = (
    <div data-testid="submenu" id="submenu" tabIndex={-1}>
      <Highlight data-testid="sub-highlight" items="button" />
      <button type="button">Teal</button>
      <button type="button">Wigeon</button>
    </div>
  )
  return (
    <>
      <div data-testid="menu">
        <Highlight data-testid="highlight" items="button" />
        <button type="button">Mallard</button>
        <button aria-controls="submenu" aria-expanded="true" type="button">
          More ducks
        </button>
        {!apart && submenu}
      </div>
      {apart && submenu}
    </>
  )
}

function Marked({ marked }: { marked?: string }) {
  return (
    <div>
      <Highlight active="[data-marked]" data-testid="highlight" items="[data-item]" />
      {['Mallard', 'Teal', 'Swan'].map((name) => (
        <div
          data-disabled={name === 'Swan' ? '' : undefined}
          data-item=""
          data-marked={name === marked ? '' : undefined}
          key={name}>
          {name}
        </div>
      ))}
    </div>
  )
}
