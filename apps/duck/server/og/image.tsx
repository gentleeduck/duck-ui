import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'

async function loadAssets(): Promise<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[]> {
  const [{ base64Font: regular }, { base64Font: bold }] = await Promise.all([
    import('./jetbrains-mono-400-woff.json').then((mod) => mod.default || mod),
    import('./jetbrains-mono-700-woff.json').then((mod) => mod.default || mod),
  ])

  return [
    {
      data: Buffer.from(regular, 'base64'),
      name: 'JetBrains Mono',
      style: 'normal' as const,
      weight: 400 as const,
    },
    {
      data: Buffer.from(bold, 'base64'),
      name: 'JetBrains Mono',
      style: 'normal' as const,
      weight: 700 as const,
    },
  ]
}

async function loadLogo(): Promise<string> {
  const { base64Logo } = await import('./logo-base64.json').then((mod) => mod.default || mod)
  return base64Logo
}

type Position = { top?: number; right?: number; bottom?: number; left?: number }
type Dot = Position & { size: number; color: string }

const CORNER_DOTS: Dot[] = [
  { top: 12, left: 12, size: 8, color: 'rgba(250,204,21,0.25)' },
  { top: 12, right: 12, size: 8, color: 'rgba(250,204,21,0.18)' },
  { bottom: 12, left: 12, size: 8, color: 'rgba(168,85,247,0.18)' },
  { bottom: 12, right: 12, size: 8, color: 'rgba(168,85,247,0.25)' },
]

const DUCKS: (Position & { opacity: number; size: number })[] = [
  { top: 30, right: 140, opacity: 0.07, size: 28 },
  { top: 80, right: 320, opacity: 0.05, size: 20 },
  { top: 50, right: 500, opacity: 0.04, size: 16 },
  { top: 40, left: 350, opacity: 0.05, size: 22 },
  { top: 180, right: 40, opacity: 0.06, size: 24 },
  { top: 300, right: 80, opacity: 0.08, size: 32 },
  { top: 240, right: 200, opacity: 0.04, size: 18 },
  { top: 320, left: 30, opacity: 0.06, size: 26 },
  { top: 200, left: 40, opacity: 0.04, size: 18 },
  { top: 400, right: 160, opacity: 0.07, size: 30 },
  { top: 140, right: 100, opacity: 0.05, size: 14 },
  { bottom: 30, left: 100, opacity: 0.12, size: 36 },
  { bottom: 50, left: 250, opacity: 0.07, size: 22 },
  { bottom: 25, left: 420, opacity: 0.09, size: 28 },
  { bottom: 60, left: 600, opacity: 0.05, size: 18 },
  { bottom: 30, left: 750, opacity: 0.08, size: 24 },
  { bottom: 45, right: 400, opacity: 0.06, size: 20 },
  { bottom: 25, right: 200, opacity: 0.1, size: 34 },
  { bottom: 55, right: 80, opacity: 0.07, size: 26 },
]

const SPECKS: Dot[] = [
  { top: 120, right: 240, size: 5, color: 'rgba(250,204,21,0.10)' },
  { top: 350, right: 130, size: 4, color: 'rgba(168,85,247,0.12)' },
  { top: 260, left: 70, size: 6, color: 'rgba(250,204,21,0.08)' },
  { bottom: 80, left: 350, size: 5, color: 'rgba(168,85,247,0.10)' },
  { bottom: 70, right: 320, size: 4, color: 'rgba(250,204,21,0.12)' },
  { top: 70, left: 500, size: 4, color: 'rgba(168,85,247,0.08)' },
]

function Speck({ size, color, ...position }: Dot) {
  return (
    <div
      style={{
        display: 'flex',
        ...position,
        background: color,
        borderRadius: Math.ceil(size / 2),
        height: size,
        width: size,
      }}
      tw="absolute"
    />
  )
}

function DuckLogo({ logoSrc, opacity, size }: { logoSrc: string; opacity: number; size: number }) {
  return <img alt="" height={size} src={logoSrc} style={{ opacity }} width={size} />
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get('title')
  const description = searchParams.get('description')
  const section = searchParams.get('section')

  const [fonts, logoSrc] = await Promise.all([loadAssets(), loadLogo()])

  const titleLen = title?.length ?? 0
  const titleSize = titleLen > 40 ? 54 : titleLen > 25 ? 64 : 76

  const svg = await satori(
    <div
      style={{
        display: 'flex',
        background: '#09090b',
        fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      }}
      tw="h-full w-full text-white relative overflow-hidden">
      {/* Decorations layer */}
      <div style={{ display: 'flex' }} tw="absolute inset-0">
        <div
          tw="absolute -top-20 -right-20 rounded-full"
          style={{
            display: 'flex',
            width: 520,
            height: 520,
            background: 'radial-gradient(circle, rgba(250,204,21,0.14) 0%, rgba(250,204,21,0.03) 50%, transparent 70%)',
          }}
        />

        <div
          tw="absolute -bottom-20 -left-20 rounded-full"
          style={{
            display: 'flex',
            width: 420,
            height: 420,
            background: 'radial-gradient(circle, rgba(168,85,247,0.10) 0%, rgba(168,85,247,0.02) 50%, transparent 70%)',
          }}
        />

        <div
          tw="absolute rounded-full"
          style={{
            display: 'flex',
            top: '25%',
            left: '30%',
            width: 500,
            height: 300,
            background: 'radial-gradient(ellipse, rgba(250,204,21,0.03) 0%, transparent 70%)',
          }}
        />

        <div
          tw="absolute inset-y-0 left-16 w-px"
          style={{
            display: 'flex',
            background:
              'linear-gradient(to bottom, transparent, rgba(250,204,21,0.12) 30%, rgba(168,85,247,0.08) 70%, transparent)',
          }}
        />
        <div
          tw="absolute inset-y-0 right-16 w-px"
          style={{
            display: 'flex',
            background:
              'linear-gradient(to bottom, transparent, rgba(168,85,247,0.08) 30%, rgba(250,204,21,0.12) 70%, transparent)',
          }}
        />
        <div
          tw="absolute inset-x-0 top-16 h-px"
          style={{
            display: 'flex',
            background:
              'linear-gradient(to right, transparent, rgba(250,204,21,0.12) 30%, rgba(168,85,247,0.08) 70%, transparent)',
          }}
        />
        <div
          tw="absolute inset-x-0 bottom-16 h-px"
          style={{
            display: 'flex',
            background:
              'linear-gradient(to right, transparent, rgba(168,85,247,0.08) 30%, rgba(250,204,21,0.12) 70%, transparent)',
          }}
        />

        {CORNER_DOTS.map((dot) => (
          <Speck key={JSON.stringify(dot)} {...dot} />
        ))}

        {DUCKS.map(({ opacity, size, ...position }) => (
          <div key={JSON.stringify(position)} style={{ display: 'flex', ...position }} tw="absolute">
            <DuckLogo logoSrc={logoSrc} opacity={opacity} size={size} />
          </div>
        ))}

        {SPECKS.map((dot) => (
          <Speck key={JSON.stringify(dot)} {...dot} />
        ))}
      </div>

      {/* Content layer */}
      <div tw="flex flex-col absolute left-24 right-24 top-24 bottom-24">
        <div tw="flex items-center">
          {/* biome-ignore lint/performance/noImgElement: ImageResponse markup does not support next/image. */}
          <img alt="" height={56} src={logoSrc} width={56} />
          <div tw="flex flex-col ml-4">
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}>
              {section ?? 'gentleduck'}
            </span>
            <span style={{ fontSize: 14 }} tw="text-zinc-500 mt-1">
              gentleduck.org
            </span>
          </div>
        </div>

        <div
          tw="w-full mt-6"
          style={{
            display: 'flex',
            height: 1,
            background:
              'linear-gradient(to right, rgba(250,204,21,0.15), rgba(63,63,70,0.3) 50%, rgba(168,85,247,0.1) 80%, transparent)',
          }}
        />

        <div tw="flex flex-col flex-1 justify-center" style={{ alignItems: 'flex-start' }}>
          <div
            style={{
              fontSize: titleSize,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              lineHeight: 1.1,
              textAlign: 'left',
            }}>
            {title}
          </div>

          {description && (
            <div
              tw="text-zinc-400 mt-4"
              style={{
                fontSize: 24,
                fontWeight: 400,
                lineHeight: 1.5,
                textAlign: 'left',
              }}>
              {description}
            </div>
          )}
        </div>

        <div
          tw="w-full mt-5"
          style={{
            display: 'flex',
            height: 2,
            borderRadius: 2,
            background: 'linear-gradient(to right, rgba(250,204,21,0.5), rgba(168,85,247,0.4) 60%, transparent)',
          }}
        />
      </div>
    </div>,
    { fonts, height: 628, width: 1400 },
  )
  return new Response(new Uint8Array(new Resvg(svg).render().asPng()), {
    // The image is a function of its query alone.
    headers: { 'cache-control': 'public, max-age=31536000, immutable', 'content-type': 'image/png' },
  })
}
