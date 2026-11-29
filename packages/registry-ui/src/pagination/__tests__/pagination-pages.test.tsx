import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import {
  Pagination,
  PaginationContent,
  PaginationFirstTrigger,
  PaginationItem,
  PaginationLastTrigger,
  PaginationNextTrigger,
  PaginationPage,
  PaginationPages,
  PaginationPreviousTrigger,
} from '../pagination'

const count = (html: string, text: string) => html.split(text).length - 1

function Pager(props: React.ComponentProps<typeof Pagination>) {
  return (
    <Pagination {...props}>
      <PaginationContent>
        <PaginationFirstTrigger />
        <PaginationPreviousTrigger />
        <PaginationPages />
        <PaginationNextTrigger />
        <PaginationLastTrigger />
      </PaginationContent>
    </Pagination>
  )
}

describe('registry-ui pagination pages', () => {
  test('draws the pages around the current one, marked, with an ellipsis for each gap', () => {
    const html = renderToStaticMarkup(<Pager pageCount={20} defaultPage={10} />)

    expect(count(html, 'data-slot="pagination-page"')).toBe(5)
    expect(count(html, 'data-slot="pagination-ellipsis"')).toBe(2)
    expect(html).toMatch(/aria-current="page"[^>]*>10</)
  })

  test('sizes an ellipsis like a page, so the triggers keep their place', () => {
    const html = renderToStaticMarkup(<Pager pageCount={20} defaultPage={10} />)
    const sized = (slot: string) =>
      Array.from(html.matchAll(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, 'g')), ([tag]) => tag.includes('size-9'))

    expect(sized('pagination-page')).toEqual([true, true, true, true, true])
    expect(sized('pagination-ellipsis')).toEqual([true, true])
  })

  test('disables the triggers that would leave the range and labels each one', () => {
    const html = renderToStaticMarkup(<Pager pageCount={5} />)
    const trigger = (label: string) => html.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? ''

    expect(trigger('First Page')).toContain(' disabled=""')
    expect(trigger('Previous Page')).toContain(' disabled=""')
    expect(trigger('Next Page')).not.toContain(' disabled=""')
    expect(trigger('Last Page')).not.toContain(' disabled=""')
    expect(html).toContain('lucide-chevrons-left')
    expect(html).toContain('lucide-chevrons-right')
  })

  test('renders links when the root gives each page an address', () => {
    const html = renderToStaticMarkup(<Pager pageCount={5} getPageHref={(page) => `/posts?page=${page}`} />)

    expect(html).toContain('href="/posts?page=2"')
    expect(html).toMatch(
      /<a[^>]*aria-disabled="true"[^>]*aria-label="Previous Page"|<a[^>]*aria-label="Previous Page"[^>]*aria-disabled="true"/,
    )
    expect(html).not.toContain('<button')
  })

  test('takes children in place of a trigger icon', () => {
    const html = renderToStaticMarkup(
      <Pagination pageCount={3}>
        <PaginationNextTrigger>Next</PaginationNextTrigger>
      </Pagination>,
    )

    expect(html).toContain('>Next</button>')
    expect(html).not.toContain('lucide-chevron-right')
  })

  test('writes its pages in the locale given: Arabic-Indic digits for Arabic, Western ones elsewhere', () => {
    const arabic = renderToStaticMarkup(<Pager defaultPage={4} locale="ar" pageCount={12} />)

    expect(arabic).toMatch(/aria-current="page"[^>]*>٤</)
    expect(arabic).toContain('>١٢<')
    expect(renderToStaticMarkup(<Pager defaultPage={4} locale="en-US" pageCount={12} />)).toMatch(
      /aria-current="page"[^>]*>4</,
    )
  })

  test('keeps an element given through asChild as the list itself, with no highlight put in it', () => {
    const html = renderToStaticMarkup(
      <Pagination pageCount={3}>
        <PaginationContent asChild>
          <ol>
            <PaginationItem>
              <PaginationPage value={2} />
            </PaginationItem>
          </ol>
        </PaginationContent>
      </Pagination>,
    )

    expect([
      html.match(/<(\w+)[^>]*data-slot="pagination-content"/)?.[1],
      html.includes('pagination-highlight'),
    ]).toEqual(['ol', false])
  })

  test('draws what a page is given in place of its number, in any locale', () => {
    const html = renderToStaticMarkup(
      <Pagination locale="ar" pageCount={3}>
        <PaginationContent>
          <PaginationItem>
            <PaginationPage value={2}>Two</PaginationPage>
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    )

    expect(html).toMatch(/data-slot="pagination-page"[^>]*>Two</)
  })
})
