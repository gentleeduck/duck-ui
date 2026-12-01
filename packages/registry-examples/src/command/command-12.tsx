'use client'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@gentleduck/registry-ui/command'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from 'lucide-react'

export default function Command12() {
  return (
    <DirectionProvider dir="rtl">
      <Command className="h-fit w-80 border">
        <CommandInput placeholder="اكتب أمرًا أو ابحث…" />
        <CommandList>
          <CommandEmpty>لا توجد نتائج.</CommandEmpty>
          <CommandGroup heading="اقتراحات">
            <CommandItem>
              <Calendar aria-hidden="true" />
              <span>التقويم</span>
            </CommandItem>
            <CommandItem>
              <Smile aria-hidden="true" />
              <span>البحث عن رموز تعبيرية</span>
            </CommandItem>
            <CommandItem disabled>
              <Calculator aria-hidden="true" />
              <span>الآلة الحاسبة</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="الإعدادات">
            <CommandItem>
              <User aria-hidden="true" />
              <span>الملف الشخصي</span>
              <CommandShortcut keys="mod+p" />
            </CommandItem>
            <CommandItem>
              <CreditCard aria-hidden="true" />
              <span>الفوترة</span>
              <CommandShortcut keys="mod+b" />
            </CommandItem>
            <CommandItem>
              <Settings aria-hidden="true" />
              <span>الإعدادات</span>
              <CommandShortcut keys="mod+s" />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </DirectionProvider>
  )
}
