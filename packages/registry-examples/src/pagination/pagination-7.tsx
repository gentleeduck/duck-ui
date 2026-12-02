import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@gentleduck/registry-ui/pagination'

export default function Pagination7() {
  return (
    <DirectionProvider dir="rtl">
      <Pagination aria-label="التنقل بين الصفحات">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious aria-label="الانتقال إلى الصفحة السابقة" href="?page=1" text="السابق" />
          </PaginationItem>

          <PaginationItem>
            <PaginationLink href="?page=1">١</PaginationLink>
          </PaginationItem>

          <PaginationItem>
            <PaginationLink href="?page=2" isActive>
              ٢
            </PaginationLink>
          </PaginationItem>

          <PaginationItem>
            <PaginationLink href="?page=3">٣</PaginationLink>
          </PaginationItem>

          <PaginationItem>
            <PaginationEllipsis text="صفحات أخرى" />
          </PaginationItem>

          <PaginationItem>
            <PaginationNext aria-label="الانتقال إلى الصفحة التالية" href="?page=3" text="التالي" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </DirectionProvider>
  )
}
