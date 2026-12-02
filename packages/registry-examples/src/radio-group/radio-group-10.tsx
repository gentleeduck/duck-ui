import { MotionRadioGroup, MotionRadioGroupItem } from '@gentleduck/registry-ui/radio-group'
import { Check, X } from 'lucide-react'

export default function RadioGroup10() {
  return (
    <MotionRadioGroup aria-label="Attending" defaultValue="yes">
      <MotionRadioGroupItem
        checkedIndicator={<Check aria-hidden="true" />}
        indicator={<X aria-hidden="true" />}
        value="yes">
        Yes, I'll be there
      </MotionRadioGroupItem>
      <MotionRadioGroupItem
        checkedIndicator={<Check aria-hidden="true" />}
        indicator={<X aria-hidden="true" />}
        value="no">
        No, I can't make it
      </MotionRadioGroupItem>
    </MotionRadioGroup>
  )
}
