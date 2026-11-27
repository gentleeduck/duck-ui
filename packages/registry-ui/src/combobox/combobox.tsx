'use client'

import { cn } from '@gentleduck/libs/cn'
import { Check, ChevronsUpDown, Minus } from 'lucide-react'
import React from 'react'
import { Badge } from '../badge'
import { Button } from '../button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../command'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { Separator } from '../separator'
import { COMBOBOX_BADGE_CLASSNAME, COMBOBOX_MAX_SELECTION_BADGES } from './combobox.constants'
import { ComboboxContext, useCombobox, useComboboxItem } from './combobox.hooks'
import type { IComboboxItemProps, IComboboxItemType, IComboboxProps } from './combobox.types'

const Combobox = React.forwardRef<HTMLButtonElement, IComboboxProps>((props, ref) => {
  const {
    items,
    command,
    commandInput,
    commandEmpty = 'Nothing found.',
    commandTriggerPlaceholder = 'Select item…',
    popoverTrigger,
    popoverContent,
    withSearch = true,
    showSelected = true,
    selectedText = (count: number) => `+${count} Selected`,
    children,
  } = props
  const { context, direction, labels, multiple, open, setOpen, triggerId } = useCombobox(props)
  const showsValue = !popoverTrigger?.children

  return (
    <ComboboxContext.Provider value={context}>
      <Popover {...props.popover} dir={direction} onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            role="combobox"
            {...popoverTrigger}
            className={cn(showsValue && 'min-w-36', popoverTrigger?.className)}
            id={triggerId}
            variant={popoverTrigger?.variant ?? (showsValue ? 'outline' : 'dashed')}>
            {popoverTrigger?.children}
            {showSelected &&
              (labels.length === 0 ? (
                <span className="truncate">{commandTriggerPlaceholder}</span>
              ) : multiple ? (
                <>
                  {!showsValue && <Separator orientation="vertical" />}
                  <div className="flex gap-1">
                    {labels.length > COMBOBOX_MAX_SELECTION_BADGES ? (
                      <Badge className={COMBOBOX_BADGE_CLASSNAME} variant="secondary">
                        {selectedText(labels.length)}
                      </Badge>
                    ) : (
                      labels.map((label) => (
                        <Badge className={COMBOBOX_BADGE_CLASSNAME} key={label} variant="secondary">
                          {label}
                        </Badge>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <span className="truncate">{labels[0]}</span>
              ))}
            {showsValue && <ChevronsUpDown aria-hidden="true" className="ms-auto opacity-50" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          {...popoverContent}
          dir={direction}
          className={cn('w-(--gentleduck-popover-trigger-width) min-w-36 rounded-xl p-0', popoverContent?.className)}>
          <Command {...command}>
            {withSearch && <CommandInput {...commandInput} />}
            <CommandList aria-labelledby={withSearch ? undefined : (popoverContent?.['aria-labelledby'] ?? triggerId)}>
              {commandEmpty && <CommandEmpty>{commandEmpty}</CommandEmpty>}
              {children(items)}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </ComboboxContext.Provider>
  )
})
Combobox.displayName = 'Combobox'

const ComboboxGroup = React.forwardRef<
  React.ComponentRef<typeof CommandGroup>,
  React.ComponentPropsWithoutRef<typeof CommandGroup>
>((props, ref) => <CommandGroup ref={ref} {...props} />)
ComboboxGroup.displayName = 'ComboboxGroup'

const ComboboxItem = React.forwardRef<React.ComponentRef<typeof CommandItem>, IComboboxItemProps<IComboboxItemType>>(
  ({ item, onSelect, checked, ...props }, ref) => {
    const state = useComboboxItem({ checked, item, onSelect })
    return (
      <CommandItem
        ref={ref}
        value={item.value}
        aria-checked={state.checked === 'indeterminate' ? 'mixed' : state.checked}
        {...props}
        className={cn('pe-8', props.className)}
        onSelect={state.select}>
        {item.label}
        <span className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
          {state.checked === 'indeterminate' ? (
            <Minus aria-hidden="true" />
          ) : state.checked ? (
            <Check aria-hidden="true" />
          ) : null}
        </span>
      </CommandItem>
    )
  },
)
ComboboxItem.displayName = 'ComboboxItem'

export { Combobox, ComboboxGroup, ComboboxItem }
