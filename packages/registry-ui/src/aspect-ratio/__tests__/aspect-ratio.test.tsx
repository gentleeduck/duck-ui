import { DirectionProvider } from '@gentleduck/primitives/direction'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { AspectRatio } from '../aspect-ratio'
import { MotionAspectRatio } from '../motion-aspect-ratio'

afterEach(cleanup)

const RATIOS = [
  ['AspectRatio', AspectRatio],
  ['MotionAspectRatio', MotionAspectRatio],
] as const

describe('registry-ui AspectRatio', () => {
  test.each(RATIOS)('%s holds its only child to the ratio, keeping the child element', (_, Ratio) => {
    render(
      <Ratio className="rounded-md" ratio="16 / 9" style={{ maxWidth: 320 }}>
        <img alt="A duck on the pond" src="duck.jpg" />
      </Ratio>,
    )

    const image = screen.getByRole('img', { name: 'A duck on the pond' })
    expect(image.getAttribute('data-slot')).toBe('aspect-ratio')
    expect(image.style.aspectRatio).toBe('16 / 9')
    expect(image.style.maxWidth).toBe('320px')
    expect(image.className.split(' ')).toEqual(expect.arrayContaining(['overflow-hidden', 'rounded-md']))
  })

  test('takes the ratio as a number, the way 16 / 9 is written', () => {
    render(
      <AspectRatio ratio={16 / 9}>
        <div>Wide</div>
      </AspectRatio>,
    )

    expect(screen.getByText('Wide').style.aspectRatio).toBe(`${16 / 9} / 1`)
  })

  test('is a square when given no ratio', () => {
    render(
      <AspectRatio>
        <div>Square</div>
      </AspectRatio>,
    )

    expect(screen.getByText('Square').style.aspectRatio).toBe('1 / 1')
  })

  test('crops an image of another shape rather than stretching it, unless told how to fit it', () => {
    render(
      <>
        <AspectRatio ratio={1}>
          <img alt="Cropped" src="duck.jpg" />
        </AspectRatio>
        <AspectRatio className="object-contain" ratio={1}>
          <img alt="Contained" src="duck.jpg" />
        </AspectRatio>
      </>,
    )

    const fits = ['Cropped', 'Contained'].map((name) =>
      screen
        .getByRole('img', { name })
        .className.split(' ')
        .filter((name) => name.startsWith('object-')),
    )
    expect(fits).toEqual([['object-cover'], ['object-contain']])
  })

  test('takes its direction from a provider', () => {
    render(
      <DirectionProvider dir="rtl">
        <AspectRatio ratio="1">
          <div>Square</div>
        </AspectRatio>
      </DirectionProvider>,
    )

    expect(screen.getByText('Square').getAttribute('dir')).toBe('rtl')
  })

  test('MotionAspectRatio scales the frame in', () => {
    render(
      <MotionAspectRatio ratio="1">
        <div>Square</div>
      </MotionAspectRatio>,
    )

    const frame = screen.getByText('Square').parentElement as HTMLElement
    expect(frame.style.transform).toContain('scale(')
  })

  test('MotionAspectRatio spans its parent, as AspectRatio does, rather than shrinking to a child with no size', () => {
    render(
      <MotionAspectRatio ratio={16 / 9}>
        <div>Placeholder</div>
      </MotionAspectRatio>,
    )

    const frame = screen.getByText('Placeholder').parentElement as HTMLElement
    expect(frame.className.split(' ')).toEqual(['w-full'])
  })
})
