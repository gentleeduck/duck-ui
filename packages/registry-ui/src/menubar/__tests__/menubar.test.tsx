import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { hydrateOnMac } from '../../_internal/__tests__/hydrate-on-mac'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '../menubar'
import { MotionMenubarContent } from '../motion-menubar'

afterEach(cleanup)

const bar = (props: React.ComponentProps<typeof Menubar>) =>
  renderToStaticMarkup(
    <Menubar {...props}>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
      </MenubarMenu>
    </Menubar>,
  )

describe('registry-ui menubar', () => {
  test('a vertical bar carries the orientation its column layout keys on', () => {
    const html = bar({ orientation: 'vertical' })

    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toMatch(/role="menubar"[^>]*data-orientation="vertical"/)
  })

  test('keeps an element given through asChild as the bar itself, with no highlight put in it', () => {
    render(
      <Menubar asChild>
        <nav>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
          </MenubarMenu>
        </nav>
      </Menubar>,
    )

    expect([screen.getByRole('menubar').tagName, document.querySelector('[data-slot="menubar-highlight"]')]).toEqual([
      'NAV',
      null,
    ])
  })

  test('a disabled bar disables its triggers', () => {
    const html = bar({ disabled: true })

    expect(html).toMatch(/data-slot="menubar-trigger"[^>]*data-disabled=""[^>]*disabled=""/)
  })

  test('a disabled trigger takes no hover fill', () => {
    const page = document.createElement('div')
    page.innerHTML = bar({ disabled: true })
    const trigger = page.querySelector('[data-slot="menubar-trigger"]') as Element

    expect(trigger.className.split(' ').filter((name) => /^hover:/.test(name))).toEqual([])
  })
})

const CONTENTS = [
  ['MenubarContent', MenubarContent],
  ['MotionMenubarContent', MotionMenubarContent],
] as const

async function openFileAndShare(Content: (typeof CONTENTS)[number][1]) {
  render(
    <Menubar>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
        <Content data-testid="content">
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent data-testid="sub-content">
              <MenubarItem>Mail</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </Content>
      </MenubarMenu>
    </Menubar>,
  )
  fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
  fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
}

describe('registry-ui menubar sub trigger', () => {
  test('a disabled sub trigger dims as a disabled item does, and takes no hover', async () => {
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger disabled>Share</MenubarSubTrigger>
              <MenubarSubContent />
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    const trigger = screen.getByText('Share')
    const names = trigger.className.split(' ')

    expect([
      trigger.hasAttribute('data-disabled'),
      names.includes('data-disabled:opacity-50'),
      names.filter((name) => /^hover:/.test(name)),
    ]).toEqual([true, true, []])
  })

  test('opens its submenu outside the menu, so the menu zooming shut cannot move it', async () => {
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent data-testid="content">
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent data-testid="sub-content">
                <MenubarItem>Email link</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(screen.getByTestId('content').contains(screen.getByTestId('sub-content'))).toBe(false)
  })
})

describe('registry-ui menubar highlight', () => {
  const ownFocus = (name: string) =>
    screen
      .getByText(name)
      .className.split(' ')
      .filter((name) => name.startsWith('focus:bg-'))

  test("slides over the bar's triggers, which draw no background of their own, unless the bar's `highlight` is off", () => {
    const triggers = (highlight?: boolean) => {
      render(
        <Menubar highlight={highlight}>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
          </MenubarMenu>
        </Menubar>,
      )
      const seen = [
        document.querySelectorAll('[data-slot="menubar"] > [data-slot="menubar-highlight"]').length,
        screen
          .getByText('File')
          .className.split(' ')
          .filter((name) => /^(not-data-disabled:hover|focus|data-\[state=open\]):bg-/.test(name)),
      ]
      cleanup()
      return seen
    }

    expect([triggers(), triggers(false)]).toEqual([
      [1, []],
      [0, ['not-data-disabled:hover:bg-accent', 'focus:bg-accent', 'data-[state=open]:bg-accent']],
    ])
  })

  test.each(CONTENTS)(
    '%s with `highlight` off draws no sliding highlight, and each item its own focus, in its submenus too',
    async (_, Content) => {
      render(
        <Menubar>
          <MenubarMenu value="file">
            <MenubarTrigger>File</MenubarTrigger>
            <Content highlight={false}>
              <MenubarItem>New tab</MenubarItem>
              <MenubarCheckboxItem checked>Ruler</MenubarCheckboxItem>
              <MenubarRadioGroup value="fit">
                <MenubarRadioItem value="fit">Fit</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Mail</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </Content>
          </MenubarMenu>
        </Menubar>,
      )
      fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
      fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect([
        document.querySelectorAll('[data-slot="menu-highlight"]').length,
        ['New tab', 'Ruler', 'Fit', 'Share', 'Mail'].map(ownFocus),
      ]).toEqual([
        0,
        [['focus:bg-accent'], ['focus:bg-accent'], ['focus:bg-accent'], ['focus:bg-accent'], ['focus:bg-accent']],
      ])
    },
  )

  test("keeps the highlight on by default, and a submenu given its own `highlight` takes it over its menu's", async () => {
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent data-testid="content">
            <MenubarItem>New tab</MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent data-testid="sub-content" highlight={false}>
                <MenubarItem>Mail</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect([
      screen.getByTestId('content').querySelectorAll('[data-slot="menu-highlight"]').length,
      screen.getByTestId('sub-content').querySelectorAll('[data-slot="menu-highlight"]').length,
      ['New tab', 'Share', 'Mail'].map(ownFocus),
    ]).toEqual([1, 0, [[], [], ['focus:bg-accent']]])
  })
})

describe('registry-ui menubar content', () => {
  test.each(CONTENTS)(
    '%s grows each menu from where the popper placed it and scrolls one taller than the viewport',
    async (_, Content) => {
      await openFileAndShare(Content)

      for (const testId of ['content', 'sub-content']) {
        const classes = screen.getByTestId(testId).className.split(' ')
        expect(classes).toContain('max-h-(--gentleduck-menubar-content-available-height)')
        expect(classes.filter((name) => name.startsWith('overflow-') || name.startsWith('origin-'))).toEqual([
          'origin-(--gentleduck-menubar-content-transform-origin)',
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
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent asChild>
            <section>
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent asChild>
                  <aside>
                    <MenubarItem>Mail</MenubarItem>
                  </aside>
                </MenubarSubContent>
              </MenubarSub>
            </section>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(screen.getAllByRole('menu').map((menu) => menu.tagName)).toEqual(['SECTION', 'ASIDE'])
    expect(document.querySelector('[data-slot="menu-highlight"]')).toBeNull()
  })

  function fileAndEdit(Content: (typeof CONTENTS)[number][1]) {
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <Content data-testid="file" forceMount>
            <MenubarItem>New</MenubarItem>
          </Content>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>Edit</MenubarTrigger>
          <Content data-testid="edit">
            <MenubarItem>Undo</MenubarItem>
          </Content>
        </MenubarMenu>
      </Menubar>,
    )
  }

  const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

  test('MenubarContent shuts a menu without its closing animation when the next one on the bar opens in its place', async () => {
    fileAndEdit(MenubarContent)
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await tick()
    const opened = screen.getByTestId('file').className.split(' ').includes('animate-none!')

    fireEvent.keyDown(screen.getByTestId('file'), { key: 'ArrowRight' })
    await tick()

    expect([opened, screen.getByTestId('file').className.split(' ').includes('animate-none!')]).toEqual([false, true])
    expect(screen.getByTestId('edit').getAttribute('data-state')).toBe('open')
  })

  test('MotionMenubarContent takes a menu away at once when the next one opens in its place, and fades one closed alone', async () => {
    fileAndEdit(MotionMenubarContent)
    fireEvent.keyDown(screen.getByText('File'), { key: 'Enter' })
    await tick()

    fireEvent.keyDown(screen.getByTestId('file'), { key: 'ArrowRight' })
    await tick()
    const replaced = [screen.queryByTestId('file'), screen.getByTestId('edit').getAttribute('data-state')]
    fireEvent.keyDown(screen.getByTestId('edit'), { key: 'Escape' })
    await tick()

    expect([...replaced, screen.queryByTestId('edit')?.getAttribute('data-state')]).toEqual([null, 'open', 'closed'])
  })

  test('MotionMenubarContent leaves its entrance to the spring', async () => {
    await openFileAndShare(MotionMenubarContent)

    const content = screen.getByTestId('content')
    expect(content.getAttribute('role')).toBe('menu')
    expect(content.className.split(' ').filter((name) => name.includes('animate-') || name.includes('-in-'))).toEqual(
      [],
    )
  })
})

describe('registry-ui MenubarShortcut', () => {
  test('spells its keys out when it has no label, and runs onKeysPressed on them while mounted', () => {
    const onKeysPressed = vi.fn()
    const { unmount } = render(<MenubarShortcut keys="shift+n" onKeysPressed={onKeysPressed} />)

    expect(document.querySelector('[data-slot="menubar-shortcut"]')?.textContent).toBe('Shift+N')
    fireEvent.keyDown(document, { key: 'N', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)

    unmount()
    fireEvent.keyDown(document, { key: 'N', shiftKey: true })
    expect(onKeysPressed).toHaveBeenCalledTimes(1)
  })

  test('shows its label over the keys, and draws nothing for no keys and no label', () => {
    render(
      <>
        <MenubarShortcut keys="shift+n">New</MenubarShortcut>
        <MenubarShortcut />
      </>,
    )

    expect(Array.from(document.querySelectorAll('[data-slot="menubar-shortcut"]'), (node) => node.textContent)).toEqual(
      ['New', ''],
    )
  })

  test("hydrates the keys a server drew, then shows the browser's own", async () => {
    const { container, errors, html, unmount } = await hydrateOnMac(<MenubarShortcut keys="mod+shift+e" />)

    expect(html).toContain('>Ctrl+Shift+E</span>')
    expect(errors).toEqual([])
    expect(container.querySelector('[data-slot="menubar-shortcut"]')?.textContent).toBe('Cmd+Shift+E')
    unmount()
  })
})

function View({ onShow, onSort }: { onShow: (show: boolean) => void; onSort: (sort: string) => void }) {
  const [show, setShow] = React.useState(true)
  const [sort, setSort] = React.useState('name')

  return (
    <Menubar>
      <MenubarMenu value="view">
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel inset>Columns</MenubarLabel>
            <MenubarCheckboxItem
              checked={show}
              onCheckedChange={(next) => {
                setShow(next === true)
                onShow(next === true)
              }}>
              Status
            </MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator data-testid="separator" />
          <MenubarRadioGroup
            onValueChange={(next) => {
              setSort(next)
              onSort(next)
            }}
            value={sort}>
            <MenubarRadioItem value="name">Name</MenubarRadioItem>
            <MenubarRadioItem value="date">Date</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarItem inset>Reset</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger inset>Share</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Link</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

const openView = async () => {
  fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'View' }), { button: 0, ctrlKey: false })
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
}

describe('registry-ui menubar items', () => {
  test('marks the checked item and radio, insets a label and an item, and reports each choice', async () => {
    const onShow = vi.fn()
    const onSort = vi.fn()
    render(<View onShow={onShow} onSort={onSort} />)
    await openView()

    const status = screen.getByRole('menuitemcheckbox', { name: 'Status' })
    expect(status.getAttribute('aria-checked')).toBe('true')
    expect(status.querySelectorAll('svg').length).toBe(1)
    expect(screen.getByRole('menuitemradio', { name: 'Name' }).getAttribute('aria-checked')).toBe('true')
    expect(status.querySelector('svg')?.getAttribute('class')).toContain('lucide-check')
    expect(screen.getByRole('menuitemradio', { name: 'Name' }).querySelector('svg')?.getAttribute('class')).toContain(
      'lucide-circle',
    )
    expect(screen.getByRole('menuitemradio', { name: 'Date' }).querySelectorAll('svg').length).toBe(0)
    for (const row of [status, screen.getByRole('menuitemradio', { name: 'Name' })]) {
      expect(row.className.split(' ')).toEqual(expect.arrayContaining(['ps-8', 'pe-2']))
      expect(row.querySelector('svg')?.closest('span.absolute')?.className.split(' ')).toContain('start-2')
    }
    expect(screen.getByText('Columns').className.split(' ')).toContain('ps-8')
    expect(screen.getByTestId('separator').getAttribute('role')).toBe('separator')
    expect(screen.getByTestId('separator').className.split(' ')).toContain('bg-border')
    expect(screen.getByRole('menuitem', { name: 'Reset' }).className.split(' ')).toContain('ps-8')
    expect(screen.getByRole('menuitem', { name: 'Share' }).className.split(' ')).toContain('ps-8')

    fireEvent.click(status)
    expect(onShow.mock.calls).toEqual([[false]])

    await openView()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Status' }).querySelectorAll('svg').length).toBe(0)
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Date' }))
    expect(onSort.mock.calls).toEqual([['date']])
  })
})

describe('registry-ui Menubar container', () => {
  test.each(CONTENTS)('%s portals into the element it is given', async (_, Content) => {
    const element = document.createElement('section')
    document.body.append(element)
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <Content container={element}>
            <MenubarItem>New tab</MenubarItem>
          </Content>
        </MenubarMenu>
      </Menubar>,
    )

    fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'File' }), { button: 0, ctrlKey: false })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(element.contains(screen.getByRole('menuitem', { name: 'New tab' }))).toBe(true)
    element.remove()
  })

  test.each(CONTENTS)('%s opens a submenu in the element its menu portals into', async (_, Content) => {
    const element = document.createElement('section')
    document.body.append(element)
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <Content container={element}>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </Content>
        </MenubarMenu>
      </Menubar>,
    )

    fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'File' }), { button: 0, ctrlKey: false })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    fireEvent.keyDown(screen.getByText('Share'), { key: 'ArrowRight' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect(element.contains(screen.getByText('Email link'))).toBe(true)
    element.remove()
  })
})
