'use client'

import { MotionScrollArea } from '@gentleduck/registry-ui/scroll-area'
import { Separator } from '@gentleduck/registry-ui/separator'

const tags = Array.from({ length: 50 }).map((_, i, a) => `v1.2.0-beta.${a.length - i}`)

export default function ScrollArea8() {
  return (
    <MotionScrollArea className="h-72 w-48 rounded-md border">
      <div className="p-4">
        <p className="mb-4 font-medium text-sm leading-none">Tags</p>
        {tags.map((tag) => (
          <div key={tag}>
            <div className="text-sm">{tag}</div>
            <Separator className="my-2" />
          </div>
        ))}
      </div>
    </MotionScrollArea>
  )
}
