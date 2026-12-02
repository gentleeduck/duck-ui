'use client'

import { Label } from '@gentleduck/registry-ui/label'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@gentleduck/registry-ui/pagination'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

export default function Pagination11() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="pagination-11-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="pagination-11-highlight">Sliding highlight</Label>
      </div>
      <Pagination aria-label="Pages">
        <PaginationContent highlight={highlight}>
          <PaginationItem>
            <PaginationPrevious href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=3">3</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
