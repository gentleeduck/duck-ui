import { Button } from '@gentleduck/registry-ui/button'
import { ScrollArea } from '@gentleduck/registry-ui/scroll-area'

const releases = Array.from({ length: 20 }, (_, i) => `v1.${20 - i}.0`)

export default function ScrollArea7() {
  return (
    <ScrollArea className="h-56 w-48 rounded-md border" focusable={false}>
      <div className="flex flex-col p-2">
        {releases.map((release) => (
          <Button className="justify-start" key={release} size="sm" variant="ghost">
            {release}
          </Button>
        ))}
      </div>
    </ScrollArea>
  )
}
