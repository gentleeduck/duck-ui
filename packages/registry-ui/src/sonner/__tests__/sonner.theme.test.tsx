import { act, cleanup, render, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Toaster } from '..'

// next-themes reports no theme while it renders on the server, before it has read the stored one.
vi.mock('next-themes', () => ({ useTheme: () => ({ theme: undefined, themes: ['light', 'dark'] }) }))

beforeEach(() => {
  Object.assign(window, {
    matchMedia: (media: string) => ({
      addEventListener() {},
      addListener() {},
      matches: false,
      media,
      removeEventListener() {},
      removeListener() {},
    }),
  })
})

afterEach(cleanup)

test('takes the system theme while next-themes has none to give yet', async () => {
  render(<Toaster />)
  await act(async () => {
    toast('Saved')
  })

  const ol = (await screen.findByText('Saved')).closest('[data-sonner-toaster]')

  expect(ol?.getAttribute('data-sonner-theme')).toBe('light')
})
