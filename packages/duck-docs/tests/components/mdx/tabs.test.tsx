import type * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ComponentSource } from '../../../src/components/mdx/mdx-components/code/component-source'
import { PreBlock } from '../../../src/components/mdx/mdx-components/code/pre-block/pre-block'
import { Tab, TabList, TabTrigger } from '../../../src/components/mdx/mdx-components/tabs'

const Fragment = ({ file }: { file: string }) => (
  <div data-dmc-fragment="">
    <pre data-copy={`// ${file}\n.root {}`}>
      <code>{`// ${file}\n.root {}`}</code>
    </pre>
  </div>
)

// Each draws the selected tab itself, as an underline or a grey fill, which the highlight would take over.
describe.each<[string, React.ReactElement]>([
  [
    'MDX tabs',
    <Tab defaultValue="a" key="mdx">
      <TabList>
        <TabTrigger value="a">A</TabTrigger>
        <TabTrigger value="b">B</TabTrigger>
      </TabList>
    </Tab>,
  ],
  [
    'a source with two files',
    <ComponentSource key="source">
      <Fragment file="a.tsx" />
      <Fragment file="b.tsx" />
    </ComponentSource>,
  ],
  [
    'a shell command',
    <PreBlock bun="bun add x" key="shell" npm="npm install x" pnpm="pnpm add x" yarn="yarn add x">
      <code>npm install x</code>
    </PreBlock>,
  ],
])('%s', (_, element) => {
  it('draws its own selected tab, with no sliding highlight', () => {
    const html = renderToStaticMarkup(element)

    expect(html).toContain('role="tablist"')
    expect(html).not.toContain('data-slot="tabs-highlight"')
  })
})
