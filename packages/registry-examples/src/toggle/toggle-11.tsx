import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Toggle } from '@gentleduck/registry-ui/toggle'
import { Bookmark } from 'lucide-react'

export default function Toggle11() {
  return (
    <DirectionProvider dir="rtl">
      <Toggle variant="outline">
        <Bookmark aria-hidden="true" />
        إشارة مرجعية
      </Toggle>
    </DirectionProvider>
  )
}
