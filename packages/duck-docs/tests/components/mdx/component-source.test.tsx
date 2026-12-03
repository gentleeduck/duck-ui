import type * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ComponentSource } from '../../../src/components/mdx/mdx-components/code/component-source'

// MDX renders `pre` and `code` through the docs' own components, and the code arrives highlighted as one HTML string.
const Pre = ({ __dmcRaw__, children }: { __dmcRaw__: string; children: React.ReactNode }) => (
  <pre data-copy={__dmcRaw__}>{children}</pre>
)
const Code = (props: { dangerouslySetInnerHTML: { __html: string } }) => <code {...props} />

describe('a source file', () => {
  it('is named in its caption, and its code and what its copy button copies start at the source', () => {
    const html = renderToStaticMarkup(
      <ComponentSource>
        <div data-dmc-fragment="">
          <Pre __dmcRaw__={'// accordion.module.css\n.root {}'}>
            <Code
              // biome-ignore lint/security/noDangerouslySetInnerHtml: the build hands highlighted code over in this prop
              dangerouslySetInnerHTML={{
                __html: '<span class="line">// accordion.module.css\n</span><span class="line">.root {}</span>',
              }}
            />
          </Pre>
        </div>
      </ComponentSource>,
    )

    expect(html).toContain('accordion.module.css')
    expect(html).not.toContain('// accordion.module.css')
    expect(html).toContain('<pre data-copy=".root {}"><code><span class="line">.root {}</span></code></pre>')
  })
})
