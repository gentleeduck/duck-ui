'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import * as React from 'react'

export default function Drawer14() {
  const [screen, setScreen] = React.useState<HTMLDivElement | null>(null)

  return (
    <div className="w-full max-w-140">
      <div
        className="relative aspect-16/10 overflow-hidden rounded-t-xl border-8 border-foreground/80 border-b-14 bg-black"
        ref={setScreen}>
        <div
          className="flex h-full flex-col items-center justify-center gap-4 bg-background p-6"
          data-drawer-wrapper="">
          <p className="font-medium">Inbox</p>
          <p className="text-center text-muted-foreground text-sm">
            The screen behind steps back while the drawer is open.
          </p>
          <Drawer container={screen} setBackgroundColorOnScale={false} shouldScaleBackground>
            <DrawerTrigger asChild>
              <Button>Open Drawer</Button>
            </DrawerTrigger>
            <DrawerContent className="absolute" overlayProps={{ className: 'absolute' }}>
              <div className="mx-auto w-full max-w-sm">
                <DrawerHeader>
                  <DrawerTitle>New message</DrawerTitle>
                  <DrawerDescription>Drag it down to put it away.</DrawerDescription>
                </DrawerHeader>
              </div>
              <DrawerFooter className="px-0">
                <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
                  <DrawerClose asChild>
                    <Button variant="outline">Close</Button>
                  </DrawerClose>
                </div>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
      <div className="-mx-8 h-3 rounded-b-xl bg-foreground/70">
        <div className="mx-auto h-1.5 w-20 rounded-b-md bg-foreground/40" />
      </div>
    </div>
  )
}
