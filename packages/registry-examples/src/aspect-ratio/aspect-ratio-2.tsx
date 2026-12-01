import { AspectRatio } from '@gentleduck/registry-ui/aspect-ratio'

const RATIOS = [
  { label: '1:1', ratio: 1 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '16:9', ratio: 16 / 9 },
]

export default function AspectRatio2() {
  return (
    <div className="grid w-full grid-cols-3 items-start gap-4">
      {RATIOS.map(({ label, ratio }) => (
        <figure className="flex flex-col gap-2" key={label}>
          <AspectRatio className="rounded-lg bg-muted" ratio={ratio}>
            <img
              alt="A road through yellow autumn trees toward snow-capped mountains"
              className="dark:grayscale"
              src="https://plus.unsplash.com/premium_photo-1672116453000-c31b150f48ef?q=80&w=600&auto=format&fit=crop"
            />
          </AspectRatio>
          <figcaption className="text-center text-muted-foreground text-sm">{label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
