'use client'

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNextTrigger,
  PaginationPages,
  PaginationPreviousTrigger,
} from '@gentleduck/registry-ui/pagination'

export default function Pagination3() {
  return (
    <Pagination aria-label="Pages as links" getPageHref={(page) => `#results-page-${page}`} pageCount={12}>
      <PaginationContent className="flex-wrap justify-center">
        <PaginationItem>
          <PaginationPreviousTrigger />
        </PaginationItem>
        <PaginationPages />
        <PaginationItem>
          <PaginationNextTrigger />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
