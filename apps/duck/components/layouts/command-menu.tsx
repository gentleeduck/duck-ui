import type { IDocsEntry, ITocEntry } from '@gentleduck/docs'
import { LoadingSkeleton } from '@gentleduck/docs/client'
import { cn } from '@gentleduck/libs/cn'
import { Button } from '@gentleduck/registry-ui/button'
import {
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  useCommandSearch,
} from '@gentleduck/registry-ui/command'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { Separator } from '@gentleduck/registry-ui/separator'
import { useKeyCommands } from '@gentleduck/vim/react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Circle, Command, CornerDownLeft, FileIcon, Moon, Sparkles, Sun } from 'lucide-react'
import lunr from 'lunr'
import * as React from 'react'
import { useTheme } from '~/hooks/use-theme'
import { usePathname, useRouter } from '~/lib/navigation'
import type { ISidebarNavItem } from '~/types/nav'
import { SearchTrigger } from './search-trigger'

const AIChatPanel = React.lazy(() => import('./ai-chat-panel').then((m) => ({ default: m.AIChatPanel })))

type FlattenedSidebarItem = {
  href: string
  title: string
}

type VirtualRow =
  | { type: 'heading'; key: string; title: string }
  | { type: 'item'; key: string; name: string; href: string; icon: React.ReactNode; action: () => void }

type ItemRow = VirtualRow & { type: 'item' }

type SearchableItem = {
  groupTitle: string
  id: string
  leafTitle: string
  name: string
  segments: string
  tocHeadings: string
}

const ROW_HEIGHT = 32

interface IPageEntry extends IDocsEntry {
  permalink: string
}

let sidebarNavs: Promise<Record<string, ISidebarNavItem[]>> | undefined
let docsEntries: Promise<IPageEntry[]> | undefined

// Loaded the first time the menu opens rather than with it. The pages list from the sidebars at once; their headings,
// a far larger module, join the search when they arrive.
function loadSidebarNavs() {
  sidebarNavs ??= import('~/config/sidebars').then((sidebars) =>
    Object.fromEntries(Object.entries(sidebars.packageSidebars).map(([name, config]) => [name, config.sidebarNav])),
  )
  return sidebarNavs
}

function loadDocsEntries() {
  docsEntries ??= import('virtual:duck-md/search').then((search) =>
    search.searchEntries.map((entry) => ({ ...entry, permalink: `/${entry.permalink}`, slug: `/${entry.permalink}` })),
  )
  return docsEntries
}

function flattenSidebarItems(items: ISidebarNavItem[], parentTitle = ''): FlattenedSidebarItem[] {
  const flattened: FlattenedSidebarItem[] = []

  for (const item of items) {
    const title = parentTitle ? `${parentTitle} / ${item.title}` : item.title

    if (item.href && !item.disabled) {
      flattened.push({
        href: item.href,
        title,
      })
    }

    if (item.items?.length) {
      flattened.push(...flattenSidebarItems(item.items, title))
    }
  }

  return flattened
}

function flattenTocTitles(entries?: ITocEntry[]): string {
  if (!entries || entries.length === 0) return ''
  const titles: string[] = []
  for (const entry of entries) {
    titles.push(entry.title)
    if (entry.items?.length) {
      titles.push(flattenTocTitles(entry.items))
    }
  }
  return titles.join(' ')
}

function findTocHeadings(docs: IDocsEntry[] | undefined, href: string): string {
  if (!docs || !href) return ''
  const doc = docs.find((d) => d.permalink === href || d.slug === href)
  return doc?.toc ? flattenTocTitles(doc.toc) : ''
}

function buildSearchIndex(items: SearchableItem[]): lunr.Index {
  return lunr(function () {
    this.ref('id')
    this.field('leafTitle', { boost: 10 })
    this.field('name', { boost: 5 })
    this.field('segments', { boost: 3 })
    this.field('tocHeadings', { boost: 2 })
    this.field('groupTitle', { boost: 1 })

    this.pipeline.remove(lunr.stemmer)
    this.searchPipeline.remove(lunr.stemmer)

    for (const item of items) {
      this.add(item)
    }
  })
}

export function CommandMenu() {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const { setTheme } = useTheme()
  const [selectedLabel, setSelectedLabel] = React.useState('')
  const [aiMode, setAiMode] = React.useState(true)
  const [initialAiQuery, setInitialAiQuery] = React.useState('')
  const [activeFilter, setActiveFilter] = React.useState<string | null>(null)
  const [packageConfigs, setPackageConfigs] = React.useState<Record<string, ISidebarNavItem[]>>()
  const [entries, setEntries] = React.useState<IPageEntry[]>()

  React.useEffect(() => {
    if (!open) return
    loadSidebarNavs().then(setPackageConfigs)
    loadDocsEntries().then(setEntries)
  }, [open])

  const packagePrefix = React.useMemo(() => {
    const segment = pathname?.split('/')?.[1] ?? ''
    return packageConfigs && segment in packageConfigs ? segment : null
  }, [packageConfigs, pathname])

  const activeSidebarNav = React.useMemo(() => {
    const all = Object.values(packageConfigs ?? {}).flat()
    return packagePrefix ? (packageConfigs?.[packagePrefix] ?? all) : all
  }, [packageConfigs, packagePrefix])

  const activeEntries = React.useMemo(() => {
    const all = entries ?? []
    return packagePrefix ? all.filter((e) => e.permalink.startsWith(`/${packagePrefix}/`)) : all
  }, [entries, packagePrefix])

  const aiAvailable = import.meta.env.VITE_AI_CHAT_ENABLED === 'true'

  React.useEffect(() => {
    if (!open) {
      setAiMode(false)
      setInitialAiQuery('')
      setActiveFilter(null)
    }
  }, [open])

  const items = React.useMemo(
    () => [
      ...activeSidebarNav.map((group) => ({
        items: flattenSidebarItems(group.items ?? []).map((navItem) => ({
          action: () => router.push(navItem.href),
          href: navItem.href,
          icon: <Circle aria-hidden="true" className="mr-2 h-3 w-3" />,
          name: navItem.title,
        })),
        title: group.title,
      })),
      {
        items: [
          {
            action: () => setTheme('light'),
            href: '',
            icon: <Sun aria-hidden="true" className="mr-2 h-4 w-4" />,
            name: 'Light',
          },
          {
            action: () => setTheme('dark'),
            href: '',
            icon: <Moon aria-hidden="true" className="mr-2 h-4 w-4" />,
            name: 'Dark',
          },
          {
            action: () => setTheme('system'),
            href: '',
            icon: <FileIcon aria-hidden="true" className="mr-2 h-4 w-4" />,
            name: 'System',
          },
        ],
        title: 'Theme',
      },
    ],
    [router, setTheme, activeSidebarNav],
  )

  // Package pills surface only on whole-docs view; in-package routes already scope by prefix.
  const filterGroups = React.useMemo(
    () => (packagePrefix ? [] : Object.keys(packageConfigs ?? {})),
    [packageConfigs, packagePrefix],
  )

  // Nothing until the pages have loaded, or the menu opens on the theme rows and the pages push them away.
  const flatRows = React.useMemo<VirtualRow[]>(() => {
    if (!packageConfigs) return []
    return items.flatMap((group, groupIndex) => [
      ...(group.title ? [{ type: 'heading' as const, key: `${groupIndex}`, title: group.title }] : []),
      ...group.items.map((item, itemIndex) => ({ type: 'item' as const, key: `${groupIndex}/${itemIndex}`, ...item })),
    ])
  }, [items, packageConfigs])

  const searchIndex = React.useMemo(() => {
    const searchable: SearchableItem[] = []

    for (const group of items) {
      if (group.title === 'Theme') continue
      for (const item of group.items) {
        const segments = item.name.split(' / ')
        const leafTitle = segments[segments.length - 1] ?? item.name
        searchable.push({
          groupTitle: group.title,
          id: item.name,
          leafTitle,
          name: item.name,
          segments: segments.join(' '),
          tocHeadings: findTocHeadings(activeEntries, item.href),
        })
      }
    }

    return searchable.length > 0 ? buildSearchIndex(searchable) : null
  }, [items, activeEntries])

  return (
    <>
      <SearchTrigger
        onClick={() => setOpen(true)}
        shortcut={
          <CommandShortcut
            className="hidden bg-secondary md:flex"
            keys={'mod+k'}
            onKeysPressed={() => {
              setOpen((prev) => !prev)
            }}>
            <Command aria-hidden="true" className="size-3!" />
            <span className="text-md">K</span>
          </CommandShortcut>
        }
      />
      <CommandDialog
        onOpenChange={(v) => {
          if (!v && aiMode) return
          setOpen(v)
        }}
        onValueChange={setSelectedLabel}
        open={open}
        shouldFilter={false}
        // Ctrl+K opens and closes the menu on Windows and Linux, so it cannot also move the highlight up.
        vimBindings={false}
        contentClassName={aiMode ? 'lg:w-[800px] h-[550px]' : undefined}
        description={aiMode ? 'Ask a question about the docs.' : 'Find a page in the docs and go to it.'}
        title={aiMode ? 'Ask AI' : 'Search docs'}>
        {aiMode ? (
          <React.Suspense fallback={<LoadingSkeleton className="h-full" label="Loading AI chat" />}>
            <AIChatPanel
              initialQuery={initialAiQuery}
              onBack={() => setAiMode(false)}
              onClose={() => {
                setAiMode(false)
                setOpen(false)
              }}
            />
          </React.Suspense>
        ) : (
          <>
            <CommandInput autoFocus placeholder={packagePrefix ? `Search ${packagePrefix}…` : 'Search docs…'}>
              {filterGroups.length > 0 && (
                <PackageSelect activeFilter={activeFilter} groups={filterGroups} onFilterChange={setActiveFilter} />
              )}
              {aiAvailable && (
                <button
                  type="button"
                  onClick={() => setAiMode(true)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md border border-input text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  title="Ask AI">
                  <Sparkles aria-hidden="true" className="size-4" />
                </button>
              )}
            </CommandInput>
            <VirtualCommandList
              activeFilter={activeFilter}
              aiAvailable={aiAvailable}
              flatRows={flatRows}
              onAskAI={(query) => {
                setInitialAiQuery(query)
                setAiMode(true)
              }}
              onClose={() => setOpen(false)}
              searchIndex={searchIndex}
            />
            <CommandFooter selectedLabel={selectedLabel} sidebarNav={activeSidebarNav} />
          </>
        )}
      </CommandDialog>
    </>
  )
}

function PackageSelect({
  activeFilter,
  groups,
  onFilterChange,
}: {
  activeFilter: string | null
  groups: string[]
  onFilterChange: (filter: string | null) => void
}) {
  return (
    <Select value={activeFilter ?? 'all'} onValueChange={(v) => onFilterChange(v === 'all' ? null : v)}>
      <SelectTrigger className="h-7 w-36 min-w-0 gap-1 px-2 py-0 text-xs shadow-none focus:ring-0">
        <SelectValue placeholder="All" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All</SelectItem>
        {groups.map((pkg) => (
          <SelectItem key={pkg} value={pkg}>
            {pkg}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function VirtualCommandList({
  activeFilter,
  aiAvailable,
  flatRows,
  onAskAI,
  onClose,
  searchIndex,
}: {
  activeFilter: string | null
  aiAvailable: boolean
  flatRows: VirtualRow[]
  onAskAI: (query: string) => void
  onClose: () => void
  searchIndex: lunr.Index | null
}) {
  const search = useCommandSearch()
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const groupFilteredRows = React.useMemo<VirtualRow[]>(() => {
    if (!activeFilter) return flatRows
    const prefix = `/${activeFilter}`
    const result: VirtualRow[] = []
    let pendingHeading: (VirtualRow & { type: 'heading' }) | null = null
    for (const row of flatRows) {
      if (row.type === 'heading') {
        pendingHeading = row
      } else if (row.type === 'item') {
        const belongs = row.href === prefix || row.href.startsWith(`${prefix}/`)
        if (belongs) {
          if (pendingHeading) {
            result.push(pendingHeading)
            pendingHeading = null
          }
          result.push(row)
        }
      }
    }
    return result
  }, [flatRows, activeFilter])

  const filteredRows = React.useMemo<VirtualRow[]>(() => {
    if (!search) return groupFilteredRows

    let scoreMap: Map<string, number>

    try {
      if (!searchIndex) throw new Error('no index')
      // Also escape backslash so a user-typed `\` does not double as the escape char.
      const sanitized = search.replace(/[\\:*~+\-^]/g, '\\$&')
      const terms = sanitized.trim().split(/\s+/).filter(Boolean)
      if (terms.length === 0) return flatRows

      // Wildcard prefix first — natural for incremental typing.
      let results = searchIndex.search(terms.map((t) => `${t}*`).join(' '))

      // Fuzzy fallback only if wildcard found nothing, to tolerate typos.
      if (results.length === 0) {
        results = searchIndex.search(terms.map((t) => `${t}~1`).join(' '))
      }

      scoreMap = new Map(results.map((r) => [r.ref, r.score]))
    } catch {
      // lunr throws on syntactically invalid queries; degrade to substring match.
      const q = search.toLowerCase()
      scoreMap = new Map(
        groupFilteredRows
          .filter((r): r is ItemRow => r.type === 'item' && r.name.toLowerCase().includes(q))
          .map((r) => [r.name, 1]),
      )
    }

    const query = search.toLowerCase()
    const filtered: VirtualRow[] = []
    let currentHeading: (VirtualRow & { type: 'heading' }) | null = null
    let pendingItems: ItemRow[] = []
    let isThemeGroup = false

    const flushGroup = () => {
      if (pendingItems.length > 0) {
        pendingItems.sort((a, b) => (scoreMap.get(b.name) ?? 0) - (scoreMap.get(a.name) ?? 0))
        if (currentHeading) filtered.push(currentHeading)
        filtered.push(...pendingItems)
      }
      pendingItems = []
    }

    for (const row of groupFilteredRows) {
      if (row.type === 'heading') {
        flushGroup()
        currentHeading = row
        isThemeGroup = row.title === 'Theme'
      } else if (row.type === 'item') {
        // Theme items are tiny and not in the lunr index; match by substring instead.
        const isMatch = isThemeGroup ? row.name.toLowerCase().includes(query) : scoreMap.has(row.name)
        if (isMatch) {
          pendingItems.push(row)
        }
      }
    }
    flushGroup()

    return filtered
  }, [groupFilteredRows, search, searchIndex, flatRows])

  // Where each item stands among the rows, headings included. The primitive counts items only, so a heading takes no
  // place in its keys.
  const places = React.useMemo(
    () => filteredRows.flatMap((row, place) => (row.type === 'item' ? [place] : [])),
    [filteredRows],
  )

  const virtualizer = useVirtualizer({
    count: filteredRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    // By row, so React never hands one row's node, and the highlight on it, to another.
    getItemKey: (index) => filteredRows[index]?.key ?? index,
    overscan: 5,
  })

  const virtual = React.useMemo(
    () => ({
      count: places.length,
      scrollToIndex: (index: number) => {
        const place = places[index]
        if (place !== undefined) virtualizer.scrollToIndex(place, { align: 'auto' })
      },
    }),
    [places, virtualizer],
  )

  const isEmpty = places.length === 0

  React.useEffect(() => {
    if (!aiAvailable || !search || !isEmpty) return
    const ask = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement) onAskAI(search)
    }
    document.addEventListener('keydown', ask)
    return () => document.removeEventListener('keydown', ask)
  }, [aiAvailable, search, isEmpty, onAskAI])

  return (
    <CommandList
      // Twelve rows of 32px, headings included, so the list never opens on part of a row.
      className="h-96 max-h-full"
      scrollRef={scrollRef}
      style={{ height: virtualizer.getTotalSize() }}
      virtual={virtual}>
      <CommandEmpty>
        <span>No results found.</span>
        {aiAvailable && search && (
          <button
            type="button"
            onClick={() => onAskAI(search)}
            className="mt-2 flex items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground">
            <Sparkles aria-hidden="true" className="size-3" />
            Press Enter to ask AI instead
          </button>
        )}
      </CommandEmpty>
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const row = filteredRows[virtualRow.index]
        if (!row) return null
        // Placed by top rather than a transform, which the sliding highlight would not see.
        const place = { top: virtualRow.start }
        return row.type === 'heading' ? (
          <li
            className="absolute inset-x-0 px-2 py-1.5 font-medium text-muted-foreground text-sm"
            data-index={virtualRow.index}
            data-slot="command-group-heading"
            key={virtualRow.key}
            ref={virtualizer.measureElement}
            role="presentation"
            style={place}>
            {row.title}
          </li>
        ) : (
          <CommandItem
            className="absolute inset-x-0"
            data-index={virtualRow.index}
            index={places.indexOf(virtualRow.index)}
            key={virtualRow.key}
            onSelect={() => {
              onClose()
              row.action()
            }}
            ref={virtualizer.measureElement}
            style={place}
            value={row.name}>
            {row.icon}
            <span>{row.name}</span>
          </CommandItem>
        )
      })}
    </CommandList>
  )
}

function CommandFooter({ selectedLabel, sidebarNav }: { selectedLabel: string; sidebarNav: ISidebarNavItem[] }) {
  const sidebarItems = sidebarNav.flatMap((group) => flattenSidebarItems(group.items ?? []))
  const selectedNavItem = sidebarItems.find((item) => item.title === selectedLabel)
  useKeyCommands(
    {
      'mod+shift+c': {
        description: 'Copy command',
        execute: () => {
          if (!selectedLabel) return
          navigator.clipboard.writeText(`bunx @gentleduck/cli add ${selectedLabel.toLowerCase().replace(/ /g, '-')}`)
        },
        name: 'mod+shift+c',
      },
    },
    { preventDefault: true },
  )
  return (
    <div className="-mx-1 mt-1 hidden border-t px-1 pt-1 lg:block">
      <div className="flex h-8 w-full items-center justify-between gap-4">
        {selectedLabel && (
          <Button className={cn('px-2 has-[>svg]:px-2')} size={'sm'} variant={'outline'}>
            <CornerDownLeft aria-hidden="true" />
            <Separator className="m-0 h-4 p-0" orientation="vertical" />
            {selectedLabel.split(' ')?.[0]}
          </Button>
        )}
        {selectedLabel && selectedNavItem?.title ? (
          <Button className={cn('px-2')} size={'sm'} variant={'outline'}>
            <div className="flex items-center gap-1">
              <Command aria-hidden="true" className="size-3!" />
              <p className="text-md">C</p>
            </div>
            <Separator className="m-0 h-4 p-0" orientation="vertical" />
            <div className="flex items-center gap-1">
              <span>bunx @gentleduck/cli add</span>
              <span className="text-blue-400">{selectedNavItem.title.split(' ')?.[0]?.toLowerCase()}</span>
            </div>
          </Button>
        ) : (
          <p className="flex h-full w-full items-center justify-center whitespace-nowrap text-right text-muted-foreground text-sm">
            <span className="whitespace-nowrap font-medium text-sm">Command palette</span> for the documentation
            content.
          </p>
        )}
      </div>
    </div>
  )
}
