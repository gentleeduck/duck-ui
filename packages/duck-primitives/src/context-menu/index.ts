export { MenuHighlight as ContextMenuHighlight } from '../menu/highlight'
export { ContextMenuArrow } from './arrow'
export { ContextMenuCheckboxItem } from './checkbox-item'
export { ContextMenuContent } from './content'
export { ContextMenu, createContextMenuScope } from './context-menu'
export type { IContextMenu } from './context-menu.types'
export { ContextMenuGroup } from './group'
export { ContextMenuItem } from './item'
export { ContextMenuItemIndicator } from './item-indicator'
export { ContextMenuLabel } from './label'
export { ContextMenuPortal } from './portal'
export { ContextMenuRadioGroup } from './radio-group'
export { ContextMenuRadioItem } from './radio-item'
export { ContextMenuSeparator } from './separator'
export { ContextMenuSub } from './sub'
export { ContextMenuSubContent } from './sub-content'
export { ContextMenuSubTrigger } from './sub-trigger'
export { ContextMenuTrigger } from './trigger'

import { MenuHighlight } from '../menu/highlight'
import { ContextMenuArrow } from './arrow'
import { ContextMenuCheckboxItem } from './checkbox-item'
import { ContextMenuContent } from './content'
import { ContextMenu } from './context-menu'
import { ContextMenuGroup } from './group'
import { ContextMenuItem } from './item'
import { ContextMenuItemIndicator } from './item-indicator'
import { ContextMenuLabel } from './label'
import { ContextMenuPortal } from './portal'
import { ContextMenuRadioGroup } from './radio-group'
import { ContextMenuRadioItem } from './radio-item'
import { ContextMenuSeparator } from './separator'
import { ContextMenuSub } from './sub'
import { ContextMenuSubContent } from './sub-content'
import { ContextMenuSubTrigger } from './sub-trigger'
import { ContextMenuTrigger } from './trigger'

const Root = ContextMenu
const Trigger = ContextMenuTrigger
const Portal = ContextMenuPortal
const Content = ContextMenuContent
const Group = ContextMenuGroup
const Highlight = MenuHighlight
const Label = ContextMenuLabel
const Item = ContextMenuItem
const CheckboxItem = ContextMenuCheckboxItem
const RadioGroup = ContextMenuRadioGroup
const RadioItem = ContextMenuRadioItem
const ItemIndicator = ContextMenuItemIndicator
const Separator = ContextMenuSeparator
const Arrow = ContextMenuArrow
const Sub = ContextMenuSub
const SubTrigger = ContextMenuSubTrigger
const SubContent = ContextMenuSubContent

export {
  Arrow,
  CheckboxItem,
  Content,
  Group,
  Highlight,
  Item,
  ItemIndicator,
  Label,
  Portal,
  RadioGroup,
  RadioItem,
  Root,
  Separator,
  Sub,
  SubContent,
  SubTrigger,
  Trigger,
}
