'use client'

import { ZoomControls } from '@gentleduck/registry-ui/preview-panel'
import * as React from 'react'

export default function PreviewPanel13() {
  const [zoom, setZoom] = React.useState(1)
  const [locked, setLocked] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex h-48 w-72 items-center justify-center overflow-hidden rounded-lg border bg-card">
        <div
          className="size-20 rounded-full bg-primary/30 transition-transform"
          style={{ transform: `scale(${zoom})` }}
        />
      </div>
      <div className="relative h-10 w-72">
        <ZoomControls
          lockText="Freeze the circle"
          locked={locked}
          onToggleLock={() => setLocked((value) => !value)}
          unlockText="Unfreeze the circle"
          onReset={() => setZoom(1)}
          onZoomIn={() => !locked && setZoom((z) => Math.min(3, z + 0.25))}
          onZoomOut={() => !locked && setZoom((z) => Math.max(0.25, z - 0.25))}
          resetText="Back to 100%"
          zoom={zoom}
          zoomInText="Bigger"
          zoomOutText="Smaller"
        />
      </div>
    </div>
  )
}
