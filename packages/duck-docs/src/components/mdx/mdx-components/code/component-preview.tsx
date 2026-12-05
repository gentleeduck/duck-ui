'use client'

import { AI_PROVIDERS, aiPromptHref, ProviderMenuItem } from '@duck-docs/components/ai-providers'
import { CopyButton } from '@duck-docs/components/copy-button'
import { LoadingSkeleton } from '@duck-docs/components/loading-skeleton'
import { useRegistryIndex, useSiteConfig } from '@duck-docs/context'
import { useExampleTurn } from '@duck-docs/hooks/use-example-turn'
import { revealFocused } from '@duck-docs/lib/reveal-focused'
import { useLazyLoad } from '@gentleduck/lazy/lazy-component'
import { cn } from '@gentleduck/libs/cn'
import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup } from '@gentleduck/registry-ui/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@gentleduck/registry-ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@gentleduck/registry-ui/tabs'
import { ChevronDown, ExternalLink, RotateCcw } from 'lucide-react'
import * as React from 'react'

interface IComponentPreviewProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string
  extractClassname?: boolean
  extractedClassNames?: string
  align?: 'center' | 'start' | 'end'
  description?: string
  hideCode?: boolean
  showSettings?: boolean
}

const NEAR_SCREEN: IntersectionObserverInit = { rootMargin: '50% 0px' }

type CodeFragmentProps = {
  'data-dmc-fragment'?: unknown
  children?: React.ReactNode
}

type CopyValueProps = {
  __dmcRaw__?: string
  value?: string
}

/** The source a fragment's code block carries, wherever in the fragment it sits: it may hold one block or a title and one. */
export function getCodeStringFromFragment(codeNode: React.ReactElement | undefined): string | null {
  if (!codeNode || !React.isValidElement<CodeFragmentProps>(codeNode)) {
    return null
  }

  if (typeof codeNode.props['data-dmc-fragment'] === 'undefined') {
    return null
  }

  for (const child of React.Children.toArray(codeNode.props.children)) {
    if (!React.isValidElement<CopyValueProps>(child)) continue
    const code = child.props.value ?? child.props.__dmcRaw__
    if (code !== undefined) return code
  }
  return null
}

// A demo's links are placeholders, and following one would leave or reload the page. Cancelled as the click bubbles out,
// after the demo's own handlers ran, since a menu item skips its select when the click arrives already prevented. A link
// to an element in the same demo still sets the hash and sends the `beforematch` the browser would, so a closed
// accordion item opens where it is instead of the page scrolling to it.
function keepLinksInPlace(event: React.MouseEvent<HTMLDivElement>) {
  const link = (event.target as Element).closest('a[href]')
  if (!link || link.getAttribute('target') === '_blank') return
  event.preventDefault()
  const href = link.getAttribute('href') ?? ''
  const target = href.startsWith('#') ? document.getElementById(href.slice(1)) : null
  if (!target || !event.currentTarget.contains(target)) return
  // The browser's own method: a router wraps `history.replaceState` to hear of the change, then scrolls to the hash.
  History.prototype.replaceState.call(history, history.state, '', href)
  target.dispatchEvent(new Event('beforematch', { bubbles: true }))
}

export function ComponentPreview({
  name,
  children,
  className,
  extractClassname,
  extractedClassNames,
  align = 'center',
  description,
  hideCode = false,
  showSettings = false,
  ...props
}: IComponentPreviewProps) {
  const Codes = React.Children.toArray(children) as React.ReactElement[]
  const Code = Codes[0]
  const registryIndex = useRegistryIndex()
  const { isVisible: near, ref: previewRef } = useLazyLoad(NEAR_SCREEN)
  const { drawn, shown } = useExampleTurn(near)
  const [renderKey, setRenderKey] = React.useState(0)

  // `<ComponentPreview name="…">` receives pre-resolved children from the
  // build pipeline — one fenced code block per file, highlighted upstream.

  const Preview = React.useMemo(() => {
    if (!registryIndex) {
      return (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">
          Registry index is not configured for this docs app.
        </div>
      )
    }

    const Component = registryIndex[name]?.component

    if (!Component) {
      return (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">
          Component{' '}
          <code className="relative mx-1 rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">{name}</code> not
          found in registry.
        </div>
      )
    }

    // An example renders in the browser only, as it did behind `next/dynamic`'s `ssr: false`: several read
    // `window` while rendering, and a prerendered page would fail on them. It renders once its preview nears the
    // screen, or on its turn once the page has loaded.
    if (!shown) return <PreviewSkeleton />
    return (
      <React.Suspense fallback={<PreviewSkeleton />}>
        <Component key={renderKey} />
        <Drawn onDrawn={drawn} />
      </React.Suspense>
    )
  }, [drawn, name, registryIndex, renderKey, shown])

  const codeString = React.useMemo(() => getCodeStringFromFragment(Code), [Code])

  return (
    <div
      className={cn('group relative my-4 flex flex-col [&_div[data-slot="placeholder"]]:h-[512px]', className)}
      {...props}>
      <Tabs className="relative mr-auto w-full" defaultValue="preview">
        <div className="flex items-center justify-between">
          {!hideCode && (
            <TabsList
              className="w-full justify-start overflow-x-auto rounded-none border-b bg-transparent p-0 [&_button]:shadow-none"
              highlight={false}>
              {TABS.map((tab) => (
                <TabsTrigger
                  className="cursor-pointer rounded-none border-0 border-b-2 border-b-transparent bg-transparent px-12 py-2 font-medium shadow-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:border-b-primary dark:bg-transparent dark:aria-selected:border-b-primary"
                  key={tab.value}
                  value={tab.value}>
                  {tab.name}
                </TabsTrigger>
              ))}
            </TabsList>
          )}
        </div>
        <TabsContent className="relative min-w-2/5 overflow-hidden rounded-md border" renderOnce value="preview">
          <ButtonGroup className="absolute top-3 right-3 z-10">
            <Button
              aria-label="Reload Example"
              className="shadow-none"
              onClick={() => setRenderKey((key) => key + 1)}
              size="icon-sm"
              title="Reload Example"
              variant="outline">
              <RotateCcw aria-hidden="true" />
            </Button>
            <CopyButton className="size-8 rounded-md [&_svg]:size-4!" value={codeString ?? ''} variant="outline" />
            <PreviewLinks name={name} />
          </ButtonGroup>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: it only cancels a link's navigation; the link keeps its own keys */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: Enter on a link fires the same click */}
          <div
            // safe: an example too wide or too tall falls back to the start instead of overflowing where no scroll reaches.
            className={cn(
              'preview justify-center-safe flex h-[502px] w-full scroll-p-2 overflow-auto px-4 py-10 not-italic sm:px-10',
              {
                'items-center-safe': align === 'center',
                'items-end': align === 'end',
                'items-start': align === 'start',
              },
            )}
            duck-preview=""
            onClick={keepLinksInPlace}
            onFocus={revealFocused}
            ref={previewRef}>
            {Preview}
          </div>
        </TabsContent>
        <TabsContent
          className="[&_[data-dmc-fragment]]:!m-0 relative mt-2 [&>div>div>button]:top-3 [&>div>div>button]:right-3 [&>div>div]:mb-0 [&>div]:rounded-lg [&>div]:border [&>div]:bg-muted/40 [&_pre]:h-[502px]"
          value="code">
          {Code ?? <LoadingSkeleton className="h-[502px] rounded-lg border" label="Loading code" />}
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Fills the preview card behind its toolbar while the example's chunk loads, and on the server, where examples do not
// render.
function PreviewSkeleton() {
  return <LoadingSkeleton className="absolute inset-0 rounded-md" label="Loading preview" />
}

// Inside the example's Suspense boundary, so it mounts when the example shows rather than when its chunk is asked for.
function Drawn({ onDrawn }: { onDrawn: () => void }) {
  React.useEffect(onDrawn, [onDrawn])
  return null
}

/** Opens the example on a page of its own, or in an AI chat that is handed its page and source. */
function PreviewLinks({ name }: { name: string }) {
  const { name: siteName, registryItemUrls, url } = useSiteConfig()
  const item = registryItemUrls?.(name)
  if (!item) return null

  // The chat reads the public site, whichever host this page is served from.
  const publicUrl = (path: string) => (url ? new URL(path, url).toString() : path)
  const prompt = `I'm looking at the "${name}" example from ${siteName}: ${publicUrl(item.view)}\nIts source code is at ${publicUrl(item.source)}.\nHelp me understand how it works and how to use it in my app.`

  return (
    <>
      <Button asChild className="shadow-none" size="sm" variant="outline">
        <a href={item.view} rel="noopener noreferrer" target="_blank">
          <ExternalLink aria-hidden="true" />
          Open
        </a>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label="Open in an AI chat" className="shadow-none" size="icon-sm" variant="outline">
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {AI_PROVIDERS.map((provider) => (
            <ProviderMenuItem
              href={aiPromptHref(provider, prompt)}
              icon={provider.icon}
              key={provider.key}
              label={provider.label}
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export const TABS = [
  {
    name: 'Preview',
    value: 'preview',
  },
  {
    name: 'Code',
    value: 'code',
  },
]
