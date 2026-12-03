import { describe, expect, test } from 'vitest'
import { breadcrumbs, pageHead } from '../metadata'

const metaOf = (head: ReturnType<typeof pageHead>, key: string) =>
  head.meta.find((meta) => ('name' in meta && meta.name === key) || ('property' in meta && meta.property === key))
    ?.content

describe('pageHead', () => {
  test('tells apart the pages every package has by naming the package in the title', () => {
    const head = pageHead({ path: '/duck-ui/changelog', section: 'Duck UI', title: 'Changelog' })

    expect(head.meta[0]).toEqual({ title: 'Changelog - Duck UI - gentleduck' })
    expect(metaOf(head, 'og:title')).toBe('Changelog - Duck UI')
  })

  test('hands the share image the page and its package apart, for the image to set them apart', () => {
    const head = pageHead({
      description: 'What changed.',
      path: '/duck-ui/changelog',
      section: 'Duck UI',
      title: 'Changelog',
    })
    const image = new URL(metaOf(head, 'og:image') ?? '')

    expect(image.pathname).toBe('/og')
    expect(Object.fromEntries(image.searchParams)).toEqual({
      description: 'What changed.',
      section: 'Duck UI',
      title: 'Changelog',
    })
  })

  test('names one canonical URL, the page its own', () => {
    expect(pageHead({ path: '/duck-ui/components/button', title: 'Button' }).links).toEqual([
      { href: 'https://gentleduck.org/duck-ui/components/button', rel: 'canonical' },
    ])
  })

  test('keeps a page out of search results only when asked', () => {
    expect(metaOf(pageHead({ noindex: true, path: '/view/button-1', title: 'button-1' }), 'robots')).toBe('noindex')
    expect(metaOf(pageHead({ path: '/duck-ui', title: 'Duck UI' }), 'robots')).toBeUndefined()
  })

  test("credits the site's X account as both the site and the creator", () => {
    const head = pageHead({ path: '/' })

    expect(metaOf(head, 'twitter:site')).toBe('@wild_ducka')
    expect(metaOf(head, 'twitter:creator')).toBe('@wild_ducka')
  })
})

describe('breadcrumbs', () => {
  test('numbers each step from the home page, with its full URL', () => {
    const script = breadcrumbs([
      { name: 'gentleduck', path: '/' },
      { name: 'Duck UI', path: '/duck-ui' },
      { name: 'Button', path: '/duck-ui/components/button' },
    ])

    expect(script.type).toBe('application/ld+json')
    expect(JSON.parse(script.children)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', item: 'https://gentleduck.org/', name: 'gentleduck', position: 1 },
        { '@type': 'ListItem', item: 'https://gentleduck.org/duck-ui', name: 'Duck UI', position: 2 },
        { '@type': 'ListItem', item: 'https://gentleduck.org/duck-ui/components/button', name: 'Button', position: 3 },
      ],
    })
  })
})
