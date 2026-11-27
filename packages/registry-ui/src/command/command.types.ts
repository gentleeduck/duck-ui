import type { ICommand } from '@gentleduck/primitives/command'

/** Props for `CommandShortcut`, a `kbd` that writes `keys` out for the platform unless it is given children. */
export interface ICommandBadgeProps extends React.HTMLProps<HTMLElement> {
  /** `secondary` draws the keys on a filled chip. */
  variant?: 'default' | 'secondary'
  /** A binding such as `mod+k`, shown as Cmd+K on a Mac and Ctrl+K elsewhere. */
  keys?: string
  /** Runs when `keys` is pressed anywhere on the page, for as long as the shortcut is mounted. */
  onKeysPressed?: () => void
}

/** What `CommandDialog` and `MotionCommandDialog` take beside the dialog's own props. */
export interface ICommandDialogProps
  extends Pick<
    ICommand.IProps,
    | 'shouldFilter'
    | 'loop'
    | 'filter'
    | 'vimBindings'
    | 'disablePointerSelection'
    | 'limit'
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
  > {
  contentClassName?: string
  /** The dialog's title, read by screen readers. */
  title?: string
  /** The dialog's description, read by screen readers. */
  description?: string
}
