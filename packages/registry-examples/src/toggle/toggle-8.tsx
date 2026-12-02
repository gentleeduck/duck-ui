import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Volume2, VolumeX } from 'lucide-react'

export default function Toggle8() {
  return (
    <Toggle aria-label="Mute" variant="outline">
      {(pressed) => (pressed ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />)}
    </Toggle>
  )
}
