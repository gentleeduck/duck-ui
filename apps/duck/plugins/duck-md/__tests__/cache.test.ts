import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { createPageCache, type IPageCacheOptions } from '../cache'

let root: string
let contentDir: string
let compiled: string[]
let fingerprint: string

const page = (name: string, mdx: string) => {
  const file = path.join(contentDir, 'docs', `${name}.mdx`)
  writeFileSync(file, mdx)
  return file
}

const compile: IPageCacheOptions['compile'] = (file, mdx) => {
  compiled.push(path.basename(file))
  return {
    output: { body: mdx, diagnostics: [], toc: [{ items: [], title: mdx, url: '#' }] },
    warnings: [`${path.basename(file)} warned`],
  }
}

const cache = () =>
  createPageCache({ compile, contentDir, dir: path.join(root, 'cache'), fingerprint: () => fingerprint })

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'duck-md-cache-'))
  contentDir = path.join(root, 'content')
  mkdirSync(path.join(contentDir, 'docs'), { recursive: true })
  compiled = []
  fingerprint = 'one'
})

afterEach(() => rmSync(root, { force: true, recursive: true }))

describe('createPageCache', () => {
  test('compiles a page once, and a restart serves it from disk with its warnings', () => {
    const tabs = page('tabs', 'Tabs')
    cache().toc(tabs)

    const restarted = cache()

    expect([restarted.page(tabs), restarted.toc(tabs), compiled]).toEqual([
      {
        key: expect.any(String),
        output: { body: 'Tabs', diagnostics: [], toc: [{ items: [], title: 'Tabs', url: '#' }] },
        warnings: ['tabs.mdx warned'],
      },
      [{ items: [], title: 'Tabs', url: '#' }],
      ['tabs.mdx'],
    ])
  })

  test('recompiles only the page whose text changed', () => {
    const tabs = page('tabs', 'Tabs')
    const slider = page('slider', 'Slider')
    const pages = cache()
    pages.toc(tabs)
    pages.toc(slider)

    page('tabs', 'Tabs, edited')

    expect([pages.toc(tabs)[0]?.title, pages.toc(slider)[0]?.title, compiled]).toEqual([
      'Tabs, edited',
      'Slider',
      ['tabs.mdx', 'slider.mdx', 'tabs.mdx'],
    ])
  })

  test('recompiles every page when what they depend on changes', () => {
    const tabs = page('tabs', 'Tabs')
    const slider = page('slider', 'Slider')
    cache().toc(tabs)
    cache().toc(slider)

    fingerprint = 'two'
    const pages = cache()
    pages.toc(tabs)
    pages.toc(slider)

    expect(compiled).toEqual(['tabs.mdx', 'slider.mdx', 'tabs.mdx', 'slider.mdx'])
  })

  test('compiles a page again once it is forgotten', () => {
    const tabs = page('tabs', 'Tabs')
    cache().toc(tabs)

    cache().forget(tabs)
    cache().toc(tabs)

    expect(compiled).toEqual(['tabs.mdx', 'tabs.mdx'])
  })
})
