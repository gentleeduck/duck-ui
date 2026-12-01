import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'

export default function ContextMenu9() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-37.5 w-75 items-center justify-center text-balance rounded-md border border-dashed px-6 text-center text-sm">
        Right-click: the Sort submenu opens with the menu
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuItem>Refresh</ContextMenuItem>
        <ContextMenuSub defaultOpen>
          <ContextMenuSubTrigger>Sort by</ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-40">
            <ContextMenuItem>Name</ContextMenuItem>
            <ContextMenuItem>Date modified</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  )
}
