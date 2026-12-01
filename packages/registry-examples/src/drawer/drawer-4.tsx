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

export default function Drawer4() {
  return (
    <Drawer dismissible={false}>
      <DrawerTrigger asChild>
        <Button variant="outline">Show cookie notice</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Cookies on this site</DrawerTitle>
            <DrawerDescription>
              Essential cookies keep you signed in. Analytics cookies show us which pages people use. Pick one to carry
              on.
            </DrawerDescription>
          </DrawerHeader>
        </div>
        <DrawerFooter className="px-0">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
            <DrawerClose asChild>
              <Button>Accept all</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Only essential</Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
