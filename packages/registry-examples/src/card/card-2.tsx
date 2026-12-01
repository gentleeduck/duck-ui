import { cn } from '@gentleduck/libs/cn'
import { Button } from '@gentleduck/registry-ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@gentleduck/registry-ui/card'
import { Switch } from '@gentleduck/registry-ui/switch'
import { BellRing, Check, Undo2 } from 'lucide-react'
import * as React from 'react'

const notifications = [
  {
    description: '1 hour ago',
    title: 'Your call has been confirmed.',
  },
  {
    description: '1 hour ago',
    title: 'You have a new message!',
  },
  {
    description: '2 hours ago',
    title: 'Your subscription is expiring soon!',
  },
]

export default function Card2() {
  const [unread, setUnread] = React.useState(true)

  return (
    <Card className="w-95">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          {unread ? `You have ${notifications.length} unread messages.` : 'You are all caught up.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-4 rounded-md border p-4">
          <BellRing aria-hidden="true" />
          <div className="flex-1 space-y-1">
            <p className="font-medium text-sm leading-none">Push Notifications</p>
            <p className="text-muted-foreground text-sm">Send notifications to device.</p>
          </div>
          <Switch aria-label="Push notifications" />
        </div>
        <ul className="grid gap-4">
          {notifications.map((notification) => (
            <li className="flex items-start gap-4" key={notification.title}>
              <span className={cn('mt-1 size-2 shrink-0 rounded-full bg-sky-500', !unread && 'invisible')} />
              <div className="space-y-1">
                <p className="font-medium text-sm leading-none">{notification.title}</p>
                <p className="text-muted-foreground text-sm">{notification.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={() => setUnread(!unread)}>
          {unread ? <Check aria-hidden="true" /> : <Undo2 aria-hidden="true" />}
          {unread ? 'Mark all as read' : 'Mark all as unread'}
        </Button>
      </CardFooter>
    </Card>
  )
}
