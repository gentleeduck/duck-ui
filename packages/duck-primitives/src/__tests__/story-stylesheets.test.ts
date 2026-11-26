import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '..')

const stylesheets = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((dirent) => dirent.isFile() && dirent.name.endsWith('.css') && dirent.parentPath.endsWith('__stories__'))
  .map((dirent) => path.relative(ROOT, path.join(dirent.parentPath, dirent.name)))
  .sort()

interface IRule {
  selector: string
  declarations: string
  rules: IRule[]
}

function parse(css: string): IRule[] {
  const root: IRule = { declarations: '', rules: [], selector: '' }
  const stack = [root]
  let start = 0
  for (let i = 0; i < css.length; i++) {
    if (css[i] !== '{' && css[i] !== '}') continue
    const parent = stack[stack.length - 1]
    const text = css.slice(start, i)
    if (css[i] === '{') {
      const cut = text.lastIndexOf(';') + 1
      parent.declarations += text.slice(0, cut)
      const rule = { declarations: '', rules: [], selector: text.slice(cut).trim() }
      parent.rules.push(rule)
      stack.push(rule)
    } else {
      parent.declarations += text
      stack.pop()
    }
    start = i + 1
  }
  return root.rules
}

const REMOVES = /(?:^|;)\s*outline:\s*(?:none|0)\s*;/
const TRANSPARENT = /(?:^|;)\s*outline:\s*2px solid transparent\s*;/
const FOCUS = /:focus(?:-visible)?\b/

function unseen(file: string, rules: IRule[], trail: string[] = []): string[] {
  return rules.flatMap((rule) => {
    const at = [...trail, rule.selector]
    const own =
      REMOVES.test(rule.declarations) &&
      (FOCUS.test(rule.selector) ||
        !rule.rules.some((child) => child.selector === '&:focus-visible' && TRANSPARENT.test(child.declarations)))
        ? [`${file} ${at.join(' ')}`]
        : []
    return [...own, ...unseen(file, rule.rules, at)]
  })
}

describe('story stylesheets', () => {
  it('finds the stylesheets', () => {
    expect(stylesheets.length).toBeGreaterThan(0)
  })

  it('keep a transparent outline wherever they take the focus outline away, for forced colors to draw', () => {
    const missing = stylesheets.flatMap((file) =>
      unseen(file, parse(readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))),
    )

    expect(missing).toEqual([])
  })
})
