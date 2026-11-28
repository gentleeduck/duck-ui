import { PersianAdapter } from '@gentleduck/calendar'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { MotionPopover, MotionPopoverContent, Popover, PopoverContent, PopoverTrigger } from '../../popover'
import { Calendar, CalendarFrame } from '../calendar'
import type { ICalendarProps } from '../calendar.types'
import { MotionCalendar } from '../motion-calendar'

const march2026 = new Date(2026, 2, 1)

const firstWeekday = (html: string) => html.match(/role="columnheader"[^>]*>([^<]*)</)?.[1]
const weekdays = (html: string) => Array.from(html.matchAll(/role="columnheader"[^>]*>([^<]*)</g), (m) => m[1])
const dayText = (html: string, day: number) =>
  html.match(new RegExp(`data-day="2026-03-${String(day).padStart(2, '0')}"[^>]*>([^<]*)<`))?.[1]

afterEach(cleanup)
const buttonFor = (html: string, label: string) =>
  html.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0]

describe.each([
  ['Calendar', Calendar],
  ['MotionCalendar', MotionCalendar],
] as const)('registry-ui %s', (_, Component) => {
  const draw = (props: ICalendarProps = {}) =>
    renderToStaticMarkup(<Component defaultMonth={march2026} showDropdowns={false} {...props} />)

  test('starts each week with its ISO week number when asked', () => {
    const html = draw({ showWeekNumber: true })
    const weeks = Array.from(html.matchAll(/role="rowheader"[^>]*aria-label="Week (\d+)"/g), (m) => Number(m[1]))

    expect(weeks).toEqual([10, 11, 12, 13, 14])
    expect(html).toMatch(/role="row"[^>]*><span aria-hidden="true" data-slot="calendar-week-number-header"/)
  })

  test('draws no week numbers by default', () => {
    expect(draw()).not.toContain('rowheader')
  })

  test("numbers each day in the calendar it is shown in, not the Gregorian date's day", () => {
    const html = draw({ adapter: new PersianAdapter(), locale: 'fa-IR' })
    const firstInMonth = html.match(/data-day="2026-02-20"[^>]*>([^<]+)</)?.[1]

    expect(firstInMonth).toBe('۱')
  })

  test('writes Arabic weekdays narrowly, and the weekdays as weekdayFormat asks past its own shortening', () => {
    const headings = (html: string) => Array.from(html.matchAll(/role="columnheader"[^>]*>([^<]+)</g), (m) => m[1])

    expect(headings(draw({ locale: 'ar-EG' }))).toEqual(['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'])
    expect(headings(draw({ locale: 'ar-EG', weekdayFormat: 'narrow' }))).toEqual(['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'])
    expect(headings(draw({ locale: 'en-US', weekdayFormat: 'long' }))[0]).toBe('Sunday')
    expect(headings(draw({ locale: 'en-US', weekdayFormat: 'narrow' }))).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
  })

  test("starts the week on the locale's first day, or the day it is given", () => {
    const monday = new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(new Date(2026, 2, 2))

    expect([
      firstWeekday(draw()),
      firstWeekday(draw({ weekStartDay: 1 })),
      firstWeekday(draw({ locale: 'de-DE' })),
    ]).toEqual(['Sun', 'Mon', monday])
  })

  test('fills a day under the pointer only when it can be picked', () => {
    const html = draw({ disabled: [new Date(2026, 2, 9)], highlight: false, unavailable: [new Date(2026, 2, 10)] })
    const hovers = (label: string) =>
      (buttonFor(html, label)?.match(/class="([^"]*)"/)?.[1] ?? '').split(' ').filter((name) => /^hover:/.test(name))

    expect(
      ['Monday, March 9, 2026', 'Tuesday, March 10, 2026', 'Wednesday, March 11, 2026'].map(
        (day) => hovers(day).length,
      ),
    ).toEqual([0, 0, 0])
    expect(buttonFor(html, 'Wednesday, March 11, 2026')).toContain('not-aria-disabled:hover:bg-accent')
  })

  test('marks unavailable days, and hands readOnly and invalid to the grid', () => {
    const html = draw({
      selected: new Date(2026, 2, 12),
      unavailable: [new Date(2026, 2, 10)],
      readOnly: true,
      invalid: true,
    })

    expect(buttonFor(html, 'Tuesday, March 10, 2026')).toContain('data-unavailable="true"')
    expect(html.match(/data-unavailable="true"/g)?.length).toBe(1)
    expect(html).toContain('aria-readonly="true"')
    expect(buttonFor(html, 'Thursday, March 12, 2026')).toMatch(/aria-invalid="true".*bg-destructive/)
  })

  test('names each month shown over its own grid, the first the header every grid is labelled by', () => {
    render(<Component defaultMonth={march2026} numberOfMonths={2} showDropdowns={false} />)

    const grids = screen.getAllByRole('grid')

    expect(grids.map((grid) => grid.previousElementSibling?.textContent)).toEqual(['March 2026', 'April 2026'])
    expect(grids.map((grid) => grid.getAttribute('aria-labelledby'))).toEqual(
      grids.map(() => grids[0]?.previousElementSibling?.id),
    )
  })

  test('hands maxDays to the grid, marking out of reach the days past it', () => {
    const html = draw({ mode: 'multi', selected: [new Date(2026, 2, 3), new Date(2026, 2, 12)], maxDays: 2 })
    const twelfth = buttonFor(html, 'Thursday, March 12, 2026')
    const thirteenth = buttonFor(html, 'Friday, March 13, 2026')

    expect(twelfth).not.toContain('data-out-of-reach="true"')
    expect(['aria-disabled="true"', 'data-out-of-reach="true"'].map((part) => thirteenth?.includes(part))).toEqual([
      true,
      true,
    ])
  })

  test('lays a calendar in a right-to-left locale out right to left, with no DirectionProvider', () => {
    const root = (html: string) => html.match(/<div[^>]*data-slot="calendar"[^>]*>/)?.[0]

    expect(
      [root(draw({ locale: 'ar-EG' })), root(draw({ locale: 'en-US' }))].map((tag) => tag?.match(/dir="(\w+)"/)?.[1]),
    ).toEqual(['rtl', 'ltr'])
  })

  test('cannot page past toDate when the whole view pages', () => {
    const next = (props: ICalendarProps) =>
      buttonFor(draw({ numberOfMonths: 2, toDate: new Date(2026, 3, 20), ...props }), 'Go to next month')

    expect([next({ pageBehavior: 'visible' }), next({})].map((button) => / disabled=""/.test(button ?? ''))).toEqual([
      true,
      false,
    ])
  })

  test('draws days, week numbers and the year in Eastern Arabic numerals for Arabic, without the article on a weekday', () => {
    const html = draw({ locale: 'ar-EG', showWeekNumber: true, showDropdowns: true })

    expect(dayText(html, 12)).toBe('١٢')
    expect(html).toMatch(/role="rowheader"[^>]*aria-label="Week 10"[^>]*>١٠</)
    expect(html).toMatch(/aria-expanded="false"[^>]*><span dir="auto">٢٠٢٦</)
    expect(weekdays(html).some((day) => day?.startsWith('ال'))).toBe(false)
  })

  test('draws days in Hebrew numerals and weekdays without the word for day', () => {
    const html = draw({ locale: 'he-IL' })

    expect([1, 10, 15, 16, 21, 30].map((day) => dayText(html, day))).toEqual(['א׳', 'י׳', 'ט״ו', 'ט״ז', 'כ״א', 'ל׳'])
    expect(weekdays(html).some((day) => day?.includes('יום'))).toBe(false)
  })

  test('cuts a Persian weekday to two letters', () => {
    expect(weekdays(draw({ locale: 'fa-IR' })).every((day) => day?.length === 2)).toBe(true)
  })

  test('names each month in its list the way its trigger names the month shown', () => {
    render(<Component defaultMonth={march2026} locale="fr-FR" />)
    const trigger = document.querySelector<HTMLButtonElement>('button[aria-expanded]')
    if (!trigger) throw new Error('the month trigger is missing')

    fireEvent.click(trigger)

    expect([
      trigger.textContent,
      Array.from(document.querySelectorAll('[data-slot="calendar-dropdown-item"]'), (item) => item.textContent),
    ]).toEqual([
      'mars',
      ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    ])
  })

  test.each([
    ['single', [12], new Date(2026, 2, 12)],
    ['multi', [10, 12], [new Date(2026, 2, 10), new Date(2026, 2, 12)]],
    ['range', [10, 12], { from: new Date(2026, 2, 10), to: new Date(2026, 2, 12) }],
    ['multi-range', [10, 12], [{ from: new Date(2026, 2, 10), to: new Date(2026, 2, 12) }]],
  ] as const)('hands onSelect the %s value the clicked days make', (mode, days, expected) => {
    const onSelect = vi.fn()
    render(<Component defaultMonth={march2026} showDropdowns={false} {...({ mode, onSelect } as ICalendarProps)} />)

    for (const day of days) fireEvent.click(screen.getByRole('gridcell', { name: new RegExp(`March ${day}, 2026`) }))

    expect(onSelect.mock.calls.at(-1)?.[0]).toEqual(expected)
  })

  test('draws the header renderHeader returns, and pages the grid with the handlers it is given', async () => {
    render(
      <Component
        defaultMonth={march2026}
        fromDate={march2026}
        renderHeader={({ title, goToPrevMonth, goToNextMonth, isPrevDisabled }) => (
          <div>
            <button type="button" disabled={isPrevDisabled} onClick={goToPrevMonth}>
              Back
            </button>
            <span>{title}</span>
            <button type="button" onClick={goToNextMonth}>
              On
            </button>
          </div>
        )}
      />,
    )
    expect(screen.getByRole('button', { name: 'Back' })).toHaveProperty('disabled', true)

    fireEvent.click(screen.getByRole('button', { name: 'On' }))
    expect(screen.getByText('April 2026')).toBeTruthy()
    expect(await screen.findByRole('gridcell', { name: /April 15, 2026/ })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText('March 2026')).toBeTruthy()
  })

  test('rings a focused day only for the keyboard, through :focus-visible', () => {
    render(<Component defaultMonth={march2026} />)

    expect(screen.getByRole('gridcell', { name: /March 12, 2026/ }).className.split(' ')).toEqual(
      expect.arrayContaining(['focus-visible:ring-2', 'focus-visible:ring-ring']),
    )
  })

  test('picks a month and then a year from the header, each list closing on its pick', () => {
    const onMonthChange = vi.fn()
    render(<Component defaultMonth={march2026} onMonthChange={onMonthChange} yearRange={{ from: 2020, to: 2032 }} />)

    fireEvent.click(screen.getByRole('button', { name: 'Mar', expanded: false }))
    fireEvent.click(screen.getByRole('button', { name: 'Jun' }))
    expect(screen.getByRole('button', { name: 'Jun', expanded: false })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '2026', expanded: false }))
    fireEvent.click(screen.getByRole('button', { name: '2030' }))
    expect(screen.getByRole('button', { name: '2030', expanded: false })).toBeTruthy()
    expect(onMonthChange.mock.calls.at(-1)?.[0]).toEqual(new Date(2030, 5, 1))
  })

  test('draws an open header list outside the calendar, so no box around the calendar cuts it off', () => {
    const { container } = render(<Component defaultMonth={march2026} />)

    fireEvent.click(screen.getByRole('button', { name: 'Mar', expanded: false }))

    expect(container.contains(screen.getByRole('button', { name: 'Jun' }))).toBe(false)
  })

  test('opens one header list at a time, and keeps the one pressed open while the other closes', async () => {
    render(<Component defaultMonth={march2026} yearRange={{ from: 2020, to: 2032 }} />)
    const [month, year] = document.querySelectorAll<HTMLElement>('[data-slot="calendar-dropdown-trigger"]')

    fireEvent.click(month as HTMLElement)
    fireEvent.pointerDown(year as HTMLElement, { button: 0 })
    fireEvent.mouseDown(year as HTMLElement)
    year?.focus()
    fireEvent.mouseUp(year as HTMLElement)
    fireEvent.click(year as HTMLElement)
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect([
      month?.getAttribute('aria-expanded'),
      year?.getAttribute('aria-expanded'),
      document.activeElement?.getAttribute('data-slot'),
      document.activeElement?.textContent,
    ]).toEqual(['false', 'true', 'calendar-dropdown-item', '2026'])
  })

  test.each([
    ['Mar', ['true', 'false']],
    ['2026', ['false', 'true']],
  ])('closes the %s list on Escape, leaving the other closed', async (name, opened) => {
    render(<Component defaultMonth={march2026} yearRange={{ from: 2020, to: 2032 }} />)
    const expanded = () =>
      Array.from(document.querySelectorAll('[data-slot="calendar-dropdown-trigger"]'), (trigger) =>
        trigger.getAttribute('aria-expanded'),
      )
    fireEvent.click(screen.getByRole('button', { name, expanded: false }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    const before = expanded()

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

    expect([before, expanded()]).toEqual([opened, ['false', 'false']])
  })

  test('draws only the years near the one shown, and the years scrolled to', () => {
    render(<Component defaultMonth={march2026} yearRange={{ from: 2000, to: 2040 }} />)
    const trigger = screen.getByRole('button', { name: '2026', expanded: false })
    expect(screen.queryByRole('button', { name: '2000' })).toBeNull()

    fireEvent.click(trigger)
    fireEvent.scroll(document.querySelector('[data-slot="calendar-dropdown"] > div') as Element, {
      target: { scrollTop: 0 },
    })

    expect(screen.getByRole('button', { name: '2000' })).toBeTruthy()
  })

  test('keeps the popover it sits in open through a pick from a list, and closes both on a press outside them', async () => {
    const press = async (target: Element) => {
      fireEvent.pointerDown(target, { button: 0 })
      fireEvent.mouseDown(target)
      fireEvent.mouseUp(target)
      fireEvent.click(target)
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    }
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Pick a date</PopoverTrigger>
        <PopoverContent>
          <Component defaultMonth={march2026} />
        </PopoverContent>
      </Popover>,
    )
    const open = () => [
      screen.queryByRole('grid') !== null,
      document.querySelector('[data-slot="calendar-dropdown"]') !== null,
    ]

    fireEvent.click(screen.getByRole('button', { name: 'Mar', expanded: false }))
    await press(screen.getByRole('button', { name: 'Jun' }))
    const picked = open()
    fireEvent.click(screen.getByRole('button', { name: 'Jun', expanded: false }))
    await press(document.body)

    expect([picked, open()]).toEqual([
      [true, false],
      [false, false],
    ])
  })

  const cellOf = (day: number) => screen.getByRole('gridcell', { name: new RegExp(`March ${day}, 2026`) })

  test('draws a day as renderDay returns it, given the number it would show', () => {
    render(<Component defaultMonth={march2026} renderDay={(_, number) => <span>{number}th</span>} />)

    expect(cellOf(12).textContent).toBe('12th')
  })

  test('draws the footer renderFooter returns, handed the months it shows', () => {
    const html = draw({
      numberOfMonths: 2,
      renderFooter: (months) => <p>{months.map((shown) => shown.month.getMonth()).join(' and ')}</p>,
    })

    expect(html).toContain('<p>2 and 3</p>')
  })

  test('draws each weekday as renderWeekday returns it', () => {
    const html = draw({ renderWeekday: (day, index) => `${index}:${day.slice(0, 2)}` })

    expect(weekdays(html)[0]).toBe('0:Su')
  })

  test('keeps the cells of hidden neighbouring days in the grid, invisible', () => {
    const html = draw({ showOutsideDays: false })

    expect(html).toMatch(/role="gridcell"[^>]*data-hidden="true"/)
    expect(html).toContain('data-hidden:invisible')
  })

  test('rounds a range where it breaks across week rows, and marks an invalid range', () => {
    const range = { from: new Date(2026, 2, 3), to: new Date(2026, 2, 18) }
    render(
      <Component defaultMonth={march2026} {...({ mode: 'range', selected: range, invalid: true } as ICalendarProps)} />,
    )
    const row = (day: number) => Array.from(cellOf(day).parentElement?.querySelectorAll('[role="gridcell"]') ?? [])

    expect(row(8)[0]).toBe(cellOf(8))
    expect(row(14).at(-1)).toBe(cellOf(14))
    expect(cellOf(8).hasAttribute('data-range-middle')).toBe(true)
    expect(cellOf(14).hasAttribute('data-range-middle')).toBe(true)
    expect(cellOf(10).hasAttribute('data-invalid')).toBe(true)
  })

  test.each([{ showDropdowns: false }, { showDropdowns: true }, { numberOfMonths: 2 }])(
    'turns its chevrons right to left, given %o',
    (props) => {
      const html = renderToStaticMarkup(<Component defaultMonth={march2026} dir="rtl" {...props} />)

      expect(html.match(/lucide-chevron-(left|right)[^"]*rotate-180/g)).toHaveLength(2)
    },
  )
})

describe('registry-ui Calendar paging', () => {
  test('moves each new month in as the navigation menu moves its content', () => {
    const { container } = render(<Calendar defaultMonth={march2026} showDropdowns={false} />)

    fireEvent.click(screen.getByRole('button', { name: 'Go to next month' }))

    expect(container.querySelector('[data-slot="calendar-page"]:not([inert])')?.getAttribute('data-motion')).toBe(
      'from-end',
    )
    expect(screen.getByRole('grid').className).toContain('[&_[data-motion=from-end]]:slide-in-from-end-52')
  })
})

describe('registry-ui Calendar highlight', () => {
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
  const draw = (props: ICalendarProps = {}) => {
    const { container } = render(<Calendar defaultMonth={march2026} showDropdowns={false} {...props} />)
    const highlight = container.querySelector('[data-slot="calendar-highlight"]')
    const day = (date: string) => container.querySelector<HTMLElement>(`[data-day="2026-03-${date}"]`) as HTMLElement
    return { container, highlight, day, shown: () => highlight?.hasAttribute('data-visible') }
  }

  test('slides a highlight to the month under the pointer in the month list, which paints no hover of its own', () => {
    render(<Calendar defaultMonth={march2026} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mar', expanded: false }))
    const april = screen.getByRole('button', { name: 'Apr' })

    fireEvent.pointerOver(april)

    expect([
      document.querySelector('[data-slot="calendar-dropdown-highlight"]')?.hasAttribute('data-visible'),
      april.className.includes('hover:bg-accent'),
    ]).toEqual([true, false])
  })

  test('with highlight off, the month list draws none either, and each month takes its own hover', () => {
    render(<Calendar defaultMonth={march2026} highlight={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mar', expanded: false }))
    const april = screen.getByRole('button', { name: 'Apr' })

    expect([
      document.querySelector('[data-slot="calendar-dropdown-highlight"]'),
      april.className.split(' ').filter((name) => name.includes('bg-accent')),
    ]).toEqual([null, ['hover:bg-accent', 'focus-visible:bg-accent']])
  })

  test('slides to the day under the pointer, passes over a disabled one, and goes as the pointer leaves', async () => {
    const { container, day, shown } = draw({ disabled: [new Date(2026, 2, 17)] })

    fireEvent.pointerOver(day('12'))
    expect(shown()).toBe(true)

    fireEvent.pointerOver(day('17'))
    await frame()
    expect(shown()).toBe(false)

    fireEvent.pointerOver(day('12'))
    fireEvent.pointerLeave(container.querySelector('[data-slot="calendar-viewport-content"]') as HTMLElement)
    await frame()
    expect(shown()).toBe(false)
  })

  test('follows the keyboard to the day it focuses', () => {
    const { day, shown } = draw()

    fireEvent.focusIn(day('12'))

    expect(shown()).toBe(true)
  })

  test('draws none with highlight off, leaving each day its own hover', () => {
    const { highlight, day } = draw({ highlight: false })

    expect(highlight).toBeNull()
    expect(day('12').className).toContain('hover:bg-accent')
  })

  test('read-only, stays off the day under the pointer, and gives no day a hover of its own', () => {
    const { day, shown } = draw({ readOnly: true })

    fireEvent.pointerOver(day('12'))

    expect(shown()).toBe(false)
    expect(draw({ readOnly: true, highlight: false }).day('12').className).not.toContain('hover:bg-accent')
  })

  test('read-only, keeps the pressed button for the page buttons, off the days a press cannot pick', () => {
    const Pressed = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>((props, ref) => (
      <button {...props} data-pressed="" ref={ref} type="button" />
    ))
    const pressed = (readOnly: boolean) =>
      Array.from(
        render(
          <CalendarFrame button={Pressed} defaultMonth={march2026} readOnly={readOnly} showDropdowns={false} />,
        ).container.querySelectorAll('[data-pressed]'),
        (button) => button.getAttribute('data-slot'),
      )

    expect(new Set(pressed(false))).toEqual(new Set(['calendar-nav-button', 'calendar-day']))
    expect(pressed(true)).toEqual(['calendar-nav-button', 'calendar-nav-button'])
  })
})

describe('registry-ui MotionCalendar entrance', () => {
  const entrance = () => (document.querySelector('[data-slot="calendar"]')?.parentElement as HTMLElement).style.opacity

  test('springs in on a page, and inside a motion popover rides the popover springing in instead of fading in again', () => {
    render(<MotionCalendar defaultMonth={march2026} />)
    const onPage = entrance()
    cleanup()

    render(
      <MotionPopover defaultOpen>
        <PopoverTrigger>Pick a date</PopoverTrigger>
        <MotionPopoverContent>
          <MotionCalendar defaultMonth={march2026} />
        </MotionPopoverContent>
      </MotionPopover>,
    )

    expect([onPage, entrance()]).toEqual(['0', '1'])
  })
})
