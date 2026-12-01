'use client'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'
import * as React from 'react'

export default function ContextMenu8() {
  const [shareOpen, setShareOpen] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-36 w-72 items-center justify-center rounded-md border border-dashed text-sm">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem>Open</ContextMenuItem>
          <ContextMenuSub onOpenChange={setShareOpen} open={shareOpen}>
            <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
            <ContextMenuPortal>
              <ContextMenuSubContent className="w-44">
                <ContextMenuItem>Copy link</ContextMenuItem>
                <ContextMenuItem>Email</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuPortal>
          </ContextMenuSub>
          <ContextMenuItem>Rename</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-muted-foreground text-sm">Share submenu: {shareOpen ? 'open' : 'closed'}</p>
    </div>
  )
}
