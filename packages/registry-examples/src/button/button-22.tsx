'use client'

import { MotionButton } from '@gentleduck/registry-ui/button'
import { ArrowRight, Mail, PanelLeftClose, RefreshCw, Send } from 'lucide-react'
import * as React from 'react'

export default function Button22() {
  const [submitting, setSubmitting] = React.useState(false)
  const [syncing, setSyncing] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)

  const loadFor2s = (setLoading: React.Dispatch<React.SetStateAction<boolean>>) => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <MotionButton>Default</MotionButton>
      <MotionButton variant="outline" icon={<Mail aria-hidden="true" />}>
        Email
      </MotionButton>
      <MotionButton variant="ghost" secondIcon={<ArrowRight aria-hidden="true" className="rtl:rotate-180" />}>
        Next
      </MotionButton>
      <MotionButton
        variant="default"
        icon={<Send aria-hidden="true" />}
        loading={submitting}
        onClick={() => loadFor2s(setSubmitting)}>
        Submit
      </MotionButton>
      <MotionButton
        variant="secondary"
        icon={<RefreshCw aria-hidden="true" />}
        secondIcon={<ArrowRight aria-hidden="true" className="rtl:rotate-180" />}
        loading={syncing}
        onClick={() => loadFor2s(setSyncing)}>
        Sync
      </MotionButton>
      <MotionButton
        aria-label={collapsed ? 'Sidebar' : undefined}
        variant="outline"
        icon={<PanelLeftClose aria-hidden="true" />}
        isCollapsed={collapsed}
        onClick={() => setCollapsed((c) => !c)}>
        Sidebar
      </MotionButton>
    </div>
  )
}
