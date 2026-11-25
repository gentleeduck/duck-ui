import { HebrewAdapter, IslamicAdapter, NativeAdapter, PersianAdapter } from '@gentleduck/calendar'
import * as React from 'react'
import * as Popover from '../../popover'
import * as Calendar from '..'
import styles from './calendar.stories.module.css'

export default {
  title: 'Components/Calendar',
  description: 'A month grid for picking dates, by pointer or keyboard, in any locale and calendar system.',
  stories: {
    Single: 'Picks one date, by a click or the arrow keys and Enter.',
    Range: 'Picks a start and an end date across two months, paging both at once.',
    Multiple: 'Picks several separate dates, and drops one picked again.',
    RangeLength:
      'A stay of three to seven days: once a start is picked, the days too near or too far from it are out of reach.',
    MultipleCap: 'Picks up to three dates. Once three are picked, the rest are out of reach until one is dropped.',
    Bounds: 'Dates before the 10th or after April 20th, the 17th, and weekends cannot be picked.',
    ReadOnly: 'Shows a picked date that cannot be changed.',
    WeekNumbers: 'Week numbers beside each row, with weeks starting on Monday.',
    Views: 'Switches between days, months and years from the heading.',
    RightToLeft: 'An Arabic calendar laid out right to left.',
    Persian: 'The Persian calendar, with its own months, day numbers and digits.',
    MultiRange: 'Picks several date ranges.',
    Controlled: 'The month and the picked date held in state outside the calendar.',
    FixedWeeks: 'Always six rows, so the grid keeps its height from month to month.',
    Invalid: 'Marked invalid, as a form shows a field it refused.',
    Today: 'Opens on this month, with today marked.',
    Events: 'Days with something on carry a dot, drawn through the grid as it draws each day.',
    InPopover: 'A date button that opens the calendar in a popover, which closes on a pick or Escape.',
    CalendarSystems: 'The same day, March 20, 2026, in the Gregorian, Persian, Islamic and Hebrew calendars.',
    WeekdayNames: 'Weekday headings short by default, and narrow or long as weekdayFormat asks.',
  },
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

const adapter = new NativeAdapter()
const persian = new PersianAdapter()
const march2026 = new Date(2026, 2, 1)
const closed = [new Date(2026, 2, 17)]
const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

type Value = Parameters<NonNullable<Calendar.ICalendar.IRootProps['onSelect']>>[0]

const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

function show(value: Value): string {
  if (value === null) return 'none'
  if (value instanceof Date) return iso(value)
  if (Array.isArray(value)) return value.length ? value.map((entry) => show(entry)).join(', ') : 'none'
  return `${iso(value.from)} to ${value.to ? iso(value.to) : '...'}`
}

const monthTitle = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })

function Chevron() {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
      <rect height="18" rx="2" width="18" x="3" y="4" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

function Nav() {
  return (
    <Calendar.Nav className={styles.nav}>
      <Calendar.PrevButton className={styles.navButton}>
        <Chevron />
      </Calendar.PrevButton>
      <Calendar.Header className={styles.caption} />
      <Calendar.NextButton className={styles.navButton}>
        <Chevron />
      </Calendar.NextButton>
    </Calendar.Nav>
  )
}

/** The days, and any views, in a viewport that resizes to them, under the highlight that slides from day to day. */
function Body({ children = <Calendar.Grid className={styles.grid} /> }: { children?: React.ReactNode }) {
  return (
    <Calendar.Viewport className={styles.viewport}>
      <Calendar.Highlight className={styles.highlight} />
      {children}
    </Calendar.Viewport>
  )
}

function Picked({ value }: { value: string }) {
  return (
    <output aria-label="Picked" className={styles.status}>
      {value}
    </output>
  )
}

export const Single = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        mode="single"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const Range = () => {
  const [picked, setPicked] = React.useState('none')
  const [month, setMonth] = React.useState(march2026)
  const next = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  return (
    <div className={cx(styles.page, styles.room)}>
      <Calendar.Root
        adapter={adapter}
        className={cx(styles.calendar, styles.paged)}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        mode="range"
        numberOfMonths={2}
        onMonthChange={setMonth}
        onSelect={(value) => setPicked(show(value))}
        pageBehavior="visible"
        showOutsideDays={false}>
        <Calendar.Nav className={styles.pager}>
          <Calendar.PrevButton className={styles.navButton}>
            <Chevron />
          </Calendar.PrevButton>
          <Calendar.NextButton className={styles.navButton}>
            <Chevron />
          </Calendar.NextButton>
        </Calendar.Nav>
        <Body>
          <div className={styles.months}>
            <div className={styles.month}>
              <Calendar.Header className={styles.caption} />
              <Calendar.Grid className={styles.grid} month={0} />
            </div>
            <div className={styles.month}>
              <span aria-hidden="true" className={styles.caption}>
                {monthTitle.format(next)}
              </span>
              <Calendar.Grid className={styles.grid} month={1} />
            </div>
          </div>
        </Body>
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const Multiple = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        mode="multi"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const RangeLength = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        maxDays={7}
        minDays={3}
        mode="range"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const MultipleCap = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        maxDays={3}
        mode="multi"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const Bounds = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={march2026}
      disabled={closed}
      fromDate={new Date(2026, 2, 10)}
      locale={{ locale: 'en-US' }}
      mode="single"
      toDate={new Date(2026, 3, 20)}
      unavailable={weekend}>
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

export const ReadOnly = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={march2026}
      defaultSelected={new Date(2026, 2, 12)}
      locale={{ locale: 'en-US' }}
      mode="single"
      readOnly>
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

export const WeekNumbers = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={march2026}
      locale={{ locale: 'en-GB', weekStartDay: 1 }}
      mode="single"
      showWeekNumber>
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

export const Views = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={cx(styles.calendar, styles.views)}
      data-testid="calendar"
      defaultMonth={march2026}
      locale={{ locale: 'en-US' }}
      mode="single">
      <div className={styles.switcher}>
        <Calendar.ViewTrigger className={styles.segment} view="days">
          Days
        </Calendar.ViewTrigger>
        <Calendar.ViewTrigger className={styles.segment} view="months">
          Months
        </Calendar.ViewTrigger>
        <Calendar.ViewTrigger className={styles.segment} view="years">
          Years
        </Calendar.ViewTrigger>
      </div>
      <div className={styles.nav}>
        <Calendar.Header className={styles.caption} />
      </div>
      <Body>
        <Calendar.Grid className={styles.grid} />
        <Calendar.MonthView className={styles.view} />
        <Calendar.YearView className={styles.view} />
      </Body>
    </Calendar.Root>
  </div>
)

export const RightToLeft = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      data-testid="calendar"
      defaultMonth={march2026}
      locale={{ locale: 'ar-EG' }}
      mode="single">
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

export const Persian = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={persian}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'fa-IR' }}
        mode="single"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const MultiRange = () => {
  const [picked, setPicked] = React.useState('none')
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        mode="multi-range"
        onSelect={(value) => setPicked(show(value))}>
        <Nav />
        <Body />
      </Calendar.Root>
      <Picked value={picked} />
    </div>
  )
}

export const Controlled = () => {
  const [month, setMonth] = React.useState(march2026)
  const [selected, setSelected] = React.useState<Date | null>(new Date(2026, 2, 12))
  const [dismissed, setDismissed] = React.useState(0)
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        locale={{ locale: 'en-US' }}
        mode="single"
        month={month}
        onDismiss={() => setDismissed((count) => count + 1)}
        onMonthChange={setMonth}
        onSelect={(value) => setSelected(value as Date | null)}
        selected={selected}>
        <Nav />
        <Body />
      </Calendar.Root>
      <div className={styles.actions}>
        <button className={styles.button} onClick={() => setMonth(new Date(2026, 5, 1))} type="button">
          June
        </button>
        <button className={styles.button} onClick={() => setSelected(null)} type="button">
          Clear
        </button>
      </div>
      <Picked value={`${iso(month)} ${selected ? iso(selected) : 'none'} dismissed ${dismissed}`} />
    </div>
  )
}

export const FixedWeeks = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={new Date(2026, 1, 1)}
      fixedWeeks
      locale={{ locale: 'en-US' }}
      mode="single"
      showOutsideDays={false}>
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

export const Invalid = () => (
  <div className={styles.page}>
    <Calendar.Root
      adapter={adapter}
      className={styles.calendar}
      defaultMonth={march2026}
      defaultSelected={{ from: new Date(2026, 2, 10), to: new Date(2026, 2, 12) }}
      invalid
      locale={{ locale: 'en-US' }}
      mode="range">
      <Nav />
      <Body />
    </Calendar.Root>
    <p className={styles.error}>Pick a stay of at least four nights.</p>
  </div>
)

export const Today = () => (
  <div className={styles.page}>
    <Calendar.Root adapter={adapter} className={styles.calendar} locale={{ locale: 'en-US' }} mode="single">
      <Nav />
      <Body />
    </Calendar.Root>
  </div>
)

const EVENTS: Record<string, string> = {
  '2026-03-04': 'Design review',
  '2026-03-11': 'Release',
  '2026-03-19': 'Offsite',
  '2026-03-26': 'Retro',
}

export const Events = () => {
  const [picked, setPicked] = React.useState<Date | null>(new Date(2026, 2, 11))
  const event = picked ? EVENTS[iso(picked)] : undefined
  return (
    <div className={styles.page}>
      <Calendar.Root
        adapter={adapter}
        className={styles.calendar}
        defaultMonth={march2026}
        locale={{ locale: 'en-US' }}
        mode="single"
        onSelect={(value) => setPicked(value as Date | null)}
        selected={picked}>
        <Nav />
        <Body>
          <Calendar.Grid className={styles.grid}>
            {(day) => (
              <Calendar.Day day={day} data-event={EVENTS[iso(day.date)] ? '' : undefined}>
                {day.date.getDate()}
              </Calendar.Day>
            )}
          </Calendar.Grid>
        </Body>
      </Calendar.Root>
      <p className={styles.status}>
        {picked ? `${longDate.format(picked)}: ${event ?? 'Nothing on'}` : 'No day picked'}
      </p>
    </div>
  )
}

export const InPopover = () => {
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<Date | null>(null)
  const content = React.useRef<HTMLDivElement>(null)
  return (
    <div className={styles.page}>
      <Popover.Root onOpenChange={setOpen} open={open}>
        <Popover.Trigger className={styles.dateButton}>
          <CalendarIcon />
          {picked ? longDate.format(picked) : <span className={styles.placeholder}>Pick a date</span>}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            aria-label="Calendar"
            className={styles.popover}
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              content.current?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]')?.focus()
            }}
            ref={content}
            sideOffset={4}>
            <Calendar.Root
              adapter={adapter}
              className={styles.calendar}
              defaultMonth={picked ?? march2026}
              locale={{ locale: 'en-US' }}
              mode="single"
              onSelect={(value) => {
                setPicked(value as Date | null)
                setOpen(false)
              }}
              selected={picked}>
              <Nav />
              <Body />
            </Calendar.Root>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <Picked value={picked ? iso(picked) : 'none'} />
    </div>
  )
}

const nowruz = new Date(2026, 2, 20)
const SYSTEMS = [
  { name: 'Gregorian', adapter, locale: { locale: 'en-US' } },
  { name: 'Persian', adapter: persian, locale: { locale: 'fa-IR' } },
  { name: 'Islamic', adapter: new IslamicAdapter(), locale: { locale: 'ar-SA' } },
  { name: 'Hebrew', adapter: new HebrewAdapter(), locale: { locale: 'he-IL' } },
]

export const CalendarSystems = () => (
  <div className={styles.page}>
    <div className={styles.systems}>
      {SYSTEMS.map((system) => (
        <figure className={styles.system} key={system.name}>
          <Calendar.Root
            adapter={system.adapter}
            aria-label={`${system.name} calendar`}
            className={styles.calendar}
            defaultMonth={nowruz}
            defaultSelected={nowruz}
            locale={system.locale}
            mode="single">
            <Nav />
            <Body />
          </Calendar.Root>
          <figcaption>{system.name}</figcaption>
        </figure>
      ))}
    </div>
  </div>
)

const FORMATS = ['short', 'narrow', 'long'] as const

export const WeekdayNames = () => (
  <div className={cx(styles.page, styles.room)}>
    <div className={styles.systems}>
      {FORMATS.map((format) => (
        <figure className={styles.system} key={format}>
          <Calendar.Root
            adapter={adapter}
            aria-label={`Weekdays ${format}`}
            className={cx(styles.calendar, format === 'long' && styles.wide)}
            defaultMonth={march2026}
            locale={{ locale: 'en-US', weekdayFormat: format }}
            mode="single">
            <Nav />
            <Body />
          </Calendar.Root>
          <figcaption>{format}</figcaption>
        </figure>
      ))}
    </div>
  </div>
)
