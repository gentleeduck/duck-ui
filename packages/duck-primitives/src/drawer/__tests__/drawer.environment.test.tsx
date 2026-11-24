import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { freshDom } from '../../__tests__/dom'
import { DRAWER_TRANSITION } from '../drawer.constants'
import * as Drawer from '../index'
import { trustedViewportHeight } from '../use-keyboard-reposition'
import { useNestedDrawers } from '../use-nested-drawers'
import { content, drag, Harness, layout, queryContent, settle, transformOf } from './harness'

freshDom()

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.style.background = ''
})

describe('scaling the page behind', () => {
  const wrapper = () => document.querySelector<HTMLElement>('[data-drawer-wrapper]') as HTMLElement

  it('warns once in development when no element is marked as the page wrapper', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<Harness open shouldScaleBackground />)
    rerender(<Harness open={false} shouldScaleBackground />)
    rerender(<Harness open shouldScaleBackground />)

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain('data-drawer-wrapper')
  })

  it('scales the wrapper back under a drawer past the safe-area inset, paints the body, and eases both back after closing (vaul #557)', () => {
    render(
      <div data-drawer-wrapper="" style={{ color: 'red' }}>
        <Harness shouldScaleBackground />
      </div>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))

    expect(wrapper().style.transform).toMatch(
      /^scale\(0\.96\d+\) translate3d\(0, calc\(\(env\(safe-area-inset-top\) \+ 14px\) \* 1\), 0\)$/,
    )
    expect([wrapper().style.borderRadius, wrapper().style.transformOrigin, wrapper().style.overflow]).toEqual([
      '8px',
      'top',
      'hidden',
    ])
    expect(document.body.style.background).toBe('black')

    fireEvent.click(screen.getByText('Close'))

    expect(wrapper().style.transform).toBe('')
    expect([wrapper().style.color, wrapper().style.transitionProperty, wrapper().style.overflow]).toEqual([
      'red',
      'transform, border-radius',
      'hidden',
    ])
    expect(document.body.style.background).toBe('black')

    act(() => vi.advanceTimersByTime(500))

    expect(wrapper().getAttribute('style')).toBe('color: red;')
    expect(document.body.style.background).toBe('')
  })

  it('opened again while easing back, scales from there and still gives the page its own styles in the end', () => {
    render(
      <div data-drawer-wrapper="" style={{ color: 'red' }}>
        <Harness shouldScaleBackground />
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    fireEvent.click(screen.getByText('Close'))
    act(() => vi.advanceTimersByTime(200))

    fireEvent.click(screen.getByText('Open'))

    expect(wrapper().style.transform).toContain('scale(')

    fireEvent.click(screen.getByText('Close'))
    act(() => vi.advanceTimersByTime(500))

    expect(wrapper().getAttribute('style')).toBe('color: red;')
  })

  it('keeps the body painted when it opens again before the colour is taken away', () => {
    render(
      <div data-drawer-wrapper="">
        <Harness shouldScaleBackground />
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    fireEvent.click(screen.getByText('Close'))
    act(() => vi.advanceTimersByTime(200))

    fireEvent.click(screen.getByText('Open'))
    act(() => vi.advanceTimersByTime(500))

    expect(document.body.style.background).toBe('black')
  })

  it.each([
    ['a colour of its own', { backgroundColor: 'navy' }, 'navy'],
    ['no paint with setBackgroundColorOnScale off', { setBackgroundColorOnScale: false }, ''],
    ['no paint with noBodyStyles', { noBodyStyles: true }, ''],
  ])('paints %s (vaul #552)', (_, props, background) => {
    render(
      <div data-drawer-wrapper="">
        <Harness defaultOpen shouldScaleBackground {...props} />
      </div>,
    )

    expect(document.body.style.background).toBe(background)
  })

  it('scales along x from a side, by the wrapper width', () => {
    render(
      <div data-drawer-wrapper="">
        <Harness defaultOpen direction="right" shouldScaleBackground />
      </div>,
    )

    expect(wrapper().style.transformOrigin).toBe('left')
    expect(wrapper().style.transform).toContain('translate3d(calc(')
  })

  it('scales by the wrapper size where it has one (vaul #537)', () => {
    const frame = document.body.appendChild(document.createElement('div'))
    frame.setAttribute('data-drawer-wrapper', '')
    Object.defineProperty(frame, 'offsetHeight', { configurable: true, value: 260 })
    render(<Harness defaultOpen shouldScaleBackground />)

    expect(frame.style.transform).toMatch(/^scale\(0\.9\) /)
    frame.remove()
  })

  it('takes the wrapper inside its container before one elsewhere on the page', () => {
    const outer = document.body.appendChild(document.createElement('div'))
    outer.setAttribute('data-drawer-wrapper', '')
    const frame = document.body.appendChild(document.createElement('section'))
    const inner = frame.appendChild(document.createElement('div'))
    inner.setAttribute('data-vaul-drawer-wrapper', '')
    render(<Harness container={frame} defaultOpen shouldScaleBackground />)

    expect(inner.style.transform).toContain('scale(')
    expect(outer.style.transform).toBe('')
    outer.remove()
    frame.remove()
  })

  it('leaves the page alone while a drag moves a drawer that does not scale it', () => {
    render(
      <div data-drawer-wrapper="">
        <Harness defaultOpen />
      </div>,
    )
    layout(content())
    settle()

    drag(content(), 0, 40)

    expect(wrapper().style.transform).toBe('')
  })
})

describe('the on-screen keyboard', () => {
  let viewport: EventTarget & { height: number; offsetTop: number }

  beforeEach(() => {
    viewport = Object.assign(new EventTarget(), { height: 768, offsetTop: 0 })
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport })
  })

  afterEach(() => {
    Reflect.deleteProperty(window, 'visualViewport')
  })

  const resize = (height: number, offsetTop = 0) => {
    Object.assign(viewport, { height, offsetTop })
    act(() => {
      viewport.dispatchEvent(new Event('resize'))
    })
  }

  function openWithField(props: Drawer.IDrawer.IProps = {}, box = { height: 300, top: 468 }) {
    render(<Harness defaultOpen inside={<input aria-label="Name" />} {...props} />)
    layout(content(), box)
    act(() => screen.getByRole('textbox', { name: 'Name' }).focus())
  }

  it('rises above the keyboard while a field inside has focus, and settles back once it closes', () => {
    openWithField()

    resize(400)

    expect([content().style.height, content().style.bottom]).toEqual(['300px', '368px'])

    resize(768)

    expect([content().style.height, content().style.bottom]).toEqual(['300px', '0px'])
  })

  it('shrinks to fit when it is taller than the space left', () => {
    openWithField({}, { height: 700, top: 68 })

    resize(400)

    expect(content().style.height).toBe('332px')
  })

  it('takes a small change of the viewport for its toolbars, not the keyboard', () => {
    openWithField()

    resize(740)

    expect(content().style.bottom).toBe('28px')
    expect(content().style.height).toBe('300px')
  })

  it('leaves the gap at the top when it is taller than the space but not most of the screen', () => {
    openWithField({}, { height: 500, top: 268 })

    resize(400)

    expect(content().style.height).toBe('374px')
  })

  it('shrinks in place with fixed', () => {
    openWithField({ fixed: true })

    resize(400)

    expect(content().style.height).toBe('0px')
  })

  it('counts the page moving up in Android pan mode as the keyboard', () => {
    openWithField()

    resize(768, 300)

    expect(content().style.bottom).toBe('300px')
  })

  it('leaves the height to Android and mobile Firefox once the keyboard closes (vaul #539)', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 14)')
    openWithField()
    resize(400)
    content().style.height = '123px'

    resize(768)

    expect(content().style.height).toBe('123px')
  })

  it('measures the keyboard on top of the snap point it rests at, and sits at the bottom once it closes', () => {
    render(<Harness defaultOpen inside={<input aria-label="Name" />} snapPoints={[0.5, 1]} />)
    layout(content(), { height: 768, top: 0 })
    act(() => screen.getByRole('textbox', { name: 'Name' }).focus())

    resize(400)

    expect(content().style.bottom).toBe('752px')

    resize(768)

    expect(content().style.bottom).toBe('0px')
  })

  it('ignores a field outside it, which belongs to another layer (vaul #633)', () => {
    render(
      <>
        <input aria-label="Elsewhere" />
        <Harness defaultOpen modal={false} />
      </>,
    )
    layout(content())
    act(() => screen.getByRole('textbox', { name: 'Elsewhere' }).focus())

    resize(400)

    expect(content().style.bottom).toBe('')
  })

  it('does nothing with repositionInputs off, while closed, or with no content mounted', () => {
    openWithField({ repositionInputs: false })
    resize(400)

    expect(content().style.bottom).toBe('')

    render(<Drawer.Root open />)

    expect(() => resize(300)).not.toThrow()
  })

  it('trusts no height iOS reports for a frame while its toolbars move (vaul #636)', () => {
    expect(trustedViewportHeight(undefined, 800, 0)).toBe(800)
    expect(trustedViewportHeight(Number.NaN, 800, 500)).toBe(500)
    expect(trustedViewportHeight(0, 800, 500)).toBe(500)
    expect(trustedViewportHeight(40, 800, 500)).toBe(500)
    expect(trustedViewportHeight(40, 200, 0)).toBe(40)
    expect(trustedViewportHeight(900, 800, 0)).toBe(800)
    expect(trustedViewportHeight(450, 800, 500)).toBe(450)
  })
})

describe('nested drawers', () => {
  function Nested({ nestedOpen }: { nestedOpen?: boolean }) {
    return (
      <Harness
        defaultOpen
        inside={
          <Drawer.NestedRoot open={nestedOpen}>
            <Drawer.Trigger>Nested</Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Content aria-describedby={undefined} data-testid="nested">
                <Drawer.Title>Inner</Drawer.Title>
                <Drawer.Close>Back</Drawer.Close>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.NestedRoot>
        }
      />
    )
  }

  const behind = 'scale(0.984375) translate3d(0, -16px, 0)'

  it('scales the drawer behind back while a nested one is open, and returns it as that one closes', () => {
    render(<Nested />)
    const outer = content()

    fireEvent.click(screen.getByText('Nested'))

    expect([transformOf(outer), outer.style.transition]).toEqual([behind, DRAWER_TRANSITION])

    fireEvent.click(screen.getByText('Back'))

    expect(transformOf(outer)).toBe('scale(1) translate3d(0, 0px, 0)')

    act(() => vi.advanceTimersByTime(500))

    expect([transformOf(outer), outer.style.transition]).toEqual(['translate3d(0, 0px, 0)', 'none'])
  })

  it('follows a drag of the nested one, and goes back behind it when that one stays', () => {
    render(<Nested />)
    const outer = content()
    fireEvent.click(screen.getByText('Nested'))
    const inner = screen.getByTestId('nested')
    layout(inner)
    settle()

    drag(inner, 0, 50, { release: false, steps: 1 })

    expect([transformOf(outer), outer.style.transition]).toEqual([
      'scale(0.986328125) translate3d(0, -14px, 0)',
      'none',
    ])

    fireEvent.pointerUp(inner, { clientY: 50, pointerId: 1, pointerType: 'mouse' })

    expect([transformOf(outer), outer.style.transition]).toEqual([behind, DRAWER_TRANSITION])
  })

  it('stacks a nested drawer opened through open too (vaul #540)', () => {
    const { rerender } = render(<Nested nestedOpen={false} />)

    rerender(<Nested nestedOpen />)

    expect(transformOf(content())).toBe(behind)
  })

  it('returns the drawer behind to the translate it reports once scaled back', () => {
    render(<Nested />)
    fireEvent.click(screen.getByText('Nested'))
    fireEvent.click(screen.getByText('Back'))
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      transform: 'matrix(1, 0, 0, 1, 0, 32)',
    } as CSSStyleDeclaration)

    act(() => vi.advanceTimersByTime(500))

    expect(transformOf(content())).toBe('translate3d(0, 32px, 0)')
  })

  it('lets the timer go quietly once the drawer behind has closed', () => {
    render(<Nested />)
    fireEvent.click(screen.getByText('Nested'))
    fireEvent.click(screen.getByText('Back'))

    fireEvent.click(screen.getByText('Close'))

    expect(queryContent()).toBeNull()
    expect(() => act(() => vi.advanceTimersByTime(500))).not.toThrow()
  })

  it('moves nothing on a release that closes, and clears its timer on unmount', () => {
    const node = document.createElement('div')
    const ref = { current: node }
    const { result, unmount } = renderHook(() => useNestedDrawers(ref, 'bottom', 0))

    result.current.onNestedRelease(false)

    expect(node.style.transform).toBe('')

    result.current.onNestedOpenChange(false)
    unmount()

    expect(() => vi.advanceTimersByTime(500)).not.toThrow()
  })

  it('tolerates being marked nested with no drawer around it', () => {
    const { rerender } = render(<Harness nested open={false} />)

    rerender(<Harness nested open />)
    layout(content())
    settle()
    drag(content(), 0, 50)

    expect(content()).toBeTruthy()
  })
})
