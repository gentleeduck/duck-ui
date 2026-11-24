// From vaul, the pages of test/src/app that its Playwright specs drive. MIT, see src/__tests__/vaul/LICENSE.
import * as React from 'react'
import * as Drawer from '..'
import styles from './drawer.stories.module.css'

export default {
  title: 'Components/Drawer/Vaul',
  description: "vaul's own test pages, run against the port.",
  stories: {
    WithoutScaledBackground: 'A drawer that leaves the page behind as it is, opened and closed from outside too.',
    WithScaledBackground: 'A drawer that scales the page behind.',
    DefaultOpen: 'Open from the start.',
    Controlled: 'One drawer given only open, which nothing can close, and one fully controlled.',
    InitialSnap: 'Opens at its second snap point.',
    NestedDrawers: 'A drawer that opens a second one.',
    NonDismissible: 'Only its own button closes it: no drag, press outside or Escape.',
    WithHandle: 'A handle that steps through the snap points when pressed.',
  },
}

function Body() {
  return (
    <>
      <div className={styles.header}>
        <Drawer.Title className={styles.title}>Unstyled drawer for React.</Drawer.Title>
        <Drawer.Description className={styles.description}>
          This component can be used as a replacement for a Dialog on mobile and tablet devices.
        </Drawer.Description>
      </div>
      <p className={styles.description}>
        It is vaul, ported onto this library's Dialog: the drag, the snap points and the scaled page are vaul's.
      </p>
    </>
  )
}

function Footer({ children }: { children?: React.ReactNode }) {
  return (
    <div className={styles.footer}>
      <div className={styles.footerRow}>
        <span className={styles.footerNote}>vaul, MIT, Emil Kowalski</span>
        {children}
      </div>
    </div>
  )
}

function Page({ children, ...props }: Drawer.IDrawer.IProps) {
  return (
    <div className={styles.wrapper} data-vaul-drawer-wrapper="">
      <div className={styles.page}>
        <Drawer.Root {...props}>
          <Drawer.Trigger className={styles.primary} data-testid="trigger">
            Open Drawer
          </Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Overlay className={styles.overlay} data-testid="overlay" />
            <Drawer.Content className={styles.content} data-testid="content">
              <div className={styles.sheet}>
                <div aria-hidden="true" className={styles.grabber} />
                <div className={styles.column}>
                  <Body />
                </div>
              </div>
              <Footer>
                {children}
                <Drawer.Close className={styles.button} data-testid="drawer-close">
                  Close
                </Drawer.Close>
              </Footer>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      </div>
    </div>
  )
}

export const WithoutScaledBackground = () => {
  const [open, setOpen] = React.useState(false)
  return (
    <Page onOpenChange={setOpen} open={open}>
      <button className={styles.primary} data-testid="controlled-close" onClick={() => setOpen(false)} type="button">
        Close controlled
      </button>
    </Page>
  )
}

export const WithScaledBackground = () => <Page shouldScaleBackground />

export const DefaultOpen = () => <Page defaultOpen />

function Plain({ testId, title }: { testId: string; title: string }) {
  return (
    <Drawer.Portal>
      <Drawer.Overlay className={styles.overlay} />
      <Drawer.Content aria-describedby={undefined} className={styles.content} data-testid={testId}>
        <div className={styles.sheet}>
          <div aria-hidden="true" className={styles.grabber} />
          <div className={styles.column}>
            <div className={styles.header}>
              <Drawer.Title className={styles.title}>{title}</Drawer.Title>
              <p className={styles.description}>Click the overlay to see whether it closes.</p>
            </div>
          </div>
        </div>
        <Footer />
      </Drawer.Content>
    </Drawer.Portal>
  )
}

export const Controlled = () => {
  const [onlyOpen, setOnlyOpen] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <p className={styles.panelTitle}>Controlled</p>
        <div className={styles.actions}>
          <button className={styles.button} data-testid="trigger" onClick={() => setOnlyOpen(true)} type="button">
            Open with only open
          </button>
          <Drawer.Root onOpenChange={setOpen} open={open}>
            <Drawer.Trigger className={styles.primary} data-testid="fully-controlled-trigger">
              Open fully controlled
            </Drawer.Trigger>
            <Plain testId="fully-controlled-content" title="Fully controlled" />
          </Drawer.Root>
        </div>
      </div>
      <Drawer.Root open={onlyOpen}>
        <Plain testId="content" title="Only open" />
      </Drawer.Root>
    </div>
  )
}

const INITIAL_POINTS = ['148px', '355px', 1]

function Snapping({
  points,
  initial,
  handle,
}: {
  points: Drawer.IDrawer.SnapPoint[]
  initial: number
  handle?: boolean
}) {
  const [snap, setSnap] = React.useState<Drawer.IDrawer.SnapPoint | null>(points[initial]!)
  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.row}>
          Active snap point{' '}
          <output data-testid="active-snap-index">{points.findIndex((point) => point === snap)}</output>
        </div>
        {handle && (
          <div className={styles.actions}>
            <Drawer.Root activeSnapPoint={snap} setActiveSnapPoint={setSnap} snapPoints={points}>
              <Drawer.Trigger className={styles.primary} data-testid="trigger">
                Open Drawer
              </Drawer.Trigger>
              <SnapContent handle />
            </Drawer.Root>
          </div>
        )}
      </div>
      {!handle && (
        <Drawer.Root activeSnapPoint={snap} defaultOpen setActiveSnapPoint={setSnap} snapPoints={points}>
          <SnapContent />
        </Drawer.Root>
      )}
    </div>
  )
}

function SnapContent({ handle = false }: { handle?: boolean }) {
  return (
    <Drawer.Portal>
      <Drawer.Overlay className={styles.overlay} />
      <Drawer.Content aria-describedby={undefined} className={`${styles.content} ${styles.tall}`} data-testid="content">
        <div className={styles.sheet}>
          {handle ? (
            <Drawer.Handle className={styles.handle} data-testid="handle" />
          ) : (
            <div aria-hidden="true" className={styles.grabber} />
          )}
          <div className={styles.column}>
            <div className={styles.header}>
              <Drawer.Title className={styles.title}>{handle ? 'With handle' : 'Initial snap'}</Drawer.Title>
              <p className={styles.description}>
                {handle ? 'Press the handle to step to the next snap point.' : 'Opened at its second snap point.'}
              </p>
            </div>
          </div>
        </div>
      </Drawer.Content>
    </Drawer.Portal>
  )
}

export const InitialSnap = () => <Snapping initial={1} points={INITIAL_POINTS} />

export const NestedDrawers = () => (
  <Page>
    <Drawer.NestedRoot>
      <Drawer.Trigger className={styles.primary} data-testid="nested-trigger">
        Open Second Drawer
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className={styles.overlay} />
        <Drawer.Content aria-describedby={undefined} className={styles.content} data-testid="nested-content">
          <div className={styles.sheet}>
            <div aria-hidden="true" className={styles.grabber} />
            <div className={styles.column}>
              <div className={styles.header}>
                <Drawer.Title className={styles.title}>This drawer is nested.</Drawer.Title>
                <p className={styles.description}>The drawer behind steps back while this one is open.</p>
              </div>
            </div>
          </div>
          <Footer>
            <Drawer.Close className={styles.primary} data-testid="nested-close">
              Close
            </Drawer.Close>
          </Footer>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.NestedRoot>
  </Page>
)

export const NonDismissible = () => {
  const [open, setOpen] = React.useState(false)
  return (
    <Page dismissible={false} onOpenChange={setOpen} open={open}>
      <button className={styles.primary} data-testid="dismiss-button" onClick={() => setOpen(false)} type="button">
        Dismiss
      </button>
    </Page>
  )
}

const HANDLE_POINTS = [0.25, 0.5, 1]

export const WithHandle = () => <Snapping handle initial={0} points={HANDLE_POINTS} />
