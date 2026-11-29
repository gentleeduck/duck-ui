import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { AnimationIcon, Button } from '../button'
import { buttonVariants } from '../button.constants'

afterEach(cleanup)

const press = (element: HTMLElement) => {
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  fireEvent(element, click)
  return click
}

describe('registry-ui button', () => {
  test('buttonVariants returns the shared base styles and defaults', () => {
    const classes = buttonVariants()

    expect(classes).toContain('inline-flex')
    expect(classes).toContain('bg-primary')
    expect(classes).toContain('h-9')
    expect(classes).toContain('shadow-xs')
  })

  test('buttonVariants applies explicit variant and size overrides', () => {
    const classes = buttonVariants({ size: 'sm', variant: 'ghost' })

    expect(classes).toContain('h-8')
    expect(classes).toContain('hover:bg-accent')
  })

  test('destructiveGhost draws red text on no background until a hover tints it', () => {
    const names = buttonVariants({ variant: 'destructiveGhost' }).split(' ')

    expect([
      ['text-destructive', 'hover:bg-destructive/10', 'hover:text-destructive'].filter((name) => names.includes(name)),
      names.filter((name) => name.startsWith('bg-') || name.startsWith('shadow-') || name.startsWith('border')),
    ]).toEqual([['text-destructive', 'hover:bg-destructive/10', 'hover:text-destructive'], []])
  })

  test('a Button disabled by its attribute or by aria-disabled takes no pointer, so no variant hovers', () => {
    const variants = ['default', 'destructive', 'ghost', 'link', 'outline', 'secondary', 'warning-soft'] as const

    const missing = variants.filter((variant) => {
      const classes = buttonVariants({ variant }).split(' ')
      return !classes.includes('disabled:pointer-events-none') || !classes.includes('aria-disabled:pointer-events-none')
    })

    expect(missing).toEqual([])
  })

  test('button exports keep stable display names', () => {
    expect(Button).toBeDefined()
    expect(Button.displayName).toBe('Button')
    expect(AnimationIcon.displayName).toBe('AnimationIcon')
  })

  test('a loading Button is busy and ignores a press, but stays enabled so it keeps its focus', () => {
    const onClick = vi.fn()
    render(
      <Button icon={<svg data-testid="icon" />} loading onClick={onClick} type="submit">
        Save
      </Button>,
    )
    const save = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement
    save.focus()

    expect(press(save).defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(save.disabled).toBe(false)
    expect(document.activeElement).toBe(save)
    expect([save.getAttribute('aria-busy'), save.getAttribute('aria-disabled')]).toEqual(['true', 'true'])
    expect(screen.queryByTestId('icon')).toBeNull()
    expect(save.querySelector('svg')?.getAttribute('class')).toContain('animate-spin motion-reduce:animate-none')
  })

  test('a Button that is not loading takes its press, and its own capture handler and aria-disabled', () => {
    const onClick = vi.fn()
    const onClickCapture = vi.fn()
    render(
      <Button aria-disabled onClick={onClick} onClickCapture={onClickCapture}>
        Save
      </Button>,
    )
    const save = screen.getByRole('button', { name: 'Save' })

    expect(press(save).defaultPrevented).toBe(false)
    expect([onClickCapture.mock.calls.length, onClick.mock.calls.length]).toEqual([1, 1])
    expect(save.getAttribute('aria-disabled')).toBe('true')
    expect(save.hasAttribute('aria-busy')).toBe(false)
  })

  test('Button preserves explicit disabled state even when loading is false', () => {
    const html = renderToStaticMarkup(
      <Button disabled loading={false}>
        Save
      </Button>,
    )

    expect(html).toContain('disabled=""')
    expect(html).not.toContain('aria-busy="true"')
  })

  test('Button collapses into icon-only mode and hides secondary content', () => {
    const html = renderToStaticMarkup(
      <Button icon={<span data-icon="left">L</span>} isCollapsed secondIcon={<span data-icon="right">R</span>}>
        Save
      </Button>,
    )

    expect(html).toContain('data-icon="left"')
    expect(html).toContain('size-9')
    expect(html).not.toContain('Save')
    expect(html).not.toContain('data-icon="right"')
  })

  test('Button shows its second icon after the label', () => {
    const html = renderToStaticMarkup(<Button secondIcon={<span data-icon="right">R</span>}>Save</Button>)

    expect(html).toMatch(/Save.*data-icon="right"/)
  })

  test('Button asChild merges button styles onto child element without type/disabled', () => {
    const html = renderToStaticMarkup(
      <Button asChild variant="outline">
        <a href="/docs">Go to docs</a>
      </Button>,
    )

    expect(html).toContain('href="/docs"')
    expect(html).toContain('Go to docs')
    expect(html).toContain('border-input')
    expect(html).not.toContain('type="button"')
    expect(html).not.toContain('disabled=""')
    expect(html).not.toContain('aria-busy')
  })

  test('AnimationIcon renders left and right placements around children', () => {
    const leftHtml = renderToStaticMarkup(
      <AnimationIcon animationIcon={{ icon: <span data-icon="left">L</span>, iconPlacement: 'left' }}>
        Label
      </AnimationIcon>,
    )
    const rightHtml = renderToStaticMarkup(
      <AnimationIcon animationIcon={{ icon: <span data-icon="right">R</span>, iconPlacement: 'right' }}>
        Label
      </AnimationIcon>,
    )

    expect(leftHtml).toContain('data-icon="left"')
    expect(leftHtml.indexOf('data-icon="left"')).toBeLessThan(leftHtml.indexOf('Label'))
    expect(rightHtml).toContain('data-icon="right"')
    expect(rightHtml.indexOf('Label')).toBeLessThan(rightHtml.indexOf('data-icon="right"'))
  })

  test('AnimationIcon hides its icon from a screen reader and reveals it on keyboard focus as on hover of its own button', () => {
    for (const iconPlacement of ['left', 'right'] as const) {
      const html = renderToStaticMarkup(
        <AnimationIcon animationIcon={{ icon: <svg />, iconPlacement }}>Label</AnimationIcon>,
      )
      const classes = html.match(/<span aria-hidden="true" class="([^"]*)"/)?.[1].split(' ') ?? []

      expect(classes).toEqual(expect.arrayContaining(['group-hover/button:w-5', 'group-focus-visible/button:w-5']))
      expect(classes).toEqual(
        expect.arrayContaining(['group-hover/button:opacity-100', 'group-focus-visible/button:opacity-100']),
      )
      expect(classes.filter((name) => /(^|:)group-(hover|focus-visible):/.test(name))).toEqual([])
      expect(classes).toContain('motion-reduce:transition-none')
    }
    expect(renderToStaticMarkup(<Button variant="expandIcon">Label</Button>)).toMatch(/class="[^"]*\bgroup\/button\b/)
    expect(renderToStaticMarkup(<AnimationIcon>Label</AnimationIcon>)).toBe('Label')
  })
})
