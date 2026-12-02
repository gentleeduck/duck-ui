'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import { ArrowDownWideNarrow } from 'lucide-react'

export default function Select27() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="flex items-center gap-2">
        <Select defaultValue="updated">
          <SelectTrigger aria-label="Sort by" className="h-8 min-w-0 gap-2 px-2.5 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updated">Last updated</SelectItem>
            <SelectItem value="created">Date created</SelectItem>
            <SelectItem value="name">Name</SelectItem>
          </SelectContent>
        </Select>
        <Button aria-label="Reverse the order" size="icon-sm" variant="outline">
          <ArrowDownWideNarrow aria-hidden="true" />
        </Button>
      </div>

      <Select defaultValue="incidents">
        <SelectTrigger aria-label="Channel" className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="w-72">
          <SelectItem value="incidents">#operations-and-incident-response</SelectItem>
          <SelectItem value="design">#design-reviews</SelectItem>
          <SelectItem value="general">#general</SelectItem>
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger aria-label="Region" className="w-full">
          <SelectValue placeholder="Choose a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="eu-west">Europe (Ireland)</SelectItem>
          <SelectItem value="eu-central">Europe (Frankfurt)</SelectItem>
          <SelectItem value="us-east">US East (Virginia)</SelectItem>
          <SelectItem value="ap-south">Asia Pacific (Mumbai)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
