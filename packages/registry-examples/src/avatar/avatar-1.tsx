import { Avatar, AvatarFallback, AvatarImage } from '@gentleduck/registry-ui/avatar'

export default function Avatar1() {
  return (
    <Avatar>
      <AvatarImage alt="wildduck" src="https://github.com/wildduck2.png" />
      <AvatarFallback>WD</AvatarFallback>
    </Avatar>
  )
}
