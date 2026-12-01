import { AspectRatio } from '@gentleduck/registry-ui/aspect-ratio'
import { Clapperboard } from 'lucide-react'

export default function AspectRatio3() {
  return (
    <AspectRatio
      className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center text-muted-foreground text-sm"
      ratio={16 / 9}>
      <div>
        <Clapperboard aria-hidden="true" className="size-6" />
        The video appears here once it has processed.
      </div>
    </AspectRatio>
  )
}
