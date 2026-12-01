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
import { Label } from '@gentleduck/registry-ui/label'
import { Textarea } from '@gentleduck/registry-ui/textarea'

export default function Drawer2() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Report a problem</DrawerTitle>
            <DrawerDescription>Tell us what went wrong and we will look into it.</DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-2 px-4 pb-4">
            <Label htmlFor="drawer-2-problem">What happened</Label>
            <Textarea id="drawer-2-problem" placeholder="The export button does nothing on the reports page." />
          </div>
        </div>
        <DrawerFooter className="px-0">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
            <DrawerClose asChild>
              <Button>Submit</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
