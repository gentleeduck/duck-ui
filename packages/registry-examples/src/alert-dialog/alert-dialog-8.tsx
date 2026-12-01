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
} from '@gentleduck/registry-ui/alert-dialog'
import { Button } from '@gentleduck/registry-ui/button'
import * as React from 'react'

export default function AlertDialog8() {
  const [attempt, setAttempt] = React.useState(0)
  const leave = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button onClick={() => setAttempt((count) => count + 1)} ref={leave} variant="outline">
        Leave the editor
      </Button>
      {attempt > 0 && (
        <AlertDialog defaultOpen key={attempt}>
          <AlertDialogContent finalFocus={leave}>
            <AlertDialogHeader>
              <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
              <AlertDialogDescription>
                defaultOpen asks as soon as the question mounts, here once you try to leave.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Stay</AlertDialogCancel>
              <AlertDialogAction>Leave</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )
}
