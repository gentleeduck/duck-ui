import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyToClipboardWithMeta } from '../../src/components/copy-button'
import { getCodeStringFromFragment } from '../../src/components/mdx/mdx-components/code/component-preview'

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }))
vi.mock('@duck-docs/lib/events', () => ({ trackEvent }))

afterEach(() => {
  vi.unstubAllGlobals()
  trackEvent.mockClear()
})

describe("an example's code", () => {
  it('is the source of the one block its fragment holds', () => {
    const fragment = (
      <div data-dmc-fragment="">
        <pre __dmcRaw__="export default function Drawer1() {}" />
      </div>
    )

    expect(getCodeStringFromFragment(fragment)).toBe('export default function Drawer1() {}')
  })

  it('is the block after a title', () => {
    const fragment = (
      <div data-dmc-fragment="">
        <figcaption>drawer-1.tsx</figcaption>
        <pre __dmcRaw__="const a = 1" />
      </div>
    )

    expect(getCodeStringFromFragment(fragment)).toBe('const a = 1')
  })

  it('is nothing outside a fragment', () => {
    expect(getCodeStringFromFragment(<pre __dmcRaw__="const a = 1" />)).toBeNull()
  })
})

class FakeElement {
  parentElement: FakeElement | null = null
  value = ''
  style = { cssText: '' }
  focus = vi.fn()
  select = vi.fn()
  setAttribute = vi.fn()
  append(child: FakeElement) {
    child.parentElement = this
  }
  remove() {
    this.parentElement = null
  }
}

describe('copying', () => {
  const event = { name: 'copy_usage_code' as const }

  it('writes through the Clipboard API and reports the copy', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    expect(await copyToClipboardWithMeta('bun add drawer', event)).toBe(true)
    expect(writeText).toHaveBeenCalledWith('bun add drawer')
    expect(trackEvent).toHaveBeenCalledWith(event)
  })

  it('reports nothing when the Clipboard API refuses', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } })

    expect(await copyToClipboardWithMeta('bun add drawer', event)).toBe(false)
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('copies by selection where there is no Clipboard API, beside the focused button, and gives its focus back', async () => {
    const parent = new FakeElement()
    const button = new FakeElement()
    parent.append(button)
    const area = new FakeElement()
    const execCommand = vi.fn(() => true)
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('HTMLElement', FakeElement)
    vi.stubGlobal('document', {
      activeElement: button,
      body: new FakeElement(),
      createElement: () => area,
      execCommand,
    })

    expect(await copyToClipboardWithMeta('bun add drawer')).toBe(true)
    expect([area.value, area.select.mock.calls.length, execCommand.mock.calls[0]]).toEqual([
      'bun add drawer',
      1,
      ['copy'],
    ])
    expect(area.parentElement).toBeNull()
    expect(button.focus).toHaveBeenCalled()
  })

  it('reports a selection the browser would not copy', async () => {
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('HTMLElement', FakeElement)
    vi.stubGlobal('document', {
      activeElement: null,
      body: new FakeElement(),
      createElement: () => new FakeElement(),
      execCommand: () => false,
    })

    expect(await copyToClipboardWithMeta('bun add drawer', event)).toBe(false)
    expect(trackEvent).not.toHaveBeenCalled()
  })
})
