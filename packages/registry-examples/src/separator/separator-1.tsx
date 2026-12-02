import { Separator } from '@gentleduck/registry-ui/separator'

export default function Separator1() {
  return (
    <div>
      <div className="space-y-1">
        <p className="font-medium text-sm leading-none">Duck UI</p>
        <p className="text-muted-foreground text-sm">An open-source UI component library.</p>
      </div>
      <Separator className="my-4" />
      <div className="flex h-5 items-center space-x-4 text-sm">
        <div>Blog</div>
        <Separator orientation="vertical" />
        <div>Docs</div>
        <Separator orientation="vertical" />
        <div>Source</div>
      </div>
    </div>
  )
}
