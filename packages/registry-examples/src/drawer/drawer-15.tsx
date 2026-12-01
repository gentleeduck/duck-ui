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

export default function Drawer15() {
  const [progress, setProgress] = React.useState(0)
  const [ended, setEnded] = React.useState('closed')

  return (
    <div className="grid justify-items-center gap-2">
      <Drawer
        closeThreshold={0.5}
        onAnimationEnd={(open) => setEnded(open ? 'open' : 'closed')}
        onDrag={(_, dragged) => setProgress(dragged)}
        onRelease={() => setProgress(0)}>
        <DrawerTrigger asChild>
          <Button variant="outline">Open Drawer</Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm pb-8">
            <DrawerHeader>
              <DrawerTitle>Drag it down</DrawerTitle>
              <DrawerDescription>Half the way closes it when you let go slowly.</DrawerDescription>
            </DrawerHeader>
            <div className="grid gap-2 px-4">
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={progress >= 0.5 ? 'h-full bg-destructive' : 'h-full bg-primary'}
                  style={{ width: `${Math.min(progress, 1) * 100}%` }}
                />
              </div>
              <p className="text-muted-foreground text-sm tabular-nums">
                {Math.round(progress * 100)}% of the way closed
              </p>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
      <p className="text-muted-foreground text-sm">The last animation left it {ended}.</p>
    </div>
  )
}
