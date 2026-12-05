// @vitest-environment jsdom
import type * as ReactType from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

afterEach(() => {
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'readyState')
})

// The queue lives in the module, so each test takes a fresh one, and the React it renders with.
async function harness() {
  vi.resetModules()
  const React = await import('react')
  const { createRoot } = await import('react-dom/client')
  const { useExampleTurn } = await import('../../src/hooks/use-example-turn')
  const idle: Array<() => void> = []
  vi.stubGlobal('requestIdleCallback', (run: () => void) => idle.push(run))
  const shown: string[] = []
  const draws = new Map<string, () => void>()

  function DrawsNow({ onDrawn }: { onDrawn: () => void }) {
    React.useEffect(onDrawn, [onDrawn])
    return null
  }

  function Example({ name, near = false, drawsNow = false }: { name: string; near?: boolean; drawsNow?: boolean }) {
    const turn = useExampleTurn(near)
    draws.set(name, turn.drawn)
    React.useEffect(() => {
      if (turn.shown) shown.push(name)
    }, [name, turn.shown])
    return turn.shown && drawsNow ? <DrawsNow onDrawn={turn.drawn} /> : null
  }

  const root = createRoot(document.createElement('div'))
  return {
    Example,
    draw: (name: string) => React.act(() => draws.get(name)?.()),
    idle,
    render: (node: ReactType.ReactNode) => React.act(() => root.render(node)),
    runIdle: () => React.act(() => idle.shift()?.()),
    shown,
  }
}

describe('useExampleTurn', () => {
  it("starts the examples off the screen one at a time after the page's load, each once the one before it has drawn", async () => {
    const { Example, draw, idle, render, runIdle, shown } = await harness()
    Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' })

    await render(
      <>
        <Example name="first" />
        <Example name="second" />
      </>,
    )

    expect(idle).toHaveLength(0)

    Reflect.deleteProperty(document, 'readyState')
    window.dispatchEvent(new Event('load'))
    await runIdle()

    expect(shown).toEqual(['first'])
    expect(idle).toHaveLength(0)

    await draw('first')
    await runIdle()

    expect(shown).toEqual(['first', 'second'])
  })

  it('shows one near the screen at once, and holds the rest until it has drawn', async () => {
    const { Example, draw, idle, render, runIdle, shown } = await harness()

    await render(
      <>
        <Example name="near" near />
        <Example name="below" />
      </>,
    )

    expect(shown).toEqual(['near'])
    expect(idle).toHaveLength(0)

    await draw('near')
    await runIdle()

    expect(shown).toEqual(['near', 'below'])
  })

  it('holds an idle callback already asked for when one comes near before it runs', async () => {
    const { Example, draw, idle, render, runIdle, shown } = await harness()

    await render(
      <>
        <Example key="above" name="above" />
        <Example key="below" name="below" />
      </>,
    )

    expect(idle).toHaveLength(1)

    await render(
      <>
        <Example key="above" name="above" near />
        <Example key="below" name="below" />
      </>,
    )
    await runIdle()

    expect(shown).toEqual(['above'])

    await draw('above')
    await runIdle()

    expect(shown).toEqual(['above', 'below'])
  })

  it('holds nothing for a near one that drew in the commit it rendered in', async () => {
    const { Example, render, runIdle, shown } = await harness()

    await render(
      <>
        <Example drawsNow name="near" near />
        <Example name="below" />
      </>,
    )
    await runIdle()

    expect(shown).toEqual(['near', 'below'])
  })

  it('starts the rest when a near one unmounts before it draws', async () => {
    const { Example, render, runIdle, shown } = await harness()

    await render(
      <>
        <Example key="near" name="near" near />
        <Example key="below" name="below" />
      </>,
    )
    await render(<Example key="below" name="below" />)
    await runIdle()

    expect(shown).toEqual(['near', 'below'])
  })
})
