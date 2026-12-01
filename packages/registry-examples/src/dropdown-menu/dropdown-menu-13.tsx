'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@gentleduck/registry-ui/dropdown-menu'
import * as React from 'react'

export default function DropdownMenu13() {
  const [shown, setShown] = React.useState({ comments: true, history: false })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Panels</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="data-[state=closed]:invisible data-[state=closed]:fill-mode-forwards data-[state=closed]:[transition:visibility_0s_var(--tw-animation-duration)]"
        forceMount>
        <DropdownMenuCheckboxItem
          checked={shown.comments}
          onCheckedChange={(comments) => setShown((value) => ({ ...value, comments }))}>
          Comments
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={shown.history}
          onCheckedChange={(history) => setShown((value) => ({ ...value, history }))}>
          History
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
