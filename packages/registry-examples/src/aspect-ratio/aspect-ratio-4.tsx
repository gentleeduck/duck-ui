import { AspectRatio } from '@gentleduck/registry-ui/aspect-ratio'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'

export default function AspectRatio4() {
  return (
    <DirectionProvider dir="rtl">
      <figure className="flex w-full flex-col gap-2">
        <AspectRatio className="rounded-lg bg-muted" ratio={16 / 9}>
          <img
            alt="طريق بين أشجار الخريف الصفراء نحو جبال مكسوة بالثلج"
            className="dark:grayscale"
            src="https://plus.unsplash.com/premium_photo-1672116453000-c31b150f48ef?q=80&w=1170&auto=format&fit=crop"
          />
        </AspectRatio>
        <figcaption className="text-muted-foreground text-sm">طريق جبلي في الخريف</figcaption>
      </figure>
    </DirectionProvider>
  )
}
