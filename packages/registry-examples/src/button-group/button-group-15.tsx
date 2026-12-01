'use client'

import { MotionButton } from '@gentleduck/registry-ui/button'
import { ButtonGroup, MotionButtonGroup } from '@gentleduck/registry-ui/button-group'
import { Input } from '@gentleduck/registry-ui/input'
import { MotionSelect, MotionSelectContent, SelectItem, SelectTrigger } from '@gentleduck/registry-ui/select'
import { ArrowRightIcon } from 'lucide-react'
import * as React from 'react'

const CURRENCIES = [
  { label: 'US Dollar', value: '$' },
  { label: 'Euro', value: '€' },
  { label: 'British Pound', value: '£' },
]

export default function ButtonGroup15() {
  const [currency, setCurrency] = React.useState('$')

  return (
    <MotionButtonGroup>
      <ButtonGroup>
        <MotionSelect onValueChange={setCurrency} value={currency}>
          <SelectTrigger aria-label="Currency" className="w-18 min-w-0 font-mono">
            {currency}
          </SelectTrigger>
          <MotionSelectContent className="min-w-24">
            {CURRENCIES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.value} <span className="text-muted-foreground">{option.label}</span>
              </SelectItem>
            ))}
          </MotionSelectContent>
        </MotionSelect>
        <Input aria-label="Amount" className="w-28" inputMode="decimal" placeholder="10.00" />
      </ButtonGroup>
      <ButtonGroup>
        <MotionButton aria-label="Send" size="icon" variant="outline">
          <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
        </MotionButton>
      </ButtonGroup>
    </MotionButtonGroup>
  )
}
