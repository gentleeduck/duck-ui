import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const APP = join(import.meta.dirname, '..', '..')
const SOURCES = ['components', 'config', 'hooks', 'lib', 'plugins', 'routes', 'server']
const INTO_PUBLIC = /(?:from|import\()\s*['"](?:\.\.?\/)*(?:~\/)?public\//

test('no module imports a file from public, which Vite only serves by URL', () => {
  const offenders = SOURCES.flatMap((dir) =>
    readdirSync(join(APP, dir), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(ts|tsx)$/.test(file))
      .map((file) => join(dir, file))
      .filter((file) => INTO_PUBLIC.test(readFileSync(join(APP, file), 'utf8'))),
  )

  expect(offenders).toEqual([])
})
