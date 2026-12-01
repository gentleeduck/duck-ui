import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@gentleduck/registry-ui/avatar'

const team = [
  { alt: 'wildduck', fallback: 'WD', id: 'wildduck', src: 'https://avatars.githubusercontent.com/u/108896341?v=4' },
  { alt: 'Ada Lovelace', id: 'ada' },
  { alt: 'Grace Hopper', id: 'grace' },
  { alt: 'Alan Turing', id: 'alan' },
  { alt: 'Katherine Johnson', id: 'katherine' },
]

export default function Avatar2() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-12">
      <Avatar>
        <AvatarImage alt="A photo that is gone" src="/avatars/missing.png" />
        <AvatarFallback delayMs={600}>NF</AvatarFallback>
      </Avatar>
      <AvatarGroup imgs={team} maxVisible={3} />
    </div>
  )
}
