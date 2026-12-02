'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'

export default function Sonner2() {
  return (
    <Button
      onClick={() =>
        toast('Your session expires in 5 minutes', {
          action: {
            label: 'Stay signed in',
            onClick: () => toast.success('Session extended'),
          },
          className: 'gap-3',
          description: 'Save your work to keep it.',
          icon: <ShieldAlert aria-hidden="true" />,
        })
      }
      variant="outline">
      Show Toast
    </Button>
  )
}
