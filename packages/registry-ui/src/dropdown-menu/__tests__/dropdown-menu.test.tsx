import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { hydrateOnMac } from '../../_internal/__tests__/hydrate-on-mac'
import {
  DropdownMenu,
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../dropdown-menu'
import {
  MotionDropdownMenu,
  MotionDropdownMenuContent,
  MotionDropdownMenuSub,
  MotionDropdownMenuSubContent,
} from '../motion-dropdown-menu'

afterEach(cleanup)

const CONTENTS = [
  ['DropdownMenu', DropdownMenu, DropdownMenuContent],
  ['MotionDropdownMenu', MotionDropdownMenu, MotionDropdownMenuContent],
] as const

describe('registry-ui DropdownMenu content', () => {
  test.each(CONTENTS)(
    '%s defines the colour its arrow outlines in, which a className can change',
    (_, Root, Content) => {
      render(
        <Root defaultOpen>
          <Content className="[--dropdown-menu-border-color:teal]">Ducks only</Content>
        </Root>,
      )

      const content = screen.getByRole('menu')
      const classes = content.className.split(' ')
      expect(classes).toContain('border-(--dropdown-menu-border-color)')
      expect(classes).toContain('[--dropdown-menu-border-color:teal]')
      expect(classes).not.toContain('[--dropdown-menu-border-color:var(--border)]')
      expect(content.style.getPropertyValue('--dropdown-menu-border-color')).toBe('')
    },
  )

  test.each(CONTENTS)(
    '%s outlines its arrow in the ring colour, and scrolls inside itself so the arrow is never clipped',
    (_, Root, Content) => {
      render(
        <Root defaultOpen>
          <Content>Ducks only</Content>
        </Root>,
      )

      const content = screen.getByRole('menu')
      const classes = content.className.split(' ')
      expect(classes).toContain('[--dropdown-menu-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)]')
      expect(classes).toContain('bg-popover')
      expect(classes.filter((name) => name.startsWith('overflow-'))).toEqual([])
      const scroller = screen.getByText('Ducks only')
      expect(scroller.parentElement).toBe(content)
      expect(scroller.className.split(' ')).toContain('overflow-y-auto')
    },
  )

  test.each(CONTENTS)('%s scrolls its items inside whatever height the content is held to', (_, Root, Content) => {
    render(
      <Root defaultOpen>
        <Content className="max-h-40">Ducks only</Content>
      </Root>,
    )

    const content = screen.getByRole('menu').className.split(' ')
    const scroller = screen.getByText('Ducks only').className.split(' ')
    expect([content.includes('flex-col'), content.includes('max-h-40'), scroller.includes('min-h-0')]).toEqual([
      true,
      true,
      true,
    ])
    expect(scroller.filter((name) => name.startsWith('max-h-'))).toEqual([])
  })

  test('keeps an element given through asChild as the menu itself', () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent asChild>
          <section>
            <DropdownMenuItem>Apple</DropdownMenuItem>
          </section>
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    expect(screen.getByRole('menu').tagName).toBe('SECTION')
  })
})

const ownFocus = (name: string) =>
  screen
    .getByText(name)
    .className.split(' ')
    .filter((name) => name.startsWith('focus:bg-'))

const SUBMENUS = [
  ['DropdownMenu', DropdownMenu, DropdownMenuContent, DropdownMenuSub, DropdownMenuSubContent],
  [
    'MotionDropdownMenu',
    MotionDropdownMenu,
    MotionDropdownMenuContent,
    MotionDropdownMenuSub,
    MotionDropdownMenuSubContent,
  ],
] as const

describe('registry-ui DropdownMenu sub content', () => {
  test.each(SUBMENUS)('%s dims a disabled sub trigger as a disabled item', (_, Root, Content, Sub, SubContent) => {
    render(
      <Root defaultOpen>
        <Content>
          <Sub>
            <DropdownMenuSubTrigger disabled>More</DropdownMenuSubTrigger>
            <SubContent />
          </Sub>
        </Content>
      </Root>,
    )

    const trigger = screen.getByText('More')
    const names = trigger.className.split(' ')

    expect([
      trigger.hasAttribute('data-disabled'),
      names.includes('data-disabled:opacity-50'),
      names.filter((name) => /^hover:/.test(name)),
    ]).toEqual([true, true, []])
  })

  test.each(SUBMENUS)('%s scrolls a submenu taller than the viewport', async (_, Root, Content, Sub, SubContent) => {
    render(
      <Root defaultOpen>
        <Content>
          <Sub>
            <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            <SubContent data-testid="sub-content">
              <DropdownMenuItem>Grape</DropdownMenuItem>
            </SubContent>
          </Sub>
        </Content>
      </Root>,
    )
    fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    const subContent = screen.getByTestId('sub-content')
    const classes = subContent.className.split(' ')
    expect(classes).toContain('max-h-(--gentleduck-dropdown-menu-content-available-height)')
    expect(classes.filter((name) => name.startsWith('overflow-'))).toEqual([])
    const scroller = screen.getByText('Grape').parentElement
    expect([
      scroller?.parentElement === subContent,
      scroller?.className.split(' ').filter((name) => name.startsWith('overflow-')),
      scroller?.querySelectorAll(':scope > [data-slot="menu-highlight"]').length,
    ]).toEqual([true, ['overflow-y-auto', 'overflow-x-hidden'], 1])
  })

  test.each(SUBMENUS)(
    '%s draws a submenu outside its menu, so the menu zooming shut cannot move it',
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root defaultOpen>
          <Content data-testid="content">
            <Sub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <SubContent data-testid="sub-content">
                <DropdownMenuItem>Grape</DropdownMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect(screen.getByTestId('content').contains(screen.getByTestId('sub-content'))).toBe(false)
    },
  )

  test.each(SUBMENUS)('%s slides a highlight under the items, in the box that scrolls them', (_, Root, Content) => {
    render(
      <Root defaultOpen>
        <Content>
          <DropdownMenuItem>Grape</DropdownMenuItem>
        </Content>
      </Root>,
    )
    const scroller = screen.getByText('Grape').parentElement as HTMLElement

    expect([
      scroller.className.split(' ').includes('relative'),
      scroller.querySelectorAll(':scope > [data-slot="menu-highlight"]').length,
    ]).toEqual([true, 1])
  })

  test.each(SUBMENUS)(
    '%s with `highlight` off draws no sliding highlight, and each item its own focus, red under a destructive one, in its submenus too',
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root defaultOpen>
          <Content highlight={false}>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            <DropdownMenuCheckboxItem checked>Status</DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup value="name">
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <Sub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <SubContent>
                <DropdownMenuItem>Link</DropdownMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect([
        document.querySelectorAll('[data-slot="menu-highlight"]').length,
        ['Rename', 'Delete', 'Status', 'Name', 'More', 'Link'].map(ownFocus),
      ]).toEqual([
        0,
        [
          ['focus:bg-accent'],
          ['focus:bg-destructive/10'],
          ['focus:bg-accent'],
          ['focus:bg-accent'],
          ['focus:bg-accent'],
          ['focus:bg-accent'],
        ],
      ])
    },
  )

  test.each(SUBMENUS)(
    "%s keeps the highlight on by default, and a submenu given its own `highlight` takes it over its menu's",
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root defaultOpen>
          <Content data-testid="content">
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <Sub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <SubContent data-testid="sub-content" highlight={false}>
                <DropdownMenuItem>Link</DropdownMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect([
        screen.getByTestId('content').querySelectorAll('[data-slot="menu-highlight"]').length,
        screen.getByTestId('sub-content').querySelectorAll('[data-slot="menu-highlight"]').length,
        ['Rename', 'More', 'Link'].map(ownFocus),
      ]).toEqual([1, 0, [[], [], ['focus:bg-accent']]])
    },
  )

  test('keeps an element given through asChild as a submenu itself, with no highlight put in it', async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent asChild>
          <section>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent asChild>
                <aside>
                  <DropdownMenuItem>Grape</DropdownMenuItem>
                </aside>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </section>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(screen.getAllByRole('menu').map((menu) => menu.tagName)).toEqual(['SECTION', 'ASIDE'])
    expect(document.querySelector('[data-slot="menu-highlight"]')).toBeNull()
  })
})

const frame = () => act(() => new Promise((resolve) => requestAnimationFrame(resolve)))

function View({ onShow, onSort }: { onShow: (show: boolean) => void; onSort: (sort: string) => void }) {
  const [show, setShow] = React.useState(true)
  const [sort, setSort] = React.useState('name')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>View</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel inset>Columns</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={show}
          onCheckedChange={(next) => {
            setShow(next === true)
            onShow(next === true)
          }}>
          Status
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator data-testid="separator" />
        <DropdownMenuRadioGroup
          onValueChange={(next) => {
            setSort(next)
            onSort(next)
          }}
          value={sort}>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuItem inset variant="destructive">
          Delete view
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger inset>Share</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Link</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuArrow className="drop-shadow" />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const open = async () => {
  fireEvent.pointerDown(screen.getByRole('button', { name: 'View' }), { button: 0, ctrlKey: false })
  await frame()
}

describe('registry-ui DropdownMenu items', () => {
  // jsdom has no ResizeObserver, which the arrow measures itself with.
  beforeAll(() => {
    Object.assign(globalThis, {
      ResizeObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    })
  })
  afterAll(() => {
    Reflect.deleteProperty(globalThis, 'ResizeObserver')
  })

  test('draws an arrow inside an element given through asChild where it stands, having no slot to go to', () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent asChild>
          <section>
            <DropdownMenuItem>Apple</DropdownMenuItem>
            <DropdownMenuArrow />
          </section>
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    expect(screen.getByRole('menu').querySelector('[data-slot="popper-arrow"]')?.getAttribute('data-slot')).toBe(
      'popper-arrow',
    )
  })

  test('turns the sliding highlight red under a destructive item and grey under another, with no red box of its own', async () => {
    render(<View onShow={vi.fn()} onSort={vi.fn()} />)
    await open()
    const highlight = document.querySelector<HTMLElement>('[data-slot="menu-highlight"]')
    const remove = screen.getByRole('menuitem', { name: 'Delete view' })
    const seen = []

    fireEvent.pointerOver(remove)
    seen.push(highlight?.getAttribute('data-variant'))
    fireEvent.pointerOver(screen.getByRole('menuitemcheckbox', { name: 'Status' }))
    seen.push(highlight?.getAttribute('data-variant'))

    expect([
      seen,
      highlight?.className.split(' ').includes('data-[variant=destructive]:bg-destructive/10'),
      remove.className.split(' ').filter((name) => name.includes('bg-')),
    ]).toEqual([['destructive', null], true, []])
  })

  test('gives a plain item, given no variant, the default one, whose icons take the accent colour on focus', () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const rename = screen.getByText('Rename')

    expect([
      rename.className.split(' ').includes('focus:**:text-accent-foreground'),
      rename.getAttribute('data-variant'),
    ]).toEqual([true, 'default'])
  })

  test('marks the checked item and radio, insets a label and an item, and reports each choice', async () => {
    const onShow = vi.fn()
    const onSort = vi.fn()
    render(<View onShow={onShow} onSort={onSort} />)
    await open()

    const status = screen.getByRole('menuitemcheckbox', { name: 'Status' })
    expect(status.getAttribute('aria-checked')).toBe('true')
    expect(status.querySelectorAll('svg').length).toBe(1)
    expect(screen.getByRole('menuitemradio', { name: 'Name' }).getAttribute('aria-checked')).toBe('true')
    expect(status.querySelector('svg')?.getAttribute('class')).toContain('lucide-check')
    expect(screen.getByRole('menuitemradio', { name: 'Name' }).querySelector('svg')?.getAttribute('class')).toContain(
      'lucide-circle',
    )
    expect(screen.getByRole('menuitemradio', { name: 'Date' }).querySelectorAll('svg').length).toBe(0)
    expect(screen.getByText('Columns').className.split(' ')).toContain('ps-8')
    expect(screen.getByTestId('separator').className.split(' ')).toContain('bg-border')
    const remove = screen.getByRole('menuitem', { name: 'Delete view' }).className.split(' ')
    expect(remove).toContain('ps-8')
    expect(remove).toContain('text-destructive')
    expect(screen.getByRole('menuitem', { name: 'Share' }).className.split(' ')).toContain('ps-8')

    fireEvent.click(status)
    expect(onShow.mock.calls).toEqual([[false]])

    await open()
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Date' }))
    expect(onSort.mock.calls).toEqual([['date']])
  })

  test('draws its arrow as an outlined curve over the fill, with the class it is handed', async () => {
    render(<View onShow={() => {}} onSort={() => {}} />)
    await open()

    const arrow = screen.getByRole('menu').querySelector('svg[overflow="visible"]')
    expect(arrow?.getAttribute('class')).toContain('drop-shadow')
    expect(Array.from(arrow?.querySelectorAll('path') ?? [], (path) => path.getAttribute('fill'))).toEqual([
      'var(--popover)',
      'none',
    ])
  })
})

describe('registry-ui DropdownMenuShortcut', () => {
  test('spells its keys out when it has no label, and runs onKeysPressed on them while mounted', () => {
    const onKeysPressed = vi.fn()
    const { unmount } = render(<DropdownMenuShortcut keys="ctrl+shift+e" onKeysPressed={onKeysPressed} />)

    const shortcut = document.querySelector('[data-slot="dropdown-menu-shortcut"]')
    expect(shortcut?.textContent).not.toBe('')
    fireEvent.keyDown(document, { ctrlKey: true, key: 'E', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)

    unmount()
    fireEvent.keyDown(document, { ctrlKey: true, key: 'E', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)
  })

  test('shows its label over the keys, and draws nothing for no keys and no label', () => {
    render(
      <>
        <DropdownMenuShortcut keys="ctrl+e">Export</DropdownMenuShortcut>
        <DropdownMenuShortcut />
      </>,
    )

    expect(
      Array.from(document.querySelectorAll('[data-slot="dropdown-menu-shortcut"]'), (node) => node.textContent),
    ).toEqual(['Export', ''])
  })

  test("hydrates the keys a server drew, then shows the browser's own", async () => {
    const { container, errors, html, unmount } = await hydrateOnMac(<DropdownMenuShortcut keys="mod+shift+e" />)

    expect(html).toContain('>Ctrl+Shift+E</span>')
    expect(errors).toEqual([])
    expect(container.querySelector('[data-slot="dropdown-menu-shortcut"]')?.textContent).toBe('Cmd+Shift+E')
    unmount()
  })
})

describe('registry-ui MotionDropdownMenu closing', () => {
  beforeAll(() => {
    Object.assign(globalThis, {
      ResizeObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    })
  })
  afterAll(() => {
    Reflect.deleteProperty(globalThis, 'ResizeObserver')
  })

  test('draws nothing closed, and holds a menu and a submenu in the page, taking no presses, until each exit ends', async () => {
    const view = (open: boolean) => (
      <MotionDropdownMenu open={open}>
        <MotionDropdownMenuContent>
          <MotionDropdownMenuSub>
            <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            <MotionDropdownMenuSubContent data-testid="sub">
              <DropdownMenuItem>Grape</DropdownMenuItem>
            </MotionDropdownMenuSubContent>
          </MotionDropdownMenuSub>
        </MotionDropdownMenuContent>
      </MotionDropdownMenu>
    )
    const { rerender } = render(view(false))
    expect(screen.queryByRole('menu')).toBeNull()

    rerender(view(true))
    fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    const sub = screen.getByTestId('sub')
    fireEvent.keyDown(screen.getByText('Grape'), { key: 'ArrowLeft' })
    await waitFor(() => expect(sub.style.pointerEvents).toBe('none'))

    rerender(view(false))
    const menu = screen.getAllByRole('menu', { hidden: true })[0] as HTMLElement
    await waitFor(() => expect(menu.style.pointerEvents).toBe('none'))
    await waitFor(() => expect(screen.queryByText('More')).toBeNull(), { timeout: 3000 })
  })
})
