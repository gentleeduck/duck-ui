'use client'

import { buildCalendarYear, goToMonth, goToYear, NativeAdapter } from '@gentleduck/calendar'
import { cn } from '@gentleduck/libs/cn'
import { tapScale } from '@gentleduck/motion/presets/content'
import * as PopoverPrimitive from '@gentleduck/primitives/popover'
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { m } from 'motion/react'
import * as React from 'react'
import { buttonVariants } from '../button'
import { getCachedNumberFormat } from './calendar.libs'
import type { ICalendarHeaderProps } from './calendar.types'

const defaultAdapter = new NativeAdapter()

const ITEM_HEIGHT = 28
const VISIBLE_ITEMS = 9
const LIST_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS
const OVERSCAN = 3

interface IDropdownList {
  items: { value: string; label: string }[]
  activeValue: string
  onSelect: (value: string) => void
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
          'z-50 origin-(--gentleduck-popover-content-transform-origin) rounded-md border bg-popover text-popover-foreground shadow-md outline-hidden',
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
  activeRef,
}: IDropdownList & { activeRef: React.RefObject<HTMLButtonElement | null> }) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = React.useState(() => {
    const idx = items.findIndex((i) => i.value === activeValue)
    return Math.max(0, idx * ITEM_HEIGHT - LIST_HEIGHT / 2 + ITEM_HEIGHT / 2)
  })

  const totalHeight = items.length * ITEM_HEIGHT

  React.useLayoutEffect(() => {
    if (!scrollRef.current) return
    const idx = items.findIndex((i) => i.value === activeValue)
    const target = Math.max(0, idx * ITEM_HEIGHT - LIST_HEIGHT / 2 + ITEM_HEIGHT / 2)
    scrollRef.current.scrollTop = target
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
      <div
        aria-hidden
        className="pointer-events-none invisible flex h-0 items-center gap-2 overflow-hidden ps-6 pe-4 text-sm">
        <CheckIcon className="size-3.5 shrink-0" />
        {longestLabel}
      </div>
      <div style={{ height: totalHeight, position: 'relative' }}>
        {items.slice(startIndex, endIndex).map((item, i) => {
          const isActive = item.value === activeValue
          return (
            <button
              key={item.value}
              ref={isActive ? activeRef : undefined}
              type="button"
              className={cn(
                'flex w-full cursor-default select-none items-center gap-2 whitespace-nowrap rounded-sm ps-6 pe-2 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent font-medium text-accent-foreground',
              )}
              style={{
                position: 'absolute',
                top: (startIndex + i) * ITEM_HEIGHT,
                height: ITEM_HEIGHT,
                left: 0,
                right: 0,
              }}
              onClick={() => onSelect(item.value)}>
              {isActive && <CheckIcon className="absolute start-1.5 size-3.5" />}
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
>(({ label, onDrag: _d, onDragStart: _ds, onDragEnd: _de, onAnimationStart: _as, ...props }, ref) => (
  <m.button
    type="button"
    dir="ltr"
    whileTap={tapScale}
    {...props}
    ref={ref}
    className="flex h-7 w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 font-medium text-sm shadow-xs">
    <span dir="auto">{label}</span>
    <ChevronDownIcon className="size-3 text-muted-foreground" />
  </m.button>
))

export type IMotionCalendarHeaderProps = ICalendarHeaderProps

function NavButton({
  className,
  children,
  onDrag: _d,
  onDragStart: _ds,
  onDragEnd: _de,
  onAnimationStart: _as,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <m.button type="button" whileTap={tapScale} className={className} {...props}>
      {children}
    </m.button>
  )
}

export function MotionCalendarHeader({
  adapter: adapterProp,
  month,
  title,
  direction,
  locale,
  buttonVariant,
  showDropdowns,
  yearRange,
  getNavProps,
  getHeaderProps,
  onMonthSelect,
}: IMotionCalendarHeaderProps) {
  const adapter = adapterProp ?? defaultAdapter
  const headerProps = getHeaderProps()
  const currentYear = adapter.getYear(month)
  const currentMonth = adapter.getMonth(month)
  const [monthOpen, setMonthOpen] = React.useState(false)
  const [yearOpen, setYearOpen] = React.useState(false)

  const isArabic = locale?.startsWith('ar')
  const formatLocaleTag = isArabic ? `${locale}-u-nu-arab` : locale

  const monthItems = React.useMemo(() => {
    const entries = buildCalendarYear(adapter, month, locale)
    return entries.map((e) => ({
      value: String(e.month),
      label: isArabic ? e.label : e.label.slice(0, 3),
    }))
  }, [adapter, month, locale, isArabic])

  const yearItems = React.useMemo(() => {
    const fmt = formatLocaleTag ? getCachedNumberFormat(formatLocaleTag, { useGrouping: false }) : null
    const result: { value: string; label: string }[] = []
    for (let y = yearRange.from; y <= yearRange.to; y++) {
      result.push({ value: String(y), label: fmt ? fmt.format(y) : String(y) })
    }
    return result
  }, [yearRange.from, yearRange.to, formatLocaleTag])

  return (
    <div className="flex h-(--gentleduck-calendar-cell) w-full items-center justify-center px-(--gentleduck-calendar-cell)">
      <div className="absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1">
        <NavButton
          {...getNavProps('prev')}
          className={cn(
            buttonVariants({ variant: buttonVariant as 'ghost' }),
            'size-(--gentleduck-calendar-cell) select-none p-0 aria-disabled:opacity-50',
          )}>
          <ChevronLeftIcon className={cn('size-4', direction === 'rtl' && 'rotate-180')} />
        </NavButton>

        {showDropdowns ? (
          <div {...headerProps} className="flex items-center gap-1.5">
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
                onSelect={(v) => {
                  onMonthSelect(goToMonth(adapter, month, Number(v)))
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
                onSelect={(v) => {
                  onMonthSelect(goToYear(adapter, month, Number(v)))
                  setYearOpen(false)
                }}
              />
            </PopoverPrimitive.Root>
          </div>
        ) : (
          <div {...headerProps} className="select-none font-medium text-sm">
            {title}
          </div>
        )}

        <NavButton
          {...getNavProps('next')}
          className={cn(
            buttonVariants({ variant: buttonVariant as 'ghost' }),
            'size-(--gentleduck-calendar-cell) select-none p-0 aria-disabled:opacity-50',
          )}>
          <ChevronRightIcon className={cn('size-4', direction === 'rtl' && 'rotate-180')} />
        </NavButton>
      </div>
    </div>
  )
}

MotionCalendarHeader.displayName = 'MotionCalendarHeader'
