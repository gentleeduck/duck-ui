'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup } from '@gentleduck/registry-ui/button-group'
import { Input } from '@gentleduck/registry-ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@gentleduck/registry-ui/select'
import { ArrowRightIcon } from 'lucide-react'
import * as React from 'react'

const CURRENCIES = [
  { label: 'US Dollar', value: '$' },
  { label: 'Euro', value: '€' },
  { label: 'British Pound', value: '£' },
]

export default function ButtonGroup11() {
  const [currency, setCurrency] = React.useState('$')

  return (
    <ButtonGroup>
      <ButtonGroup>
        <Select onValueChange={setCurrency} value={currency}>
          <SelectTrigger aria-label="Currency" className="w-18 min-w-0 font-mono">
            {currency}
          </SelectTrigger>
          <SelectContent className="min-w-24">
            {CURRENCIES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.value} <span className="text-muted-foreground">{option.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input aria-label="Amount" className="w-28" inputMode="decimal" placeholder="10.00" />
      </ButtonGroup>
      <ButtonGroup>
        <Button aria-label="Send" size="icon" variant="outline">
          <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  )
}
