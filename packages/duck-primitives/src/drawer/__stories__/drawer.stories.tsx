import * as React from 'react'
import * as Drawer from '..'
import styles from './drawer.stories.module.css'

export default {
  title: 'Components/Drawer',
  description: 'A dialog that slides from an edge and follows a drag, ported from vaul.',
  stories: {
    Basic: 'A settings drawer with switches for the side, right to left, modal and dismissible.',
    SnapPoints: 'Rests at 148px, 355px or full height. Drag between them or press the handle.',
    Nested: 'A drawer that opens a second one, which steps the first back.',
    ScaledBackground: 'The page behind scales back while the drawer is open.',
  },
}

const OPTIONS = ['Email digest', 'Mentions', 'Replies', 'New followers', 'Product updates', 'Security alerts']
const SETTINGS = Array.from(
  { length: 40 },
  (_, index) => `${OPTIONS[index % OPTIONS.length]} ${Math.floor(index / OPTIONS.length) + 1}`,
)
const SIDES: Drawer.IDrawer.Direction[] = ['bottom', 'top', 'left', 'right', 'start', 'end']

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange(checked: boolean): void }) {
  return (
    <label className={styles.toggle}>
      <input checked={checked} onChange={(event) => onChange(event.target.checked)} type="checkbox" /> {label}
    </label>
  )
}

function Sheet({ children, grabber = true }: { children: React.ReactNode; grabber?: boolean }) {
  return (
    <div className={styles.sheet}>
      {grabber && <div aria-hidden="true" className={styles.grabber} />}
      <div className={styles.column}>{children}</div>
    </div>
  )
}

function Footer({ note, children }: { note: string; children: React.ReactNode }) {
  return (
    <div className={styles.footer}>
      <div className={styles.footerRow}>
        <span className={styles.footerNote}>{note}</span>
        {children}
      </div>
    </div>
  )
}

export const Basic = () => {
  const [open, setOpen] = React.useState(false)
  const [animation, setAnimation] = React.useState('none')
  const [clicks, setClicks] = React.useState(0)
  const [rtl, setRtl] = React.useState(false)
  const [nonModal, setNonModal] = React.useState(false)
  const [locked, setLocked] = React.useState(false)
  const [direction, setDirection] = React.useState<Drawer.IDrawer.Direction>('bottom')

  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <p className={styles.panelTitle}>Drawer</p>
        <div className={styles.row}>
          <button className={styles.button} onClick={() => setClicks((count) => count + 1)} type="button">
            Outside
          </button>
          <output aria-label="Outside clicks">{clicks}</output>
        </div>
        <Toggle checked={rtl} label="Right-to-left" onChange={setRtl} />
        <Toggle checked={nonModal} label="Non-modal" onChange={setNonModal} />
        <Toggle checked={locked} label="Non-dismissible" onChange={setLocked} />
        <label className={styles.row}>
          Side
          <select
            className={styles.select}
            onChange={(event) => setDirection(event.target.value as Drawer.IDrawer.Direction)}
            value={direction}>
            {SIDES.map((side) => (
              <option key={side}>{side}</option>
            ))}
          </select>
        </label>
        <div className={styles.row}>
          State <output aria-label="State">{open ? 'open' : 'closed'}</output>
        </div>
        <div className={styles.row}>
          Animation <output aria-label="Animation">{animation}</output>
        </div>
      </div>
      <Drawer.Root
        dir={rtl ? 'rtl' : undefined}
        direction={direction}
        dismissible={!locked}
        modal={!nonModal}
        onAnimationEnd={(opened) => setAnimation(opened ? 'opened' : 'closed')}
        onOpenChange={setOpen}
        open={open}>
        <Drawer.Trigger className={styles.primary}>Settings</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className={styles.overlay} />
          <Drawer.Content className={styles.content}>
            <Sheet>
              <div className={styles.header}>
                <Drawer.Title className={styles.title}>Settings</Drawer.Title>
                <Drawer.Description className={styles.description}>
                  Drag it down, press Escape or press Done to close.
                </Drawer.Description>
              </div>
              <label className={styles.field}>
                Name
                <input className={styles.input} placeholder="Ada Lovelace" />
              </label>
              <div aria-label="Options" className={styles.list} role="group">
                {SETTINGS.map((setting) => (
                  <label className={styles.option} key={setting}>
                    <input type="checkbox" /> {setting}
                  </label>
                ))}
              </div>
            </Sheet>
            <Footer note="Changes save as you go.">
              <Drawer.Close className={styles.primary}>Done</Drawer.Close>
            </Footer>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}

const POINTS = ['148px', '355px', 1]
const STEPS = [
  'Head north on Market Street for 400 m',
  'Turn right onto 5th Street',
  'Keep left at the fork toward the station',
  'Cross the bridge and continue for 1.2 km',
  'Turn left onto Harbour Road',
  'Pass the fish market on your left',
  'Your destination is on the right',
]

export const SnapPoints = () => {
  const [snap, setSnap] = React.useState<Drawer.IDrawer.SnapPoint | null>(POINTS[0]!)
  const [sequential, setSequential] = React.useState(false)
  const [locked, setLocked] = React.useState(false)

  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <p className={styles.panelTitle}>Snap points</p>
        <div className={styles.row}>
          Snap point <output aria-label="Snap point">{POINTS.findIndex((point) => point === snap)}</output>
        </div>
        <Toggle checked={sequential} label="Sequential" onChange={setSequential} />
        <Toggle checked={locked} label="Non-dismissible" onChange={setLocked} />
      </div>
      <Drawer.Root
        activeSnapPoint={snap}
        dismissible={!locked}
        fadeFromIndex={1}
        setActiveSnapPoint={setSnap}
        snapPoints={POINTS}
        snapToSequentialPoint={sequential}>
        <Drawer.Trigger className={styles.primary}>Open</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className={styles.overlay} />
          <Drawer.Content aria-describedby={undefined} className={`${styles.content} ${styles.tall}`}>
            <div className={styles.sheet}>
              <Drawer.Handle className={styles.handle} />
              <div className={styles.column}>
                <div className={styles.header}>
                  <Drawer.Title className={styles.title}>Snap points</Drawer.Title>
                  <p className={styles.description}>
                    Drag it to 148px, 355px or the whole screen, or press the handle to step through them.
                  </p>
                </div>
                <ol aria-label="Rows" className={styles.steps}>
                  {STEPS.map((step, index) => (
                    <li className={styles.step} key={step}>
                      <span className={styles.stepNumber}>{index + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}

export const Nested = () => (
  <div className={styles.page}>
    <Drawer.Root>
      <Drawer.Trigger className={styles.primary}>Open</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className={styles.overlay} />
        <Drawer.Content aria-describedby={undefined} className={styles.content} data-testid="outer">
          <Sheet>
            <div className={styles.header}>
              <Drawer.Title className={styles.title}>Outer</Drawer.Title>
              <p className={styles.description}>
                A drawer opened from this one steps it back, and it returns as that closes.
              </p>
            </div>
          </Sheet>
          <Footer note="Outer drawer">
            <Drawer.Close className={styles.button}>Close</Drawer.Close>
            <Drawer.NestedRoot>
              <Drawer.Trigger className={styles.primary}>Open nested</Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Overlay className={styles.overlay} />
                <Drawer.Content aria-describedby={undefined} className={styles.content}>
                  <Sheet>
                    <div className={styles.header}>
                      <Drawer.Title className={styles.title}>Inner</Drawer.Title>
                      <p className={styles.description}>Drag this one down and the drawer behind follows it back.</p>
                    </div>
                  </Sheet>
                  <Footer note="Nested drawer">
                    <Drawer.Close className={styles.primary}>Back</Drawer.Close>
                  </Footer>
                </Drawer.Content>
              </Drawer.Portal>
            </Drawer.NestedRoot>
          </Footer>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  </div>
)

const STATS = [
  ['1,284', 'Visitors today'],
  ['312', 'Sign-ups'],
  ['4.8%', 'Conversion'],
  ['26 min', 'Avg. session'],
]

export const ScaledBackground = () => (
  <div className={styles.wrapper} data-drawer-wrapper="">
    <div className={styles.page}>
      <div className={styles.app}>
        <div className={styles.appBar}>
          <strong>Dashboard</strong>
          <Drawer.Root shouldScaleBackground>
            <Drawer.Trigger className={styles.primary}>Open</Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Overlay className={styles.overlay} />
              <Drawer.Content aria-describedby={undefined} className={styles.content}>
                <Sheet>
                  <div className={styles.header}>
                    <Drawer.Title className={styles.title}>Scaled</Drawer.Title>
                    <p className={styles.description}>The page behind steps back while this drawer is open.</p>
                  </div>
                </Sheet>
                <Footer note="shouldScaleBackground">
                  <Drawer.Close className={styles.primary}>Done</Drawer.Close>
                </Footer>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
        </div>
        <div className={styles.cards}>
          {STATS.map(([value, label]) => (
            <div className={styles.card} key={label}>
              <span className={styles.cardValue}>{value}</span>
              <span className={styles.cardLabel}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)
