'use client'

import { Combobox, ComboboxGroup, ComboboxItem } from '@gentleduck/registry-ui/combobox'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'

const options = [
  { label: 'صفحة هبوط', value: 'landing' },
  { label: 'لوحة تحكم', value: 'dashboard' },
  { label: 'متجر إلكتروني', value: 'ecommerce' },
  { label: 'مدونة', value: 'blog' },
  { label: 'معرض أعمال', value: 'portfolio' },
  { label: 'نظام حجوزات', value: 'booking' },
]

export default function Combobox11() {
  return (
    <DirectionProvider dir="rtl">
      <Combobox
        commandEmpty="لم يتم العثور على نتائج."
        commandInput={{ placeholder: 'ابحث عن نوع المشروع…' }}
        commandTriggerPlaceholder="اختر أنواع المشروع…"
        defaultValue={['landing', 'dashboard', 'blog']}
        items={options}
        popoverContent={{ className: 'w-60' }}
        popoverTrigger={{ 'aria-label': 'أنواع المشروع', className: 'w-60 justify-between' }}
        selectedText={(count) => `+${count} محدد`}
        type="multiple">
        {(items) => (
          <ComboboxGroup heading="أنواع المشروع">
            {items.map((item) => (
              <ComboboxItem item={item} key={item.value} />
            ))}
          </ComboboxGroup>
        )}
      </Combobox>
    </DirectionProvider>
  )
}
