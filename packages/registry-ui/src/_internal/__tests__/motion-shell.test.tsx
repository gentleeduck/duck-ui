import { scaleIn } from '@gentleduck/motion/presets/scale-in'
import { act, cleanup, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { withMotion } from '../motion-shell'

afterEach(cleanup)

const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

describe('withMotion', () => {
  test('names the wrapper after the component it wraps', () => {
    const Pond = React.forwardRef<HTMLDivElement>((_, ref) => <div ref={ref} />)
    Pond.displayName = 'Pond'

    expect(withMotion(Pond, scaleIn).displayName).toBe('Motion(Pond)')
  })

  test('names the wrapper Motion(Component) when the component has no display name', () => {
    const Unnamed = React.forwardRef<HTMLDivElement>((_, ref) => <div ref={ref} />)

    expect(withMotion(Unnamed, scaleIn).displayName).toBe('Motion(Component)')
  })

  test('holds each entrance back by its index times the stagger, and keeps the index off the component', async () => {
    const Pond = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>((props, ref) => (
      <div ref={ref} {...props} />
    ))
    const Staggered = withMotion(Pond, scaleIn, undefined, { stagger: 0.2 }) as React.ForwardRefExoticComponent<
      React.ComponentPropsWithoutRef<'div'> & { index?: number }
    >
    render(
      <>
        <Staggered data-testid="first" />
        <Staggered data-testid="third" index={2} />
      </>,
    )
    const opacity = (id: string) => Number(screen.getByTestId(id).parentElement?.style.opacity)

    await wait(100)
    await wait(100)

    expect(opacity('first')).toBeGreaterThan(0)
    expect(opacity('third')).toBe(0)

    for (let step = 0; step < 4; step++) await wait(100)

    expect(opacity('third')).toBeGreaterThan(0)
    expect(screen.getByTestId('third').hasAttribute('index')).toBe(false)
  })
})
