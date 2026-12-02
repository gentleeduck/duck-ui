'use client'

import { RadioGroup, RadioGroupItem } from '@gentleduck/registry-ui/radio-group'
import { Check, X } from 'lucide-react'

export default function RadioGroup4() {
  return (
    <RadioGroup aria-label="Attending" defaultValue="yes">
      <RadioGroupItem checkedIndicator={<Check aria-hidden="true" />} indicator={<X aria-hidden="true" />} value="yes">
        Yes, I will be there
      </RadioGroupItem>
      <RadioGroupItem checkedIndicator={<Check aria-hidden="true" />} indicator={<X aria-hidden="true" />} value="no">
        No, I cannot make it
      </RadioGroupItem>
    </RadioGroup>
  )
}
