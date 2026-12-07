import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import ora, { type Ora } from 'ora'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { scaffoldTemplate } from '~/utils/template-scaffold'

vi.mock('execa', () => ({ execa: vi.fn(async () => ({ failed: false })) }))
vi.mock('~/utils/get-package-manager', () => ({ getPackageManager: vi.fn(async () => 'bun') }))

/** Minimal Ora stub: template-name validation throws before any spinner method is used. */
const spinnerStub = {} as Ora

describe('scaffoldTemplate template-name validation', () => {
  it('rejects a template name containing regex metacharacters', async () => {
    await expect(scaffoldTemplate({ template: '.*', cwd: process.cwd(), yes: true }, spinnerStub)).rejects.toThrow(
      /Invalid template name/,
    )
  })

  it('rejects a template name with path separators', async () => {
    await expect(scaffoldTemplate({ template: '../evil', cwd: process.cwd(), yes: true }, spinnerStub)).rejects.toThrow(
      /Invalid template name/,
    )
  })

  it('rejects a template name with an unbalanced regex group', async () => {
    await expect(scaffoldTemplate({ template: 'acme(', cwd: process.cwd(), yes: true }, spinnerStub)).rejects.toThrow(
      /Invalid template name/,
    )
  })
})

describe('scaffoldTemplate extraction', () => {
  let root = ''

  afterEach(async () => {
    vi.unstubAllGlobals()
    await rm(root, { recursive: true, force: true })
  })

  it('writes only the chosen template, without its links or ignored folders', async () => {
    root = await mkdtemp(path.join(os.tmpdir(), 'duck-scaffold-'))
    const templates = path.join(root, 'archive/ui-master/templates')
    await mkdir(path.join(templates, 'acme/src'), { recursive: true })
    await mkdir(path.join(templates, 'acme/node_modules/left-pad'), { recursive: true })
    await mkdir(path.join(templates, 'other'), { recursive: true })
    await writeFile(path.join(templates, 'acme/package.json'), '{}')
    await writeFile(path.join(templates, 'acme/src/index.ts'), 'export {}')
    await writeFile(path.join(templates, 'acme/node_modules/left-pad/index.js'), '')
    await writeFile(path.join(templates, 'other/README.md'), '')
    await symlink('/etc/hosts', path.join(templates, 'acme/hosts'))
    // macOS tar adds an AppleDouble `._` entry for each file unless this is set.
    execFileSync('tar', ['-czf', path.join(root, 'ui.tgz'), '-C', path.join(root, 'archive'), 'ui-master'], {
      env: { ...process.env, COPYFILE_DISABLE: '1' },
    })
    const archive = new Uint8Array(await readFile(path.join(root, 'ui.tgz')))
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(archive)),
    )

    const target = path.join(root, 'app')
    await scaffoldTemplate({ template: 'acme', cwd: target, yes: true }, ora({ isSilent: true }))

    expect((await readdir(target, { recursive: true })).sort()).toEqual(['package.json', 'src', 'src/index.ts'])
  })
})
