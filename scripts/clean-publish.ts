#!/usr/bin/env bun
/**
 * Replace the `catalog:` and `workspace:` references of every public package
 * before `changeset publish` runs. npm publishes package.json verbatim and no
 * consumer can install either protocol, so a runtime dependency gets the
 * version it stands for. A devDependency is dropped, since no consumer
 * installs it. Anything that cannot be resolved stops the publish.
 *
 * Run before publish:  bun run scripts/clean-publish.ts
 * Restore source:       git checkout -- 'packages/*\/package.json' 'apps/*\/package.json' 'tooling/*\/package.json'
 */

import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

type Deps = Record<string, string>

interface Manifest {
  name?: unknown
  version?: string
  private?: boolean
  dependencies?: Deps
  devDependencies?: Deps
  peerDependencies?: Deps
  optionalDependencies?: Deps
}

interface Workspaces {
  packages: string[]
  catalog?: Deps
  catalogs?: Record<string, Deps>
}

const ROOT = process.cwd()
const RUNTIME_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'] as const

async function readManifest<T>(file: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return undefined
  }
}

async function listWorkspacePackageJsons(patterns: string[]): Promise<string[]> {
  const excluded = new Set(patterns.filter((p) => p.startsWith('!')).map((p) => resolve(ROOT, p.slice(1))))
  const out: string[] = []
  for (const pattern of patterns) {
    if (pattern.startsWith('!')) continue
    if (!pattern.endsWith('/*')) throw new Error(`clean-publish: unsupported workspace pattern ${pattern}`)
    const dir = resolve(ROOT, pattern.slice(0, -2))
    const entries = await readdir(dir).catch(() => [] as string[])
    for (const name of entries) {
      if (!excluded.has(join(dir, name))) out.push(join(dir, name, 'package.json'))
    }
  }
  return out
}

function isProtocolValue(value: unknown): value is string {
  if (typeof value !== 'string') return false
  return value.startsWith('workspace:') || value.startsWith('catalog:')
}

function resolveProtocol(
  dep: string,
  value: string,
  workspaces: Workspaces,
  versions: Map<string, string>,
): string | undefined {
  if (value.startsWith('catalog:')) {
    const name = value.slice('catalog:'.length)
    const catalog = name === '' || name === 'default' ? workspaces.catalog : workspaces.catalogs?.[name]
    return catalog?.[dep]
  }
  const range = value.slice('workspace:'.length)
  const version = versions.get(dep)
  if (!version) return undefined
  if (range === '*') return version
  if (range === '^' || range === '~') return `${range}${version}`
  return range
}

async function main() {
  const root = await readManifest<{ workspaces: Workspaces }>(join(ROOT, 'package.json'))
  if (!root?.workspaces?.packages) throw new Error('clean-publish: run it from the repo root')
  const { workspaces } = root

  const packages: { file: string; pkg: Manifest & { name: string } }[] = []
  for (const file of await listWorkspacePackageJsons(workspaces.packages)) {
    const pkg = await readManifest<Manifest>(file)
    if (!pkg || pkg.private === true || typeof pkg.name !== 'string') continue
    packages.push({ file, pkg: { ...pkg, name: pkg.name } })
  }

  const versions = new Map<string, string>()
  for (const { pkg } of packages) if (pkg.version) versions.set(pkg.name, pkg.version)

  const problems: string[] = []
  const changed: typeof packages = []
  for (const entry of packages) {
    const { pkg } = entry
    let dirty = false

    for (const field of RUNTIME_FIELDS) {
      const block = pkg[field]
      if (!block) continue
      for (const [dep, value] of Object.entries(block)) {
        if (!isProtocolValue(value)) continue
        const version = resolveProtocol(dep, value, workspaces, versions)
        if (!version) {
          problems.push(`${pkg.name}: ${field}.${dep} is "${value}"`)
          continue
        }
        block[dep] = version
        dirty = true
      }
    }

    const dev = pkg.devDependencies
    if (dev) {
      for (const [dep, value] of Object.entries(dev)) {
        if (!isProtocolValue(value)) continue
        delete dev[dep]
        dirty = true
      }
      if (Object.keys(dev).length === 0) delete pkg.devDependencies
    }

    if (dirty) changed.push(entry)
  }

  if (problems.length > 0) {
    console.error(`clean-publish: nothing written, these have no version to publish:\n  ${problems.join('\n  ')}`)
    process.exit(1)
  }

  for (const { file, pkg } of changed) {
    await writeFile(file, `${JSON.stringify(pkg, null, 2)}\n`)
    console.log(`cleaned: ${file.replace(`${ROOT}/`, '')}`)
  }
}

await main()
