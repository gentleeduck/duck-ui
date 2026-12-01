'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Inbox } from 'lucide-react'
import React from 'react'

export default function Button18() {
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <Button
      aria-label={collapsed ? 'Inbox' : undefined}
      icon={<Inbox aria-hidden="true" />}
      isCollapsed={collapsed}
      onClick={() => setCollapsed(!collapsed)}>
      Inbox
    </Button>
  )
}
