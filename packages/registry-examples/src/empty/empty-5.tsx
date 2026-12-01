import { Avatar, AvatarFallback, AvatarImage } from '@gentleduck/registry-ui/avatar'
import { Button } from '@gentleduck/registry-ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@gentleduck/registry-ui/empty'
import { PlusIcon } from 'lucide-react'

export default function Empty5() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <div className="flex -space-x-2 *:data-[slot=avatar]:size-12 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale">
            <Avatar>
              <AvatarImage alt="wildduck2" src="https://github.com/wildduck2.png" />
              <AvatarFallback>WD</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage alt="gentleeduck" src="https://github.com/gentleeduck.png" />
              <AvatarFallback>GD</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>SK</AvatarFallback>
            </Avatar>
          </div>
        </EmptyMedia>
        <EmptyTitle>No Collaborators</EmptyTitle>
        <EmptyDescription>Add collaborators to work together on shared documents and tasks.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon aria-hidden="true" />
          Add Collaborator
        </Button>
      </EmptyContent>
    </Empty>
  )
}
