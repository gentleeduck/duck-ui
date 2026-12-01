'use client'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'
import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

export default function ContextMenu6() {
  const [custom, setCustom] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={custom} id="context-menu-6-custom" onCheckedChange={setCustom} />
        <Label htmlFor="context-menu-6-custom">Custom menu</Label>
      </div>
      <ContextMenu modal={false}>
        <ContextMenuTrigger
          className="flex h-37.5 w-75 items-center justify-center text-balance rounded-md border border-dashed px-6 text-center text-sm data-disabled:opacity-60"
          disabled={!custom}>
          Right-click here, then scroll the page
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem>Open link</ContextMenuItem>
          <ContextMenuItem>Copy link</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="max-w-75 text-balance text-center text-muted-foreground text-sm">
        Switched off, the trigger is disabled and the browser shows its own menu.
      </p>
    </div>
  )
}
