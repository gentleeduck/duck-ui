'use client'

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  useCommandSearch,
} from '@gentleduck/registry-ui/command'
import * as React from 'react'

const CITIES = ['Amsterdam', 'Athens', 'Berlin', 'Bogota', 'Cairo', 'Dublin']

function useCities(search: string) {
  const query = search.toLowerCase()
  const [found, setFound] = React.useState<{ query: string | null; progress: number; cities: string[] }>({
    cities: [],
    progress: 0,
    query: null,
  })

  React.useEffect(() => {
    let progress = 0
    const timer = setInterval(() => {
      progress += 25
      setFound({
        cities: progress < 100 ? [] : CITIES.filter((city) => city.toLowerCase().includes(query)),
        progress,
        query,
      })
      if (progress >= 100) clearInterval(timer)
    }, 150)
    return () => clearInterval(timer)
  }, [query])

  return found.query === query ? found : { cities: [], progress: 0 }
}

function Results() {
  const { cities, progress } = useCities(useCommandSearch())
  const loading = progress < 100

  return (
    <>
      {loading ? <CommandLoading progress={progress}>Searching… {progress}%</CommandLoading> : null}
      <CommandList>
        {loading ? null : (
          <>
            <CommandEmpty>No city found.</CommandEmpty>
            {cities.map((city) => (
              <CommandItem key={city}>{city}</CommandItem>
            ))}
          </>
        )}
      </CommandList>
    </>
  )
}

export default function Command9() {
  const [typed, setTyped] = React.useState(0)

  return (
    <Command className="h-fit w-80 border" shouldFilter={false}>
      <CommandInput
        autoFocus
        onChange={() => setTyped((count) => count + 1)}
        placeholder="Search cities…"
        wrapperClassName="px-3"
      />
      <Results />
      <p className="px-2 pt-1 text-muted-foreground text-xs">{typed} keystrokes heard by onChange.</p>
    </Command>
  )
}
