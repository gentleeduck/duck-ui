'use client'

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@gentleduck/registry-ui/context-menu'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import * as React from 'react'

export default function ContextMenu7() {
  const [showBookmarks, setShowBookmarks] = React.useState(true)
  const [showFullUrls, setShowFullUrls] = React.useState(false)
  const [person, setPerson] = React.useState('ahmad')

  return (
    <DirectionProvider dir="rtl">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-37.5 w-75 items-center justify-center rounded-md border border-dashed text-sm">
          انقر بزر الفأرة الأيمن هنا
        </ContextMenuTrigger>
        <ContextMenuContent className="min-w-64">
          <ContextMenuItem>
            رجوع
            <ContextMenuShortcut keys="mod+[" />
          </ContextMenuItem>
          <ContextMenuItem disabled>
            تقدّم
            <ContextMenuShortcut keys="mod+]" />
          </ContextMenuItem>
          <ContextMenuItem>
            إعادة التحميل
            <ContextMenuShortcut keys="mod+r" />
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>مزيد من الأدوات</ContextMenuSubTrigger>
            <ContextMenuSubContent className="min-w-48">
              <ContextMenuItem>
                حفظ الصفحة باسم…
                <ContextMenuShortcut keys="mod+shift+s" />
              </ContextMenuItem>
              <ContextMenuItem>إنشاء اختصار…</ContextMenuItem>
              <ContextMenuItem>تسمية النافذة…</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>أدوات المطوّرين</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={showBookmarks} onCheckedChange={setShowBookmarks}>
            إظهار شريط الإشارات
            <ContextMenuShortcut keys="mod+shift+b" />
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={showFullUrls} onCheckedChange={setShowFullUrls}>
            إظهار الروابط كاملة
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
            <ContextMenuLabel>الأشخاص</ContextMenuLabel>
            <ContextMenuRadioItem value="ahmad">أحمد خالد</ContextMenuRadioItem>
            <ContextMenuRadioItem value="sara">سارة محمد</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      </ContextMenu>
    </DirectionProvider>
  )
}
