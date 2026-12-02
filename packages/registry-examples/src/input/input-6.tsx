import { Button } from '@gentleduck/registry-ui/button'
import { Input } from '@gentleduck/registry-ui/input'

export default function Input6() {
  return (
    <div className="flex w-full max-w-sm items-center gap-2">
      <Input autoComplete="email" aria-label="Email" placeholder="Email" type="email" />
      <Button>Subscribe</Button>
    </div>
  )
}
