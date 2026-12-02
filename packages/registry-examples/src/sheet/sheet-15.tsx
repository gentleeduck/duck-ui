import { Button } from '@gentleduck/registry-ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@gentleduck/registry-ui/sheet'

export default function Sheet15() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open a light-backdrop sheet</Button>
      </SheetTrigger>
      <SheetContent overlayClassName="bg-background/40">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>The page stays visible behind a lighter backdrop.</SheetDescription>
        </SheetHeader>
        <SheetClose asChild>
          <Button className="mt-auto">Apply filters</Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}
