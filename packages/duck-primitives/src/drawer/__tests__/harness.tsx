import { act, fireEvent, render, screen } from '@testing-library/react'
import type * as React from 'react'
import { vi } from 'vitest'
import * as Drawer from '../index'

export interface IHarnessProps extends Drawer.IDrawer.IProps {
  content?: React.ComponentProps<typeof Drawer.Content>
  handle?: React.ComponentProps<typeof Drawer.Handle> | false
  inside?: React.ReactNode
  overlay?: boolean
}

export function Harness({ content, handle = false, inside, overlay = true, children, ...props }: IHarnessProps) {
  return (
    <Drawer.Root {...props}>
      <Drawer.Trigger>Open</Drawer.Trigger>
      <Drawer.Portal>
        {overlay && <Drawer.Overlay data-testid="overlay" />}
        <Drawer.Content aria-describedby={undefined} data-testid="content" {...content}>
          <Drawer.Title>Title</Drawer.Title>
          {handle !== false && <Drawer.Handle data-testid="handle" {...handle} />}
          {inside}
          <Drawer.Close>Close</Drawer.Close>
        </Drawer.Content>
      </Drawer.Portal>
      {children}
    </Drawer.Root>
  )
}

export const content = () => screen.getByTestId('content')
export const queryContent = () => screen.queryByTestId('content')
export const overlay = () => screen.getByTestId('overlay')

/** jsdom lays nothing out, so a drawer reports the box a test gives it. */
export function layout(element: HTMLElement, { height = 400, width = 400, top = 400 } = {}) {
  Object.defineProperty(element, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({ bottom: top + height, height, left: 0, right: width, top, width, x: 0, y: top }),
  })
}

export function openAt(ui: React.ReactElement, box?: Parameters<typeof layout>[1]) {
  const view = render(ui)
  layout(content(), box)
  return view
}

type PointerType = 'mouse' | 'touch'
const point = (value: number, axis: 'x' | 'y', pointerType: PointerType) => ({
  clientX: axis === 'x' ? value : 0,
  clientY: axis === 'y' ? value : 0,
  pointerId: 1,
  pointerType,
})

export interface IDragOptions {
  axis?: 'x' | 'y'
  ms?: number
  steps?: number
  pointerType?: PointerType
  release?: boolean
}

/** A press, a move in `steps` over `ms` of clock, and a release, all on `target`. */
export function drag(target: Element, from: number, to: number, options: IDragOptions = {}) {
  const { axis = 'y', ms = 2000, steps = 4, pointerType = 'mouse', release = true } = options
  const start = Date.now()
  fireEvent.pointerDown(target, point(from, axis, pointerType))
  for (let step = 1; step <= steps; step++) {
    vi.setSystemTime(start + (ms * step) / steps)
    fireEvent.pointerMove(target, point(from + ((to - from) * step) / steps, axis, pointerType))
  }
  if (release) fireEvent.pointerUp(target, point(to, axis, pointerType))
}

/** Past the half second after opening during which a drag still scrolls. */
export const settle = () => act(() => vi.advanceTimersByTime(600))

export const transformOf = (element: HTMLElement) => element.style.transform
