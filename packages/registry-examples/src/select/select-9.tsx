'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Label } from '@gentleduck/registry-ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'
import * as React from 'react'

const COUNTRIES = new Map([
  ['EG', 'Egypt'],
  ['DE', 'Germany'],
  ['JP', 'Japan'],
])

export default function Select9() {
  const [open, setOpen] = React.useState(false)
  const [saved, setSaved] = React.useState('')

  return (
    <form
      className="grid w-full max-w-xs gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(String(new FormData(event.currentTarget).get('country')))
      }}>
      <div className="grid gap-2">
        <Label htmlFor="select-9-country">Country</Label>
        <div className="flex gap-2">
          <Select autoComplete="country" name="country" onOpenChange={setOpen} open={open} required>
            <SelectTrigger className="flex-1" id="select-9-country">
              <SelectValue placeholder="Select a country" />
            </SelectTrigger>
            <SelectContent>
              {[...COUNTRIES].map(([code, name]) => (
                <SelectItem key={code} value={code}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setOpen(true)} type="button" variant="outline">
            Open list
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        <p className="text-muted-foreground text-sm" role="status">
          {saved && `Saved ${COUNTRIES.get(saved)}`}
        </p>
      </div>
    </form>
  )
}
