import { useMotionContent } from '@gentleduck/motion/use-motion-root'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { hydrateOnMac } from '../../_internal/__tests__/hydrate-on-mac'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '../context-menu'
import {
  MotionContextMenu,
  MotionContextMenuContent,
  MotionContextMenuSub,
  MotionContextMenuSubContent,
} from '../motion-context-menu'

afterEach(cleanup)

function MotionState() {
  const { isOpen, showContent } = useMotionContent()
  return <output>{`${isOpen}:${showContent}`}</output>
}

describe('registry-ui motion context menu', () => {
  test('animates in when a controlled `open` is true', () => {
    const html = renderToStaticMarkup(
      <MotionContextMenu open>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <MotionState />
      </MotionContextMenu>,
    )

    expect(html).toContain('<output>true:true</output>')
  })

  test('stays closed without one', () => {
    const html = renderToStaticMarkup(
      <MotionContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <MotionState />
      </MotionContextMenu>,
    )

    expect(html).toContain('<output>false:false</output>')
  })
})

const MENUS = [
  ['ContextMenu', ContextMenu, ContextMenuContent, ContextMenuSub, ContextMenuSubContent],
  ['MotionContextMenu', MotionContextMenu, MotionContextMenuContent, MotionContextMenuSub, MotionContextMenuSubContent],
] as const

describe('registry-ui ContextMenu content', () => {
  test.each(MENUS)('%s dims a disabled sub trigger as a disabled item', (_, Root, Content, Sub, SubContent) => {
    render(
      <Root>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <Content>
          <Sub>
            <ContextMenuSubTrigger disabled>Share</ContextMenuSubTrigger>
            <SubContent />
          </Sub>
        </Content>
      </Root>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))

    const trigger = screen.getByText('Share')
    const names = trigger.className.split(' ')

    expect([
      trigger.hasAttribute('data-disabled'),
      names.includes('data-disabled:opacity-50'),
      names.filter((name) => /^hover:/.test(name)),
    ]).toEqual([true, true, []])
  })

  test.each(MENUS)(
    '%s draws a submenu outside its menu, so the menu zooming shut cannot move it',
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <Content data-testid="content">
            <Sub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <SubContent data-testid="sub-content">
                <ContextMenuItem>Mail</ContextMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.contextMenu(screen.getByText('Canvas'))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect(screen.getByTestId('content').contains(screen.getByTestId('sub-content'))).toBe(false)
    },
  )

  test.each(MENUS)(
    '%s grows each menu from where the popper placed it and scrolls one taller than the viewport',
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <Content data-testid="content">
            <Sub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <SubContent data-testid="sub-content">
                <ContextMenuItem>Mail</ContextMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.contextMenu(screen.getByText('Canvas'))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      for (const testId of ['content', 'sub-content']) {
        const classes = screen.getByTestId(testId).className.split(' ')
        expect(classes).toContain('origin-(--gentleduck-context-menu-content-transform-origin)')
        expect(classes).toContain('max-h-(--gentleduck-context-menu-content-available-height)')
        expect(classes.filter((name) => name.startsWith('overflow-') || name.startsWith('origin-'))).toEqual([
          'origin-(--gentleduck-context-menu-content-transform-origin)',
          'overflow-y-auto',
          'overflow-x-hidden',
        ])
        expect([
          classes.includes('relative'),
          screen.getByTestId(testId).querySelectorAll(':scope > [data-slot="menu-highlight"]').length,
        ]).toEqual([true, 1])
      }
    },
  )

  test('keeps an element given through asChild as the menu itself, with no highlight put in it', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent asChild>
          <section>
            <ContextMenuSub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <ContextMenuSubContent asChild>
                <aside>
                  <ContextMenuItem>Mail</ContextMenuItem>
                </aside>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </section>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(screen.getAllByRole('menu').map((menu) => menu.tagName)).toEqual(['SECTION', 'ASIDE'])
    expect(document.querySelector('[data-slot="menu-highlight"]')).toBeNull()
  })
})

describe('registry-ui ContextMenu highlight', () => {
  const ownFocus = (name: string) =>
    screen
      .getByText(name)
      .className.split(' ')
      .filter((name) => name.startsWith('focus:bg-'))

  test.each(MENUS)(
    '%s with `highlight` off draws no sliding highlight, and each item its own focus, red under a destructive one, in its submenus too',
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <Content highlight={false}>
            <ContextMenuItem>Rename</ContextMenuItem>
            <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
            <ContextMenuCheckboxItem checked>Ruler</ContextMenuCheckboxItem>
            <ContextMenuRadioGroup value="fit">
              <ContextMenuRadioItem value="fit">Fit</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            <Sub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <SubContent>
                <ContextMenuItem>Mail</ContextMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.contextMenu(screen.getByText('Canvas'))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect([
        document.querySelectorAll('[data-slot="menu-highlight"]').length,
        ['Rename', 'Delete', 'Ruler', 'Fit', 'Share', 'Mail'].map(ownFocus),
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

  test.each(MENUS)(
    "%s keeps the highlight on by default, and a submenu given its own `highlight` takes it over its menu's",
    async (_, Root, Content, Sub, SubContent) => {
      render(
        <Root>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <Content data-testid="content">
            <ContextMenuItem>Rename</ContextMenuItem>
            <Sub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <SubContent data-testid="sub-content" highlight={false}>
                <ContextMenuItem>Mail</ContextMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )
      fireEvent.contextMenu(screen.getByText('Canvas'))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect([
        screen.getByTestId('content').querySelectorAll('[data-slot="menu-highlight"]').length,
        screen.getByTestId('sub-content').querySelectorAll('[data-slot="menu-highlight"]').length,
        ['Rename', 'Share', 'Mail'].map(ownFocus),
      ]).toEqual([1, 0, [[], [], ['focus:bg-accent']]])
    },
  )
})

describe('registry-ui ContextMenu items', () => {
  function View({ onShow, onZoom }: { onShow: (checked: boolean) => void; onZoom: (value: string) => void }) {
    const [ruler, setRuler] = React.useState(true)
    const [zoom, setZoom] = React.useState('fit')
    return (
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel inset>View</ContextMenuLabel>
          <ContextMenuCheckboxItem
            checked={ruler}
            onCheckedChange={(checked) => {
              setRuler(checked === true)
              onShow(checked === true)
            }}>
            Ruler
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator data-testid="separator" />
          <ContextMenuRadioGroup
            onValueChange={(value) => {
              setZoom(value)
              onZoom(value)
            }}
            value={zoom}>
            <ContextMenuRadioItem value="fit">Fit</ContextMenuRadioItem>
            <ContextMenuRadioItem value="actual">Actual size</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuItem inset>Reset zoom</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger inset>Export</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>PNG</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    )
  }

  test('gives a plain item, given no variant, the default one, whose icons take the accent colour on focus', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Paste</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    const paste = screen.getByText('Paste')

    expect([
      paste.className.split(' ').includes('focus:*:[svg]:text-accent-foreground'),
      paste.getAttribute('data-variant'),
    ]).toEqual([true, 'default'])
  })

  test('marks the checked item and the chosen radio, and hands each change to its owner', async () => {
    const onShow = vi.fn()
    const onZoom = vi.fn()
    render(<View onShow={onShow} onZoom={onZoom} />)
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    const ruler = screen.getByRole('menuitemcheckbox', { name: 'Ruler' })
    const actual = screen.getByRole('menuitemradio', { name: 'Actual size' })
    expect(screen.getByRole('menuitem', { name: 'Reset zoom' }).className.split(' ')).toContain('ps-8')
    expect(screen.getByRole('menuitem', { name: 'Export' }).className.split(' ')).toContain('ps-8')
    expect([ruler.getAttribute('aria-checked'), ruler.querySelector('svg') !== null]).toEqual(['true', true])
    expect([actual.getAttribute('aria-checked'), actual.querySelector('svg')]).toEqual(['false', null])
    expect(ruler.querySelector('svg')?.getAttribute('class')).toContain('lucide-check')
    expect(screen.getByRole('menuitemradio', { name: 'Fit' }).querySelector('svg')?.getAttribute('class')).toContain(
      'lucide-circle',
    )
    expect(screen.getByText('View').className).toContain('ps-8')
    expect(screen.getByTestId('separator').className).toContain('bg-border')

    fireEvent.click(ruler)

    expect(onShow).toHaveBeenCalledWith(false)
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Actual size' }))
    expect(onZoom).toHaveBeenCalledWith('actual')
  })

  test('turns the sliding highlight red under a destructive item, as the dropdown menu does, with no red box of its own', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Rename</ContextMenuItem>
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    const highlight = document.querySelector<HTMLElement>('[data-slot="menu-highlight"]')
    const remove = screen.getByRole('menuitem', { name: 'Delete' })
    const seen = []

    fireEvent.pointerOver(remove)
    seen.push(highlight?.getAttribute('data-variant'))
    fireEvent.pointerOver(screen.getByRole('menuitem', { name: 'Rename' }))
    seen.push(highlight?.getAttribute('data-variant'))

    expect([
      seen,
      highlight?.className.split(' ').includes('data-[variant=destructive]:bg-destructive/10'),
      remove.className.split(' ').filter((name) => name.includes('bg-')),
    ]).toEqual([['destructive', 'default'], true, []])
  })

  test('draws a destructive item in its colour, and sizes an icon a gap from the text of an item or a submenu trigger', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem variant="destructive">
            <svg aria-hidden="true" />
            Delete
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <svg aria-hidden="true" />
              Share
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Link</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    const remove = screen.getByRole('menuitem', { name: 'Delete' })
    const classes = [remove, screen.getByRole('menuitem', { name: 'Share' })].map((row) => row.className.split(' '))

    expect([
      remove.hasAttribute('variant'),
      ...classes.map((names) =>
        ['text-destructive', 'gap-2', '[&_svg:not([class*=size-])]:size-4'].filter((name) => names.includes(name)),
      ),
    ]).toEqual([
      false,
      ['text-destructive', 'gap-2', '[&_svg:not([class*=size-])]:size-4'],
      ['gap-2', '[&_svg:not([class*=size-])]:size-4'],
    ])
  })
})

describe('registry-ui ContextMenuShortcut', () => {
  test('spells its keys out when it has no label, and runs onKeysPressed on them', () => {
    const onKeysPressed = vi.fn()
    const { unmount } = render(<ContextMenuShortcut keys="ctrl+shift+d" onKeysPressed={onKeysPressed} />)
    expect(document.querySelector('[data-slot="context-menu-shortcut"]')?.textContent).not.toBe('')

    fireEvent.keyDown(document, { ctrlKey: true, key: 'd', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)

    unmount()
    fireEvent.keyDown(document, { ctrlKey: true, key: 'd', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)
  })

  test('shows its label over the keys, and binds nothing without onKeysPressed', () => {
    render(<ContextMenuShortcut keys="ctrl+shift+d">Duplicate</ContextMenuShortcut>)

    expect(document.querySelector('[data-slot="context-menu-shortcut"]')?.textContent).toBe('Duplicate')
  })

  test("hydrates the keys a server drew, then shows the browser's own", async () => {
    const { container, errors, html, unmount } = await hydrateOnMac(<ContextMenuShortcut keys="mod+shift+e" />)

    expect(html).toContain('>Ctrl+Shift+E</span>')
    expect(errors).toEqual([])
    expect(container.querySelector('[data-slot="context-menu-shortcut"]')?.textContent).toBe('Cmd+Shift+E')
    unmount()
  })
})

describe('registry-ui MotionContextMenuContent while it closes', () => {
  async function openThenChoose() {
    const onOpenChange = vi.fn()
    render(
      <>
        <MotionContextMenu onOpenChange={onOpenChange}>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <MotionContextMenuContent>
            <ContextMenuItem>Paste</ContextMenuItem>
          </MotionContextMenuContent>
        </MotionContextMenu>
        <button type="button">Elsewhere</button>
      </>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Paste' }))
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
    return { elsewhere: screen.getByRole('button', { name: 'Elsewhere', hidden: true }), onOpenChange }
  }

  test('takes no second close from a press outside as it animates out', async () => {
    const { elsewhere, onOpenChange } = await openThenChoose()

    fireEvent.pointerDown(elsewhere)

    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
  })

  test('opens again on the first right-click while it animates out', async () => {
    const { onOpenChange } = await openThenChoose()
    const canvas = screen.getByText('Canvas')

    fireEvent.pointerDown(canvas, { button: 2 })
    fireEvent.contextMenu(canvas)
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))

    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]])
    expect(screen.getAllByRole('menu').map((menu) => menu.getAttribute('data-state'))).toEqual(['open'])
  })

  test('takes no second close from focus moving outside as it animates out', async () => {
    const { elsewhere, onOpenChange } = await openThenChoose()

    act(() => elsewhere.focus())

    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
  })
})

describe('registry-ui MotionContextMenu closing', () => {
  function view(props: { modal?: boolean } = {}) {
    return (
      <MotionContextMenu {...props}>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <MotionContextMenuContent>
          <ContextMenuItem>Paste</ContextMenuItem>
        </MotionContextMenuContent>
      </MotionContextMenu>
    )
  }

  test('closes on a press outside, holding the menu without presses until its exit ends', async () => {
    render(view())
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    const menu = screen.getByRole('menu')

    fireEvent.pointerDown(document.body, { button: 0 })

    await waitFor(() => expect(menu.style.pointerEvents).toBe('none'))
    await waitFor(() => expect(screen.queryByText('Paste')).toBeNull(), { timeout: 3000 })
  })

  test('closes a non-modal menu when focus moves outside it', async () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        {view({ modal: false })}
      </>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    const menu = screen.getByRole('menu')

    act(() => screen.getByRole('button', { name: 'Elsewhere' }).focus())

    await waitFor(() => expect(menu.style.pointerEvents).toBe('none'))
  })

  test('holds a closing submenu in the page without presses', async () => {
    render(
      <MotionContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <MotionContextMenuContent>
          <MotionContextMenuSub>
            <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
            <MotionContextMenuSubContent data-testid="sub">
              <ContextMenuItem>Mail</ContextMenuItem>
            </MotionContextMenuSubContent>
          </MotionContextMenuSub>
        </MotionContextMenuContent>
      </MotionContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    const sub = screen.getByTestId('sub')

    fireEvent.keyDown(screen.getByText('Mail'), { key: 'ArrowLeft' })

    await waitFor(() => expect(sub.style.pointerEvents).toBe('none'))
  })
})

describe('registry-ui ContextMenu container', () => {
  test.each([
    ['ContextMenuContent', ContextMenu, ContextMenuContent],
    ['MotionContextMenuContent', MotionContextMenu, MotionContextMenuContent],
  ] as const)('%s portals into the element it is given', async (_, Root, Content) => {
    const element = document.createElement('section')
    document.body.append(element)
    render(
      <Root>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <Content container={element}>
          <ContextMenuItem>Paste</ContextMenuItem>
        </Content>
      </Root>,
    )

    fireEvent.contextMenu(screen.getByText('Canvas'))
    await act(async () => {})

    expect(element.contains(screen.getByRole('menuitem', { name: 'Paste' }))).toBe(true)
    element.remove()
  })

  test.each(MENUS)(
    '%s opens a submenu in the element its menu portals into',
    async (_, Root, Content, Sub, SubContent) => {
      const element = document.createElement('section')
      document.body.append(element)
      render(
        <Root>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <Content container={element}>
            <Sub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <SubContent>
                <ContextMenuItem>Mail</ContextMenuItem>
              </SubContent>
            </Sub>
          </Content>
        </Root>,
      )

      fireEvent.contextMenu(screen.getByText('Canvas'))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect(element.contains(screen.getByText('Mail'))).toBe(true)
      element.remove()
    },
  )
})
