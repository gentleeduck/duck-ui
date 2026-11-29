const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

// By grapheme, since a UTF-16 slice cuts a flag, an emoji sequence or a letter with a combining mark in half.
const graphemes = (text: string) => Array.from(letters.segment(text), ({ segment }) => segment)

export function overflowLabel(count: number) {
  return `${count} more`
}

export function initialsOf({ alt = '', fallback }: { alt?: string; fallback?: string }) {
  if (fallback !== undefined) return graphemes(fallback).slice(0, 2).join('')
  const names = alt.split(/\s+/).filter(Boolean)
  return names
    .filter((_, index) => index === 0 || index === names.length - 1)
    .map((name) => graphemes(name)[0])
    .join('')
    .toLocaleUpperCase()
}
