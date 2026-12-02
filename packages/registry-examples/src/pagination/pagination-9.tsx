'use client'

import {
  MotionPagination,
  MotionPaginationLink,
  MotionPaginationNext,
  MotionPaginationPrevious,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from '@gentleduck/registry-ui/pagination'

export default function Pagination9() {
  return (
    <MotionPagination aria-label="Pages with a staggered entrance">
      <PaginationContent>
        <PaginationItem>
          <MotionPaginationPrevious href="?page=1" index={0} />
        </PaginationItem>
        <PaginationItem>
          <MotionPaginationLink href="?page=1" index={1}>
            1
          </MotionPaginationLink>
        </PaginationItem>
        <PaginationItem>
          <MotionPaginationLink href="?page=2" isActive index={2}>
            2
          </MotionPaginationLink>
        </PaginationItem>
        <PaginationItem>
          <MotionPaginationLink href="?page=3" index={3}>
            3
          </MotionPaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <MotionPaginationNext href="?page=3" index={4} />
        </PaginationItem>
      </PaginationContent>
    </MotionPagination>
  )
}
