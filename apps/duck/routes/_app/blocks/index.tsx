import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute } from '@tanstack/react-router'
import * as React from 'react'
import { BlockDisplay } from '~/components/blocks/block-display'
import { Link } from '~/components/link'
import { blockData } from '~/lib/registry-data'

const FEATURED_BLOCKS = ['dashboard-1', 'signup-1']

export const Route = createFileRoute('/_app/blocks/')({
  component: BlocksPage,
  loader: async () => {
    await Promise.all(FEATURED_BLOCKS.map(blockData))
  },
})

function BlocksPage() {
  return (
    <div className="flex flex-col gap-12 md:gap-24">
      {FEATURED_BLOCKS.map((name, index) => (
        <React.Suspense fallback={null} key={name}>
          <BlockDisplay eager={index === 0} name={name} />
        </React.Suspense>
      ))}
      <div className="container-wrapper">
        <div className="container flex justify-center py-6">
          <Button asChild variant="outline">
            <Link href="/blocks/sidebar">Browse more blocks</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
