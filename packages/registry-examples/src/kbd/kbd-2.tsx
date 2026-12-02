import { Kbd, KbdGroup } from '@gentleduck/registry-ui/kbd'

export default function Kbd2() {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-muted-foreground text-sm">
        Press{' '}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>P</Kbd>
        </KbdGroup>{' '}
        to jump between files.
      </p>
    </div>
  )
}
