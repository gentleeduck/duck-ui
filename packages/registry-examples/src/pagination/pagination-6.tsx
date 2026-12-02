'use client'

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationWrapper,
} from '@gentleduck/registry-ui/pagination'

export default function Pagination6() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Pagination aria-label="Page links in each size">
        <PaginationContent>
          {(['sm', 'icon', 'default'] as const).map((size, index) => (
            <PaginationItem key={size}>
              <PaginationLink href={`?page=${index + 1}`} isActive={index === 1} size={size}>
                {size}
              </PaginationLink>
            </PaginationItem>
          ))}
        </PaginationContent>
      </Pagination>
      <PaginationWrapper
        aria-label="Pages through the wrapper"
        content={{ className: 'gap-4' }}
        item={{ className: 'rounded-full' }}
      />
    </div>
  )
}
