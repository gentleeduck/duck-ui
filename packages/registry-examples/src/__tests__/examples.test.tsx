import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import type * as React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '..')
const examples = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((dirent) => dirent.isFile() && /-\d+\.tsx$/.test(dirent.name))
  .map((dirent) => path.relative(ROOT, path.join(dirent.parentPath, dirent.name)))
  .sort()

afterEach(cleanup)

describe('registry examples', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0)
  })

  for (const file of examples) {
    it(`renders ${file}`, async () => {
      const { default: Example }: { default: React.ComponentType } = await import(
        /* @vite-ignore */ path.join(ROOT, file)
      )
      expect(() => render(<Example />)).not.toThrow()
    })
  }
})

describe('sliding highlight examples', () => {
  const toggling = examples.filter((file) => readFileSync(path.join(ROOT, file), 'utf8').includes('highlight={'))

  it('finds them', () => {
    expect(toggling.length).toBeGreaterThan(0)
  })

  for (const file of toggling) {
    it(`${file} turns the highlight off with the same switch, on to begin with`, async () => {
      const { default: Example }: { default: React.ComponentType } = await import(
        /* @vite-ignore */ path.join(ROOT, file)
      )
      render(<Example />)

      expect(screen.queryByRole('switch', { checked: true, name: 'Sliding highlight' })).not.toBeNull()
    })
  }
})
