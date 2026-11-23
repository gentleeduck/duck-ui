import * as React from 'react'
import { useLayoutEffect } from '../hooks/use-layout-effect'
import { Primitive } from '../primitive-elements'
import { useCommandContext } from './command'
import type { ICommand } from './command.types'

type CommandLoadingElement = React.ComponentRef<typeof Primitive.div>

export const CommandLoading = React.forwardRef<CommandLoadingElement, ICommand.ILoadingProps>(
  (props: ICommand.IScoped<ICommand.ILoadingProps>, forwardedRef) => {
    const { __scopeCommand, progress, ...loadingProps } = props
    const { listId } = useCommandContext('CommandLoading', __scopeCommand)
    // A listbox may hold no options only while it says it is busy, so the list says so while results load.
    useLayoutEffect(() => {
      const list = document.getElementById(listId)
      if (!list || list.hasAttribute('aria-busy')) return
      list.setAttribute('aria-busy', 'true')
      return () => list.removeAttribute('aria-busy')
    }, [listId])
    // A progress bar's children are presentational, so its name comes from aria-label alone.
    return (
      <Primitive.div
        data-slot="command-loading"
        role="progressbar"
        aria-label="Loading"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        {...loadingProps}
        ref={forwardedRef}
      />
    )
  },
)

CommandLoading.displayName = 'CommandLoading'
