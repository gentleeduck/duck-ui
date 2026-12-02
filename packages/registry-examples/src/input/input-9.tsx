import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Input } from '@gentleduck/registry-ui/input'

export default function Input9() {
  return (
    <DirectionProvider dir="rtl">
      <Input
        autoComplete="email"
        aria-label="البريد الإلكتروني"
        className="max-w-xs"
        placeholder="البريد الإلكتروني"
        type="email"
      />
    </DirectionProvider>
  )
}
