import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AlertDialog7 from '../alert-dialog/alert-dialog-7'
import AlertDialog8 from '../alert-dialog/alert-dialog-8'
import Dialog12 from '../dialog/dialog-12'
import Dialog13 from '../dialog/dialog-13'
import Sheet12 from '../sheet/sheet-12'
import Sheet13 from '../sheet/sheet-13'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function open(name: string) {
  const button = screen.getByRole('button', { name })
  act(() => button.focus())
  fireEvent.click(button)
  await waitFor(() => expect(document.querySelector('[data-state="open"][role$="dialog"]')).not.toBeNull())
  return button
}

describe('an overlay opened with no trigger of its own', () => {
  for (const [example, Example, name] of [
    ['alert-dialog-8', AlertDialog8, 'Leave the editor'],
    ['dialog-13', Dialog13, 'Show what is new'],
    ['sheet-13', Sheet13, 'Show the filters'],
  ] as const) {
    it(`${example} hands focus back to the button that opened it on Escape`, async () => {
      render(<Example />)
      const button = await open(name)

      fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[role$="dialog"]')).toBeNull())

      expect(document.activeElement).toBe(button)
    })
  }
})

describe('an overlay portalled into an element of its own', () => {
  for (const [example, Example, name] of [
    ['alert-dialog-7', AlertDialog7, 'Ask in the dark panel'],
    ['dialog-12', Dialog12, 'Open in the dark panel'],
    ['sheet-12', Sheet12, 'Open in the dark panel'],
  ] as const) {
    it(`${example} opens inside it without a React error`, async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const { container } = render(<Example />)

      await open(name)

      expect(container.querySelector('.dark [role$="dialog"]')).not.toBeNull()
      expect(error.mock.calls).toEqual([])
    })
  }
})
