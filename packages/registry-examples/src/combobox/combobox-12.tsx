'use client'

import { Combobox, ComboboxItem } from '@gentleduck/registry-ui/combobox'
import * as React from 'react'

const regions = [
  { label: 'Frankfurt', value: 'fra1' },
  { label: 'Washington, D.C.', value: 'iad1' },
  { label: 'Tokyo', value: 'hnd1' },
]

export default function Combobox12() {
  const [last, setLast] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col items-center gap-2">
      <Combobox
        commandEmpty="No region found."
        commandInput={{ placeholder: 'Search regions…' }}
        commandTriggerPlaceholder="Select a region…"
        items={regions}
        popoverTrigger={{ 'aria-label': 'Region', className: 'min-w-57.5' }}>
        {(items) => items.map((item) => <ComboboxItem item={item} key={item.value} onSelect={setLast} />)}
      </Combobox>
      <p className="text-muted-foreground text-sm">Last picked: {last ?? 'none yet'}</p>
    </div>
  )
}
