const numberFormats = new Map<string | undefined, Intl.NumberFormat>()

/**
 * A day or week number in the locale's digits. A day's number comes from the adapter, so it agrees with the grid:
 * formatting the whole date instead hands it to the browser's own calendar, which Firefox and WebKit put a day off
 * Chromium's.
 */
export function localeNumber(value: number, locale: string | undefined) {
  let format = numberFormats.get(locale)
  if (!format) {
    format = new Intl.NumberFormat(locale)
    numberFormats.set(locale, format)
  }
  return format.format(value)
}
