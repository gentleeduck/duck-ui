'use client'
import { Card, CardContent } from '@gentleduck/registry-ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@gentleduck/registry-ui/carousel'

export default function Carousel2() {
  return (
    <Carousel
      aria-label="Carousel showing three items"
      className="w-full max-w-sm"
      opts={{
        align: 'start',
      }}>
      <CarouselContent>
        {[1, 2, 3, 4, 5].map((slide) => (
          <CarouselItem className="md:basis-1/2 lg:basis-1/3" key={slide}>
            <div className="p-1">
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-6">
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
