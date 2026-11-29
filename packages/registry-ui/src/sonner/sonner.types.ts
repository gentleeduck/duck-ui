import type { Toaster as Sonner } from 'sonner'

export type IToasterProps = React.ComponentProps<typeof Sonner>
export type ToasterProps = IToasterProps

export interface IUploadSonnerLabels {
  /** The heading once the upload has finished. */
  complete: string
  /** The heading while uploading, from the number of files (0 when unknown). */
  uploading: (count: number) => string
  /** The time left, already formatted. */
  remaining: (time: string) => string
  /** The line under the bar once the upload has finished. */
  safeToClose: string
  /** The line under the bar while uploading. */
  keepOpen: string
  /** The button once the upload has finished. */
  completeAction: string
  /** The button while uploading. */
  cancelAction: string
  /** The progress bar's name for screen readers. */
  progress: string
}

export interface IUploadSonnerProps {
  /** The toast's text, for translation; each one left out keeps its English default. */
  labels?: Partial<IUploadSonnerLabels>
  progress: number
  attachments: number
  remainingTime?: number
  onCancel?: (_e: React.MouseEvent<HTMLButtonElement>, onCancel: (_id: string) => void) => void
  onComplete?: (_e: React.MouseEvent<HTMLButtonElement>, onComplete: (_id: string) => void) => void
}
export type UploadSonnerProps = IUploadSonnerProps
