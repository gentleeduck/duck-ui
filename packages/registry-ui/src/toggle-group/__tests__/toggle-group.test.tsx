import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { MotionToggleGroup, MotionToggleGroupItem } from '../motion-toggle-group'
import { ToggleGroup, ToggleGroupItem } from '../toggle-group'

afterEach(cleanup)

const INDICATOR = 'absolute inset-0 rounded-[inherit] bg-accent'

describe.each([
  ['ToggleGroup', ToggleGroup, ToggleGroupItem],
  ['MotionToggleGroup', MotionToggleGroup, MotionToggleGroupItem],
] as const)('registry-ui %s', (_, Group, Item) => {
  test('renders what an item function child returns as the value moves', async () => {
    render(
      <Group type="single" defaultValue="left">
        <Item value="left">{(pressed) => (pressed ? 'Left on' : 'Left')}</Item>
        <Item value="right">{(pressed) => (pressed ? 'Right on' : 'Right')}</Item>
      </Group>,
    )
    await act(async () => {})
    expect(screen.getAllByRole('radio').map((item) => item.textContent)).toEqual(['Left on', 'Right'])

    fireEvent.click(screen.getByRole('radio', { name: 'Right' }))

    expect(screen.getAllByRole('radio').map((item) => item.textContent)).toEqual(['Left', 'Right on'])
  })

  test('carries the primitive slots once', async () => {
    render(
      <Group type="multiple">
        <Item value="bold">Bold</Item>
      </Group>,
    )
    await act(async () => {})

    expect(screen.getByRole('toolbar').getAttribute('data-slot')).toBe('toggle-group')
    expect(screen.getByRole('button', { name: 'Bold' }).getAttribute('data-slot')).toBe('toggle-group-item')
  })
})

describe.each([
  ['ToggleGroup', ToggleGroup, ToggleGroupItem],
  ['MotionToggleGroup', MotionToggleGroup, MotionToggleGroupItem],
] as const)('registry-ui %s highlight', (_, Group, Item) => {
  test('slides over the items, which draw no hover of their own, unless `highlight` is off', async () => {
    const seen = async (highlight?: boolean) => {
      render(
        <Group highlight={highlight} type="multiple">
          <Item value="bold">Bold</Item>
        </Group>,
      )
      await act(async () => {})
      const out = [
        document.querySelectorAll('[data-slot="toggle-group"] > [data-slot="toggle-group-highlight"]').length,
        screen
          .getByRole('button', { name: 'Bold' })
          .className.split(' ')
          .filter((name) => name.includes('hover:bg-')),
      ]
      cleanup()
      return out
    }

    expect([await seen(), await seen(false)]).toEqual([
      [1, []],
      [0, ['not-data-disabled:hover:bg-muted']],
    ])
  })
})

describe('registry-ui ToggleGroup indicator', () => {
  const indicators = () =>
    document.querySelectorAll<HTMLElement>('[data-slot="toggle-group"] > [data-slot="toggle-group-indicator"]')

  test('keeps an element given through asChild as the group itself, with no highlight or indicator put in it', async () => {
    render(
      <ToggleGroup asChild defaultValue="left" type="single">
        <section>
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
        </section>
      </ToggleGroup>,
    )
    await act(async () => {})

    expect([
      document.querySelector('[data-slot="toggle-group"]')?.tagName,
      document.querySelectorAll('[data-slot="toggle-group-highlight"], [data-slot="toggle-group-indicator"]').length,
    ]).toEqual(['SECTION', 0])
  })

  test('a single group slides one fill to the item that is on, following it as the value moves', async () => {
    render(
      <ToggleGroup defaultValue="left" type="single">
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>,
    )
    await act(async () => {})
    const right = screen.getByRole('radio', { name: 'Right' })
    Object.defineProperty(right, 'offsetLeft', { configurable: true, value: 36 })
    const atStart = indicators()[0]?.hasAttribute('data-visible')

    fireEvent.click(right)
    await act(async () => {})

    expect([indicators().length, atStart, indicators()[0]?.style.transform]).toEqual([1, true, 'translate(36px, 0px)'])
  })

  test('a multiple group, whose items can be on together, a group with `highlight` off and a motion group, whose items draw their own, draw none', async () => {
    render(
      <>
        <ToggleGroup type="multiple">
          <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup defaultValue="left" highlight={false} type="single">
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
        </ToggleGroup>
        <MotionToggleGroup defaultValue="left" type="single">
          <MotionToggleGroupItem value="left">Left</MotionToggleGroupItem>
        </MotionToggleGroup>
      </>,
    )
    await act(async () => {})

    expect(indicators().length).toBe(0)
  })
})

describe('registry-ui ToggleGroup orientation', () => {
  test('a horizontal group is a row rounded at its first and last item, outline items sharing the border between them', () => {
    render(
      <ToggleGroup aria-label="Map" type="single" variant="outline">
        <ToggleGroupItem value="map">Map</ToggleGroupItem>
        <ToggleGroupItem value="satellite">Satellite</ToggleGroupItem>
      </ToggleGroup>,
    )
    const classes = screen.getByRole('radiogroup').className.split(' ')

    expect(classes).toEqual(
      expect.arrayContaining([
        '[&>:nth-child(1_of_[data-slot=toggle-group-item])]:rounded-s-md',
        '[&>:nth-last-child(1_of_[data-slot=toggle-group-item])]:rounded-e-md',
        '[&>[data-slot=toggle-group-item]:not(:nth-last-child(1_of_[data-slot=toggle-group-item]))]:border-e-0',
      ]),
    )
    expect(classes).not.toContain('flex-col')
  })

  test('a vertical group is a column rounded at its first and last item, top and bottom, outline items sharing the border between them', () => {
    render(
      <ToggleGroup aria-label="Map" orientation="vertical" type="single" variant="outline">
        <ToggleGroupItem value="map">Map</ToggleGroupItem>
        <ToggleGroupItem value="satellite">Satellite</ToggleGroupItem>
      </ToggleGroup>,
    )
    const group = screen.getByRole('radiogroup')
    const classes = group.className.split(' ')

    expect(group.getAttribute('aria-orientation')).toBe('vertical')
    expect(classes).toEqual(
      expect.arrayContaining([
        'flex-col',
        '[&>:nth-child(1_of_[data-slot=toggle-group-item])]:rounded-t-md',
        '[&>:nth-last-child(1_of_[data-slot=toggle-group-item])]:rounded-b-md',
        '[&>[data-slot=toggle-group-item]:not(:nth-last-child(1_of_[data-slot=toggle-group-item]))]:border-b-0',
      ]),
    )
    expect(classes).not.toContain('[&>:nth-child(1_of_[data-slot=toggle-group-item])]:rounded-s-md')
    expect(classes).not.toContain(
      '[&>[data-slot=toggle-group-item]:not(:nth-last-child(1_of_[data-slot=toggle-group-item]))]:border-e-0',
    )
  })
})

describe('registry-ui MotionToggleGroupItem', () => {
  test('draws the indicator in the first render, so the server markup has it', () => {
    const html = renderToStaticMarkup(
      <MotionToggleGroup type="single" defaultValue="right">
        <MotionToggleGroupItem value="left">Left</MotionToggleGroupItem>
        <MotionToggleGroupItem value="right">Right</MotionToggleGroupItem>
      </MotionToggleGroup>,
    )

    expect(html.split(INDICATOR)).toHaveLength(2)
    expect(html.indexOf(INDICATOR)).toBeGreaterThan(html.indexOf('Left'))
  })

  test('in a multiple group, each item that is on keeps its own indicator as another turns on', async () => {
    render(
      <MotionToggleGroup defaultValue={['bold', 'italic']} type="multiple">
        <MotionToggleGroupItem value="bold">Bold</MotionToggleGroupItem>
        <MotionToggleGroupItem value="italic">Italic</MotionToggleGroupItem>
        <MotionToggleGroupItem value="underline">Underline</MotionToggleGroupItem>
      </MotionToggleGroup>,
    )
    await act(async () => {})

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Underline' }))
    })
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 400)))
    const indicators = Array.from(document.querySelectorAll<HTMLElement>('span.absolute.bg-accent'))

    expect(indicators.map((indicator) => indicator.parentElement?.textContent)).toEqual(['Bold', 'Italic', 'Underline'])
    expect(indicators.map((indicator) => indicator.style.opacity)).toEqual(['1', '1', '1'])
  })

  test('moves the one indicator to the item turned on', async () => {
    render(
      <MotionToggleGroup type="single" defaultValue="left">
        <MotionToggleGroupItem value="left">Left</MotionToggleGroupItem>
        <MotionToggleGroupItem value="right">Right</MotionToggleGroupItem>
      </MotionToggleGroup>,
    )
    await act(async () => {})
    const right = screen.getByRole('radio', { name: 'Right' })

    await act(async () => {
      fireEvent.click(right)
    })

    expect(document.querySelectorAll('span.absolute.bg-accent')).toHaveLength(1)
    expect(right.querySelector('span.absolute.bg-accent')).not.toBeNull()
  })
})
