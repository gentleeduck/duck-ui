import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '../internal-primitives')
const HEADER = path.resolve(import.meta.dirname, '../../../../apps/duck/components/layouts/header-shell.tsx')

const stylesheets = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((dirent) => dirent.isFile() && dirent.name.endsWith('.module.css'))
  .map((dirent) => path.relative(ROOT, path.join(dirent.parentPath, dirent.name)))
  .sort()

function topLevelRules(css: string) {
  const rules: { selector: string; declarations: string }[] = []
  let depth = 0
  let start = 0
  let selector = ''
  let declarations = ''
  for (let i = 0; i < css.length; i++) {
    const char = css[i]
    if (char === '{') {
      if (depth === 0) {
        selector = css.slice(start, i).trim()
        declarations = ''
      } else if (depth === 1) declarations += css.slice(start, i).replace(/[^;]*$/, '')
      depth++
      start = i + 1
    } else if (char === '}') {
      if (depth === 1) rules.push({ declarations: declarations + css.slice(start, i), selector })
      depth--
      start = i + 1
    }
  }
  return rules
}

const zIndexOf = (declarations: string) => Number(/(?:^|;|\s)z-index:\s*(\d+)/.exec(declarations)?.[1] ?? Number.NaN)

const headerLayer = Number(/\bz-(\d+)\b/.exec(readFileSync(HEADER, 'utf8'))?.[1])

describe('internal example stylesheets', () => {
  it('finds the stylesheets and the docs header layer', () => {
    expect([stylesheets.length > 0, headerLayer]).toEqual([true, 47])
  })

  it('lays every fixed overlay and floating content above the docs header', () => {
    const layered = stylesheets.flatMap((file) =>
      topLevelRules(readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
        .filter(
          ({ declarations }) =>
            /position:\s*fixed/.test(declarations) || /--gentleduck-popper-transform-origin/.test(declarations),
        )
        .map(({ declarations, selector }) => ({
          above: zIndexOf(declarations) > headerLayer,
          rule: `${file} ${selector}`,
        })),
    )

    expect(layered.length).toBeGreaterThan(0)
    expect(layered.filter(({ above }) => !above).map(({ rule }) => rule)).toEqual([])
  })
})
