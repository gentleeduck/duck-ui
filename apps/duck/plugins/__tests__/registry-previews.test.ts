import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, test } from 'vitest'
import { registryPreviews } from '../registry-previews'

const repoDir = mkdtempSync(path.join(tmpdir(), 'registry-previews-'))
const appDir = path.join(repoDir, 'apps/duck')
const example = path.join(repoDir, 'packages/registry-examples/src/button/button-1.tsx')

mkdirSync(path.join(appDir, 'public/r'), { recursive: true })
mkdirSync(path.dirname(example), { recursive: true })
writeFileSync(
  path.join(appDir, 'public/r/index.json'),
  JSON.stringify([
    {
      files: [{ path: 'button/button-1.tsx' }],
      name: 'button-1',
      root_folder: 'button',
      source: '/registry-examples/src/button',
    },
  ]),
)
writeFileSync(example, "import { Button } from '@gentleduck/registry-ui/button'\nexport default function Demo() {}\n")

afterAll(() => rmSync(repoDir, { force: true, recursive: true }))

const previews = registryPreviews({ appDir, repoDir })
const page = path.join(appDir, 'content/docs/duck-ui/components/button.mdx')

describe('registryPreviews', () => {
  test('fills a preview with its source, reading a quoted `>` in a className as part of the value', () => {
    const mdx = '<ComponentPreview name="button-1" className="[&>div]:h-40" />\n\nAfter.'

    expect(previews.preprocess(mdx, page, () => {})).toBe(
      [
        '<ComponentPreview name="button-1" className="[&>div]:h-40">',
        '',
        '```tsx',
        "import { Button } from '~/components/button'",
        'export function Demo() {}',
        '```',
        '',
        '</ComponentPreview>',
        '',
        'After.',
      ].join('\n'),
    )
  })

  test('warns and leaves a preview with no source as it was', () => {
    const warnings: string[] = []
    const mdx = '<ComponentPreview name="missing-1" />'

    expect(previews.preprocess(mdx, page, (message) => warnings.push(message))).toBe(mdx)
    expect(warnings).toEqual([
      'content/docs/duck-ui/components/button.mdx: <ComponentPreview> has no source for missing-1',
    ])
  })

  test("exports only the page's own previews, as lazy imports of their files, and a preload of them all", () => {
    const exports = previews.moduleExports('<ComponentPreview name="button-1" />\n<ComponentPreview name="button-1" />')

    expect(exports).toEqual([
      "import { lazy } from 'react'",
      `const loaders = { "button-1": () => import(${JSON.stringify(example)}) }`,
      'export const previews = Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazy(load)]))',
      'export const preload = () => { for (const load of Object.values(loaders)) load().catch(() => undefined) }',
    ])
  })
})
