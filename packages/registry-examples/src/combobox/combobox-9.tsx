'use client'

import { Combobox, ComboboxItem } from '@gentleduck/registry-ui/combobox'
import * as React from 'react'

const sizes = [
  { label: 'Small', value: 's' },
  { label: 'Medium', value: 'm' },
  { label: 'Large', value: 'l' },
]

export default function Combobox9() {
  const [value, setValue] = React.useState('m')
  const [open, setOpen] = React.useState(false)
  const picked = sizes.find((size) => size.value === value)?.label ?? 'nothing'

  return (
    <div className="flex flex-col items-center gap-3">
      <Combobox
        command={{ loop: true }}
        items={sizes}
        onValueChange={setValue}
        popover={{ onOpenChange: setOpen, open }}
        popoverTrigger={{ 'aria-label': 'Size', children: 'Size' }}
        showSelected={false}
        value={value}
        withSearch={false}>
        {(items) => items.map((item) => <ComboboxItem item={item} key={item.value} />)}
      </Combobox>
      <p className="text-muted-foreground text-sm">
        Picked {picked}, popover {open ? 'open' : 'closed'}.
      </p>
    </div>
  )
}
