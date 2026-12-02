import { Button } from '@gentleduck/registry-ui/button'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@gentleduck/registry-ui/item'
import { ChevronRightIcon, ClipboardListIcon } from 'lucide-react'

export default function Item12() {
  return (
    <DirectionProvider dir="rtl">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>ملاحظات الاجتماع الأسبوعي</ItemTitle>
            <ItemDescription>راجع المهام المتفق عليها في الاجتماع الأخير قبل يوم الخميس.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              عرض
            </Button>
          </ItemActions>
        </Item>
        <Item asChild size="sm" variant="outline">
          <a href="#tasks">
            <ItemMedia>
              <ClipboardListIcon aria-hidden="true" className="size-5" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>لديك 3 مهام جديدة في هذه الدورة.</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon aria-hidden="true" className="size-4 rtl:rotate-180" />
            </ItemActions>
          </a>
        </Item>
      </div>
    </DirectionProvider>
  )
}
