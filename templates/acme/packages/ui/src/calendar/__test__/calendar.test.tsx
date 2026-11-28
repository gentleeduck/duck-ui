import { MotionRootContext } from '@gentleduck/motion/use-motion-root'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Calendar, MotionCalendar } from '../index'

describe.each([
  ['Calendar', Calendar],
  ['MotionCalendar', MotionCalendar],
])('%s header lists', (_name, Component) => {
  test('draws no month or year list inside the calendar, so no box around it cuts an open one off', () => {
    const html = renderToStaticMarkup(<Component defaultMonth={new Date(2026, 1, 1)} />)

    expect([html.includes('aria-expanded="false"'), html.includes('>Mar<'), html.includes('>2027<')]).toEqual([
      true,
      false,
      false,
    ])
  })
})

describe('MotionCalendar entrance', () => {
  test('springs in on a page, and inside a motion popover or dialog rides its entrance instead of fading in again', () => {
    const calendar = <MotionCalendar defaultMonth={new Date(2026, 1, 1)} />
    const onPage = renderToStaticMarkup(calendar)
    const inOverlay = renderToStaticMarkup(
      <MotionRootContext.Provider value={{ isOpen: true, setShowContent: () => {}, showContent: true }}>
        {calendar}
      </MotionRootContext.Provider>,
    )

    expect([onPage.startsWith('<div style="opacity:0'), inOverlay.startsWith('<div style="opacity:0')]).toEqual([
      true,
      false,
    ])
  })
})
