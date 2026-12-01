'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerNestedRoot,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import * as React from 'react'

const SLOTS = ['Thursday, 9 to 12', 'Thursday, 12 to 3', 'Friday, 9 to 12']

export default function Drawer12() {
  const [slot, setSlot] = React.useState(SLOTS[0])

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Order #4012</DrawerTitle>
            <DrawerDescription>Two items, arriving {slot}.</DrawerDescription>
          </DrawerHeader>
        </div>
        <DrawerFooter className="px-0">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
            <DrawerNestedRoot>
              <DrawerTrigger asChild>
                <Button>Change delivery</Button>
              </DrawerTrigger>
              <DrawerContent>
                <div className="mx-auto w-full max-w-sm">
                  <DrawerHeader>
                    <DrawerTitle>Delivery</DrawerTitle>
                    <DrawerDescription>The order stays behind this drawer while you pick.</DrawerDescription>
                  </DrawerHeader>
                  <div className="grid gap-2 px-4 pb-4">
                    {SLOTS.map((option) => (
                      <DrawerClose asChild key={option}>
                        <Button onClick={() => setSlot(option)} variant={option === slot ? 'default' : 'outline'}>
                          {option}
                        </Button>
                      </DrawerClose>
                    ))}
                  </div>
                </div>
              </DrawerContent>
            </DrawerNestedRoot>
            <DrawerClose asChild>
              <Button variant="outline">Done</Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
