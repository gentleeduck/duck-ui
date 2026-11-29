import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { MotionButton } from '../motion-button'

afterEach(cleanup)

describe('registry-ui MotionButton', () => {
  test('scales in as a native button, of type button unless told otherwise', () => {
    render(
      <>
        <MotionButton>Save</MotionButton>
        <MotionButton type="submit">Send</MotionButton>
      </>,
    )

    const save = screen.getByRole('button', { name: 'Save' })
    expect(save.getAttribute('type')).toBe('button')
    expect(save.getAttribute('data-slot')).toBe('button')
    expect(save.style.transform).toBe('scaleX(0.95) scaleY(0.95)')
    expect(save.hasAttribute('aria-busy')).toBe(false)
    expect(screen.getByRole('button', { name: 'Send' }).getAttribute('type')).toBe('submit')
  })

  test('swaps its icon for a spinner while loading, and takes no press while keeping its focus', () => {
    const onClick = vi.fn()
    render(
      <MotionButton icon={<svg data-testid="icon" />} loading onClick={onClick}>
        Save
      </MotionButton>,
    )

    const button = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement
    button.focus()
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    fireEvent(button, click)

    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(button.disabled).toBe(false)
    expect(document.activeElement).toBe(button)
    expect([button.getAttribute('aria-busy'), button.getAttribute('aria-disabled')]).toEqual(['true', 'true'])
    expect(screen.queryByTestId('icon')).toBeNull()
    expect(button.querySelector('.animate-spin')).not.toBeNull()
  })

  test('a disabled MotionButton is a disabled native button, out of the tab order', () => {
    render(<MotionButton disabled>Save</MotionButton>)

    const button = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    expect(button.hasAttribute('aria-disabled')).toBe(false)
  })

  test('swaps its icon and the spinner in one jump, with no frame in between, for a reader who asks for reduced motion', async () => {
    const matchMedia = window.matchMedia
    window.matchMedia = (query: string) =>
      ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList
    try {
      const icon = <svg data-testid="icon" />
      const { rerender } = render(<MotionButton icon={icon}>Save</MotionButton>)
      const opacities: number[] = []
      const watch = async () => {
        for (let step = 0; step < 20; step++) {
          const span = screen.getByRole('button', { name: 'Save' }).querySelector('span')
          if (span) opacities.push(span.style.opacity === '' ? 1 : Number(span.style.opacity))
          await new Promise((resolve) => setTimeout(resolve, 10))
        }
      }

      rerender(
        <MotionButton icon={icon} loading>
          Save
        </MotionButton>,
      )
      await watch()

      expect(screen.getByRole('button', { name: 'Save' }).querySelector('.animate-spin')).not.toBeNull()

      rerender(<MotionButton icon={icon}>Save</MotionButton>)
      await watch()

      expect(screen.getByTestId('icon')).not.toBeNull()
      expect(opacities.filter((opacity) => opacity > 0 && opacity < 1)).toEqual([])
    } finally {
      window.matchMedia = matchMedia
    }
  })

  test('shows its icon, and only the icon once collapsed', () => {
    const { rerender } = render(
      <MotionButton aria-label="Share" icon={<svg data-testid="icon" />} secondIcon={<svg data-testid="after" />}>
        Share
      </MotionButton>,
    )

    const button = screen.getByRole('button', { name: 'Share' })
    expect(screen.getByTestId('icon')).toBeTruthy()
    expect(screen.getByTestId('after')).toBeTruthy()
    expect(button.textContent).toBe('Share')

    rerender(
      <MotionButton
        aria-label="Share"
        icon={<svg data-testid="icon" />}
        isCollapsed
        secondIcon={<svg data-testid="after" />}>
        Share
      </MotionButton>,
    )

    expect(screen.getByTestId('icon')).toBeTruthy()
    expect(screen.queryByTestId('after')).toBeNull()
    expect(button.textContent).toBe('')
    expect(button.className.split(' ')).toContain('size-9')
  })

  test('draws on the element it is given, marking it disabled where a link cannot be', async () => {
    render(
      <>
        <MotionButton asChild variant="outline">
          <a href="/ponds">Ponds</a>
        </MotionButton>
        <MotionButton asChild disabled>
          <a href="/lakes">Lakes</a>
        </MotionButton>
      </>,
    )

    const ponds = screen.getByRole('link', { name: 'Ponds' })
    expect(ponds.className.split(' ')).toContain('border')
    expect(ponds.hasAttribute('aria-disabled')).toBe(false)
    expect(ponds.getAttribute('data-slot')).toBe('button')
    const wrapper = ponds.parentElement as HTMLElement
    expect([wrapper.tagName, wrapper.hasAttribute('data-slot')]).toEqual(['SPAN', false])
    expect(wrapper.style.transform).toBe('scaleX(0.95) scaleY(0.95)')

    const lakes = screen.getByRole('link', { name: 'Lakes' })
    expect(lakes.getAttribute('aria-disabled')).toBe('true')
    expect((lakes.parentElement as HTMLElement).className.split(' ')).toContain('cursor-not-allowed')

    await waitFor(() => expect((lakes.parentElement as HTMLElement).style.opacity).toBe('1'))
  })
})
