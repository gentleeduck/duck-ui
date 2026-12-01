import { Button } from '@gentleduck/registry-ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@gentleduck/registry-ui/dialog'

export default function Dialog15() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open with a blurred backdrop</Button>
      </DialogTrigger>
      <DialogContent overlayClassName="bg-background/60 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle>Share this board</DialogTitle>
          <DialogDescription>Anyone with the link can view it.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
