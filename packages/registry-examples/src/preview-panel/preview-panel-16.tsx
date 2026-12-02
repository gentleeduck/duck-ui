'use client'

import { MotionZoomControls } from '@gentleduck/registry-ui/preview-panel'
import * as React from 'react'

export default function PreviewPanel16() {
  const [zoom, setZoom] = React.useState(1)
  const [locked, setLocked] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-muted-foreground text-sm">The map is {locked ? 'locked' : 'free to pan'}.</p>
      <div className="relative h-10 w-72">
        <MotionZoomControls
          lockText="Pin the map"
          locked={locked}
          onReset={() => setZoom(1)}
          onToggleLock={() => setLocked((value) => !value)}
          onZoomIn={() => setZoom((z) => z + 0.25)}
          onZoomOut={() => setZoom((z) => Math.max(0.25, z - 0.25))}
          unlockText="Unpin the map"
          zoom={zoom}
        />
      </div>
    </div>
  )
}
