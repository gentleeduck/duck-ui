import * as React from 'react'
import * as Dialog from '../../dialog'
import { DirectionProvider } from '../../direction'
import * as AlertDialog from '..'
import styles from './alert-dialog.stories.module.css'

export default {
  title: 'Components/AlertDialog',
  description: 'A modal dialog that asks for a decision and cannot be dismissed by a press outside.',
  stories: {
    Basic:
      'Confirms a delete. Focus starts on Cancel, and while it is open a press on Outside, or anywhere outside, does nothing.',
    DefaultOpen: 'Open as the page loads, asking before the reader leaves.',
    InitialFocus: 'Opens with focus on the action instead of Cancel.',
    FinalFocus: 'Closing hands focus to the Undo button beside it, not back to the trigger.',
    AsyncAction: 'The action keeps the dialog open while its work runs, then closes it.',
    Controlled: 'Its open state held in state and opened from a row of buttons, with no trigger of its own.',
    Required: 'Escape does nothing, so the reader answers with one of the two buttons.',
    LongContent: 'A long agreement scrolls inside the card, which keeps its title and buttons in view.',
    Nested: 'Opened from inside a dialog, to ask before discarding the edit, and closing only itself.',
    ForceMount: 'Kept in the page while closed, waiting out its exit before it hides, and Outside still takes presses.',
    Container: 'Portalled into a window of its own, whose overlay covers that window and not the page.',
    Events: 'Logs each open change, focus move and key the dialog reports as you use it.',
    Motion: "MotionAlertDialog's spring: the card scales up out of a blur, overshoots a little, and leaves smaller.",
    AsChild: 'Its trigger rendered as an icon button and its action as a link, each of your own.',
    Rtl: 'The same confirmation in Arabic, right to left.',
  },
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

const button = (tone: 'primary' | 'outline' | 'destructive') => cx(styles.button, styles[tone])

function TrashIcon() {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    </svg>
  )
}

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className={styles.spinner}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24">
      <path d="M21 12a9 9 0 1 1-6.2-8.6" strokeLinecap="round" />
    </svg>
  )
}

interface IConfirmProps {
  title?: string
  description?: React.ReactNode
  cancel?: React.ReactNode
  action?: React.ReactNode
  tone?: 'primary' | 'destructive'
  onAction?: (event: React.MouseEvent<HTMLButtonElement>) => void
  onCancel?: () => void
  actionDisabled?: boolean
  initialFocus?: React.RefObject<HTMLButtonElement | null>
  /** Kept in the page while closed. */
  kept?: boolean
  /** On MotionAlertDialog's spring instead of the plain fade and zoom. */
  spring?: boolean
  /** Portalled into this element, the overlay and card placed inside it. */
  container?: HTMLElement | null
  content?: Pick<
    React.ComponentProps<typeof AlertDialog.Content>,
    'finalFocus' | 'onCloseAutoFocus' | 'onEscapeKeyDown' | 'onOpenAutoFocus'
  >
  children?: React.ReactNode
}

function Confirm({
  title = 'Delete the project?',
  description = 'Its files go with it, and this cannot be undone.',
  cancel = 'Cancel',
  action = 'Delete',
  tone = 'destructive',
  onAction,
  onCancel,
  actionDisabled,
  initialFocus,
  kept,
  spring,
  container,
  content,
  children,
}: IConfirmProps) {
  const contained = container !== undefined && styles.contained
  return (
    <AlertDialog.Portal container={container} forceMount={kept || undefined}>
      <AlertDialog.Overlay
        className={cx(styles.overlay, contained, kept && styles.kept, spring && styles.spring)}
        forceMount={kept || undefined}
      />
      <AlertDialog.Content
        className={cx(styles.content, contained, kept && styles.kept, spring && styles.spring)}
        forceMount={kept || undefined}
        initialFocus={initialFocus}
        {...content}>
        <div className={styles.header}>
          <AlertDialog.Title className={styles.title}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={styles.description}>{description}</AlertDialog.Description>
        </div>
        {children}
        <div className={styles.footer}>
          <AlertDialog.Cancel className={button('outline')} onClick={onCancel}>
            {cancel}
          </AlertDialog.Cancel>
          <AlertDialog.Action className={button(tone)} disabled={actionDisabled} onClick={onAction} ref={initialFocus}>
            {action}
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  )
}

export const Basic = () => {
  const [deleted, setDeleted] = React.useState(0)
  const [outside, setOutside] = React.useState(0)
  return (
    <div className={styles.page}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>Delete project</AlertDialog.Trigger>
        <Confirm onAction={() => setDeleted((count) => count + 1)} />
      </AlertDialog.Root>
      <p className={styles.status}>Deleted {deleted}</p>
      <button className={button('outline')} onClick={() => setOutside((count) => count + 1)} type="button">
        Outside
      </button>
      <p className={styles.status}>Outside pressed {outside}</p>
    </div>
  )
}

export const DefaultOpen = () => (
  <div className={styles.page}>
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Trigger className={button('outline')}>Leave the page</AlertDialog.Trigger>
      <Confirm
        action="Leave"
        cancel="Stay"
        description="Your edits to the invoice are not saved yet."
        title="Leave with unsaved changes?"
      />
    </AlertDialog.Root>
  </div>
)

export const InitialFocus = () => {
  const actionRef = React.useRef<HTMLButtonElement>(null)
  return (
    <div className={styles.page}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>Publish</AlertDialog.Trigger>
        <Confirm
          action="Publish"
          description="It goes out to every subscriber."
          initialFocus={actionRef}
          title="Publish the post?"
          tone="primary"
        />
      </AlertDialog.Root>
    </div>
  )
}

export const FinalFocus = () => {
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const [archived, setArchived] = React.useState(0)
  return (
    <div className={styles.page}>
      <div className={styles.row}>
        <AlertDialog.Root>
          <AlertDialog.Trigger className={button('outline')}>Archive the thread</AlertDialog.Trigger>
          <Confirm
            action="Archive"
            content={{ finalFocus: undoRef }}
            description="It leaves your inbox, and Undo brings it back."
            onAction={() => setArchived((count) => count + 1)}
            title="Archive the thread?"
            tone="primary"
          />
        </AlertDialog.Root>
        <button
          className={button('outline')}
          onClick={() => setArchived((count) => Math.max(0, count - 1))}
          ref={undoRef}
          type="button">
          Undo
        </button>
      </div>
      <p className={styles.status}>Archived {archived}</p>
    </div>
  )
}

// The action prevents its own close and closes once the work is done.
export const AsyncAction = () => {
  const [open, setOpen] = React.useState(false)
  const [working, setWorking] = React.useState(false)
  return (
    <div className={styles.page}>
      <AlertDialog.Root onOpenChange={setOpen} open={open}>
        <AlertDialog.Trigger className={button('outline')}>Delete project</AlertDialog.Trigger>
        <Confirm
          action={
            working ? (
              <>
                <Spinner />
                Deleting...
              </>
            ) : (
              'Delete'
            )
          }
          onAction={(event) => {
            event.preventDefault()
            setWorking(true)
            setTimeout(() => {
              setWorking(false)
              setOpen(false)
            }, 1200)
          }}
        />
      </AlertDialog.Root>
    </div>
  )
}

const MEMBERS = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing']

export const Controlled = () => {
  const [members, setMembers] = React.useState(MEMBERS)
  const [removing, setRemoving] = React.useState<string>()
  return (
    <div className={styles.page}>
      <div className={styles.row}>
        {members.map((member) => (
          <button className={button('outline')} key={member} onClick={() => setRemoving(member)} type="button">
            Remove {member}
          </button>
        ))}
        {members.length === 0 && (
          <button className={button('outline')} onClick={() => setMembers(MEMBERS)} type="button">
            Bring everyone back
          </button>
        )}
      </div>
      <p className={styles.status}>Open: {removing ? `removing ${removing}` : 'no'}</p>
      <AlertDialog.Root onOpenChange={(open) => !open && setRemoving(undefined)} open={removing !== undefined}>
        <Confirm
          action="Remove"
          description="They lose access to the workspace at once."
          onAction={() => setMembers((list) => list.filter((member) => member !== removing))}
          title={`Remove ${removing ?? 'the member'}?`}
        />
      </AlertDialog.Root>
    </div>
  )
}

export const Required = () => {
  const [answer, setAnswer] = React.useState('none yet')
  return (
    <div className={styles.page}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>Update the app</AlertDialog.Trigger>
        <Confirm
          action="Restart now"
          cancel="Later"
          content={{ onEscapeKeyDown: (event) => event.preventDefault() }}
          description="The update is ready. Restart now, or later from the menu."
          onAction={() => setAnswer('restart now')}
          onCancel={() => setAnswer('later')}
          title="Restart to update?"
          tone="primary"
        />
      </AlertDialog.Root>
      <p className={styles.status}>Answer: {answer}</p>
    </div>
  )
}

const TERMS = [
  'The service is provided as it is, and the provider may change or end it with thirty days of notice.',
  'You keep the rights to what you upload, and grant the provider what it needs to host and show it to you.',
  'Payments renew each month until cancelled, and a cancelled plan runs to the end of the month it was paid for.',
  'Accounts used to send spam, or to reach other accounts without leave, are closed without notice.',
  'Either side may end the agreement in writing. What you uploaded stays exportable for thirty days after.',
  'These terms follow the law of the place the provider is registered, whose courts settle any dispute.',
]

export const LongContent = () => {
  const [accepted, setAccepted] = React.useState(false)
  return (
    <div className={styles.page}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>Review the terms</AlertDialog.Trigger>
        <Confirm
          action="Accept"
          cancel="Decline"
          description="Read them through before you accept."
          onAction={() => setAccepted(true)}
          onCancel={() => setAccepted(false)}
          title="Accept the new terms?"
          tone="primary">
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard scrolls the terms through this stop */}
          <section aria-label="Terms" className={styles.terms} tabIndex={0}>
            {TERMS.map((term) => (
              <p key={term}>{term}</p>
            ))}
          </section>
        </Confirm>
      </AlertDialog.Root>
      <p className={styles.status}>Accepted: {accepted ? 'yes' : 'no'}</p>
    </div>
  )
}

export const Nested = () => {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState('Duck UI')
  const [saved, setSaved] = React.useState('Duck UI')
  return (
    <div className={styles.page}>
      <Dialog.Root
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setName(saved)
        }}
        open={open}>
        <Dialog.Trigger className={button('outline')}>Rename the project</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.overlay} />
          <Dialog.Content className={styles.content}>
            <div className={styles.header}>
              <Dialog.Title className={styles.title}>Rename the project</Dialog.Title>
              <Dialog.Description className={styles.description}>
                Discarding the new name asks you first.
              </Dialog.Description>
            </div>
            <label className={styles.field}>
              Name
              <input onChange={(event) => setName(event.currentTarget.value)} value={name} />
            </label>
            <div className={styles.footer}>
              <AlertDialog.Root>
                <AlertDialog.Trigger className={button('outline')}>Discard</AlertDialog.Trigger>
                <Confirm
                  action="Discard"
                  cancel="Keep editing"
                  description="The project keeps its old name."
                  onAction={() => setOpen(false)}
                  title="Discard the new name?"
                />
              </AlertDialog.Root>
              <button
                className={button('primary')}
                onClick={() => {
                  setSaved(name)
                  setOpen(false)
                }}
                type="button">
                Save
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <p className={styles.status}>Name: {saved}</p>
    </div>
  )
}

export const ForceMount = () => {
  const [outside, setOutside] = React.useState(0)
  return (
    <div className={styles.page}>
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>Reset settings</AlertDialog.Trigger>
        <Confirm
          action="Reset"
          description="Every setting goes back to how it shipped."
          kept
          title="Reset every setting?"
        />
      </AlertDialog.Root>
      <button className={button('outline')} onClick={() => setOutside((count) => count + 1)} type="button">
        Outside
      </button>
      <p className={styles.status}>Outside pressed {outside}</p>
    </div>
  )
}

export const Container = () => {
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null)
  return (
    <div className={styles.page}>
      <div className={styles.window} ref={setFrame}>
        <div className={styles.windowBar}>
          Billing
          <AlertDialog.Root>
            <AlertDialog.Trigger className={button('outline')}>Cancel the plan</AlertDialog.Trigger>
            {frame && (
              <Confirm
                action="Cancel the plan"
                cancel="Keep it"
                container={frame}
                description="It runs to the end of the month you paid for."
                title="Cancel the plan?"
              />
            )}
          </AlertDialog.Root>
        </div>
        <p className={styles.windowBody}>
          The dialog opens inside this window, whose overlay it covers, while the page around it stays as it is.
        </p>
      </div>
    </div>
  )
}

export const Events = () => {
  const [log, setLog] = React.useState<{ id: number; line: string }[]>([])
  const next = React.useRef(0)
  const add = (line: string) => setLog((lines) => [...lines.slice(-7), { id: next.current++, line }])
  return (
    <div className={styles.page}>
      <AlertDialog.Root onOpenChange={(open) => add(`onOpenChange(${open})`)}>
        <AlertDialog.Trigger className={button('outline')}>Delete project</AlertDialog.Trigger>
        <Confirm
          content={{
            onCloseAutoFocus: () => add('onCloseAutoFocus'),
            onEscapeKeyDown: () => add('onEscapeKeyDown'),
            onOpenAutoFocus: () => add('onOpenAutoFocus'),
          }}
          onAction={() => add('Action pressed')}
          onCancel={() => add('Cancel pressed')}
        />
      </AlertDialog.Root>
      <ol aria-label="Events" className={styles.log}>
        {log.length === 0 ? <li>Nothing yet</li> : log.map(({ id, line }) => <li key={id}>{line}</li>)}
      </ol>
    </div>
  )
}

export const Motion = () => (
  <div className={styles.page}>
    <AlertDialog.Root>
      <AlertDialog.Trigger className={button('outline')}>Delete project</AlertDialog.Trigger>
      <Confirm spring />
    </AlertDialog.Root>
  </div>
)

export const AsChild = () => (
  <div className={styles.page}>
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <button aria-label="Delete the invoice" className={cx(button('outline'), styles.icon)} type="button">
          <TrashIcon />
        </button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.overlay} />
        <AlertDialog.Content className={styles.content}>
          <div className={styles.header}>
            <AlertDialog.Title className={styles.title}>Delete the invoice?</AlertDialog.Title>
            <AlertDialog.Description className={styles.description}>
              It leaves the ledger, and the list of invoices opens.
            </AlertDialog.Description>
          </div>
          <div className={styles.footer}>
            <AlertDialog.Cancel className={button('outline')}>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <a className={button('destructive')} href="#invoices">
                Delete and see invoices
              </a>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </div>
)

export const Rtl = () => (
  <DirectionProvider dir="rtl">
    <div className={styles.page} dir="rtl">
      <AlertDialog.Root>
        <AlertDialog.Trigger className={button('outline')}>حذف المشروع</AlertDialog.Trigger>
        <Confirm action="حذف" cancel="إلغاء" description="لا يمكن التراجع عن ذلك." title="حذف المشروع؟" />
      </AlertDialog.Root>
    </div>
  </DirectionProvider>
)
