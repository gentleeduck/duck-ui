'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup } from '@gentleduck/registry-ui/button-group'
import { Input } from '@gentleduck/registry-ui/input'

import { SearchIcon } from 'lucide-react'

export default function ButtonGroup7() {
  return (
    <ButtonGroup>
      <Input aria-label="Search" placeholder="Search…" />
      <Button aria-label="Search" variant="outline" size="icon">
        <SearchIcon aria-hidden="true" />
      </Button>
    </ButtonGroup>
  )
}
