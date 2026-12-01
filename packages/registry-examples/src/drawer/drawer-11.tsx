'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import * as React from 'react'

const SNAP_POINTS = ['148px', '355px', 1]
const STOPS = ['Peek', 'Half', 'Full']
const STEPS = [
  'Head north on Market Street for 400 m',
  'Turn right onto 5th Street',
  'Keep left at the fork toward the station',
  'Cross the bridge and continue for 1.2 km',
  'Turn left onto Harbour Road',
  'Your destination is on the right',
]

export default function Drawer11() {
  const [snap, setSnap] = React.useState<number | string | null>(SNAP_POINTS[0] ?? null)
  const stop = STOPS[SNAP_POINTS.indexOf(snap ?? Number.NaN)]

  return (
    <Drawer activeSnapPoint={snap} fadeFromIndex={1} setActiveSnapPoint={setSnap} snapPoints={SNAP_POINTS}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent className="h-dvh data-[direction=bottom]:mt-0 data-[direction=bottom]:max-h-none">
        <div className="mx-auto flex w-full max-w-md flex-col">
          <DrawerHeader>
            <DrawerTitle>Directions to the harbour</DrawerTitle>
            <DrawerDescription>
              Drag the drawer, or press its handle, to see more. It rests at <span aria-live="polite">{stop}</span>.
            </DrawerDescription>
          </DrawerHeader>
          <ol className="grid gap-3 px-4 text-sm">
            {STEPS.map((step, index) => (
              <li className="flex items-baseline gap-3" key={step}>
                <span className="font-medium text-muted-foreground tabular-nums">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
