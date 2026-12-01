'use client'
import { Card, CardContent } from '@gentleduck/registry-ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@gentleduck/registry-ui/carousel'

export default function Carousel3() {
  return (
    <Carousel aria-label="Carousel with spacing" className="w-full max-w-sm">
      <CarouselContent className="-ms-1">
        {[1, 2, 3, 4, 5].map((slide) => (
          <CarouselItem className="ps-1 md:basis-1/2 lg:basis-1/3" key={slide}>
            <div className="p-1">
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-6">
                  <span className="font-semibold text-2xl">{slide}</span>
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
