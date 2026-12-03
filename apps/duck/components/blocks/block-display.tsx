import { ComponentPreview } from '@gentleduck/docs/client'
import * as React from 'react'
import { blockData } from '~/lib/registry-data'
import { BlockViewer } from './block-viewer'

export function BlockDisplay({ name }: { name: string }) {
  const { highlightedFiles, item, tree } = React.use(blockData(name))

  return (
    <BlockViewer highlightedFiles={highlightedFiles} item={item} tree={tree}>
      <ComponentPreview hideCode name={item.name} />
    </BlockViewer>
  )
}
