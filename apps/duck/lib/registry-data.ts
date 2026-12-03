import type { registryEntrySchema, registryItemFileSchema } from '@gentleduck/registers'
import { notFound } from '@tanstack/react-router'
import type { z } from 'zod'
import type { createFileTreeForRegistryItemFiles } from '~/lib/get-registry-item'
import { settledCache } from './settled'

export interface IRegistryIndexEntry {
  name: string
  description: string
  type: z.infer<typeof registryEntrySchema>['type']
  categories?: string[]
}

export interface IBlockData {
  item: z.infer<typeof registryEntrySchema>
  tree: ReturnType<typeof createFileTreeForRegistryItemFiles>
  highlightedFiles: (z.infer<typeof registryItemFileSchema> & { highlightedContent: string })[]
}

export { BLOCK_CATEGORIES } from '~/config/blocks'

/** Loaded only by the loaders that read it, so its 70 KB stays out of every other page. */
export const registryIndex = (): Promise<IRegistryIndexEntry[]> =>
  import('../generated/registry-index.json').then((module) => module.default as IRegistryIndexEntry[])

const blocks = import.meta.glob<IBlockData>('/generated/registry/*.json', { import: 'default' })
const block = settledCache((name) => blocks[`/generated/registry/${name}.json`]?.())

/** A block's files, file tree and highlighted source, written by `scripts/build-registry-data.ts`. */
export function blockData(name: string) {
  const data = block(name)
  if (!data) throw notFound()
  return data
}

export async function blockNames(categories: string[] = []) {
  return (await registryIndex())
    .filter(
      (entry) =>
        entry.type === 'registry:block' &&
        (categories.length === 0 || (entry.categories ?? []).some((category) => categories.includes(category))),
    )
    .map((entry) => entry.name)
}
