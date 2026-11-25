import * as React from 'react'
import { primitiveElement } from '../primitive-elements/primitive-element'
import type { Primitive } from '../primitive-elements/primitive-elements'
import { useAvatarContext } from './avatar'
import type { IAvatar } from './avatar.types'

const FALLBACK_NAME = 'AvatarFallback'

type AvatarFallbackElement = React.ComponentRef<typeof Primitive.span>

const AvatarFallback = React.forwardRef<AvatarFallbackElement, IAvatar.IFallbackProps>(
  (props: IAvatar.IScoped<IAvatar.IFallbackProps>, forwardedRef) => {
    const { __scopeAvatar, asChild, delayMs, ...fallbackProps } = props
    const context = useAvatarContext(FALLBACK_NAME, __scopeAvatar)
    const loaded = context.imageLoadingStatus === 'loaded'
    // A delay of 0 shows the fallback in the first render, where waiting a timer for it would draw a blank frame.
    const [canRender, setCanRender] = React.useState(delayMs === undefined || delayMs <= 0)

    // A photo that showed sets the wait again, so the next one that loads fast never flashes the fallback either.
    React.useEffect(() => {
      if (delayMs === undefined) return
      if (loaded) return setCanRender(delayMs <= 0)
      const timerId = window.setTimeout(() => setCanRender(true), delayMs)
      return () => window.clearTimeout(timerId)
    }, [delayMs, loaded])

    if (!canRender || loaded) return null
    const Element = primitiveElement('span', asChild)
    return <Element data-slot="avatar-fallback" {...fallbackProps} ref={forwardedRef} />
  },
)

AvatarFallback.displayName = FALLBACK_NAME

export { AvatarFallback }
