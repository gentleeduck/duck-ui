import { Button } from '@gentleduck/registry-ui/button'
import { Trash2 } from 'lucide-react'
import * as React from 'react'

const SIZES = ['Small', 'Medium', 'Large']

export default function Button26() {
  const [sizes, setSizes] = React.useState(SIZES)

  function remove(size: string, event: React.MouseEvent<HTMLButtonElement>) {
    // The pressed button leaves with its row, so focus moves to the next row's button first.
    const row = event.currentTarget.closest('li')
    const neighbour = row?.nextElementSibling ?? row?.previousElementSibling
    neighbour?.querySelector('button')?.focus()
    setSizes((current) => current.filter((item) => item !== size))
  }

  return (
    <ul className="w-64 divide-y rounded-md border text-sm">
      {sizes.map((size) => (
        <li className="flex items-center justify-between py-1 ps-4 pe-1" key={size}>
          {size}
          <Button
            aria-label={`Remove ${size}`}
            onClick={(event) => remove(size, event)}
            size="icon-sm"
            variant="destructiveGhost">
            <Trash2 aria-hidden="true" />
          </Button>
        </li>
      ))}
      {sizes.length === 0 ? (
        <li className="flex items-center justify-between py-1 ps-4 pe-1 text-muted-foreground">
          No sizes left
          <Button onClick={() => setSizes(SIZES)} ref={(node) => node?.focus()} size="sm" variant="ghost">
            Restore
          </Button>
        </li>
      ) : null}
    </ul>
  )
}
