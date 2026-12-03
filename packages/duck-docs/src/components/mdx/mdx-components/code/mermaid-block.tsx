'use client'

import { LoadingSkeleton } from '@duck-docs/components/loading-skeleton'
import { sanitizeSvg } from '@duck-docs/lib/sanitize-svg'
import { cn } from '@gentleduck/libs/cn'
import { PreviewPanelDialog } from '@gentleduck/registry-ui/preview-panel'
import { useTheme } from 'next-themes'
import { useEffect, useMemo, useState } from 'react'

interface IDiagramSize {
  height: number
  width: number
}

const MAX_HEIGHT = '500px'

export interface IMermaidBlockProps {
  chart?: string
  lightSvg?: string
  darkSvg?: string
  /** URLs of the rendered SVGs, when the build moved them out of the page. */
  lightSrc?: string
  darkSrc?: string
  /** Their `viewBox` sizes, so the diagram's room is held while it loads. */
  lightSize?: IDiagramSize
  darkSize?: IDiagramSize
  className?: string
  __dmcLightSvg__?: string
  __dmcDarkSvg__?: string
  __dmcRaw__?: string
  [key: string]: unknown
}

export function MermaidBlock(props: IMermaidBlockProps) {
  const chart = props.chart || props.__dmcRaw__ || ''
  const preLight = props.lightSvg || props.__dmcLightSvg__ || ''
  const preDark = props.darkSvg || props.__dmcDarkSvg__ || ''

  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [fetched, setFetched] = useState<{ dark?: string; light?: string }>({})
  const source = resolvedTheme === 'dark' ? props.darkSrc || props.lightSrc : props.lightSrc || props.darkSrc
  const mode = source === props.darkSrc ? 'dark' : 'light'

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!source || fetched[mode] !== undefined) return
    let live = true
    fetch(source)
      .then((response) => (response.ok ? response.text() : ''))
      .then((svg) => live && setFetched((all) => ({ ...all, [mode]: svg })))
      .catch(() => live && setFetched((all) => ({ ...all, [mode]: '' })))
    return () => {
      live = false
    }
  }, [fetched, mode, source])

  // SECURITY: the SVG arrives through MDX-routed props typed `[key: string]:
  // unknown`. Scrub `<script>`, `<foreignObject>`, on* handlers, and
  // `javascript:` URLs before handing the string to `dangerouslySetInnerHTML`
  // inside `PreviewPanelDialog`.
  const safeLight = useMemo(() => sanitizeSvg(fetched.light || preLight), [fetched.light, preLight])
  const safeDark = useMemo(() => sanitizeSvg(fetched.dark || preDark), [fetched.dark, preDark])
  const currentSvg = resolvedTheme === 'dark' ? safeDark || safeLight : safeLight || safeDark

  if (!mounted || (source && fetched[mode] === undefined)) {
    return <DiagramSkeleton className={props.className} size={props.lightSize ?? props.darkSize} />
  }

  if (!currentSvg) {
    return (
      <pre className="my-6 overflow-auto rounded-lg border bg-muted p-4 text-muted-foreground text-sm">
        {chart || 'Mermaid diagram'}
      </pre>
    )
  }

  return (
    <PreviewPanelDialog
      unsafeHtml={currentSvg}
      maxHeight={MAX_HEIGHT}
      className={cn('my-6', props.className)}
      panelClassName="[&_svg]:block [&_svg]:h-auto [&_svg]:max-h-full [&_svg]:w-full [&_svg]:max-w-full"
      syncPanels
    />
  )
}

// Sized as `PreviewPanelDialog` lays the diagram out, its padding included, so the page does not move when it arrives;
// the pulse fills the whole canvas.
function DiagramSkeleton({ className, size }: { className?: string; size?: IDiagramSize }) {
  if (!size)
    return <LoadingSkeleton className={cn('my-6 h-[300px] rounded-lg border', className)} label="Loading diagram" />
  return (
    <div className={cn('my-6', className)}>
      <div className="relative overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-center overflow-hidden" style={{ maxHeight: MAX_HEIGHT }}>
          <div className="flex w-full items-center justify-center p-6">
            <div className="w-full" style={{ aspectRatio: `${size.width} / ${size.height}`, maxWidth: size.width }} />
          </div>
        </div>
        <LoadingSkeleton className="absolute inset-0" label="Loading diagram" />
      </div>
    </div>
  )
}
