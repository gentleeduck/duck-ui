import { Button } from '@gentleduck/registry-ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@gentleduck/registry-ui/dropdown-menu'
import { Copy, Ellipsis, Pencil, Trash2 } from 'lucide-react'

export default function DropdownMenu17() {
  return (
    <div className="flex w-72 items-center justify-between rounded-md border px-4 py-2 text-sm">
      Q3 report.pdf
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label="Actions for Q3 report.pdf" size="icon-sm" variant="ghost">
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem>
            <Pencil aria-hidden="true" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy aria-hidden="true" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
