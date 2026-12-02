import { PreviewPanelDialog } from '@gentleduck/registry-ui/preview-panel'

export default function PreviewPanel12() {
  return (
    <PreviewPanelDialog
      defaultLocked
      initialZoom={0.8}
      lockText="Verrouiller la vue"
      maxHeight="320px"
      maxZoom={3}
      minZoom={0.5}
      resetText="Réinitialiser la vue"
      showControls
      unlockText="Déverrouiller la vue"
      zoomInText="Zoom avant"
      zoomOutText="Zoom arrière">
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <div className="grid grid-cols-2 gap-2">
          <div className="size-14 rounded-md bg-primary/15" />
          <div className="size-14 rounded-md bg-primary/25" />
          <div className="size-14 rounded-md bg-primary/35" />
          <div className="size-14 rounded-md bg-primary/45" />
        </div>
        <p className="text-muted-foreground text-sm">Les contrôles sont traduits ; survolez-les.</p>
      </div>
    </PreviewPanelDialog>
  )
}
