import path from 'node:path'
import { registry, registryColors, THEME_CSS_VAR_KEYS, THEME_NAMES, themeRegistry } from '@gentleduck/registers'
import {
  bannerExtension,
  colorsExtension,
  componentIndexExtension,
  componentsExtension,
  defineConfig,
  indexBuildExtension,
  validateExtension,
} from '@gentleduck/registry-build'

const packagesDir = path.resolve(import.meta.dirname, '../../packages')

const source = (packageName: string, folder: string, indexStrategy: 'file' | 'item') => ({
  indexStrategy,
  packageName,
  path: path.join(packagesDir, folder, 'src'),
  referencePath: `/${folder}/src`,
})

export default defineConfig({
  extensions: [
    bannerExtension({ name: 'Duck UI' }),
    validateExtension(),
    indexBuildExtension(),
    componentsExtension(),
    componentIndexExtension({ excludeTypes: ['registry:ui', 'registry:lib', 'registry:hook'], framework: 'vite' }),
    colorsExtension({
      colors: { data: registryColors },
      themes: { cssVarKeys: [...THEME_CSS_VAR_KEYS], data: themeRegistry, names: [...THEME_NAMES] },
    }),
  ],
  importMappings: {
    packageMappings: {
      'registry:block': '@gentleduck/registry-blocks',
      'registry:example': '@gentleduck/registry-examples',
      'registry:internal': '@gentleduck/registry-internals',
      'registry:ui': '@gentleduck/registry-ui',
    },
  },
  output: { dir: '.' },
  registries: {
    blocks: registry.blocks,
    examples: registry.examples,
    internal: registry.internal,
    uis: registry.uis,
  },
  registrySource: 'inline',
  schema: {
    itemTypes: [
      'registry:block',
      'registry:example',
      'registry:hook',
      'registry:internal',
      'registry:lib',
      'registry:page',
      'registry:ui',
    ],
  },
  sources: {
    'registry:block': source('@gentleduck/registry-blocks', 'registry-blocks', 'item'),
    'registry:example': source('@gentleduck/registry-examples', 'registry-examples', 'file'),
    'registry:internal': source('@gentleduck/registry-internals', 'registry-internals', 'file'),
    'registry:ui': source('@gentleduck/registry-ui', 'registry-ui', 'item'),
  },
  stripVariables: ['iframeHeight', 'containerClassName', 'description'],
  targetPaths: {
    'registry:block': 'components',
    'registry:example': 'components',
    'registry:hook': 'hooks',
    'registry:internal': 'components',
    'registry:lib': 'lib',
    'registry:page': 'components',
    'registry:ui': 'components/ui',
  },
})
