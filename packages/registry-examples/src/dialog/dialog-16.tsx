'use client'

import { MotionButton } from '@gentleduck/registry-ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  MotionDialog,
  MotionDialogContent,
} from '@gentleduck/registry-ui/dialog'
import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Dialog16() {
  return (
    <MotionDialog>
      <DialogTrigger asChild>
        <MotionButton variant="outline">Open Dialog</MotionButton>
      </DialogTrigger>
      <MotionDialogContent className="sm:max-w-md">
        <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here. Click save when you&apos;re done.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="dialog-16-name">Name</Label>
              <Input defaultValue="Pedro Duarte" id="dialog-16-name" name="name" />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="dialog-16-username">Username</Label>
              <Input defaultValue="@peduarte" id="dialog-16-username" name="username" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <MotionButton variant="outline">Cancel</MotionButton>
            </DialogClose>
            <DialogClose asChild>
              <MotionButton type="submit">Save changes</MotionButton>
            </DialogClose>
          </DialogFooter>
        </form>
      </MotionDialogContent>
    </MotionDialog>
  )
}
