import { PreviewPanel } from '@gentleduck/registry-ui/preview-panel'

export default function PreviewPanel1() {
  return (
    <PreviewPanel maxHeight="400px" className="rounded-lg border bg-card">
      <div className="flex flex-col items-center gap-4 p-8">
        <div className="size-24 rounded-full bg-primary/20" />
        <p className="font-semibold text-lg">Pan & Zoom</p>
        <p className="text-muted-foreground text-sm">Unlock the view to drag and scroll, or use the controls.</p>
      </div>
    </PreviewPanel>
  )
}
