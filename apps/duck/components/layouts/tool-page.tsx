import { CopyButton } from '@gentleduck/docs/client'
import { cn } from '@gentleduck/libs/cn'
import { Badge } from '@gentleduck/registry-ui/badge'
import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { OpenSourceSection } from '~/components/layouts/open-source-section'
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '~/components/layouts/page-header'

export interface IToolCard {
  icon: LucideIcon
  title: string
  description: string
  bg: string
  color: string
  /** The package the card is about, shown above its title. */
  pkg?: string
  soon?: boolean
}

/** The `/mcp` and `/skills` pages: a header, a grid of what the tool offers, and the snippet that sets it up. */
export function ToolPage({
  title,
  description,
  actions,
  badge,
  heading,
  intro,
  cards,
  setup,
}: {
  title: string
  description: string
  actions: React.ReactNode
  badge: string
  heading: React.ReactNode
  intro: React.ReactNode
  cards: IToolCard[]
  setup: { title: string; description: string; code: string; html: string }
}) {
  return (
    <div className="relative">
      <PageHeader>
        <PageHeaderHeading>{title}</PageHeaderHeading>
        <PageHeaderDescription>{description}</PageHeaderDescription>
        <div className="flex gap-3">{actions}</div>
      </PageHeader>
      <div className="container-wrapper">
        <div className="container py-8">
          <div className="relative space-y-20">
            <div>
              <div className="mb-10 text-center">
                <div className="mb-3 flex items-center justify-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {badge}
                  </Badge>
                </div>
                <h2 className="mb-3 font-semibold text-2xl leading-tight tracking-tight sm:text-3xl">{heading}</h2>
                <p className="mx-auto max-w-lg text-base text-muted-foreground leading-relaxed">{intro}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((card) => (
                  <ToolCard key={card.title} {...card} />
                ))}
              </div>
            </div>

            <div>
              <div className="mb-8 flex flex-col items-center gap-1 text-center">
                <h2 className="font-semibold text-xl leading-tight tracking-tight">{setup.title}</h2>
                <p className="text-muted-foreground text-sm">{setup.description}</p>
              </div>
              <div className="relative mx-auto max-w-2xl">
                <CopyButton value={setup.code} variant="ghost" className="absolute top-3 right-3" />
                <div
                  className="overflow-hidden rounded-lg border border-border bg-muted/30 [&_pre]:bg-transparent!"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: shiki output, highlighted at build
                  dangerouslySetInnerHTML={{ __html: setup.html }}
                />
              </div>
            </div>

            <OpenSourceSection className="!px-0" />
          </div>
        </div>
      </div>
    </div>
  )
}

function ToolCard({ icon: Icon, title, description, bg, color, pkg, soon }: IToolCard) {
  return (
    <div className="relative flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-ring">
      {soon && (
        <span className="absolute top-3 right-3 rounded-full border border-foreground/15 bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          soon
        </span>
      )}
      <div className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', bg, color)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className={cn('min-w-0', pkg && 'pr-8')}>
        {pkg && <p className="mb-0.5 font-mono text-[10px] text-muted-foreground">{pkg}</p>}
        <h3 className="mb-1 font-mono font-semibold text-sm">{title}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed">{description}</p>
      </div>
    </div>
  )
}
