'use client'

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@gentleduck/registry-ui/avatar'
import * as React from 'react'

const team = [
  { alt: 'wildduck', fallback: 'WD', id: 'wildduck', src: 'https://avatars.githubusercontent.com/u/108896341?v=4' },
  { alt: 'Bruno Díaz', id: 'bruno' },
  { alt: 'Carla Ruiz', id: 'carla' },
  { alt: 'Diego Sanz', id: 'diego' },
  { alt: 'Elena Gil', id: 'elena' },
]

export default function Avatar3() {
  const [status, setStatus] = React.useState('idle')

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar className="size-14">
          <AvatarImage
            alt="wildduck"
            onLoadingStatusChange={setStatus}
            sizes="56px"
            srcSet="https://avatars.githubusercontent.com/u/108896341?v=4&s=56 1x, https://avatars.githubusercontent.com/u/108896341?v=4&s=112 2x"
          />
          <AvatarFallback>WD</AvatarFallback>
        </Avatar>
        <span className="text-muted-foreground text-sm">Picked from srcSet: {status}</span>
      </div>
      <AvatarGroup getOverflowLabel={(count) => `${count} personas más`} imgs={team} maxVisible={3} />
    </div>
  )
}
