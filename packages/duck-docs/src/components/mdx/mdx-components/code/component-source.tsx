'use client'

import { LoadingSkeleton } from '@duck-docs/components/loading-skeleton'
import { cn } from '@gentleduck/libs/cn'
import { Separator } from '@gentleduck/registry-ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@gentleduck/registry-ui/tabs'
import * as React from 'react'
import { FigcaptionBlock } from './figcaption-block'

interface IComponentSourceProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
  path?: string
}

type PreElement = React.ReactElement<{ children?: React.ReactNode; __dmcRaw__?: string }>

// Walks the MDX-emitted fragment to find the `<pre>` carrying `__dmcRaw__`.
function findPre(node: unknown): PreElement | null {
  if (!React.isValidElement(node)) return null
  const props = (node as React.ReactElement<{ children?: React.ReactNode; __dmcRaw__?: string }>).props
  if (typeof props.__dmcRaw__ === 'string') return node as PreElement
  for (const c of React.Children.toArray(props.children)) {
    const hit = findPre(c)
    if (hit) return hit
  }
  return null
}

// Reads the `// <filename>` marker that the build injects on line 1.
function getChildLabel(child: React.ReactNode): string {
  if (!React.isValidElement(child)) return 'source'
  const pre = findPre(child)
  const first = (pre?.props.__dmcRaw__ ?? '').split('\n')[0] ?? ''
  return first.replace(/^\s*\/\/\s*/, '').trim() || 'source'
}

interface ISourceNodeProps {
  children?: React.ReactNode
  dangerouslySetInnerHTML?: { __html: string }
  __dmcRaw__?: string
}

const LINE = '<span class="line">'

// Drops the `// <filename>` line from the code and from what its copy button copies, since the caption names the file
// and the line is no comment at all in CSS. The highlighted code arrives as one HTML string, a `LINE` per line.
function stripLeadingCommentLine(node: React.ReactNode): React.ReactNode {
  if (!React.isValidElement<ISourceNodeProps>(node)) return node
  const { __dmcRaw__: raw, children, dangerouslySetInnerHTML: html } = node.props
  if (html) {
    const second = html.__html.indexOf(LINE, html.__html.indexOf(LINE) + 1)
    return React.cloneElement(node, {
      dangerouslySetInnerHTML: { __html: second === -1 ? '' : html.__html.slice(second) },
    })
  }
  const copied = raw === undefined ? undefined : { __dmcRaw__: raw.slice(raw.indexOf('\n') + 1) }
  return React.cloneElement(node, copied, React.Children.map(children, stripLeadingCommentLine))
}

export function ComponentSource({ children, className, ...props }: IComponentSourceProps) {
  const items = React.Children.toArray(children)

  // `<ComponentSource path="…">` ships pre-resolved children from
  // dmc's `preMdxPlugins` pass — one fenced code block per file. The
  // PrettyCode transformer highlights every block before this React
  // component sees it.
  if (items.length === 0) {
    return <LoadingSkeleton className="h-[502px] rounded-lg border" label="Loading code" />
  }

  if (items.length === 1) {
    const value = getChildLabel(items[0])
    return (
      <div className="relative m-0 mt-2 shrink-0 list-none rounded-lg border bg-muted/40 focus-visible:shadow-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&>div>div>button]:top-2 [&>div>div>button]:right-2 [&>div>div]:m-0 [&>div]:static [&>div]:m-0 [&>div]:border-none [&>div]:bg-transparent">
        <FigcaptionBlock>{value}</FigcaptionBlock>
        {stripLeadingCommentLine(items[0])}
      </div>
    )
  }

  const defaultValue = getChildLabel(items[0])

  return (
    <Tabs
      className={cn('rounded-md border border-border bg-muted/40', className)}
      {...props}
      defaultValue={defaultValue}>
      <TabsList
        className="h-auto w-[622px] justify-start gap-2 overflow-x-auto bg-transparent px-2 py-2"
        highlight={false}>
        {items.map((item) => {
          const value = getChildLabel(item)
          return (
            <TabsTrigger
              className="h-7 px-3 shadow-none aria-selected:border-border aria-selected:bg-muted dark:aria-selected:border-border dark:aria-selected:bg-muted"
              key={value}
              value={value}>
              {value}
            </TabsTrigger>
          )
        })}
      </TabsList>
      <Separator />
      {items.map((item) => {
        const value = getChildLabel(item)
        return (
          <TabsContent
            className="relative m-0 bg-transparent focus-visible:shadow-none focus-visible:outline-hidden focus-visible:ring-0 [&>div>div>button]:top-2 [&>div>div>button]:right-2 [&>div>div]:m-0"
            key={value}
            value={value}>
            <FigcaptionBlock>{value}</FigcaptionBlock>
            {stripLeadingCommentLine(item)}
          </TabsContent>
        )
      })}
    </Tabs>
  )
}
