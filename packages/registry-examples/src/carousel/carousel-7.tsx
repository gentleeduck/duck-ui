'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Card, CardContent } from '@gentleduck/registry-ui/card'
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@gentleduck/registry-ui/carousel'
import Autoplay from 'embla-carousel-autoplay'
import { Pause, Play } from 'lucide-react'
import * as React from 'react'

// Under Reduce motion the slides wait for the play button.
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

export default function Carousel7() {
  const [plugin] = React.useState(() =>
    Autoplay({ delay: 2000, playOnInit: !prefersReducedMotion(), stopOnInteraction: true, stopOnMouseEnter: true }),
  )
  const [api, setApi] = React.useState<CarouselApi>()
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    if (!api) return
    const sync = () => setPlaying(plugin.isPlaying())
    sync()
    api.on('autoplay:play', sync).on('autoplay:stop', sync)
    return () => {
      api.off('autoplay:play', sync).off('autoplay:stop', sync)
    }
  }, [api, plugin])

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <Carousel aria-label="Autoplay carousel" className="w-full" plugins={[plugin]} setApi={setApi}>
        <CarouselContent>
          {[1, 2, 3, 4, 5].map((slide) => (
            <CarouselItem key={slide}>
              <div className="p-1">
                <Card>
                  <CardContent className="flex aspect-square items-center justify-center p-6">
                    <span className="font-semibold text-4xl">{slide}</span>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <Button onClick={() => (playing ? plugin.stop() : plugin.play())} size="sm" variant="outline">
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        {playing ? 'Pause' : 'Play'}
      </Button>
    </div>
  )
}
