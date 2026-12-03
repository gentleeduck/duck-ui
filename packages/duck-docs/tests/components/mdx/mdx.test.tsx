import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Mdx } from '../../../src/components/mdx/mdx'
import type { MdxComponentMap } from '../../../src/components/mdx/mdx-component-registry.types'

function Page({ components }: { components?: MdxComponentMap }) {
  const Note = components?.Note
  return Note ? <Note>module ok</Note> : null
}

describe('Mdx', () => {
  it('renders a page module with the docs components and the app components it is given', () => {
    const html = renderToStaticMarkup(
      <Mdx components={{ Note: ({ children }: { children: string }) => <aside>{children}</aside> }} content={Page} />,
    )

    expect(html).toBe('<div class="mdx"><aside>module ok</aside></div>')
  })
})
