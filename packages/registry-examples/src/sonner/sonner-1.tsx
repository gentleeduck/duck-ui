'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { toast } from 'sonner'

export default function Sonner1() {
  return (
    <Button
      onClick={() =>
        toast('Event has been created', {
          action: {
            label: 'Undo',
            onClick: () => toast('Event restored'),
          },
          description: 'Sunday, December 03, 2023 at 9:00 AM',
        })
      }
      variant="outline">
      Show Toast
    </Button>
  )
}
