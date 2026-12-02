'use client'

import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNextTrigger,
  PaginationPages,
  PaginationPreviousTrigger,
} from '@gentleduck/registry-ui/pagination'
import * as React from 'react'

export default function Pagination8() {
  const [page, setPage] = React.useState(4)

  return (
    <DirectionProvider dir="rtl">
      <Pagination aria-label="التنقل بين صفحات النتائج" locale="ar" onPageChange={setPage} page={page} pageCount={12}>
        <PaginationContent className="flex-wrap justify-center">
          <PaginationItem>
            <PaginationPreviousTrigger aria-label="الصفحة السابقة" />
          </PaginationItem>
          <PaginationPages />
          <PaginationItem>
            <PaginationNextTrigger aria-label="الصفحة التالية" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </DirectionProvider>
  )
}
