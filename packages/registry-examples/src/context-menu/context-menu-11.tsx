import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'
import { Copy, Pencil, Trash2 } from 'lucide-react'

export default function ContextMenu11() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex w-72 items-center rounded-md border px-4 py-3 text-sm">
        Q3 report.pdf
      </ContextMenuTrigger>
      <ContextMenuContent className="w-40">
        <ContextMenuItem>
          <Pencil aria-hidden="true" />
          Rename
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy aria-hidden="true" />
          Duplicate
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2 aria-hidden="true" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
