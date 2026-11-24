import type * as React from 'react'
import type { IDialog } from '../dialog/dialog.types'
import type { Primitive } from '../primitive-elements'

export namespace IDrawer {
  export type IScoped<TProps> = IDialog.IScoped<TProps>

  /** A physical edge of the screen. */
  export type Side = 'top' | 'bottom' | 'left' | 'right'

  /** An edge, or a side that follows the reading direction: `start` is the left in LTR and the right in RTL. */
  export type Direction = Side | 'start' | 'end'

  /** A share of the screen, such as `0.5`, or a size in pixels, such as `'320px'`. */
  export type SnapPoint = number | string

  export type PointerHandler = (event: React.PointerEvent<HTMLDivElement>) => void

  export interface IProps extends IDialog.IProps {
    /** The edge it slides in from. */
    direction?: Direction
    /** False keeps Escape, an outside press and a drag from closing it; `DrawerClose` and `open` still do. */
    dismissible?: boolean
    /** Only `DrawerHandle` drags it, so the content's own gestures stay free. */
    handleOnly?: boolean
    /** The share of the drawer a slow drag has to cover to close it. */
    closeThreshold?: number
    /** ms after a scroll inside the drawer during which a drag keeps scrolling. */
    scrollLockTimeout?: number
    /** The heights it rests at, smallest first. */
    snapPoints?: SnapPoint[]
    activeSnapPoint?: SnapPoint | null
    setActiveSnapPoint?(snapPoint: SnapPoint | null): void
    /** The snap point from which the overlay shows. The last one unless set. */
    fadeFromIndex?: number
    /** A fast release moves one snap point instead of jumping to the first or last. */
    snapToSequentialPoint?: boolean
    /** Scales the element marked `data-drawer-wrapper` back while it is open. */
    shouldScaleBackground?: boolean
    /** Paints the body `backgroundColor` behind the scaled page. */
    setBackgroundColorOnScale?: boolean
    backgroundColor?: string
    /** Leaves the body's own styles alone. */
    noBodyStyles?: boolean
    /** Opened from another drawer's content; `DrawerNestedRoot` sets it. */
    nested?: boolean
    /** Every move of a drag, with how much of the way to closed it has gone, from 0 to 1. */
    onDrag?(event: React.PointerEvent<HTMLDivElement>, percentageDragged: number): void
    /** The end of a drag, with whether the drawer stays open. */
    onRelease?(event: React.PointerEvent<HTMLDivElement>, open: boolean): void
    /** Called as it starts closing, however it closes. */
    onClose?(): void
    /** Called once its open or close animation has run. */
    onAnimationEnd?(open: boolean): void
    /** Where it renders, and what its snap points measure against. */
    container?: HTMLElement | null
    /** Moves it above the on-screen keyboard while a field inside it has focus. */
    repositionInputs?: boolean
    /** With the keyboard up, shrinks it in place instead of moving it up. */
    fixed?: boolean
    /** Moves focus into it on open. */
    autoFocus?: boolean
  }

  export interface INestingContext {
    onNestedOpenChange(open: boolean): void
    onNestedDrag(percentageDragged: number): void
    onNestedRelease(open: boolean): void
  }

  export interface IContext {
    side: Side
    open: boolean
    modal: boolean
    dismissible: boolean
    handleOnly: boolean
    autoFocus: boolean
    container: HTMLElement | null | undefined
    snapPoints: readonly SnapPoint[] | undefined
    activeSnapPoint: SnapPoint | null
    activeSnapPointIndex: number
    setActiveSnapPoint(snapPoint: SnapPoint | null): void
    /** Each snap point as the translate, in px, that shows it. */
    snapOffsets: readonly number[]
    /** Whether the overlay shows at the active snap point. */
    overlayShown: boolean
    dragging: boolean
    /** Opened with `defaultOpen`, so its first appearance does not animate. */
    skipEnterAnimation: boolean
    contentRef: React.RefObject<HTMLDivElement | null>
    overlayRef: React.RefObject<HTMLDivElement | null>
    keyboardOpenRef: React.RefObject<boolean>
    onPress: PointerHandler
    onDrag: PointerHandler
    onRelease(event: React.PointerEvent<HTMLDivElement>): void
    /** Ends a drag where the pointer last was, for a pointer that left or a context menu. */
    onAbandon(): void
    closeDrawer(): void
    nesting: INestingContext
  }

  type PrimitiveDivProps = React.ComponentPropsWithoutRef<typeof Primitive.div>

  export interface IContentProps extends IDialog.IContentProps {}
  export interface IOverlayProps extends IDialog.IOverlayProps {}
  export interface IPortalProps extends IDialog.IPortalProps {}

  export interface IHandleProps extends PrimitiveDivProps {
    /** A click no longer moves it to the next snap point. */
    preventCycle?: boolean
  }
}
