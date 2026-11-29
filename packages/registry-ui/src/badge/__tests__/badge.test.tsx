import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { Badge } from '../badge'
import { MotionBadge } from '../motion-badge'

afterEach(cleanup)

const VARIANTS = [
  'default',
  'secondary',
  'destructive',
  'destructive-soft',
  'warning',
  'warning-soft',
  'success',
  'success-soft',
  'dashed',
  'outline',
  'nothing',
] as const

describe('registry-ui Badge', () => {
  test('renders a span in the primary colours, with its own class', () => {
    render(<Badge className="ms-2">New</Badge>)

    const badge = screen.getByText('New')
    expect(badge.tagName).toBe('SPAN')
    expect(badge.getAttribute('data-slot')).toBe('badge')
    expect(badge.className.split(' ')).toEqual(
      expect.arrayContaining(['bg-primary', 'text-primary-foreground', 'ms-2']),
    )
  })

  test('with asChild, draws its styles onto the element it is given', () => {
    render(
      <Badge asChild variant="secondary">
        <a href="/changelog">Changelog</a>
      </Badge>,
    )

    const link = screen.getByRole('link', { name: 'Changelog' })
    expect(link.getAttribute('data-slot')).toBe('badge')
    expect(link.className.split(' ')).toEqual(expect.arrayContaining(['bg-secondary', 'text-secondary-foreground']))
  })

  test('draws every variant with the same border, so a row of mixed badges shares one height', () => {
    render(
      <>
        {VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </>,
    )

    const widths = VARIANTS.map((variant) =>
      screen
        .getByText(variant)
        .className.split(' ')
        .filter((name) => /^border(-[xytrblse])?(-\d+)?$/.test(name)),
    )

    expect(widths).toEqual(VARIANTS.map(() => ['border']))
  })

  test('marks keyboard focus on a link badge with the full-strength ring, in place of the browser outline', () => {
    render(
      <Badge asChild variant="outline">
        <a href="/changelog">New in 1.1</a>
      </Badge>,
    )

    expect(screen.getByRole('link', { name: 'New in 1.1' }).className.split(' ')).toEqual(
      expect.arrayContaining(['outline-hidden', 'focus-visible:ring-2', 'focus-visible:ring-ring']),
    )
  })

  test('draws the unstyled variant with no visible border', () => {
    render(<Badge variant="nothing">Draft</Badge>)

    expect(screen.getByText('Draft').className.split(' ')).toContain('border-transparent')
  })
})

describe('registry-ui MotionBadge', () => {
  test('enters inside a span, so it can sit in a paragraph', () => {
    render(
      <p>
        Dark mode <MotionBadge>New</MotionBadge>
      </p>,
    )

    const wrapper = screen.getByText('New').parentElement
    expect(wrapper?.tagName).toBe('SPAN')
    expect(wrapper?.parentElement?.tagName).toBe('P')
  })
})
