'use client'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'

export default function ContextMenu3() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-37.5 w-75 items-center justify-center rounded-md border border-dashed text-sm">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent
          className="w-48 data-[state=closed]:invisible data-[state=closed]:fill-mode-forwards data-[state=closed]:[transition:visibility_0s_var(--tw-animation-duration)]"
          forceMount>
          <ContextMenuItem>Cut</ContextMenuItem>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Paste</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-muted-foreground text-sm">Kept in the page while closed, hidden once it fades out.</p>
    </div>
  )
}
