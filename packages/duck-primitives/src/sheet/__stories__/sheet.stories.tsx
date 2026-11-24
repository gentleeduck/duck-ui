import * as React from 'react'
import * as Sheet from '..'
import styles from './sheet.stories.module.css'

export default {
  title: 'Components/Sheet',
  description: 'A dialog that slides in from the edge of the screen.',
  stories: {
    Basic: 'A settings panel with switches for the side, right to left and modal.',
    Nested: 'An order whose customer opens in a sheet over it, over its own overlay.',
  },
}

const OPTIONS = Array.from({ length: 40 }, (_, index) => `Option ${index + 1}`)

export const Basic = () => {
  const [open, setOpen] = React.useState(false)
  const [rtl, setRtl] = React.useState(false)
  const [start, setStart] = React.useState(false)
  const [nonModal, setNonModal] = React.useState(false)
  const [clicks, setClicks] = React.useState(0)
  const toggles = [
    ['Right-to-left', rtl, setRtl],
    ['Start side', start, setStart],
    ['Non-modal', nonModal, setNonModal],
  ] as const

  return (
    <div className={styles.page}>
      <button type="button" onClick={() => setClicks((count) => count + 1)}>
        Outside
      </button>
      <output aria-label="Outside clicks">{clicks}</output>
      <Sheet.Root dir={rtl ? 'rtl' : undefined} modal={!nonModal} onOpenChange={setOpen} open={open}>
        <Sheet.Trigger>Settings</Sheet.Trigger>
        <Sheet.Portal>
          <Sheet.Overlay className={styles.overlay} />
          <Sheet.Content className={styles.panel} data-side={start ? 'start' : 'end'}>
            <Sheet.Title>Settings</Sheet.Title>
            <Sheet.Description>Changes save when the panel closes.</Sheet.Description>
            <div aria-label="Options" className={styles.body} role="group">
              {OPTIONS.map((option) => (
                <label key={option}>
                  <input type="checkbox" /> {option}
                </label>
              ))}
            </div>
            <Sheet.Close>Done</Sheet.Close>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>
      <output aria-label="State">{open ? 'open' : 'closed'}</output>
      {toggles.map(([label, checked, set]) => (
        <label key={label}>
          <input type="checkbox" checked={checked} onChange={(event) => set(event.target.checked)} />
          {label}
        </label>
      ))}
    </div>
  )
}

export const Nested = () => (
  <div className={styles.page}>
    <Sheet.Root>
      <Sheet.Trigger>Order</Sheet.Trigger>
      <Sheet.Portal>
        <Sheet.Overlay className={styles.overlay} data-testid="overlay" />
        <Sheet.Content className={styles.panel}>
          <Sheet.Title>Order 1042</Sheet.Title>
          <Sheet.Description>Two items, paid by card.</Sheet.Description>
          <Sheet.Root>
            <Sheet.Trigger>Show the customer</Sheet.Trigger>
            <Sheet.Portal>
              <Sheet.Overlay className={styles.overlay} data-testid="nested-overlay" />
              <Sheet.Content className={`${styles.panel} ${styles.narrow}`}>
                <Sheet.Title>Ada Lovelace</Sheet.Title>
                <Sheet.Description>Escape closes this sheet and leaves the order open.</Sheet.Description>
                <Sheet.Close>Back to the order</Sheet.Close>
              </Sheet.Content>
            </Sheet.Portal>
          </Sheet.Root>
          <Sheet.Close>Done</Sheet.Close>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  </div>
)
