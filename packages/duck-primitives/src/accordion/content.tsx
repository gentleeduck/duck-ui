import * as React from 'react'
import { useCallbackRef } from '../hooks/use-callback-ref'
import { useLayoutEffect } from '../hooks/use-layout-effect'
import { useComposedRefs } from '../libs/compose-ref'
import { Presence } from '../presence'
import { primitiveElement } from '../primitive-elements/primitive-element'
import { useAccordionContext } from './accordion'
import type { IAccordion } from './accordion.types'
import { useAccordionItemContext } from './item'

const CONTENT_NAME = 'AccordionContent'

const AccordionContent = React.forwardRef<HTMLDivElement, IAccordion.IContentProps>(
  (props: IAccordion.IScoped<IAccordion.IContentProps>, forwardedRef) => {
    const { forceMount = false, hiddenUntilFound = !forceMount, ...contentProps } = props
    const { open } = useAccordionItemContext(CONTENT_NAME, props.__scopeAccordion)
    // Content in the page on load skips its animation until the item first opens or closes.
    const skipAnimationRef = React.useRef(forceMount || hiddenUntilFound || open ? open : null)

    const content = (present: boolean) => (
      <AccordionContentImpl
        {...contentProps}
        ref={forwardedRef}
        hiddenUntilFound={hiddenUntilFound}
        present={present}
        skipAnimationRef={skipAnimationRef}
      />
    )

    return (
      <Presence present={open}>
        {forceMount || hiddenUntilFound ? ({ present }) => content(present) : content(true)}
      </Presence>
    )
  },
)

AccordionContent.displayName = CONTENT_NAME

const AccordionContentImpl = React.forwardRef<HTMLDivElement, IAccordion.IContentImplProps>(
  (props: IAccordion.IScoped<IAccordion.IContentImplProps>, forwardedRef) => {
    const { __scopeAccordion, asChild, hiddenUntilFound, present, skipAnimationRef, ...contentProps } = props
    const context = useAccordionContext(CONTENT_NAME, __scopeAccordion)
    const itemContext = useAccordionItemContext(CONTENT_NAME, __scopeAccordion)
    const contentRef = React.useRef<HTMLDivElement>(null)
    const composedRefs = useComposedRefs(forwardedRef, contentRef)
    const inlineStylesRef = React.useRef<Pick<CSSStyleDeclaration, 'animationName' | 'transitionDuration'>>(undefined)
    const interruptedSizeRef = React.useRef<number | null>(null)
    const hidden = hiddenUntilFound && !present
    const findable = hidden && !itemContext.disabled
    const side = context.orientation === 'horizontal' ? 'width' : 'height'
    const { open, onContentIdChange } = itemContext
    // A controlled value gives every item a new toggle on each change, which would rewrite every closed item's `hidden`.
    const onOpenToggle = useCallbackRef(itemContext.onOpenToggle)
    const { id } = contentProps

    useLayoutEffect(() => {
      if (id === undefined) return
      onContentIdChange(id)
      return () => onContentIdChange(undefined)
    }, [onContentIdChange, id])

    // React 19 writes hidden="until-found" as hidden="", so the server renders it hidden and the effect upgrades it.
    useLayoutEffect(() => {
      const node = contentRef.current
      if (!node) return
      // React writes nothing to a `hidden` it already rendered, so an item disabled while closed keeps "until-found".
      if (!findable) {
        if (hidden && node.getAttribute('hidden') === 'until-found') node.setAttribute('hidden', '')
        return
      }
      node.setAttribute('hidden', 'until-found')
      // The browser shows the content after this event whether or not the item opens, so it is hidden again when a
      // controlled value keeps the item closed.
      const onBeforeMatch = () => {
        onOpenToggle()
        requestAnimationFrame(() => {
          if (node.dataset.state !== 'open') node.setAttribute('hidden', 'until-found')
        })
      }
      node.addEventListener('beforematch', onBeforeMatch)
      return () => node.removeEventListener('beforematch', onBeforeMatch)
    }, [findable, hidden, onOpenToggle])

    // Content stays in the page while it animates closed, aria-hidden but still reachable by Tab until it is inert.
    useLayoutEffect(() => {
      const node = contentRef.current
      if (!node || open || !present || node.inert) return
      node.inert = true
      return () => {
        node.inert = false
      }
    }, [open, present])

    // Measured with animations off, so a closing item still reports its open size. It runs before Presence reads
    // the exit animation, so switching animations back on here starts that animation instead of cancelling it.
    useLayoutEffect(() => {
      const node = contentRef.current
      if (!node) return
      inlineStylesRef.current ??= {
        animationName: node.style.animationName,
        transitionDuration: node.style.transitionDuration,
      }
      node.style.animationName = 'none'
      node.style.transitionDuration = '0s'
      if (skipAnimationRef.current !== open) skipAnimationRef.current = null
      // Hidden content has no size, so reading one would only force a layout per closed item. It keeps its animation
      // off, or the close it just finished would play again unseen.
      if (hidden) return
      const rect = node.getBoundingClientRect()
      for (const side of ['height', 'width'] as const) {
        const name = `--gentleduck-accordion-content-${side}`
        if (contentProps.style && name in contentProps.style) continue
        if (rect[side]) node.style.setProperty(name, `${rect[side]}px`)
        else node.style.removeProperty(name)
      }
      if (skipAnimationRef.current !== null) return
      Object.assign(node.style, inlineStylesRef.current)
      const size = interruptedSizeRef.current
      interruptedSizeRef.current = null
      if (size !== null) resumeFrom(node, side, size, open)
    }, [open, present, hidden, side, skipAnimationRef])

    const Element = primitiveElement('div', asChild)

    return (
      <>
        <Element
          data-slot="accordion-content"
          data-state={open ? 'open' : 'closed'}
          data-disabled={itemContext.disabled ? '' : undefined}
          role="region"
          aria-labelledby={itemContext.triggerId}
          aria-hidden={!open || undefined}
          hidden={hidden || undefined}
          data-orientation={context.orientation}
          {...contentProps}
          // Content hidden until found is still an empty box, so a tabIndex given for scrolling would stop Tab on it.
          tabIndex={hidden ? undefined : contentProps.tabIndex}
          // After the props, so an id={undefined} passed on leaves the content the id its trigger points at.
          id={itemContext.contentId}
          ref={composedRefs}
        />
        <SizeBeforeChange nodeRef={contentRef} open={open} side={side} sizeRef={interruptedSizeRef} />
      </>
    )
  },
)

AccordionContentImpl.displayName = `${CONTENT_NAME}Impl`

interface ISizeBeforeChangeProps {
  nodeRef: React.RefObject<HTMLElement | null>
  open: boolean
  side: 'height' | 'width'
  sizeRef: React.RefObject<number | null>
}

// A class, since only `getSnapshotBeforeUpdate` reads the page before React changes it: once `data-state` flips, the
// first style read cancels the running animation, and with it the size it had reached.
class SizeBeforeChange extends React.Component<ISizeBeforeChangeProps> {
  override getSnapshotBeforeUpdate(previous: ISizeBeforeChangeProps) {
    const node = this.props.nodeRef.current
    if (previous.open === this.props.open || !node || !cssAnimations(node).length) return null
    return node.getBoundingClientRect()[this.props.side]
  }

  override componentDidUpdate(_props: ISizeBeforeChangeProps, _state: unknown, size: number | null) {
    this.props.sizeRef.current = size
  }

  override render() {
    return null
  }
}

function cssAnimations(node: HTMLElement) {
  return (node.getAnimations?.() ?? []).filter((animation) => 'animationName' in animation)
}

// A keyframe animation starts at its first frame, so one replacing an interrupted animation would snap the content
// shut or open. This seeks it to the size the content had, found by bisecting its active time.
function resumeFrom(node: HTMLElement, side: 'height' | 'width', size: number, growing: boolean) {
  const animations = cssAnimations(node)
  const timing = animations[0]?.effect?.getComputedTiming()
  if (!timing) return
  let start = timing.delay ?? 0
  let end = Number(timing.endTime)
  for (let step = 0; step < 12; step++) {
    const time = (start + end) / 2
    for (const animation of animations) animation.currentTime = time
    if (node.getBoundingClientRect()[side] < size === growing) start = time
    else end = time
  }
  for (const animation of animations) animation.currentTime = start
}

export { AccordionContent }
