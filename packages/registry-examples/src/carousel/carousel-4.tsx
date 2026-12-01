'use client'
import { Card, CardContent } from '@gentleduck/registry-ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@gentleduck/registry-ui/carousel'

export default function Carousel4() {
  return (
    <Carousel
      aria-label="Vertical carousel"
      className="w-full max-w-xs"
      opts={{
        align: 'start',
      }}
      orientation="vertical">
      <CarouselContent className="-mt-1 h-50">
        {[1, 2, 3, 4, 5].map((slide) => (
          <CarouselItem className="pt-1 md:basis-1/2" key={slide}>
            <div className="p-1">
              <Card>
                <CardContent className="flex items-center justify-center p-6">
                  <span className="font-semibold text-3xl">{slide}</span>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
