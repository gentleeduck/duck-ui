'use client'

import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@gentleduck/registry-ui/item'
import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import { ChevronRight } from 'lucide-react'
import * as React from 'react'

const settings = [
  { description: 'Your name, photo and bio', slug: 'profile', title: 'Profile' },
  { description: 'What reaches you, and where', slug: 'notifications', title: 'Notifications' },
  { description: 'Plan, invoices and payment method', slug: 'billing', title: 'Billing' },
]

export default function Item14() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="item-14-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="item-14-highlight">Sliding highlight</Label>
      </div>
      <ItemGroup className="w-full" highlight={highlight}>
        {settings.map((setting) => (
          <Item asChild key={setting.slug} size="sm">
            <a href={`#${setting.slug}`}>
              <ItemContent>
                <ItemTitle>{setting.title}</ItemTitle>
                <ItemDescription>{setting.description}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </ItemActions>
            </a>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}
