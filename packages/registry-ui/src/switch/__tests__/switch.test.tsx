import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { MotionSwitch } from '../motion-switch'
import { Switch } from '../switch'

afterEach(cleanup)

describe('registry-ui Switch', () => {
  test('reports the state a click moves it to', () => {
    const onCheckedChange = vi.fn()
    const onChange = vi.fn()
    render(<Switch onChange={onChange} onCheckedChange={onCheckedChange} />)

    fireEvent.click(screen.getByRole('switch'))

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  test('leaves its state to the input rather than an aria-checked of its own', () => {
    render(<Switch checked onChange={() => {}} />)

    expect(screen.getByRole('switch').hasAttribute('aria-checked')).toBe(false)
    expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(true)
  })

  test('hands a ref the input', () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<Switch ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('switch') as HTMLInputElement)
  })

  test('draws its resting border in the track colour, so an unchecked switch shows no outline, in both switches', () => {
    const { container } = render(
      <>
        <Switch aria-label="Plain" />
        <MotionSwitch />
      </>,
    )
    const tracks = [screen.getByRole('switch', { name: 'Plain' }), container.querySelector('label[data-slot="switch"]')]

    const borders = tracks.map((track) => track?.className.split(' ').filter((name) => /^border-/.test(name)))

    expect(borders).toEqual([['border-border'], ['border-border']])
  })
})

describe('registry-ui Switch in a form that is reset', () => {
  test('tells the owner nothing of a reset a handler cancels', () => {
    const onCheckedChange = vi.fn()
    render(
      <form onReset={(event) => event.preventDefault()}>
        <Switch defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )
    fireEvent.click(screen.getByRole('switch'))

    act(() => screen.getByRole<HTMLInputElement>('switch').form?.reset())

    expect(onCheckedChange.mock.calls).toEqual([[false]])
  })

  test('tells the owner of an uncontrolled switch the value it goes back to', () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form>
        <Switch defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )
    fireEvent.click(screen.getByRole('switch'))

    act(() => container.querySelector('form')?.reset())

    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
  })

  test('asks a controlled switch nothing when it is already on its first value', () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form>
        <Switch checked onCheckedChange={onCheckedChange} />
      </form>,
    )

    act(() => container.querySelector('form')?.reset())

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test('stops listening once it unmounts', () => {
    const onCheckedChange = vi.fn()
    const { container, rerender } = render(
      <form>
        <Switch checked onCheckedChange={onCheckedChange} />
      </form>,
    )
    const form = container.querySelector('form')
    rerender(
      <form>
        <Switch checked={false} onCheckedChange={onCheckedChange} />
      </form>,
    )
    rerender(<form />)

    act(() => form?.reset())

    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})

describe('registry-ui Switch indicators', () => {
  const glyph = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="4" />
    </svg>
  )
  const classes = () => (screen.getByRole('switch') as HTMLInputElement).className.split(/\s+/)

  test('masks the thumb with an unchecked indicator, and plainly once on', () => {
    render(<Switch indicator={glyph} />)

    expect(classes()).toEqual(expect.arrayContaining(['after:mask-[var(--svg-off)]', 'checked:after:mask-none']))
  })

  test('masks the thumb with a checked indicator only once on', () => {
    render(<Switch checkedIndicator={glyph} />)

    expect(classes()).toContain('checked:after:mask-[var(--svg-on)]')
    expect(classes()).not.toContain('checked:after:mask-none')
  })

  test('masks the thumb with each indicator in its own state', () => {
    render(<Switch checkedIndicator={glyph} indicator={glyph} />)

    expect(classes()).toEqual(
      expect.arrayContaining(['after:mask-[var(--svg-off)]', 'checked:after:mask-[var(--svg-on)]']),
    )
    expect(classes()).not.toContain('checked:after:mask-none')
  })
})

describe('registry-ui MotionSwitch', () => {
  test('moves on a click and leaves its state to the input', () => {
    const onCheckedChange = vi.fn()
    render(<MotionSwitch onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch') as HTMLInputElement

    fireEvent.click(control)

    expect(control.checked).toBe(true)
    expect(control.hasAttribute('aria-checked')).toBe(false)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  test('hands a ref the input', () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<MotionSwitch ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('switch'))
  })

  test('stretches its thumb while pressed, and lets it go on release', async () => {
    const { container } = render(<MotionSwitch />)
    const track = container.querySelector('[data-slot="switch"]') as HTMLElement
    const thumb = () => (track.querySelector('span') as HTMLElement).style.transform

    fireEvent.pointerDown(track)
    await waitFor(() => expect(thumb()).toBe('scaleX(1.3) scaleY(0.92)'))

    fireEvent.pointerUp(track)
    await waitFor(() => expect(thumb()).toBe('none'))
  })

  test('keeps the thumb still when disabled', async () => {
    const { container } = render(<MotionSwitch disabled />)
    const track = container.querySelector('[data-slot="switch"]') as HTMLElement

    fireEvent.pointerDown(track)
    await new Promise((resolve) => setTimeout(resolve, 200))

    expect((track.querySelector('span') as HTMLElement).style.transform).not.toContain('scaleX(1.3)')
  })
})

describe('registry-ui MotionSwitch in a form that is reset', () => {
  test('keeps its thumb and tells the owner nothing of a reset a handler cancels', () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form onReset={(event) => event.preventDefault()}>
        <MotionSwitch defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )
    fireEvent.click(screen.getByRole('switch'))

    act(() => container.querySelector('form')?.reset())

    expect(container.querySelector('[data-slot="switch"]')?.getAttribute('data-state')).toBe('unchecked')
    expect(onCheckedChange.mock.calls).toEqual([[false]])
  })

  test('moves its thumb back and tells the owner', () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form>
        <MotionSwitch defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )
    fireEvent.click(screen.getByRole('switch'))

    act(() => container.querySelector('form')?.reset())

    expect(screen.getByRole<HTMLInputElement>('switch').checked).toBe(true)
    expect(container.querySelector('[data-slot="switch"]')?.getAttribute('data-state')).toBe('checked')
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
  })

  test('asks a controlled switch for the value it was first given', () => {
    const onCheckedChange = vi.fn()
    const { container, rerender } = render(
      <form>
        <MotionSwitch checked onCheckedChange={onCheckedChange} />
      </form>,
    )
    rerender(
      <form>
        <MotionSwitch checked={false} onCheckedChange={onCheckedChange} />
      </form>,
    )

    act(() => container.querySelector('form')?.reset())

    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  test('asks nothing when it is already on its first value', () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form>
        <MotionSwitch defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )

    act(() => container.querySelector('form')?.reset())

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test('stops listening once it unmounts', () => {
    const onCheckedChange = vi.fn()
    const { container, rerender } = render(
      <form>
        <MotionSwitch checked onCheckedChange={onCheckedChange} />
      </form>,
    )
    const form = container.querySelector('form')
    rerender(
      <form>
        <MotionSwitch checked={false} onCheckedChange={onCheckedChange} />
      </form>,
    )
    rerender(<form />)

    act(() => form?.reset())

    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const control = () => screen.getByRole<HTMLInputElement>('switch')

for (const [name, Control] of [
  ['Switch', Switch],
  ['MotionSwitch', MotionSwitch],
] as const) {
  describe(`registry-ui ${name} whose owner sets checked`, () => {
    const heard = vi.fn()
    const clicked = vi.fn()
    const asked = vi.fn()
    const changed = vi.fn()
    const owned = (checked: boolean) => (
      <form onChange={(event) => heard((event.target as HTMLInputElement).checked)}>
        <div onClick={clicked}>
          <Control checked={checked} onChange={changed} onCheckedChange={asked} onClick={clicked} />
        </div>
      </form>
    )

    test('tells its form of the change, as a click would, with no click and no question back', () => {
      for (const spy of [heard, clicked, asked, changed]) spy.mockClear()
      const { rerender } = render(owned(false))

      act(() => rerender(owned(true)))

      expect([heard.mock.calls, clicked.mock.calls.length, asked.mock.calls.length, changed.mock.calls.length]).toEqual(
        [[[true]], 0, 0, 0],
      )
      expect(control().checked).toBe(true)
    })

    test('stays on its checked when the owner does not follow a reset', async () => {
      const { rerender } = render(owned(false))
      rerender(owned(true))

      await act(async () => {
        control().form?.reset()
        await frame()
      })

      expect(control().checked).toBe(true)
    })
  })
}

describe('registry-ui MotionSwitch right to left and controlled', () => {
  test('runs its thumb right to left, stretching from the side it rests on', async () => {
    const { container, rerender } = render(<MotionSwitch checked={false} dir="rtl" />)
    const thumb = () => (container.querySelector('[data-slot="switch"] span') as HTMLElement).style

    expect(thumb().transformOrigin).toBe('right center')

    rerender(<MotionSwitch checked dir="rtl" />)
    expect(thumb().transformOrigin).toBe('left center')
    await waitFor(() => expect(thumb().transform).toContain('translateX(-1.25em)'))
  })

  test('asks the owner of a controlled switch to move, and stays put until it does', () => {
    const onCheckedChange = vi.fn()
    render(<MotionSwitch checked={false} onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch') as HTMLInputElement

    fireEvent.click(control)

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(control.checked).toBe(false)
  })
})
