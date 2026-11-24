import * as React from 'react'
import { useId } from '../hooks/use-id'
import { primitiveElement } from '../primitive-elements/primitive-element'
import { createAccordionContext, useAccordionContext } from './accordion'
import type { IAccordion } from './accordion.types'

const ITEM_NAME = 'AccordionItem'

const [, useAccordionItemContext, accordionItemContext] = createAccordionContext<IAccordion.IItemContext>(ITEM_NAME)

const AccordionItem = React.forwardRef<HTMLDivElement, IAccordion.IItemProps>(
  (props: IAccordion.IScoped<IAccordion.IItemProps>, forwardedRef) => {
    const {
      __scopeAccordion,
      asChild,
      value: valueProp,
      disabled: disabledProp = false,
      onOpenChange,
      ...itemProps
    } = props
    const context = useAccordionContext(ITEM_NAME, __scopeAccordion)
    const disabled = context.disabled || disabledProp
    const generatedValue = useId()
    const generatedTriggerId = useId()
    const generatedContentId = useId()
    const [ownTriggerId, onTriggerIdChange] = React.useState<string>()
    const [ownContentId, onContentIdChange] = React.useState<string>()
    const triggerId = ownTriggerId || generatedTriggerId
    const contentId = ownContentId || generatedContentId
    const value = valueProp ?? generatedValue
    const open = context.openItems.includes(value)
    const { collapsible, onItemOpenChange } = context
    const onOpenToggle = React.useCallback(() => {
      if (open && !collapsible) return
      onItemOpenChange(value)
      onOpenChange?.(!open)
    }, [open, collapsible, onItemOpenChange, value, onOpenChange])
    const itemValue = React.useMemo(
      () => ({ value, open, disabled, triggerId, contentId, onOpenToggle, onTriggerIdChange, onContentIdChange }),
      [value, open, disabled, triggerId, contentId, onOpenToggle],
    )
    // Provided here rather than through the scope's Provider, which would add a component to every item.
    const Context = accordionItemContext(__scopeAccordion)
    const Element = primitiveElement('div', asChild)

    return (
      <Context.Provider value={itemValue}>
        <Element
          data-slot="accordion-item"
          data-state={open ? 'open' : 'closed'}
          data-disabled={disabled ? '' : undefined}
          data-value={value}
          data-orientation={context.orientation}
          {...itemProps}
          ref={forwardedRef}
        />
      </Context.Provider>
    )
  },
)

AccordionItem.displayName = ITEM_NAME

export { AccordionItem, useAccordionItemContext }
