import { expect, type Page, test } from '@playwright/test'
import { visitStory } from '../../__tests__/e2e-helpers'

const day = (page: Page, name: string) =>
  page.getByRole('gridcell', { name, exact: true }).and(page.locator(':not([data-outside-month])'))
const picked = (page: Page) => page.getByRole('status', { name: 'Picked' })
const header = (page: Page) => page.locator('[data-slot="calendar-header"]')

test.describe('Calendar', () => {
  test('picks a day on a click, and leaves one day of the month in the tab order', async ({ page }) => {
    await visitStory(page, 'calendar--single')

    await day(page, 'Thursday, March 12, 2026').click()

    await expect(picked(page)).toHaveText('2026-03-12')
    await expect(day(page, 'Thursday, March 12, 2026')).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('[data-slot="calendar-day"][tabindex="0"]')).toHaveCount(1)
  })

  test('moves through the days with the arrow keys, Home, End and PageDown, and picks one on Enter', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--single')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(day(page, 'Sunday, March 1, 2026')).toBeFocused()

    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'Monday, March 2, 2026')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(day(page, 'Monday, March 9, 2026')).toBeFocused()
    await page.keyboard.press('End')
    await expect(day(page, 'Saturday, March 14, 2026')).toBeFocused()
    await page.keyboard.press('Home')
    await expect(day(page, 'Sunday, March 8, 2026')).toBeFocused()
    await page.keyboard.press('PageDown')
    await expect(day(page, 'Wednesday, April 8, 2026')).toBeFocused()
    await expect(header(page)).toHaveText('April 2026')

    await page.keyboard.press('Enter')
    await expect(picked(page)).toHaveText('2026-04-08')
  })

  test('pages a month at a time with its buttons', async ({ page }) => {
    await visitStory(page, 'calendar--single')

    await page.getByRole('button', { name: 'Go to next month' }).click()
    await expect(header(page)).toHaveText('April 2026')

    await page.getByRole('button', { name: 'Go to previous month' }).click()
    await page.getByRole('button', { name: 'Go to previous month' }).click()
    await expect(header(page)).toHaveText('February 2026')
  })

  test('picks a range across two months, and pages by both with pageBehavior visible', async ({ page }) => {
    await visitStory(page, 'calendar--range')

    await day(page, 'Tuesday, March 10, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-10 to ...')
    await day(page, 'Friday, April 3, 2026').click()

    await expect(picked(page)).toHaveText('2026-03-10 to 2026-04-03')
    await expect(day(page, 'Friday, March 20, 2026')).toHaveAttribute('data-range-middle', 'true')

    await page.getByRole('button', { name: 'Go to next month' }).click()
    await expect(header(page)).toHaveText('May 2026')
  })

  test('picks several days, and drops one picked again', async ({ page }) => {
    await visitStory(page, 'calendar--multiple')

    await day(page, 'Tuesday, March 3, 2026').click()
    await day(page, 'Thursday, March 5, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-03, 2026-03-05')

    await day(page, 'Tuesday, March 3, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-05')
  })

  test('draws the range the pointer would close once a start is picked, none to a day out of reach, and refuses it', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--range-length')

    await day(page, 'Tuesday, March 10, 2026').click()
    await day(page, 'Friday, March 13, 2026').hover()
    await expect(page.locator('[data-preview]')).toHaveCount(3)

    await day(page, 'Friday, March 20, 2026').hover()
    await expect(page.locator('[data-preview]')).toHaveCount(0)
    await day(page, 'Friday, March 20, 2026').click({ force: true })
    await expect(picked(page)).toHaveText('2026-03-10 to ...')

    await day(page, 'Saturday, March 14, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-10 to 2026-03-14')
  })

  test('refuses the days outside its bounds, a disabled day and an unavailable one, and the keys pass over the disabled ones', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--bounds')

    await expect(page.getByRole('button', { name: 'Go to previous month' })).toBeDisabled()
    for (const name of ['Monday, March 9, 2026', 'Saturday, March 14, 2026', 'Tuesday, March 17, 2026']) {
      await expect(day(page, name)).toHaveAttribute('aria-disabled', 'true')
    }

    await day(page, 'Saturday, March 14, 2026').click({ force: true })
    await expect(day(page, 'Saturday, March 14, 2026')).toHaveAttribute('aria-selected', 'false')

    await day(page, 'Monday, March 16, 2026').click()
    await day(page, 'Monday, March 16, 2026').focus()
    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'Wednesday, March 18, 2026')).toBeFocused()
    await page.keyboard.press('Home')
    await expect(day(page, 'Sunday, March 15, 2026')).toBeFocused()

    await page.getByRole('button', { name: 'Go to next month' }).click()
    await expect(page.getByRole('button', { name: 'Go to next month' })).toBeDisabled()
  })

  test('keeps its selection when read-only', async ({ page }) => {
    await visitStory(page, 'calendar--read-only')
    await expect(page.getByRole('grid')).toHaveAttribute('aria-readonly', 'true')

    await day(page, 'Sunday, March 15, 2026').click()

    await expect(day(page, 'Sunday, March 15, 2026')).toHaveAttribute('aria-selected', 'false')
    await expect(day(page, 'Thursday, March 12, 2026')).toHaveAttribute('aria-selected', 'true')
  })

  test('read-only, leaves the highlight and focus where they were under the pointer and a press, and follows the keys', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--read-only')
    const highlight = page.locator('[data-slot="calendar-highlight"]')
    const tuesday = day(page, 'Tuesday, March 17, 2026')

    await tuesday.hover()
    await expect(highlight).not.toHaveAttribute('data-visible')
    await tuesday.click()
    await page.mouse.move(0, 0)
    await expect(highlight).not.toHaveAttribute('data-visible')
    await expect(tuesday).not.toBeFocused()

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(day(page, 'Thursday, March 12, 2026')).toBeFocused()
    await expect(highlight).toHaveAttribute('data-visible')
  })

  test('starts each week on its locale day, with its ISO week number', async ({ page }) => {
    await visitStory(page, 'calendar--week-numbers')

    await expect(page.getByRole('rowheader')).toHaveText(['9', '10', '11', '12', '13', '14'])
    await expect(page.getByRole('columnheader').first()).toHaveAttribute('title', /^Mon/)
  })

  test('moves the month a year or a month picked in its views points at', async ({ page }) => {
    await visitStory(page, 'calendar--views')
    const calendar = page.getByTestId('calendar')

    await page.getByRole('button', { name: 'Years' }).click()
    await page.getByRole('gridcell', { name: '2028', exact: true }).click()
    await expect(calendar).toHaveAttribute('data-view', 'months')
    await expect(header(page)).toHaveText('March 2028')

    await page.getByRole('gridcell', { name: /^Jul/ }).click()
    await expect(calendar).toHaveAttribute('data-view', 'days')
    await expect(header(page)).toHaveText('July 2028')
    await page.getByRole('gridcell', { name: /July 14, 2028/ }).click()
    await expect(page.getByRole('gridcell', { name: /July 14, 2028/ })).toHaveAttribute('aria-selected', 'true')
  })

  test('shows only the picker or the days its view names', async ({ page }) => {
    await visitStory(page, 'calendar--views')

    const shown = () =>
      Promise.all(
        ['calendar-year-view', 'calendar-month-view', 'calendar-grid'].map((slot) =>
          page.locator(`[data-slot="${slot}"]`).first().isVisible(),
        ),
      )
    const days = await shown()
    await page.getByRole('button', { name: 'Years' }).click()

    expect([days, await shown()]).toEqual([
      [false, false, true],
      [true, false, false],
    ])
  })

  test('opens the view its trigger names', async ({ page }) => {
    await visitStory(page, 'calendar--views')
    const calendar = page.getByTestId('calendar')

    await page.getByRole('button', { name: 'Years' }).click()
    await expect(calendar).toHaveAttribute('data-view', 'years')
    await expect(page.getByRole('button', { name: 'Years' })).toHaveAttribute('data-state', 'active')
    await page.getByRole('button', { name: 'Months' }).click()

    await expect(calendar).toHaveAttribute('data-view', 'months')
  })

  test('lays a right-to-left calendar out from the right, and takes ArrowLeft to the next day', async ({ page }) => {
    await visitStory(page, 'calendar--right-to-left')
    const calendar = page.getByTestId('calendar')
    const inMonth = page.locator('[data-slot="calendar-day"]:not([data-outside-month])')
    const first = inMonth.filter({ hasText: /^١$/ })
    const second = inMonth.filter({ hasText: /^٢$/ })

    await expect(calendar).toHaveAttribute('dir', 'rtl')
    const [one, two] = await Promise.all([first.boundingBox(), second.boundingBox()])
    expect(two!.x).toBeLessThan(one!.x)

    await first.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(second).toBeFocused()
  })

  test('puts the previous page button at the right edge right to left and the next at the left, each pointing outward', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--right-to-left')
    const placed = (direction: 'prev' | 'next') =>
      page.locator(`[data-slot="calendar-nav-button"][data-direction="${direction}"]`).evaluate((button) => {
        const calendar = button.closest('[data-slot="calendar"]')!.getBoundingClientRect()
        const box = button.getBoundingClientRect()
        const chevron = button.querySelector('svg')!.getBoundingClientRect()
        // The chevron is drawn on a 24-unit box, its point 9 units in from the side it points to.
        const strokeAt = (x: number) =>
          document.elementFromPoint(chevron.left + (chevron.width * x) / 24, chevron.top + chevron.height / 2)
            ?.tagName === 'path'
        const side = box.left + box.width / 2 > calendar.left + calendar.width / 2 ? 'right' : 'left'
        return `${side} edge, pointing ${strokeAt(15) ? 'right' : strokeAt(9) ? 'left' : 'nowhere'}`
      })

    expect([await placed('prev'), await placed('next')]).toEqual([
      'right edge, pointing right',
      'left edge, pointing left',
    ])
  })

  test('shows a Persian month, and picks its Gregorian day', async ({ page }) => {
    await visitStory(page, 'calendar--persian')

    await expect(header(page)).toContainText('اسفند')
    await page.locator('[data-slot="calendar-day"]:not([data-outside-month])').first().click()

    await expect(picked(page)).toHaveText('2026-02-20')
  })

  test('picks two ranges, a day after the first range ends starting the second', async ({ page }) => {
    await visitStory(page, 'calendar--multi-range')

    await day(page, 'Monday, March 2, 2026').click()
    await day(page, 'Wednesday, March 4, 2026').click()
    await day(page, 'Monday, March 16, 2026').click()
    await day(page, 'Wednesday, March 18, 2026').click()

    await expect(picked(page)).toHaveText('2026-03-02 to 2026-03-04, 2026-03-16 to 2026-03-18')
    await expect(day(page, 'Tuesday, March 3, 2026')).toHaveAttribute('data-range-middle', 'true')
    await expect(day(page, 'Tuesday, March 17, 2026')).toHaveAttribute('data-range-middle', 'true')
  })

  test("moves a range's end, takes a day out with Shift and puts it back, pulls an end in, and clears the range", async ({
    page,
  }) => {
    await visitStory(page, 'calendar--multi-range')
    await day(page, 'Monday, March 2, 2026').click()
    await day(page, 'Friday, March 6, 2026').click()

    await day(page, 'Friday, March 6, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-02 to ...')
    await day(page, 'Monday, March 9, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-02 to 2026-03-09')

    await day(page, 'Thursday, March 5, 2026').click({ modifiers: ['Shift'] })
    await expect(picked(page)).toHaveText('2026-03-02 to 2026-03-04, 2026-03-06 to 2026-03-09')
    await page.keyboard.press('Shift+Enter')
    await expect(picked(page)).toHaveText('2026-03-02 to 2026-03-09')

    await day(page, 'Tuesday, March 3, 2026').click()
    await expect(picked(page)).toHaveText('2026-03-03 to 2026-03-09')

    await day(page, 'Monday, March 9, 2026').click()
    await day(page, 'Tuesday, March 3, 2026').click()
    await expect(picked(page)).toHaveText('none')
  })

  test('splits and joins a range over a band that holds still, its ends growing in and sinking back, each number readable', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--multi-range')
    await day(page, 'Monday, March 2, 2026').click()
    await day(page, 'Wednesday, March 11, 2026').click()
    const end = day(page, 'Thursday, March 5, 2026')
    await expect.poll(() => end.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe('rgb(244, 244, 245)')
    const record = () =>
      end.evaluate((node) => {
        const frames: Array<{ band: string; fill: number; contrast: number }> = []
        const rgba = (colour: string) => {
          const [r = 0, g = 0, b = 0, a = 1] = colour.match(/[\d.]+/g)?.map(Number) ?? []
          return { rgb: [r, g, b], a }
        }
        const over = (colour: string, base: number[], opacity = 1) => {
          const { rgb, a } = rgba(colour)
          return rgb.map((value, at) => value * a * opacity + (base[at] ?? 255) * (1 - a * opacity))
        }
        const luminance = ([r = 0, g = 0, b = 0]: number[]) => {
          const channel = (value: number) =>
            value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4
          return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
        }
        const sample = () => {
          const style = getComputedStyle(node)
          const picked = getComputedStyle(node, '::before')
          const fill = luminance(
            over(picked.backgroundColor, over(style.backgroundColor, [255, 255, 255]), Number(picked.opacity)),
          )
          const [light, dark] = [fill, luminance(rgba(style.color).rgb)].sort((x, y) => y - x)
          frames.push({ band: style.backgroundColor, fill, contrast: (light + 0.05) / (dark + 0.05) })
        }
        return new Promise<typeof frames>((resolve) => {
          const started = performance.now()
          const tick = () => {
            sample()
            if (performance.now() - started < 300) requestAnimationFrame(tick)
            else resolve(frames)
          }
          requestAnimationFrame(tick)
        })
      })

    for (const value of ['2026-03-02 to 2026-03-05, 2026-03-07 to 2026-03-11', '2026-03-02 to 2026-03-11']) {
      const recording = record()
      await day(page, 'Friday, March 6, 2026').click({ modifiers: ['Shift'] })
      const frames = await recording
      const fills = frames.map((frame) => frame.fill)
      const [darkest, lightest] = [Math.min(...fills), Math.max(...fills)]

      await expect(picked(page)).toHaveText(value)
      expect(new Set(frames.map((frame) => frame.band))).toEqual(new Set(['rgb(244, 244, 245)']))
      expect(fills.some((fill) => fill > darkest + 0.05 && fill < lightest - 0.05)).toBe(true)
      expect(Math.min(...frames.map((frame) => frame.contrast))).toBeGreaterThan(3)
    }
  })

  test('fills the day between two ranges into one range, with one start and one end', async ({ page }) => {
    await visitStory(page, 'calendar--multi-range')
    for (const name of [
      'Sunday, March 1, 2026',
      'Tuesday, March 3, 2026',
      'Thursday, March 5, 2026',
      'Wednesday, March 11, 2026',
      'Wednesday, March 4, 2026',
    ]) {
      await day(page, name).click()
    }

    await expect(picked(page)).toHaveText('2026-03-01 to 2026-03-11')
    for (const name of ['Tuesday, March 3, 2026', 'Wednesday, March 4, 2026', 'Thursday, March 5, 2026']) {
      await expect(day(page, name)).toHaveAttribute('data-range-middle', 'true')
    }
  })

  test('joins picked days side by side into one band, rounded at its ends', async ({ page }) => {
    await visitStory(page, 'calendar--multiple')
    for (const name of ['Tuesday, March 10, 2026', 'Wednesday, March 11, 2026', 'Thursday, March 12, 2026']) {
      await day(page, name).click()
    }
    const corners = (name: string) =>
      day(page, name).evaluate((node) => {
        const style = getComputedStyle(node)
        return [style.borderTopLeftRadius, style.borderTopRightRadius]
      })

    await expect.poll(() => corners('Tuesday, March 10, 2026')).toEqual(['6px', '0px'])
    await expect.poll(() => corners('Wednesday, March 11, 2026')).toEqual(['0px', '0px'])
    await expect.poll(() => corners('Thursday, March 12, 2026')).toEqual(['0px', '6px'])
  })

  test('shows the month and the day it is handed, and tells the owner of a page, a pick and Escape', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--controlled')
    await expect(day(page, 'Thursday, March 12, 2026')).toHaveAttribute('aria-selected', 'true')

    await page.getByRole('button', { name: 'Go to next month' }).click()
    await expect(header(page)).toHaveText('April 2026')
    await expect(picked(page)).toHaveText('2026-04-01 2026-03-12 dismissed 0')

    await page.getByRole('button', { name: 'June' }).click()
    await expect(header(page)).toHaveText('June 2026')

    await day(page, 'Monday, June 15, 2026').click()
    await expect(picked(page)).toHaveText('2026-06-01 2026-06-15 dismissed 0')

    await page.keyboard.press('Escape')
    await expect(picked(page)).toHaveText('2026-06-01 2026-06-15 dismissed 1')

    await page.getByRole('button', { name: 'Clear' }).click()
    await expect(day(page, 'Monday, June 15, 2026')).toHaveAttribute('aria-selected', 'false')
  })

  test('keeps six rows with fixedWeeks, and hides the days of the months either side', async ({ page }) => {
    await visitStory(page, 'calendar--fixed-weeks')

    await expect(page.locator('[data-slot="calendar-week"]')).toHaveCount(6)
    const outside = page.getByRole('gridcell', { name: 'Sunday, March 1, 2026', includeHidden: true })
    await expect(outside).toHaveAttribute('data-hidden', 'true')
    await expect(outside).toBeHidden()
    await expect(page.getByRole('gridcell', { name: 'Sunday, February 1, 2026' })).toBeVisible()
  })

  test('marks the grid and the picked days invalid', async ({ page }) => {
    await visitStory(page, 'calendar--invalid')

    await expect(page.getByRole('grid')).toHaveAttribute('data-invalid', 'true')
    await expect(day(page, 'Tuesday, March 10, 2026')).toHaveAttribute('aria-invalid', 'true')
    await expect(day(page, 'Wednesday, March 11, 2026')).toHaveAttribute('aria-invalid', 'true')
    await expect(day(page, 'Friday, March 13, 2026')).not.toHaveAttribute('aria-invalid', 'true')
  })
})

test.describe('Calendar stories', () => {
  test('opens on the current month with today marked', async ({ page }) => {
    await visitStory(page, 'calendar--today')
    const now = new Date()

    await expect(header(page)).toHaveText(now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))
    await expect(page.locator('[aria-current="date"]')).toHaveText(String(now.getDate()))
  })

  test('marks the days with something on, and names what a picked one holds', async ({ page }) => {
    await visitStory(page, 'calendar--events')

    await expect(page.locator('[data-event]')).toHaveText(['4', '11', '19', '26'])
    await expect(page.getByText('March 11, 2026: Release')).toBeVisible()
    await day(page, 'Thursday, March 19, 2026').click()
    await expect(page.getByText('March 19, 2026: Offsite')).toBeVisible()
    await day(page, 'Friday, March 20, 2026').click()
    await expect(page.getByText('March 20, 2026: Nothing on')).toBeVisible()
  })

  test('opens from a date button with focus on a day, closes on a pick, and on Escape', async ({ page }) => {
    await visitStory(page, 'calendar--in-popover')
    const button = page.getByRole('button', { name: 'Pick a date' })

    await button.click()
    await expect(page.locator('[data-slot="calendar-day"][tabindex="0"]')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')

    await expect(page.getByRole('grid')).toHaveCount(0)
    await expect(picked(page)).toHaveText('2026-03-02')
    await expect(page.getByRole('button', { name: 'March 2, 2026' })).toBeFocused()

    await page.getByRole('button', { name: 'March 2, 2026' }).click()
    await expect(day(page, 'Monday, March 2, 2026')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('grid')).toHaveCount(0)
    await expect(picked(page)).toHaveText('2026-03-02')
  })

  test('goes back to the days from its Days trigger', async ({ page }) => {
    await visitStory(page, 'calendar--views')
    const calendar = page.getByTestId('calendar')

    await page.getByRole('button', { name: 'Months' }).click()
    await page.getByRole('button', { name: 'Days' }).click()

    await expect(calendar).toHaveAttribute('data-view', 'days')
    await expect(page.locator('[data-slot="calendar-grid"]')).toBeVisible()
  })

  test("numbers each calendar's days in its own system and digits, with narrow weekdays where short ones are words", async ({
    page,
  }) => {
    await visitStory(page, 'calendar--calendar-systems')
    const picked = (name: string) =>
      page.getByRole('application', { name: `${name} calendar` }).locator('[data-slot="calendar-day"][data-selected]')

    await expect(picked('Gregorian')).toHaveText('20')
    await expect(picked('Persian')).toHaveText('۲۹')
    await expect(picked('Islamic')).toHaveText('١')
    await expect(picked('Hebrew')).toHaveText('2')
    await expect(
      page.getByRole('application', { name: 'Persian calendar' }).locator('[data-slot="calendar-weekday"]'),
    ).toHaveText(['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'])
  })

  test('writes the weekdays short, narrow or long as weekdayFormat asks', async ({ page }) => {
    await visitStory(page, 'calendar--weekday-names')
    const headings = (format: string) =>
      page.getByRole('application', { name: `Weekdays ${format}` }).locator('[data-slot="calendar-weekday"]')

    await expect(headings('short').first()).toHaveText('Sun')
    await expect(headings('narrow')).toHaveText(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
    await expect(headings('long').first()).toHaveText('Sunday')
  })

  test('moves the new month in as the old one leaves, as the navigation menu does, and fits the viewport to it', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--single')
    const pages = () =>
      page
        .locator('[data-slot="calendar-page"]')
        .evaluateAll((all) =>
          all.map(
            (node) => `${node.getAttribute('data-motion') ?? 'none'}${(node as HTMLElement).inert ? ' inert' : ''}`,
          ),
        )
    const height = () =>
      page
        .locator('[data-slot="calendar-viewport"]')
        .evaluate((node) => getComputedStyle(node).getPropertyValue('--gentleduck-calendar-viewport-height'))
    const march = await height()

    expect(await pages()).toEqual(['none'])
    await page.getByRole('button', { name: 'Go to previous month' }).click()

    expect(await pages()).toEqual(['to-end inert', 'from-start'])
    await expect.poll(pages).toEqual(['from-start'])
    expect(Number.parseFloat(await height())).toBeLessThan(Number.parseFloat(march))
  })

  test('slides one highlight from day to day under the pointer, passing over a day that cannot be picked', async ({
    page,
  }) => {
    await visitStory(page, 'calendar--bounds')
    const highlight = page.locator('[data-slot="calendar-highlight"]')
    const x = () => highlight.evaluate((node) => Math.round(new DOMMatrix(getComputedStyle(node).transform).m41))

    await day(page, 'Monday, March 16, 2026').hover()
    await expect(highlight).toHaveAttribute('data-visible', '')
    const monday = await x()
    await day(page, 'Thursday, March 19, 2026').hover()
    await expect.poll(x).toBeGreaterThan(monday)

    await day(page, 'Tuesday, March 17, 2026').hover()
    await expect(highlight).not.toHaveAttribute('data-visible')
  })
})

const STORIES = [
  'single',
  'range',
  'multiple',
  'range-length',
  'multiple-cap',
  'bounds',
  'read-only',
  'week-numbers',
  'views',
  'right-to-left',
  'persian',
  'multi-range',
  'controlled',
  'fixed-weeks',
  'invalid',
  'today',
  'events',
  'in-popover',
  'calendar-systems',
  'weekday-names',
]

async function openStory(page: Page, story: string) {
  await visitStory(page, `calendar--${story}`)
  if (story === 'in-popover') await page.locator('button').first().click()
  await expect(page.locator('[data-slot="calendar-day"]').first()).toBeVisible()
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))
}

for (const width of [1280, 390]) {
  test.describe(`Calendar story layout at ${width}px`, () => {
    test.use({ viewport: { height: 844, width } })

    for (const story of STORIES) {
      test(`fits the ${story} story to its months, inside the page, with every part inside its calendar`, async ({
        page,
      }) => {
        await openStory(page, story)

        const layout = await page.evaluate(() =>
          Array.from(document.querySelectorAll<HTMLElement>('[data-slot="calendar"]'), (root) => {
            const box = root.getBoundingClientRect()
            const style = getComputedStyle(root)
            const frame = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'] as const
            const viewports = Array.from(root.querySelectorAll('[data-slot="calendar-viewport"]'), (viewport) =>
              viewport.getBoundingClientRect(),
            )
            const parts = root.querySelectorAll(
              '[data-slot="calendar-nav"] button, [data-slot="calendar-header"], [data-slot="calendar-grid"], [data-slot="calendar-weekday"], [data-slot="calendar-day"]:not([data-hidden])',
            )
            return {
              outside: Array.from(parts).filter((part) => {
                const rect = part.getBoundingClientRect()
                return rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom
              }).length,
              pageFits: box.left >= 0 && box.right <= document.documentElement.clientWidth,
              spare: Math.round(
                box.width -
                  frame.reduce((sum, side) => sum + Number.parseFloat(style[side]), 0) -
                  (Math.max(...viewports.map((viewport) => viewport.right)) -
                    Math.min(...viewports.map((viewport) => viewport.left))),
              ),
            }
          }),
        )
        const scrolls = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        )

        expect(layout.length).toBeGreaterThan(0)
        expect(layout).toEqual(layout.map(() => ({ outside: 0, pageFits: true, spare: 0 })))
        expect(scrolls).toBe(false)
      })
    }
  })
}

test('draws the frame of the invalid story in the colour of its error, as an invalid field is', async ({ page }) => {
  await openStory(page, 'invalid')

  const colours = await page.evaluate(() => {
    const root = document.querySelector('[data-slot="calendar"]') as HTMLElement
    const error = document.querySelector('[data-slot="calendar"] ~ p') as HTMLElement
    const style = getComputedStyle(root)
    return [style.borderTopColor, style.borderRightColor, style.borderBottomColor, style.borderLeftColor].map(
      (border) => border === getComputedStyle(error).color,
    )
  })

  expect(colours).toEqual([true, true, true, true])
})
