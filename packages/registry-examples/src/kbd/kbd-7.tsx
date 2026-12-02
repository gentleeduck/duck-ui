import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Kbd, KbdGroup } from '@gentleduck/registry-ui/kbd'

export default function Kbd7() {
  return (
    <DirectionProvider dir="rtl">
      <div className="flex flex-col items-center gap-4 text-muted-foreground text-sm">
        <p>
          اضغط{' '}
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <span>+</span>
            <Kbd>S</Kbd>
          </KbdGroup>{' '}
          لحفظ التغييرات.
        </p>
        <p>
          استخدم{' '}
          <Kbd>
            <span aria-hidden="true">⌘</span>
            <span className="sr-only">Command </span>K
          </Kbd>{' '}
          لفتح لوحة الأوامر، و<Kbd>Esc</Kbd> لإغلاقها.
        </p>
      </div>
    </DirectionProvider>
  )
}
