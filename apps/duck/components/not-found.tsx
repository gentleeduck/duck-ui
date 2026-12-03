import { Button } from '@gentleduck/registry-ui/button'
import { Link } from '~/components/link'

export function NotFound() {
  return (
    <div className="container flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="font-mono text-muted-foreground text-sm">404</p>
      <h1 className="font-semibold text-2xl tracking-tight">This page does not exist</h1>
      <p className="max-w-md text-muted-foreground">
        It may have moved when its package changed. The docs index lists every page.
      </p>
      <Button asChild variant="outline">
        <Link href="/www/introduction">Go to the docs</Link>
      </Button>
    </div>
  )
}
