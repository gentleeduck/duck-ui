'use client'

import * as Command from '@gentleduck/primitives/command'
import * as React from 'react'
import styles from '../primitives.module.css'

const PACKAGES = ['react', 'react-dom', 'react-router', 'redux', 'remix', 'rollup', 'rxjs', 'vite', 'vitest', 'vue']

function usePackages(search: string) {
  const query = search.toLowerCase()
  const [found, setFound] = React.useState<{ query: string; names: string[] }>({ names: [], query: '' })

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setFound({ names: query ? PACKAGES.filter((name) => name.includes(query)) : [], query })
    }, 400)
    return () => clearTimeout(timer)
  }, [query])

  return { loading: found.query !== query, names: found.names }
}

function Results() {
  const search = Command.useCommandSearch()
  const { loading, names } = usePackages(search)

  return (
    <>
      <Command.Status className={styles.note} style={{ minHeight: 'calc(1lh + 0.6rem)', padding: '0.3rem 0.75rem' }}>
        {(count) => (count ? `${count} results` : '')}
      </Command.Status>
      {loading ? <Command.Loading className={styles.commandEmpty}>Fetching packages...</Command.Loading> : null}
      <Command.List className={styles.commandList}>
        {loading ? null : (
          <>
            <Command.Empty className={styles.commandEmpty}>
              {search ? 'No package found.' : 'Type to search.'}
            </Command.Empty>
            {names.map((name) => (
              <Command.Item className={styles.item} key={name} value={name}>
                {name}
              </Command.Item>
            ))}
          </>
        )}
      </Command.List>
    </>
  )
}

export default function CommandAsyncExample() {
  return (
    <Command.Root className={styles.command} aria-label="Packages" shouldFilter={false}>
      <Command.Input className={styles.commandInput} placeholder="Search packages..." />
      <Results />
    </Command.Root>
  )
}
