'use client'

import { Label } from '@gentleduck/registry-ui/label'
import { Switch } from '@gentleduck/registry-ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@gentleduck/registry-ui/tabs'
import * as React from 'react'

const SECTIONS = [
  { label: 'Overview', text: 'Visitors, sales and refunds over the last 30 days.', value: 'overview' },
  { label: 'Analytics', text: 'Where visitors came from and which pages kept them.', value: 'analytics' },
  { label: 'Reports', text: 'Three reports were exported this week.', value: 'reports' },
  { label: 'Notifications', text: 'An email goes out when a report finishes.', value: 'notifications' },
]

export default function Tabs10() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="tabs-10-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="tabs-10-highlight">Sliding highlight</Label>
      </div>
      <Tabs className="flex flex-col items-center" defaultValue="overview">
        <TabsList highlight={highlight}>
          {SECTIONS.map(({ label, value }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SECTIONS.map(({ text, value }) => (
          <TabsContent className="text-center text-muted-foreground text-sm" key={value} value={value}>
            {text}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
