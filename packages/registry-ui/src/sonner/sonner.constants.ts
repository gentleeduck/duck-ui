import type { IUploadSonnerLabels } from './sonner.types'

export const UPLOAD_SONNER_LABELS: IUploadSonnerLabels = {
  cancelAction: 'Cancel',
  complete: 'Upload complete',
  completeAction: 'Complete',
  keepOpen: 'Please do not close the browser until completed',
  progress: 'Upload Progress',
  remaining: (time) => `${time} remaining -`,
  safeToClose: 'It is safe to close the browser now',
  uploading: (count) => (count ? `Uploading ${count} file${count > 1 ? 's' : ''}…` : 'Uploading…'),
}
