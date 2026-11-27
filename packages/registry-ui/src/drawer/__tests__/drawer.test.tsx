import { cleanup, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { DirectionProvider } from '../../direction'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerNestedRoot,
  DrawerTitle,
  DrawerTrigger,
} from '../drawer'

const { matchMedia } = window

beforeEach(() => {
  const media = (query: string) => ({
    addEventListener: () => {},
    matches: false,
    media: query,
    removeEventListener: () => {},
  })
  Object.assign(globalThis, { matchMedia: media })
  Object.assign(window, { matchMedia: media })
})

afterEach(() => {
  cleanup()
  Object.assign(globalThis, { matchMedia })
  Object.assign(window, { matchMedia })
})

type Side = 'top' | 'bottom' | 'left' | 'right'

function Sheet({ side }: { side?: Side }) {
  return (
    <Drawer defaultOpen direction={side}>
      <DrawerContent overlayProps={{ className: 'backdrop-blur' }}>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the ducks down.</DrawerDescription>
        <DrawerFooter>Apply</DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

const opensFrom = () => screen.getByRole('dialog').getAttribute('data-direction')

describe('registry-ui Drawer', () => {
  test('opens from the bottom by default, with the overlay it is handed', () => {
    render(<Sheet />)

    expect(opensFrom()).toBe('bottom')
    expect(document.querySelector('[data-slot="drawer-overlay"]')?.className).toContain('backdrop-blur')
  })

  test.each([
    ['left', 'right'],
    ['right', 'left'],
    ['top', 'top'],
  ] as const)(
    'opens a %s drawer from the %s in a right-to-left page, and lays its text out right to left',
    (side, from) => {
      render(
        <DirectionProvider dir="rtl">
          <Sheet side={side} />
        </DirectionProvider>,
      )

      expect(opensFrom()).toBe(from)
      for (const slot of ['drawer-content', 'drawer-title', 'drawer-description', 'drawer-footer']) {
        expect(document.querySelector(`[data-slot="${slot}"]`)?.getAttribute('dir')).toBe('rtl')
      }
    },
  )

  test('draws the footer as a muted strip that meets the edge of a bottom drawer, past the home-indicator padding', () => {
    render(<Sheet />)

    expect(screen.getByText('Apply').className.split(' ')).toEqual(
      expect.arrayContaining([
        'mt-auto',
        'border-t',
        'bg-muted/50',
        'group-data-[direction=bottom]/drawer-content:last:-mb-[env(safe-area-inset-bottom)]',
        'group-data-[direction=bottom]/drawer-content:last:pb-[calc(1rem+env(safe-area-inset-bottom))]',
      ]),
    )
  })

  test('keeps a left drawer on the left in a left-to-right page', () => {
    render(<Sheet side="left" />)

    expect(opensFrom()).toBe('left')
  })

  test('opens a nested drawer from its content, flipping its side in a right-to-left page like the root', () => {
    render(
      <DirectionProvider dir="rtl">
        <Drawer defaultOpen>
          <DrawerContent>
            <DrawerTitle>Order</DrawerTitle>
            <DrawerDescription>Two items.</DrawerDescription>
            <DrawerNestedRoot defaultOpen direction="left">
              <DrawerTrigger>Change</DrawerTrigger>
              <DrawerContent>
                <DrawerTitle>Delivery</DrawerTitle>
                <DrawerDescription>Pick a slot.</DrawerDescription>
              </DrawerContent>
            </DrawerNestedRoot>
          </DrawerContent>
        </Drawer>
      </DirectionProvider>,
    )

    expect(screen.getByRole('dialog', { name: 'Delivery' }).getAttribute('data-direction')).toBe('right')
  })

  test('draws its own overlay when a nested drawer opens', () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerTitle>Order</DrawerTitle>
          <DrawerDescription>Two items.</DrawerDescription>
          <DrawerNestedRoot defaultOpen>
            <DrawerContent>
              <DrawerTitle>Delivery</DrawerTitle>
              <DrawerDescription>Pick a slot.</DrawerDescription>
            </DrawerContent>
          </DrawerNestedRoot>
        </DrawerContent>
      </Drawer>,
    )

    const overlays = Array.from(document.querySelectorAll('[data-slot="drawer-overlay"]'))
    expect(overlays.map((overlay) => overlay.hasAttribute('data-nested'))).toEqual([false, true])
    expect(overlays[1]?.className).not.toContain('bg-transparent')
  })

  test('lays its overlay over the page as high as its content, so a page header with its own layer dims too', () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerTitle>Order</DrawerTitle>
          <DrawerDescription>Two items.</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    )

    const overlay = document.querySelector('[data-slot="drawer-overlay"]')
    expect(overlay?.classList.contains('z-50')).toBe(true)
    expect(screen.getByRole('dialog', { name: 'Order' }).classList.contains('z-50')).toBe(true)
  })
})
