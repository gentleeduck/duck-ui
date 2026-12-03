import type { IMainNavItem, ISidebarNavItem } from '@duck-docs/types/nav'

export interface IDocsConfig {
  chartsNav?: ISidebarNavItem[]
  mainNav: IMainNavItem[]
  sidebarNav: ISidebarNavItem[]
}

export interface IDocsSiteConfig {
  author?: {
    name: string
    url?: string
  }
  branding?: {
    logoDark?: string
    logoLight?: string
  }
  description?: string
  githubRepo?: string
  links?: {
    community?: string
    discord?: string
    email?: string
    github?: string
    security?: string
    sponsor?: string
    twitter?: string
  }
  metaThemeColors?: {
    dark: string
    light: string
  }
  name: string
  /**
   * A registry item's own page and its source, as paths on `url`, which a preview opens and hands to an AI chat.
   * Nothing for a preview that has neither.
   */
  registryItemUrls?: (name: string) => { source: string; view: string } | undefined
  title?: string
  url?: string
}

export interface IDocsEntry {
  component?: boolean
  content?: string
  permalink?: string
  slug: string
  title: string
  toc?: ITocEntry[]
}

export interface ITocEntry {
  items?: ITocEntry[]
  title: string
  url: string
}

export interface IDocsLinkProps extends React.ComponentProps<'a'> {
  href: string
}

/** The app's own link, so a docs link navigates through its router rather than reloading the page. */
export type DocsLinkComponent = React.ComponentType<IDocsLinkProps>

export interface IDocsContextValue {
  docs?: IDocsEntry[]
  docsConfig: IDocsConfig
  Link: DocsLinkComponent
  pathname: string
  registryIndex?: RegistryIndex
  siteConfig: IDocsSiteConfig
}

export type RegistryIndex = Record<string, { component?: React.ComponentType }>
