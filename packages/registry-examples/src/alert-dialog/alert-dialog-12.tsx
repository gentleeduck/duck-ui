'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@gentleduck/registry-ui/alert-dialog'
import { Button, buttonVariants } from '@gentleduck/registry-ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@gentleduck/registry-ui/dialog'
import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'
import * as React from 'react'

export default function AlertDialog12() {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState('Duck UI')
  const [draft, setDraft] = React.useState(name)

  return (
    <Dialog
      onOpenChange={(next) => {
        if (next) setDraft(name)
        setOpen(next)
      }}
      open={open}>
      <div className="flex flex-col items-center gap-2">
        <DialogTrigger asChild>
          <Button variant="outline">Rename the project</Button>
        </DialogTrigger>
        <p className="text-muted-foreground text-sm">
          The project is called <span className="font-medium text-foreground">{name}</span>.
        </p>
      </div>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Rename the project</DialogTitle>
          <DialogDescription>Discarding the new name asks you first.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Label htmlFor="project-name">Name</Label>
          <Input id="project-name" onChange={(event) => setDraft(event.currentTarget.value)} value={draft} />
        </div>
        <DialogFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">Discard</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Discard the new name?</AlertDialogTitle>
                <AlertDialogDescription>The project keeps its old name.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep editing</AlertDialogCancel>
                <AlertDialogAction
                  className={buttonVariants({ variant: 'destructive' })}
                  onClick={() => setOpen(false)}>
                  Discard
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            onClick={() => {
              setName(draft)
              setOpen(false)
            }}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
