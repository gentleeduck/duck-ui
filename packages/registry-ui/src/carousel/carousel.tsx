'use client'

import { cn } from '@gentleduck/libs/cn'
import { useDirection } from '@gentleduck/primitives/direction'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import * as React from 'react'
import { Button } from '../button'
import { toDirection } from '../direction/direction.libs'
import type { CarouselApi, ICarouselContextProps, ICarouselProps } from './carousel.types'

const CarouselContext = React.createContext<ICarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />')
  }

  return context
}

const Carousel = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLDivElement> & ICarouselProps>(
  ({ orientation = 'horizontal', opts, setApi, plugins, className, children, dir, onKeyDown, ...props }, ref) => {
    const direction = useDirection(toDirection(dir))
    const [carouselRef, api] = useEmblaCarousel(
      {
        ...opts,
        axis: orientation === 'horizontal' ? 'x' : 'y',
        // Embla reads `direction` for its scroll math; the `dir` attribute below handles layout.
        direction: opts?.direction ?? direction,
      },
      plugins,
    )
    const [canScrollPrev, setCanScrollPrev] = React.useState(false)
    const [canScrollNext, setCanScrollNext] = React.useState(false)

    // Embla hands its listeners no api while it is inactive, as a reInit for new options does.
    const onSelect = React.useCallback((api: CarouselApi) => {
      if (!api) return
      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
    }, [])

    const scrollPrev = React.useCallback(() => {
      api?.scrollPrev()
    }, [api])

    const scrollNext = React.useCallback(() => {
      api?.scrollNext()
    }, [api])

    // Taken on the way up, so a field or a widget in a slide that uses the arrow keys keeps them.
    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        const target = event.target as HTMLElement
        if (event.defaultPrevented || target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
          return
        }
        const [back, forward] =
          orientation === 'vertical'
            ? ['ArrowUp', 'ArrowDown']
            : direction === 'rtl'
              ? ['ArrowRight', 'ArrowLeft']
              : ['ArrowLeft', 'ArrowRight']
        if (event.key === back) {
          event.preventDefault()
          scrollPrev()
        } else if (event.key === forward) {
          event.preventDefault()
          scrollNext()
        }
      },
      [onKeyDown, orientation, direction, scrollPrev, scrollNext],
    )

    React.useEffect(() => {
      if (!api || !setApi) {
        return
      }

      setApi(api)
    }, [api, setApi])

    React.useEffect(() => {
      if (!api) {
        return
      }

      onSelect(api)
      api.on('reInit', onSelect)
      api.on('select', onSelect)

      return () => {
        api.off('reInit', onSelect)
        api.off('select', onSelect)
      }
    }, [api, onSelect])

    return (
      <CarouselContext.Provider
        value={{
          api: api,
          canScrollNext,
          canScrollPrev,
          carouselRef,
          opts,
          orientation,
          scrollNext,
          scrollPrev,
        }}>
        <section
          aria-label="Carousel"
          aria-roledescription="carousel"
          className={cn('relative', className)}
          data-slot="carousel"
          dir={direction}
          onKeyDown={handleKeyDown}
          ref={ref}
          {...props}>
          {children}
        </section>
      </CarouselContext.Provider>
    )
  },
)
Carousel.displayName = 'Carousel'

const CarouselContent = React.forwardRef<HTMLUListElement, React.HTMLAttributes<HTMLUListElement>>(
  ({ className, ...props }, ref) => {
    const { carouselRef, orientation } = useCarousel()

    return (
      <div className="overflow-hidden" data-slot="carousel-content" ref={carouselRef}>
        <ul
          className={cn('flex', orientation === 'horizontal' ? '-ms-4' : '-mt-4 flex-col', className)}
          ref={ref}
          {...props}
        />
      </div>
    )
  },
)
CarouselContent.displayName = 'CarouselContent'

const CarouselItem = React.forwardRef<HTMLLIElement, React.HTMLAttributes<HTMLLIElement>>(
  ({ className, ...props }, ref) => {
    const { orientation } = useCarousel()

    return (
      <li
        className={cn('min-w-0 shrink-0 grow-0 basis-full', orientation === 'horizontal' ? 'ps-4' : 'pt-4', className)}
        data-slot="carousel-item"
        ref={ref}
        {...props}
        aria-roledescription="slide"
      />
    )
  },
)
CarouselItem.displayName = 'CarouselItem'

const CarouselPrevious = React.forwardRef<
  React.ComponentRef<typeof Button>,
  React.ComponentPropsWithoutRef<typeof Button> & { text?: string }
>(({ className, icon, variant = 'outline', size = 'icon-sm', text = 'Previous Slide', onClick, ...props }, ref) => {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      aria-disabled={canScrollPrev ? undefined : true}
      className={cn(
        'absolute rounded-full',
        orientation === 'horizontal'
          ? 'start-2 top-1/2 -translate-y-1/2 sm:-start-12'
          : 'top-2 left-1/2 -translate-x-1/2 rotate-90 sm:-top-12',
        className,
      )}
      data-slot="carousel-previous"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollPrev()
      }}
      ref={ref}
      size={size}
      variant={variant}
      icon={
        icon === undefined ? (
          <ArrowLeft aria-hidden="true" className={cn('size-4', orientation === 'horizontal' && 'rtl:rotate-180')} />
        ) : (
          icon
        )
      }
      {...props}>
      <span className="sr-only">{text}</span>
    </Button>
  )
})
CarouselPrevious.displayName = 'CarouselPrevious'

const CarouselNext = React.forwardRef<
  React.ComponentRef<typeof Button>,
  React.ComponentPropsWithoutRef<typeof Button> & { text?: string }
>(({ className, icon, variant = 'outline', size = 'icon-sm', text = 'Next Slide', onClick, ...props }, ref) => {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      aria-disabled={canScrollNext ? undefined : true}
      className={cn(
        'absolute rounded-full',
        orientation === 'horizontal'
          ? 'end-2 top-1/2 -translate-y-1/2 sm:-end-12'
          : 'bottom-2 left-1/2 -translate-x-1/2 rotate-90 sm:-bottom-12',
        className,
      )}
      data-slot="carousel-next"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollNext()
      }}
      ref={ref}
      size={size}
      variant={variant}
      icon={
        icon === undefined ? (
          <ArrowRight aria-hidden="true" className={cn('size-4', orientation === 'horizontal' && 'rtl:rotate-180')} />
        ) : (
          icon
        )
      }
      {...props}>
      <span className="sr-only">{text}</span>
    </Button>
  )
})
CarouselNext.displayName = 'CarouselNext'

export { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious }
