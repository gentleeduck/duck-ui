import * as React from 'react'
import { createPortal } from 'react-dom'
import { useComposedRefs } from '../libs/compose-ref'
import { Primitive } from '../primitive-elements'
import { useCommandContext, useCommandListContext, useStatusHost } from './command'
import type { ICommand } from './command.types'

const EMPTY_NAME = 'CommandEmpty'

type CommandEmptyElement = React.ComponentRef<typeof Primitive.div>

export const CommandEmpty = React.forwardRef<CommandEmptyElement, ICommand.IEmptyProps>(
  (props: ICommand.IScoped<ICommand.IEmptyProps>, forwardedRef) => {
    const { __scopeCommand, ...emptyProps } = props
    const { store } = useCommandContext(EMPTY_NAME, __scopeCommand)
    const listContext = useCommandListContext(EMPTY_NAME, __scopeCommand)
    // It renders once its place beside the list exists, after the list has counted what matches.
    const showWhenNothingMatches = React.useCallback(
      (node: HTMLDivElement | null) => {
        if (node) node.hidden = store.get().count > 0
      },
      [store],
    )
    const composedRef = useComposedRefs(forwardedRef, listContext.emptyRef, showWhenNothingMatches)
    const host = useStatusHost(listContext.statusHost)

    if (!host) return null
    return createPortal(
      <Primitive.div
        data-slot="command-empty"
        role="status"
        aria-live="polite"
        hidden
        {...emptyProps}
        ref={composedRef}
      />,
      host,
    )
  },
)

CommandEmpty.displayName = EMPTY_NAME
