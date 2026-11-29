import * as React from 'react'

/** The locale the root was given, read by each page it draws. */
export const PaginationLocaleContext = React.createContext<string | undefined>(undefined)

const formats = new Map<string, Intl.NumberFormat>()

/** A page number in the locale's digits; Arabic takes Arabic-Indic digits, as the calendar writes its days. */
export function formatPageNumber(value: number, locale: string): string {
  const tag = locale.startsWith('ar') ? `${locale}-u-nu-arab` : locale
  let format = formats.get(tag)
  if (!format) {
    format = new Intl.NumberFormat(tag)
    formats.set(tag, format)
  }
  return format.format(value)
}

/** Off, a page or control draws its own hover; on, the content's highlight draws it and the ghost fill gives way. */
export const PaginationHighlightContext = React.createContext(true)

export const paginationHighlightStyle =
  'rounded-md bg-accent opacity-0 transition-[opacity,transform,width,height] duration-150 ease-(--gentleduck-motion-ease) data-visible:opacity-100 data-instant:transition-opacity motion-reduce:transition-none'

export const paginationItems = [
  'pagination-link',
  'pagination-previous',
  'pagination-next',
  'pagination-first',
  'pagination-last',
  'pagination-page',
]
  .map((slot) => `[data-slot="${slot}"]`)
  .join(', ')

export const paginationOwnHover = (highlight: boolean) => highlight && 'hover:bg-transparent'
