import { MotionPreviewPanel } from '@gentleduck/registry-ui/preview-panel'

export default function PreviewPanel15() {
  return (
    <MotionPreviewPanel className="rounded-lg border bg-card" defaultLocked maxHeight="360px" maxZoom={2} minZoom={0.5}>
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <div className="size-20 rounded-xl bg-primary/20" />
        <p className="max-w-56 text-muted-foreground text-sm">
          Starts locked. Unlock it to pan; zoom stays between 50% and 200%.
        </p>
      </div>
    </MotionPreviewPanel>
  )
}
