import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../accordion'
import {
  MotionAccordion,
  MotionAccordionContent,
  MotionAccordionItem,
  MotionAccordionTrigger,
} from '../motion-accordion'

afterEach(cleanup)

const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

function reduceMotion() {
  const matchMedia = window.matchMedia
  window.matchMedia = (query: string) =>
    ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList
  return () => {
    window.matchMedia = matchMedia
  }
}

describe('registry-ui accordion in the page', () => {
  test('with renderOnce, mounts closed content once its item first opens and keeps it after', () => {
    render(
      <Accordion type="single" renderOnce>
        <AccordionItem value="one">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Three to five working days.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )
    expect(screen.queryByText('Three to five working days.')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))
    fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))

    expect(screen.getByText('Three to five working days.', { selector: 'div' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')).toBe('false')
  })

  test('with renderOnce, mounts motion content once its item first opens and keeps it after', () => {
    render(
      <MotionAccordion type="single" renderOnce>
        <MotionAccordionItem value="one">
          <MotionAccordionTrigger>Shipping</MotionAccordionTrigger>
          <MotionAccordionContent>Three to five working days.</MotionAccordionContent>
        </MotionAccordionItem>
      </MotionAccordion>,
    )
    expect(screen.queryByText('Three to five working days.')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))
    fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))

    expect(screen.getByText('Three to five working days.')).toBeTruthy()
  })

  test('passes a child that is not a motion item through as it is', () => {
    render(
      <MotionAccordion type="single">
        <p>Questions</p>
        <MotionAccordionItem value="one">
          <MotionAccordionTrigger>Shipping</MotionAccordionTrigger>
          <MotionAccordionContent>Three to five working days.</MotionAccordionContent>
        </MotionAccordionItem>
      </MotionAccordion>,
    )

    expect(screen.getByText('Questions').tagName).toBe('P')
  })

  test('turns the chevron and shows motion content at once for a reader who asks for reduced motion', async () => {
    const restore = reduceMotion()
    try {
      render(
        <MotionAccordion type="single" collapsible>
          <MotionAccordionItem value="one">
            <MotionAccordionTrigger>Shipping</MotionAccordionTrigger>
            <MotionAccordionContent>Three to five working days.</MotionAccordionContent>
          </MotionAccordionItem>
        </MotionAccordion>,
      )

      fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))
      await wait(50)
      await wait(50)

      const chevron = document.querySelector<HTMLElement>('[data-slot="accordion-icon"]')
      const content = screen.getByText('Three to five working days.').closest<HTMLElement>('[inert], [data-state]')
      expect(chevron?.style.transform).toBe('rotate(180deg)')
      expect(Number(content?.style.opacity)).toBe(1)
    } finally {
      restore()
    }
  })

  test('turns the chevron over a quarter second otherwise', async () => {
    render(
      <MotionAccordion type="single" collapsible>
        <MotionAccordionItem value="one">
          <MotionAccordionTrigger>Shipping</MotionAccordionTrigger>
          <MotionAccordionContent>Three to five working days.</MotionAccordionContent>
        </MotionAccordionItem>
      </MotionAccordion>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Shipping' }))
    await wait(50)
    await wait(50)

    expect(document.querySelector<HTMLElement>('[data-slot="accordion-icon"]')?.style.transform).not.toBe(
      'rotate(180deg)',
    )
  })
})
