'use client'

import { MotionAlert, MotionAlertDescription, MotionAlertTitle } from '@gentleduck/registry-ui/alert'
import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react'

export default function Alert12() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <MotionAlert variant="success">
        <CircleCheckIcon aria-hidden="true" />
        <MotionAlertTitle>Deployment complete</MotionAlertTitle>
        <MotionAlertDescription>acme.dev is live with the changes from main.</MotionAlertDescription>
      </MotionAlert>
      <MotionAlert variant="destructive">
        <CircleAlertIcon aria-hidden="true" />
        <MotionAlertTitle>Session expired</MotionAlertTitle>
        <MotionAlertDescription>Sign in again to keep working.</MotionAlertDescription>
      </MotionAlert>
    </div>
  )
}
