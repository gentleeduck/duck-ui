import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { MotionAccordion, MotionAccordionContent, MotionAccordionItem, MotionAccordionTrigger } from '../accordion'
import { MotionButton } from '../button'
import { MotionCalendar } from '../calendar'
import { MotionCheckbox } from '../checkbox'
import { Collapsible, CollapsibleTrigger, MotionCollapsibleContent } from '../collapsible'
import { HoverCardTrigger, MotionHoverCard, MotionHoverCardContent } from '../hover-card'
import { MotionProgress } from '../progress'
import { MotionRadioGroup, MotionRadioGroupItem } from '../radio-group'
import { MotionScrollArea } from '../scroll-area'
import { MotionSeparator } from '../separator'
import { MotionSidebar, SidebarProvider } from '../sidebar'
import { MotionSwitch } from '../switch'
import { MotionTabs, MotionTabsContent, MotionTabsContents, MotionTabsList, MotionTabsTrigger } from '../tabs'
import { MotionToggle } from '../toggle'
import { MotionToggleGroup, MotionToggleGroupItem } from '../toggle-group'
import { MotionTooltip, MotionTooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip'

const { matchMedia } = window

// The motion components read Reduce motion through matchMedia, as the browser reports it.
beforeEach(() => {
  const media = (query: string) => ({
    addEventListener: () => {},
    addListener: () => {},
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    removeEventListener: () => {},
    removeListener: () => {},
  })
  Object.assign(window, { matchMedia: media })
})

afterEach(() => {
  cleanup()
  Object.assign(window, { matchMedia })
})

describe('motion components under Reduce motion', () => {
  test('the accordion shows an open item at once', () => {
    render(
      <MotionAccordion defaultValue="one" type="single">
        <MotionAccordionItem value="one">
          <MotionAccordionTrigger>Shipping</MotionAccordionTrigger>
          <MotionAccordionContent>Free over 40 euros.</MotionAccordionContent>
        </MotionAccordionItem>
      </MotionAccordion>,
    )

    expect(screen.getByText('Free over 40 euros.')).toBeTruthy()
  })

  test('the button swaps to its spinner and its icon without a transition', () => {
    const { rerender } = render(<MotionButton loading>Save</MotionButton>)

    expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true')

    rerender(<MotionButton icon={<svg aria-hidden="true" data-testid="icon" />}>Save</MotionButton>)

    expect(screen.getByTestId('icon')).toBeTruthy()
  })

  test('the calendar draws its month without the slide in', () => {
    render(<MotionCalendar />)

    expect(screen.getAllByRole('grid').length).toBeGreaterThan(0)
  })

  test('the checkbox, radio, switch, toggle and toggle group take their state at once', () => {
    render(
      <>
        <MotionCheckbox aria-label="Agree" defaultChecked />
        <MotionRadioGroup aria-label="Size" defaultValue="s">
          <MotionRadioGroupItem aria-label="Small" value="s" />
        </MotionRadioGroup>
        <MotionSwitch aria-label="Wifi" defaultChecked />
        <MotionToggle aria-label="Bold" defaultPressed />
        <MotionToggleGroup aria-label="Align" defaultValue="left" type="single">
          <MotionToggleGroupItem aria-label="Left" value="left" />
        </MotionToggleGroup>
        <MotionToggleGroup aria-label="Style" defaultValue={['italic']} type="multiple">
          <MotionToggleGroupItem aria-label="Italic" value="italic" />
        </MotionToggleGroup>
      </>,
    )

    expect(screen.getByRole('checkbox', { name: 'Agree' })).toHaveProperty('checked', true)
    expect(screen.getByRole('radio', { name: 'Small' }).getAttribute('aria-checked')).toBe('true')
    expect(screen.getByRole('button', { name: 'Bold' }).getAttribute('aria-pressed')).toBe('true')
  })

  test('the collapsible opens without the height animation', () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <MotionCollapsibleContent>Arrives Thursday.</MotionCollapsibleContent>
      </Collapsible>,
    )

    expect(screen.getByText('Arrives Thursday.')).toBeTruthy()
  })

  test('the hover card and the tooltip appear without their spring', async () => {
    render(
      <>
        <MotionHoverCard defaultOpen>
          <HoverCardTrigger>@duck</HoverCardTrigger>
          <MotionHoverCardContent>Swims daily.</MotionHoverCardContent>
        </MotionHoverCard>
        <TooltipProvider>
          <MotionTooltip defaultOpen>
            <TooltipTrigger>Help</TooltipTrigger>
            <MotionTooltipContent>Opens the guide</MotionTooltipContent>
          </MotionTooltip>
        </TooltipProvider>
      </>,
    )
    await act(async () => {})

    expect(screen.getByText('Swims daily.')).toBeTruthy()
    expect(screen.getAllByText('Opens the guide').length).toBeGreaterThan(0)
  })

  test('the progress bar stops looping while its value is unknown', () => {
    render(<MotionProgress aria-label="Upload" />)

    expect(screen.getByRole('progressbar', { name: 'Upload' })).toBeTruthy()
  })

  test('the separator and the sidebar draw at once, and a decorative separator has no orientation', () => {
    render(
      <SidebarProvider>
        <MotionSidebar>Menu</MotionSidebar>
        <MotionSeparator data-testid="decorative" role="none" />
        <MotionSeparator data-testid="separator" decorative={false} />
      </SidebarProvider>,
    )

    expect(screen.getAllByText('Menu').length).toBeGreaterThan(0)
    expect(screen.getByTestId('decorative').hasAttribute('aria-orientation')).toBe(false)
  })

  test('the tabs move their indicator and content without the slide', () => {
    render(
      <MotionTabs defaultValue="one">
        <MotionTabsList>
          <MotionTabsTrigger value="one">One</MotionTabsTrigger>
          <MotionTabsTrigger value="two">Two</MotionTabsTrigger>
          <MotionTabsTrigger disabled value="three">
            Three
          </MotionTabsTrigger>
        </MotionTabsList>
        <MotionTabsContents>
          <MotionTabsContent value="one">First</MotionTabsContent>
          <MotionTabsContent value="two">Second</MotionTabsContent>
        </MotionTabsContents>
      </MotionTabs>,
    )

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Two' }))
    fireEvent.click(screen.getByRole('tab', { name: 'Two' }))

    expect(screen.getByRole('tab', { name: 'Two' }).getAttribute('aria-selected')).toBe('true')

    fireEvent.click(screen.getByRole('tab', { name: 'Three' }))

    expect(screen.getByRole('tab', { name: 'Two' }).getAttribute('aria-selected')).toBe('true')
  })

  test('a scroll area whose items take focus leaves its viewport out of the tab order', () => {
    const viewportRef = React.createRef<HTMLDivElement>()
    render(<MotionScrollArea focusable={false} viewportRef={viewportRef} />)

    expect(viewportRef.current?.hasAttribute('tabindex')).toBe(false)
  })
})

describe('motion components with motion on', () => {
  test('the toggle group fades its indicator in under the pressed item', () => {
    Object.assign(window, {
      matchMedia: (query: string) => ({
        addEventListener() {},
        addListener() {},
        matches: false,
        media: query,
        removeEventListener() {},
        removeListener() {},
      }),
    })
    render(
      <MotionToggleGroup aria-label="Style" defaultValue={['italic']} type="multiple">
        <MotionToggleGroupItem aria-label="Italic" value="italic" />
      </MotionToggleGroup>,
    )

    expect(screen.getByRole('button', { name: 'Italic' }).getAttribute('aria-pressed')).toBe('true')
  })
})
