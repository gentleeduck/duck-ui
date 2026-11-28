'use client'

import { getLocalizedMonthNames, goToMonth, goToYear } from '@gentleduck/calendar'
import { cn } from '@gentleduck/libs/cn'
import * as CalendarPrimitive from '@gentleduck/primitives/calendar'
import { Highlight } from '@gentleduck/primitives/highlight'
import * as PopoverPrimitive from '@gentleduck/primitives/popover'
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import * as React from 'react'
import { buttonVariants } from '../button'
import { getCachedNumberFormat } from './calendar.libs'
import type { ICalendarHeaderProps } from './calendar.types'

const ITEM_HEIGHT = 28
const VISIBLE_ITEMS = 9
const LIST_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS
const OVERSCAN = 3
const DROPDOWN_ITEM = '[data-slot="calendar-dropdown-item"]'
const DROPDOWN_HIGHLIGHT =
  'rounded-sm bg-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

interface IDropdownList {
  items: { value: string; label: string }[]
  activeValue: string
  onSelect: (value: string) => void
  highlight: boolean
}

/** The list a header trigger opens, outside the calendar so no box around it cuts the list off. */
function HeaderList({ align, ...list }: IDropdownList & { align: 'start' | 'end' }) {
  const activeRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={listRef}
        align={align}
        sideOffset={4}
        collisionPadding={10}
        data-slot="calendar-dropdown"
        className={cn(
          'z-50 origin-(--gentleduck-popover-content-transform-origin) rounded-lg bg-popover text-popover-foreground shadow-md outline-hidden ring-1 ring-foreground/10',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=open]:animate-in',
          'animation-duration-200 data-[state=closed]:animation-duration-150 ease-(--gentleduck-motion-ease)',
        )}
        // On the month or year shown, where the list opens, not on the first item drawn above it.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          activeRef.current?.focus({ preventScroll: true })
        }}
        // Focus already moved on, as into the other list when it opens, stays there: taken back to this list's button,
        // it would leave that list, and close it too.
        onCloseAutoFocus={(event) => {
          const focused = document.activeElement
          if (focused && focused !== document.body && !listRef.current?.contains(focused)) event.preventDefault()
        }}>
        <VirtualizedDropdown {...list} activeRef={activeRef} />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

function VirtualizedDropdown({
  items,
  activeValue,
  onSelect,
  highlight,
  activeRef,
}: IDropdownList & { activeRef: React.RefObject<HTMLButtonElement | null> }) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = React.useState(() => {
    const idx = items.findIndex((i) => i.value === activeValue)
    return Math.max(0, idx * ITEM_HEIGHT - LIST_HEIGHT / 2 + ITEM_HEIGHT / 2)
  })

  const totalHeight = items.length * ITEM_HEIGHT

  React.useLayoutEffect(() => {
    const idx = items.findIndex((i) => i.value === activeValue)
    const target = Math.max(0, idx * ITEM_HEIGHT - LIST_HEIGHT / 2 + ITEM_HEIGHT / 2)
    // biome-ignore lint/style/noNonNullAssertion: the list renders with this component, so the ref holds it here
    scrollRef.current!.scrollTop = target
    setScrollTop(target)
  }, [activeValue, items])

  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN)
  const endIndex = Math.min(items.length, Math.ceil((scrollTop + LIST_HEIGHT) / ITEM_HEIGHT) + OVERSCAN)

  const longestLabel = React.useMemo(
    () => items.reduce((a, b) => (b.label.length > a.length ? b.label : a), ''),
    [items],
  )

  return (
    <div
      ref={scrollRef}
      className="max-h-(--gentleduck-popover-content-available-height) overflow-y-auto overscroll-contain p-1"
      style={{ height: LIST_HEIGHT, scrollBehavior: 'auto' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
      {/* Hidden sizer  -  establishes the intrinsic width from the longest label */}
      <div
        aria-hidden
        className="pointer-events-none invisible flex h-0 items-center gap-2 overflow-hidden ps-6 pe-4 text-sm">
        <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
        {longestLabel}
      </div>
      <div style={{ height: totalHeight, position: 'relative' }}>
        {highlight && (
          <Highlight className={DROPDOWN_HIGHLIGHT} data-slot="calendar-dropdown-highlight" items={DROPDOWN_ITEM} />
        )}
        {items.slice(startIndex, endIndex).map((item, i) => {
          const isActive = item.value === activeValue
          return (
            <button
              key={item.value}
              ref={isActive ? activeRef : undefined}
              type="button"
              data-slot="calendar-dropdown-item"
              className={cn(
                'flex w-full cursor-default select-none items-center gap-2 whitespace-nowrap rounded-sm ps-6 pe-2 text-sm outline-hidden hover:text-accent-foreground focus-visible:text-accent-foreground',
                !highlight && 'hover:bg-accent focus-visible:bg-accent',
                isActive && 'bg-accent font-medium text-accent-foreground',
              )}
              style={{
                position: 'absolute',
                top: (startIndex + i) * ITEM_HEIGHT,
                height: ITEM_HEIGHT,
                insetInline: 0,
              }}
              onClick={() => onSelect(item.value)}>
              {isActive && <CheckIcon aria-hidden="true" className="absolute start-1.5 size-3.5" />}
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const DropdownTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'> & { label: string }
>(({ label, ...props }, ref) => (
  <button
    type="button"
    {...props}
    ref={ref}
    data-slot="calendar-dropdown-trigger"
    className="flex h-7 w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 font-medium text-sm">
    <span dir="auto">{label}</span>
    <ChevronDownIcon aria-hidden="true" className="size-3 text-muted-foreground" />
  </button>
))

const NAV =
  'size-(--gentleduck-calendar-cell) select-none p-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

/** A page button: the primitive's, styled, drawn as `button` when one is given, as MotionCalendar's tap-scaled one. */
function PageButton({
  way,
  variant,
  button: Button,
}: {
  way: 'prev' | 'next'
  variant: ICalendarHeaderProps['buttonVariant']
  button?: ICalendarHeaderProps['button']
}) {
  const Part = way === 'prev' ? CalendarPrimitive.PrevButton : CalendarPrimitive.NextButton
  const Icon = way === 'prev' ? ChevronLeftIcon : ChevronRightIcon
  const icon = <Icon aria-hidden="true" className="size-4 rtl:rotate-180" />
  const className = cn(buttonVariants({ variant: variant as 'ghost' }), NAV)
  return Button ? (
    <Part asChild className={className}>
      <Button>{icon}</Button>
    </Part>
  ) : (
    <Part className={className}>{icon}</Part>
  )
}

/** Arabic writes its numbers in Arabic digits. */
function formatTag(locale?: string) {
  return locale?.startsWith('ar') ? `${locale}-u-nu-arab` : locale
}

export function CalendarHeader({
  adapter,
  locale,
  buttonVariant,
  showDropdowns,
  highlight,
  yearRange,
  renderHeader,
  button,
}: ICalendarHeaderProps) {
  const context = CalendarPrimitive.useCalendarContext('CalendarHeader', undefined)
  const { month, months } = context.state
  const isArabic = locale?.startsWith('ar')
  const formatLocaleTag = formatTag(locale)
  const titleOf = (shown: Date) => adapter.format(shown, { month: 'long', year: 'numeric' }, formatLocaleTag)
  const currentYear = adapter.getYear(month)
  const currentMonth = adapter.getMonth(month)
  const [monthOpen, setMonthOpen] = React.useState(false)
  const [yearOpen, setYearOpen] = React.useState(false)

  const monthItems = React.useMemo(
    () =>
      getLocalizedMonthNames(adapter, currentYear, formatLocaleTag, isArabic ? 'long' : 'short').map(
        (label, value) => ({
          value: String(value),
          label,
        }),
      ),
    [adapter, currentYear, formatLocaleTag, isArabic],
  )

  const yearItems = React.useMemo(() => {
    const fmt = formatLocaleTag ? getCachedNumberFormat(formatLocaleTag, { useGrouping: false }) : null
    const result: { value: string; label: string }[] = []
    for (let y = yearRange.from; y <= yearRange.to; y++) {
      result.push({ value: String(y), label: fmt ? fmt.format(y) : String(y) })
    }
    return result
  }, [yearRange.from, yearRange.to, formatLocaleTag])

  if (renderHeader) {
    const prev = context.getNavProps('prev')
    const next = context.getNavProps('next')
    return renderHeader({
      month,
      title: titleOf(month),
      direction: context.locale.direction,
      goToPrevMonth: prev.onClick,
      goToNextMonth: next.onClick,
      isPrevDisabled: prev.disabled,
      isNextDisabled: next.disabled,
    })
  }

  // Several months: each is named over its own grid, by CalendarCaption, and the page buttons lie over the first row of
  // names at the calendar's edges.
  if (months.length > 1) {
    return (
      <div className="absolute inset-x-0 top-0 z-10 flex justify-between">
        <PageButton button={button} variant={buttonVariant} way="prev" />
        <PageButton button={button} variant={buttonVariant} way="next" />
      </div>
    )
  }

  return (
    <div className="flex h-(--gentleduck-calendar-cell) w-full items-center justify-between gap-1">
      <PageButton button={button} variant={buttonVariant} way="prev" />

      {showDropdowns ? (
        <CalendarPrimitive.Header asChild>
          <div className="flex items-center gap-1.5">
            <PopoverPrimitive.Root
              open={monthOpen}
              onOpenChange={(open) => {
                setMonthOpen(open)
                if (open) setYearOpen(false)
              }}>
              <PopoverPrimitive.Trigger asChild>
                <DropdownTrigger
                  label={adapter.format(month, { month: isArabic ? 'long' : 'short' }, formatLocaleTag)}
                />
              </PopoverPrimitive.Trigger>
              <HeaderList
                align="start"
                items={monthItems}
                activeValue={String(currentMonth)}
                highlight={highlight}
                onSelect={(v) => {
                  context.actions.setMonth(goToMonth(adapter, month, Number(v)))
                  setMonthOpen(false)
                }}
              />
            </PopoverPrimitive.Root>

            <PopoverPrimitive.Root
              open={yearOpen}
              onOpenChange={(open) => {
                setYearOpen(open)
                if (open) setMonthOpen(false)
              }}>
              <PopoverPrimitive.Trigger asChild>
                <DropdownTrigger
                  label={
                    formatLocaleTag
                      ? getCachedNumberFormat(formatLocaleTag, { useGrouping: false }).format(currentYear)
                      : String(currentYear)
                  }
                />
              </PopoverPrimitive.Trigger>
              <HeaderList
                align="end"
                items={yearItems}
                activeValue={String(currentYear)}
                highlight={highlight}
                onSelect={(v) => {
                  context.actions.setMonth(goToYear(adapter, month, Number(v)))
                  setYearOpen(false)
                }}
              />
            </PopoverPrimitive.Root>
          </div>
        </CalendarPrimitive.Header>
      ) : (
        <CalendarPrimitive.Header className="select-none font-medium text-sm">
          {titleOf(month)}
        </CalendarPrimitive.Header>
      )}

      <PageButton button={button} variant={buttonVariant} way="next" />
    </div>
  )
}

CalendarHeader.displayName = 'CalendarHeader'

const CAPTION = 'flex h-(--gentleduck-calendar-cell) select-none items-center justify-center font-medium text-sm'

/** The name over one month's grid when several are shown, the first the Header every grid is labelled by. */
export function CalendarCaption({
  adapter,
  locale,
  month,
}: {
  adapter: ICalendarHeaderProps['adapter']
  locale?: string
  month: number
}) {
  const shown = CalendarPrimitive.useCalendarContext('CalendarCaption', undefined).state.months[month]
  const title = adapter.format(shown.month, { month: 'long', year: 'numeric' }, formatTag(locale))
  return month === 0 ? (
    <CalendarPrimitive.Header className={CAPTION}>{title}</CalendarPrimitive.Header>
  ) : (
    <span className={CAPTION}>{title}</span>
  )
}
