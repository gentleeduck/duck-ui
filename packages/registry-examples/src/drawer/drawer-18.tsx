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
const TRACKS = [
  { length: '3:42', title: 'Harbour Lights' },
  { length: '4:05', title: 'Slow Tide' },
  { length: '2:58', title: 'North Pier' },
  { length: '3:31', title: 'Lantern Walk' },
  { length: '5:12', title: 'Fog Horn' },
  { length: '3:09', title: 'Last Ferry' },
]

export default function Drawer18() {
  const [snap, setSnap] = React.useState<number | string | null>(SNAP_POINTS[0] ?? null)
  const stop = STOPS[SNAP_POINTS.indexOf(snap ?? Number.NaN)]

  return (
    <Drawer
      activeSnapPoint={snap}
      fadeFromIndex={1}
      setActiveSnapPoint={setSnap}
      snapPoints={SNAP_POINTS}
      snapToSequentialPoint>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Queue</Button>
      </DrawerTrigger>
      <DrawerContent className="h-dvh data-[direction=bottom]:mt-0 data-[direction=bottom]:max-h-none">
        <div className="mx-auto flex w-full max-w-md flex-col">
          <DrawerHeader>
            <DrawerTitle>Up next</DrawerTitle>
            <DrawerDescription>
              A flick moves it one stop at a time. It rests at <span aria-live="polite">{stop}</span>.
            </DrawerDescription>
          </DrawerHeader>
          <ol className="grid gap-3 px-4 text-sm">
            {TRACKS.map((track) => (
              <li className="flex items-baseline justify-between gap-3" key={track.title}>
                {track.title}
                <span className="text-muted-foreground tabular-nums">{track.length}</span>
              </li>
            ))}
          </ol>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
