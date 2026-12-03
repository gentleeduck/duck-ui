'use client'

import { useDocsPathname } from '@duck-docs/context'
import { useCopyToClipboard } from '@gentleduck/hooks/use-copy-to-clipboard'
import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@gentleduck/registry-ui/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@gentleduck/registry-ui/dropdown-menu'
import { Check, ChevronDown, Copy } from 'lucide-react'
import * as React from 'react'
import { useSiteConfig } from '../../context'
import { AI_PROVIDERS, aiPromptHref, type ProviderIcon, ProviderMenuItem } from '../ai-providers'

function docsPrompt(url: string, siteName: string) {
  return `I'm looking at this ${siteName} documentation: ${url}.\nHelp me understand how to use it. Be ready to explain concepts, give examples, or help debug based on it.`
}

function resolvePageUrl(url: string) {
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
    return url.replace(/\/$/, '')
  }

  if (typeof window !== 'undefined') {
    const fallback = `${window.location.origin}${window.location.pathname}`.replace(/\/$/, '')
    if (!url) return fallback

    try {
      return new URL(url, window.location.origin).toString().replace(/\/$/, '')
    } catch {
      return fallback
    }
  }

  return url?.replace(/\/$/, '') || ''
}

const MarkdownIcon: ProviderIcon = (props) => (
  <svg aria-hidden="true" {...props} strokeLinejoin="round" viewBox="0 0 22 16">
    <path
      clipRule="evenodd"
      d="M19.5 2.25H2.5C1.80964 2.25 1.25 2.80964 1.25 3.5V12.5C1.25 13.1904 1.80964 13.75 2.5 13.75H19.5C20.1904 13.75 20.75 13.1904 20.75 12.5V3.5C20.75 2.80964 20.1904 2.25 19.5 2.25ZM2.5 1C1.11929 1 0 2.11929 0 3.5V12.5C0 13.8807 1.11929 15 2.5 15H19.5C20.8807 15 22 13.8807 22 12.5V3.5C22 2.11929 20.8807 1 19.5 1H2.5ZM3 4.5H4H4.25H4.6899L4.98715 4.82428L7 7.02011L9.01285 4.82428L9.3101 4.5H9.75H10H11V5.5V11.5H9V7.79807L7.73715 9.17572L7 9.97989L6.26285 9.17572L5 7.79807V11.5H3V5.5V4.5ZM15 8V4.5H17V8H19.5L17 10.5L16 11.5L15 10.5L12.5 8H15Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  </svg>
)

/**
 * `page` is the markdown to copy, or a loader for it, which runs when the pointer or focus reaches the
 * button, so the text is ready by the time the click asks for it.
 */
export function DocsCopyPage({ page, url }: { page: string | (() => Promise<string>); url: string }) {
  const [loaded, setLoaded] = React.useState(typeof page === 'string' ? page : undefined)
  const pending = React.useRef<Promise<string> | undefined>(undefined)
  const load = () => {
    if (typeof page === 'string' || loaded !== undefined) return Promise.resolve(loaded ?? '')
    pending.current ??= page().then((text) => {
      setLoaded(text)
      return text
    })
    return pending.current
  }
  const siteConfig = useSiteConfig()
  const siteName = siteConfig.name ?? 'documentation'
  const { copyToClipboard, isCopied } = useCopyToClipboard()
  const pathname = useDocsPathname()
  const resolvedUrl = resolvePageUrl(url)

  return (
    <ButtonGroup>
      <Button
        className="shadow-none"
        onClick={async () => copyToClipboard(loaded ?? (await load()))}
        onFocus={load}
        onPointerEnter={load}
        size="sm"
        variant="secondary">
        {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        Copy Page
      </Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label="More options" className="shadow-none" size="icon-sm" variant="secondary">
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <ProviderMenuItem href={`${pathname}.md`} icon={MarkdownIcon} label="View as Markdown" />
          {AI_PROVIDERS.map((provider) => (
            <ProviderMenuItem
              href={aiPromptHref(provider, docsPrompt(resolvedUrl, siteName))}
              icon={provider.icon}
              key={provider.key}
              label={provider.label}
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
