import * as React from 'react'
import { createContextScope } from '../libs/create-context'
import { primitiveElement } from '../primitive-elements/primitive-element'
import type { Primitive } from '../primitive-elements/primitive-elements'
import type { IAvatar } from './avatar.types'

const AVATAR_NAME = 'Avatar'

const [createAvatarContext, createAvatarScope] = createContextScope(AVATAR_NAME)

const [, useAvatarContext, avatarContext] = createAvatarContext<IAvatar.IContext>(AVATAR_NAME)

type AvatarElement = React.ComponentRef<typeof Primitive.span>

const Avatar = React.forwardRef<AvatarElement, IAvatar.IProps>(
  (props: IAvatar.IScoped<IAvatar.IProps>, forwardedRef) => {
    const { __scopeAvatar, asChild, ...avatarProps } = props
    const [imageLoadingStatus, setImageLoadingStatus] = React.useState<IAvatar.ImageLoadingStatus>('idle')
    const imageCountRef = React.useRef(0)
    const value = React.useMemo(
      () => ({ imageLoadingStatus, onImageLoadingStatusChange: setImageLoadingStatus, imageCountRef }),
      [imageLoadingStatus],
    )
    // Provided here rather than through the scope's Provider, which would add a component to every avatar.
    const Context = avatarContext(__scopeAvatar)
    const Element = primitiveElement('span', asChild)
    return (
      <Context.Provider value={value}>
        <Element data-slot="avatar" {...avatarProps} ref={forwardedRef} />
      </Context.Provider>
    )
  },
)

Avatar.displayName = AVATAR_NAME

export { Avatar, createAvatarScope, useAvatarContext }
