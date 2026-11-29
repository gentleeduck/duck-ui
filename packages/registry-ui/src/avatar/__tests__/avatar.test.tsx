import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '../avatar'
import type { IAvatarGroupProps } from '../avatar.types'
import { MotionAvatarGroup } from '../motion-avatar'

const team = [{ alt: 'Ada Lovelace' }, { alt: 'Grace Hopper' }, { alt: 'Alan Turing' }, { alt: 'Edsger Dijkstra' }]

const classesOf = (html: string, slot: string) =>
  html
    .match(new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*data-slot="${slot}"`))
    ?.slice(1)
    .find(Boolean)
    ?.split(' ') ?? []

describe('Avatar', () => {
  test('crops a photo of another shape to fill the circle, rather than squashing it', () => {
    const html = renderToStaticMarkup(
      <Avatar>
        <AvatarImage alt="Ada Lovelace" src="/ada-landscape.jpg" />
      </Avatar>,
    )

    expect(classesOf(html, 'avatar-image').filter((name) => name.startsWith('object-'))).toEqual(['object-cover'])
  })

  test('shows a muted circle while the photo loads, rather than an empty box', () => {
    const html = renderToStaticMarkup(<Avatar />)

    expect(classesOf(html, 'avatar')).toContain('bg-muted')
  })

  test('gives its fallback its own shape, so a rounded square is set once on the avatar', () => {
    const html = renderToStaticMarkup(
      <Avatar className="rounded-lg">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    )

    expect(classesOf(html, 'avatar-fallback').filter((name) => name.startsWith('rounded'))).toEqual([])
  })

  test('draws its inner border in the shape set on the avatar', () => {
    const html = renderToStaticMarkup(
      <Avatar className="rounded-lg">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    )

    expect(classesOf(html, 'avatar').filter((name) => name.startsWith('after:rounded'))).toEqual([
      'after:rounded-[inherit]',
    ])
  })
})

describe.each([
  ['AvatarGroup', AvatarGroup],
  ['MotionAvatarGroup', MotionAvatarGroup],
])('%s', (_, Group) => {
  function group(props: IAvatarGroupProps) {
    const html = renderToStaticMarkup(<Group {...props} />)
    return {
      labels: [...html.matchAll(/data-slot="avatar-fallback"[^>]*>([^<]*)</g)].map(([, label]) => label),
      names: [...html.matchAll(/<span[^>]*aria-label="([^"]*)"[^>]*role="img"/g)].map(([, name]) => name),
      html,
    }
  }

  test('shows the first three people and counts the rest', () => {
    const { labels, html } = group({ imgs: team })

    expect(labels).toEqual(['AL', 'GH', 'AT'])
    expect(html).toContain('+1')
  })

  test('names its count of the rest in words, or in the words getOverflowLabel gives', () => {
    const counter = (html: string) => {
      const attributes = html.match(/<div([^>]*)>\+1</)?.[1] ?? ''
      return attributes.includes('role="img"') ? attributes.match(/aria-label="([^"]*)"/)?.[1] : undefined
    }

    expect([
      counter(group({ imgs: team }).html),
      counter(group({ imgs: team, getOverflowLabel: (count) => `${count} de plus` }).html),
    ]).toEqual(['1 more', '1 de plus'])
  })

  test('writes its count left to right, so a right-to-left page keeps the plus before the number', () => {
    const html = renderToStaticMarkup(
      <div dir="rtl">
        <Group imgs={team} />
      </div>,
    )

    expect(html.match(/<div([^>]*)>\+1</)?.[1]).toContain('dir="ltr"')
  })

  test('shows everyone without a count when they all fit', () => {
    const { labels, html } = group({ imgs: team, maxVisible: 4 })

    expect(labels).toEqual(['AL', 'GH', 'AT', 'ED'])
    expect(html).not.toContain('+')
  })

  test('puts every visible image in the server HTML, so each download starts before hydration', () => {
    const { html } = group({
      imgs: [
        { alt: 'Ada', src: '/ada.png' },
        { alt: 'Grace', src: '/grace.png' },
      ],
    })

    expect([...html.matchAll(/<img[^>]*src="([^"]*)"/g)].map(([, src]) => src)).toEqual(['/ada.png', '/grace.png'])
  })

  test('labels a person with the start of their fallback before their alt', () => {
    const { labels } = group({ imgs: [{ alt: 'Ada Lovelace', fallback: 'AL' }] })

    expect(labels).toEqual(['AL'])
  })

  test('labels a person by the initials of their first and last names, or of their one name', () => {
    const { labels } = group({
      imgs: [{ alt: 'Ada King Lovelace' }, { alt: 'grace hopper' }, { alt: 'Bruno' }],
      maxVisible: 4,
    })

    expect(labels).toEqual(['AL', 'GH', 'B'])
  })

  test('labels a person by whole letters, never half of one', () => {
    const flag = '\u{1F1EA}\u{1F1EC}'
    const coder = '\u{1F469}\u200D\u{1F4BB}'

    const { labels } = group({
      imgs: [{ fallback: flag }, { alt: '\u00c9mile Zola' }, { alt: 'e\u0301mile zola' }, { alt: `${coder}Ada` }],
      maxVisible: 4,
    })

    expect(labels).toEqual([flag, '\u00c9Z', 'E\u0301Z', coder])
  })

  test('names each fallback by the alt, so a screen reader hears the same name before and after the photo loads', () => {
    const { names, labels } = group({ imgs: [{ alt: 'Ada Lovelace', fallback: 'AL' }, { fallback: 'GH' }] })

    expect(names).toEqual(['Ada Lovelace'])
    expect(labels).toEqual(['AL', 'GH'])
  })

  test('draws an empty, unnamed fallback for someone with neither an alt nor a fallback', () => {
    const { names, labels } = group({ imgs: [{ src: '/ada.png' }] })

    expect(names).toEqual([])
    expect(labels).toEqual([''])
  })
})
