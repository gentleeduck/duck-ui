import { DirectionProvider } from '@gentleduck/primitives/direction'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../carousel'

// jsdom has no layout, no matchMedia, no ResizeObserver and no IntersectionObserver, which embla reads. Three 100px slides sit in a
// 100px track, the first at its right edge in a right-to-left carousel.
const SIZE = 100
const props = ['offsetWidth', 'offsetHeight', 'offsetLeft', 'offsetTop'] as const
const saved = props.map((prop) => [prop, Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop)] as const)

function place(node: HTMLElement) {
  if (node.getAttribute('data-slot') === 'carousel-item') {
    const index = Array.from(node.parentElement?.children ?? []).indexOf(node)
    const rtl = node.closest('[dir]')?.getAttribute('dir') === 'rtl'
    return { size: SIZE, at: (rtl ? -index : index) * SIZE }
  }
  return { size: node.parentElement?.getAttribute('data-slot') === 'carousel-content' ? SIZE : 0, at: 0 }
}

beforeAll(() => {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.assign(globalThis, { IntersectionObserver: Observer, ResizeObserver: Observer })
  Object.assign(window, {
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  })
  for (const [prop, get] of [
    ['offsetWidth', (node: HTMLElement) => place(node).size],
    ['offsetHeight', (node: HTMLElement) => place(node).size],
    ['offsetLeft', (node: HTMLElement) => place(node).at],
    ['offsetTop', (node: HTMLElement) => place(node).at],
  ] as const) {
    Object.defineProperty(HTMLElement.prototype, prop, {
      configurable: true,
      get() {
        return get(this)
      },
    })
  }
})
afterAll(() => {
  Reflect.deleteProperty(globalThis, 'IntersectionObserver')
  Reflect.deleteProperty(globalThis, 'ResizeObserver')
  Reflect.deleteProperty(window, 'matchMedia')
  for (const [prop, descriptor] of saved) {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, prop, descriptor)
  }
})
afterEach(cleanup)

function Ponds({ setApi, orientation }: { setApi?: (api: CarouselApi) => void; orientation?: 'vertical' }) {
  return (
    <Carousel aria-label="Ponds" orientation={orientation} setApi={setApi}>
      <CarouselContent>
        <CarouselItem>Mill</CarouselItem>
        <CarouselItem>Lake</CarouselItem>
        <CarouselItem>Marsh</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

function buttons() {
  return {
    previous: screen.getByRole('button', { name: 'Previous Slide' }) as HTMLButtonElement,
    next: screen.getByRole('button', { name: 'Next Slide' }) as HTMLButtonElement,
  }
}

describe('registry-ui Carousel in a DOM', () => {
  test('hands its api out, and marks an arrow unavailable where no slide lies, still in reach of the keyboard', async () => {
    let api: CarouselApi
    render(
      <Ponds
        setApi={(next) => {
          api = next
        }}
      />,
    )
    await act(async () => {})

    const { previous, next } = buttons()
    expect(api?.scrollSnapList()).toHaveLength(3)
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    expect(next.hasAttribute('aria-disabled')).toBe(false)

    fireEvent.click(next)
    expect(api?.selectedScrollSnap()).toBe(1)
    expect(previous.hasAttribute('aria-disabled')).toBe(false)

    fireEvent.click(next)
    expect(api?.selectedScrollSnap()).toBe(2)
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect([previous.disabled, next.disabled]).toEqual([false, false])

    fireEvent.click(next)
    expect(api?.selectedScrollSnap()).toBe(2)
    fireEvent.click(previous)
    expect(api?.selectedScrollSnap()).toBe(1)
  })

  test('runs a click handler given to an arrow, and pages after it unless it prevents the default', async () => {
    let api: CarouselApi
    const clicks: string[] = []
    let held = false
    render(
      <Carousel
        aria-label="Ponds"
        setApi={(next) => {
          api = next
        }}>
        <CarouselContent>
          <CarouselItem>Mill</CarouselItem>
          <CarouselItem>Lake</CarouselItem>
          <CarouselItem>Marsh</CarouselItem>
        </CarouselContent>
        <CarouselPrevious onClick={(event) => (clicks.push('previous'), event.preventDefault())} />
        <CarouselNext
          onClick={(event) => {
            clicks.push('next')
            if (held) event.preventDefault()
          }}
        />
      </Carousel>,
    )
    await act(async () => {})

    fireEvent.click(buttons().next)
    fireEvent.click(buttons().previous)
    held = true
    fireEvent.click(buttons().next)

    expect(clicks).toEqual(['next', 'previous', 'next'])
    expect(api?.selectedScrollSnap()).toBe(1)
  })

  test('draws its arrows at the size asked for, and small without one', async () => {
    render(
      <Carousel aria-label="Ponds">
        <CarouselContent>
          <CarouselItem>Mill</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext size="icon-lg" />
      </Carousel>,
    )
    await act(async () => {})

    const { previous, next } = buttons()
    expect(previous.className.split(' ')).toContain('size-8')
    expect(next.className.split(' ')).toContain('size-10')
    expect(next.className.split(' ')).not.toContain('size-8')
  })

  test('takes off every listener it put on the api when it lets the api go', async () => {
    const added: unknown[][] = []
    const removed: unknown[][] = []
    const { unmount } = render(
      <Ponds
        setApi={(api) => {
          if (!api) return
          const { on, off } = api
          api.on = (...args) => (added.push(args), on(...args))
          api.off = (...args) => (removed.push(args), off(...args))
        }}
      />,
    )
    await act(async () => {})

    unmount()

    expect(added.length).toBeGreaterThan(0)
    expect(removed).toEqual(added)
  })

  test('takes new options while inactive, when embla hands its listeners no api', async () => {
    const Inactive = ({ loop }: { loop: boolean }) => (
      <Carousel aria-label="Ponds" opts={{ active: false, loop }}>
        <CarouselContent>
          <CarouselItem>Mill</CarouselItem>
          <CarouselItem>Lake</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const { rerender } = render(<Inactive loop={false} />)
    await act(async () => {})

    rerender(<Inactive loop />)
    await act(async () => {})

    expect(screen.getByText('Lake')).toBeTruthy()
  })

  test('moves with the arrow keys, the way the reading runs', async () => {
    let api: CarouselApi
    render(
      <>
        <Ponds
          setApi={(next) => {
            api = next
          }}
        />
        <input aria-label="Elsewhere" />
      </>,
    )
    await act(async () => {})

    const carousel = screen.getByRole('region', { name: 'Ponds' })
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(1)
    fireEvent.keyDown(buttons().next, { key: 'ArrowLeft' })
    expect(api?.selectedScrollSnap()).toBe(0)
    fireEvent.keyDown(carousel, { key: 'Enter' })
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Elsewhere' }), { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(0)
  })

  test('leaves the arrow keys to a field inside a slide, and to a widget that takes them', async () => {
    let api: CarouselApi
    render(
      <Carousel
        aria-label="Ponds"
        setApi={(next) => {
          api = next
        }}>
        <CarouselContent>
          <CarouselItem>
            <input aria-label="Name the pond" />
            {/* biome-ignore lint/a11y/noStaticElementInteractions: stands in for a widget that handles its own keys */}
            <div data-testid="widget" onKeyDown={(event) => event.preventDefault()} tabIndex={-1} />
          </CarouselItem>
          <CarouselItem>Lake</CarouselItem>
        </CarouselContent>
      </Carousel>,
    )
    await act(async () => {})

    const field = screen.getByRole('textbox', { name: 'Name the pond' })
    expect(fireEvent.keyDown(field, { key: 'ArrowRight' })).toBe(true)
    fireEvent.keyDown(screen.getByTestId('widget'), { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(0)
  })

  test('runs a key handler given to the carousel first, and pages after it unless it prevents the default', async () => {
    let api: CarouselApi
    const keys: string[] = []
    render(
      <Carousel
        aria-label="Ponds"
        onKeyDown={(event) => {
          keys.push(event.key)
          if (keys.length === 1) event.preventDefault()
        }}
        setApi={(next) => {
          api = next
        }}>
        <CarouselContent>
          <CarouselItem>Mill</CarouselItem>
          <CarouselItem>Lake</CarouselItem>
        </CarouselContent>
      </Carousel>,
    )
    await act(async () => {})

    const carousel = screen.getByRole('region', { name: 'Ponds' })
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(0)
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })

    expect(keys).toEqual(['ArrowRight', 'ArrowRight'])
    expect(api?.selectedScrollSnap()).toBe(1)
  })

  test('pages a vertical carousel with the up and down keys', async () => {
    let api: CarouselApi
    render(
      <Ponds
        orientation="vertical"
        setApi={(next) => {
          api = next
        }}
      />,
    )
    await act(async () => {})

    const carousel = screen.getByRole('region', { name: 'Ponds' })
    fireEvent.keyDown(carousel, { key: 'ArrowDown' })
    expect(api?.selectedScrollSnap()).toBe(1)
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(1)
    fireEvent.keyDown(carousel, { key: 'ArrowUp' })
    expect(api?.selectedScrollSnap()).toBe(0)
  })

  test('takes the keys the other way round in a right-to-left carousel', async () => {
    let api: CarouselApi
    render(
      <DirectionProvider dir="rtl">
        <Ponds
          setApi={(next) => {
            api = next
          }}
        />
      </DirectionProvider>,
    )
    await act(async () => {})

    const carousel = screen.getByRole('region', { name: 'Ponds' })
    expect(carousel.getAttribute('dir')).toBe('rtl')
    fireEvent.keyDown(carousel, { key: 'ArrowLeft' })
    expect(api?.selectedScrollSnap()).toBe(1)
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(api?.selectedScrollSnap()).toBe(0)
  })

  test('marks each slide, and stacks them in a vertical carousel', async () => {
    const { unmount } = render(<Ponds />)
    await act(async () => {})

    const mill = screen.getByText('Mill')
    expect(mill.getAttribute('aria-roledescription')).toBe('slide')
    expect(mill.className.split(' ')).toContain('ps-4')
    expect((mill.parentElement as HTMLElement).className.split(' ')).toContain('-ms-4')
    unmount()

    render(<Ponds orientation="vertical" />)
    await act(async () => {})
    const marsh = screen.getByText('Marsh')
    expect(marsh.className.split(' ')).toContain('pt-4')
    expect((marsh.parentElement as HTMLElement).className.split(' ')).toContain('flex-col')
    expect(buttons().next.className.split(' ')).toContain('rotate-90')
  })

  test('refuses a part used outside a carousel', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<CarouselItem>Stray</CarouselItem>)).toThrow('useCarousel must be used within a <Carousel />')
    quiet.mockRestore()
  })
})
