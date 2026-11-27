'use client'

import { cn } from '@gentleduck/libs/cn'
import { Check, ChevronsUpDown, Minus } from 'lucide-react'
import React from 'react'
import { MotionBadge } from '../badge'
import { MotionButton } from '../button'
import { Command, CommandEmpty, CommandInput, CommandList, MotionCommandItem } from '../command'
import { MotionPopover, MotionPopoverContent, PopoverTrigger } from '../popover'
import { MotionSeparator } from '../separator'
import { COMBOBOX_BADGE_CLASSNAME, COMBOBOX_MAX_SELECTION_BADGES } from './combobox.constants'
import { ComboboxContext, useCombobox, useComboboxItem } from './combobox.hooks'
import type { IComboboxItemProps, IComboboxItemType, IComboboxProps } from './combobox.types'

const MotionCombobox = React.forwardRef<HTMLButtonElement, IComboboxProps>((props, ref) => {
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
      <MotionPopover {...props.popover} dir={direction} onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          <MotionButton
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
                  {!showsValue && <MotionSeparator orientation="vertical" />}
                  <div className="flex gap-1">
                    {labels.length > COMBOBOX_MAX_SELECTION_BADGES ? (
                      <MotionBadge className={COMBOBOX_BADGE_CLASSNAME} variant="secondary">
                        {selectedText(labels.length)}
                      </MotionBadge>
                    ) : (
                      labels.map((label) => (
                        <MotionBadge className={COMBOBOX_BADGE_CLASSNAME} key={label} variant="secondary">
                          {label}
                        </MotionBadge>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <span className="truncate">{labels[0]}</span>
              ))}
            {showsValue && <ChevronsUpDown aria-hidden="true" className="ms-auto opacity-50" />}
          </MotionButton>
        </PopoverTrigger>
        <MotionPopoverContent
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
        </MotionPopoverContent>
      </MotionPopover>
    </ComboboxContext.Provider>
  )
})
MotionCombobox.displayName = 'MotionCombobox'

const MotionComboboxItem = React.forwardRef<
  React.ComponentRef<typeof MotionCommandItem>,
  IComboboxItemProps<IComboboxItemType> & { index?: number }
>(({ item, onSelect, checked, index = 0, ...props }, ref) => {
  const state = useComboboxItem({ checked, item, onSelect })
  return (
    <MotionCommandItem
      ref={ref}
      index={index}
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
    </MotionCommandItem>
  )
})
MotionComboboxItem.displayName = 'MotionComboboxItem'

export { MotionCombobox, MotionComboboxItem }
