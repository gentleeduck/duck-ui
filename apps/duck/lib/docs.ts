import { packages } from 'virtual:duck-md/packages'
import { installs } from 'virtual:landing-install'
import type { IDocsConfig } from '@gentleduck/docs'
import type { MdxContent } from '@gentleduck/docs/client'
import type { TocItem } from '@gentleduck/md'
import { notFound } from '@tanstack/react-router'
import type * as React from 'react'
import { LANDING_HEADS } from '~/config/landing-heads'
import type { IDoc } from '~/plugins/duck-md/content'
import { settledCache } from './settled'

export type { IDoc } from '~/plugins/duck-md/content'

export interface IPageModule {
  default: MdxContent
  previews: Record<string, React.LazyExoticComponent<React.ComponentType>>
  preload: () => void
  toc: TocItem[]
}

export interface ILandingModule {
  default: React.ComponentType
}

const pages = import.meta.glob<IPageModule>('/content/docs/**/*.mdx')
const landings = import.meta.glob<ILandingModule>('/config/landings/*.tsx')
const sidebars = import.meta.glob<Record<string, IDocsConfig>>('/config/sidebars/{duck-*,www}.ts')

const page = settledCache((file) => {
  const loading = pages[`/${file}`]?.()
  // Its examples render only once it has mounted; asked for now, they download while it renders.
  if (!import.meta.env.SSR)
    loading?.then(
      (module) => module.preload(),
      () => undefined,
    )
  return loading
})

const landing = settledCache((name) => landings[`/config/landings/${name}.tsx`]?.())
const install = settledCache((name) => installs[name]?.())

// A hydrating page asks for its chunk only when hydration reaches it, after the whole shell has run; asked for as
// this module loads, it downloads beside the shell.
if (!import.meta.env.SSR) {
  const path = decodeURIComponent(location.pathname).replace(/\/+$/, '')
  if (!page(`content/docs${path}.mdx`)) page(`content/docs${path}/index.mdx`)
}

export function pageModule(file: string) {
  const module = page(file)
  if (!module) throw notFound()
  return module
}

export function landingModule(name: string) {
  const module = landing(name)
  if (!module) throw notFound()
  return module
}

export function installModule(name: string) {
  const module = install(name)
  if (!module) throw notFound()
  return module
}

/** What a package is called in labels: `Duck UI` for `duck-ui`, from its landing. */
export function packageTitle(name: string) {
  return LANDING_HEADS[name]?.title ?? 'gentleduck'
}

export async function packageDocs(name: string): Promise<IDoc[]> {
  const load = packages[name]
  if (!load) throw notFound()
  return (await load()).docs
}

export async function packageSidebar(name: string): Promise<IDocsConfig> {
  const config = Object.values((await sidebars[`/config/sidebars/${name}.ts`]?.()) ?? {})[0]
  if (!config) throw notFound()
  return config
}

export async function fetchMarkdown(permalink: string) {
  const response = await fetch(`/${permalink}.md`)
  return response.ok ? response.text() : ''
}
