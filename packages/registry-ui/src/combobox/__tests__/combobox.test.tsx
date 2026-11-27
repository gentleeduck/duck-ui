import { DirectionProvider } from '@gentleduck/primitives/direction'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import * as React from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { Combobox, ComboboxGroup, ComboboxItem } from '../combobox'
import { MotionCombobox, MotionComboboxItem } from '../motion-combobox'

// jsdom has no ResizeObserver, which the popover's arrow and the command list measure themselves with.
beforeAll(() => {
  Object.assign(globalThis, {
    ResizeObserver: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  })
})
afterAll(() => {
  Reflect.deleteProperty(globalThis, 'ResizeObserver')
})
afterEach(cleanup)

const ponds = [
  { label: 'Mill pond', value: 'mill' },
  { label: 'Lake', value: 'lake' },
  { label: 'Marsh', value: 'marsh' },
] as const

const trigger = () => document.querySelector('[data-slot="popover-trigger"]') as HTMLButtonElement

async function open() {
  await act(async () => {
    fireEvent.click(trigger())
  })
}

async function pick(label: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole('option', { name: label }))
  })
}

function checked(label: string) {
  return screen.getByRole('option', { name: label }).querySelector('.lucide-check') !== null
}

describe.each([
  ['Combobox', Combobox, ComboboxItem],
  ['MotionCombobox', MotionCombobox, MotionComboboxItem],
] as const)('registry-ui %s', (_, Root, Item) => {
  test('picks one pond, names it by its label, closes, and clears when picked again', async () => {
    const onValueChange = vi.fn()
    render(
      <Root commandTriggerPlaceholder="Pick a pond" defaultValue="lake" items={ponds} onValueChange={onValueChange}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    expect(trigger().textContent).toBe('Lake')
    await open()
    expect(checked('Lake')).toBe(true)
    expect(checked('Marsh')).toBe(false)

    await pick('Marsh')
    expect(onValueChange).toHaveBeenLastCalledWith('marsh')
    expect(trigger().textContent).toBe('Marsh')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')

    await open()
    await pick('Marsh')
    expect(onValueChange).toHaveBeenLastCalledWith('')
    expect(trigger().textContent).toBe('Pick a pond')
  })

  test('is a combobox named by its aria-label, showing its pick', () => {
    render(
      <Root defaultValue="lake" items={ponds} popoverTrigger={{ 'aria-label': 'Pond' }}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    expect(screen.getByRole('combobox', { name: 'Pond' }).textContent).toBe('Lake')
  })

  test('draws a trigger showing its value as a select, and one with text of its own as a filter button', () => {
    const looks = (popoverTrigger?: { children: string }) => {
      const { unmount } = render(
        <Root items={ponds} popoverTrigger={popoverTrigger}>
          {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
        </Root>,
      )
      const classes = trigger().className.split(' ')
      const look = [
        classes.includes('border-dashed'),
        classes.includes('min-w-36'),
        trigger().querySelector('.lucide-chevrons-up-down') !== null,
      ]
      unmount()
      return look
    }

    expect([looks(), looks({ children: 'Ponds' })]).toEqual([
      [false, true, true],
      [true, false, false],
    ])
  })

  test('puts a separator before its picks only when the trigger has content of its own', () => {
    const { unmount } = render(
      <Root defaultValue={['lake']} items={ponds} type="multiple">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )
    expect(trigger().querySelector('[data-slot="separator"]')).toBeNull()
    unmount()

    render(
      <Root defaultValue={['lake']} items={ponds} popoverTrigger={{ children: 'Ponds' }} type="multiple">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )
    expect(trigger().querySelector('[data-slot="separator"]')).not.toBeNull()
  })

  test('tells assistive technology which ponds are picked, apart from the highlight', async () => {
    render(
      <Root defaultValue={['mill', 'marsh']} items={ponds} type="multiple">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )
    await open()

    expect(
      ['Mill pond', 'Lake', 'Marsh'].map((label) =>
        screen.getByRole('option', { name: label }).getAttribute('aria-checked'),
      ),
    ).toEqual(['true', 'false', 'true'])
  })

  test('picks several ponds, staying open, and folds them into a count past two', async () => {
    const onValueChange = vi.fn()
    render(
      <Root defaultValue={['mill']} items={ponds} onValueChange={onValueChange} type="multiple">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    expect(trigger().textContent).toBe('Mill pond')
    await open()
    await pick('Lake')
    expect(onValueChange).toHaveBeenLastCalledWith(['mill', 'lake'])
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(trigger().textContent).toBe('Mill pondLake')

    await pick('Marsh')
    expect(trigger().textContent).toBe('+3 Selected')
    expect(['Mill pond', 'Lake', 'Marsh'].map(checked)).toEqual([true, true, true])

    await pick('Mill pond')
    expect(onValueChange).toHaveBeenLastCalledWith(['lake', 'marsh'])
    expect(checked('Mill pond')).toBe(false)
  })

  test('leaves a controlled value to its owner', async () => {
    const onValueChange = vi.fn()
    render(
      <Root items={ponds} onValueChange={onValueChange} value="mill">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    await open()
    await pick('Lake')
    expect(onValueChange).toHaveBeenLastCalledWith('lake')
    expect(trigger().textContent).toBe('Mill pond')
  })

  test('starts empty in either mode, and shows only its own trigger content when told to', async () => {
    const { unmount } = render(
      <Root items={ponds} type="multiple">
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )
    expect(trigger().textContent).toBe('Select item…')
    unmount()

    render(
      <Root
        defaultValue="lake"
        items={ponds}
        popoverTrigger={{ children: 'Pond', variant: 'outline' }}
        showSelected={false}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )
    expect(trigger().textContent).toBe('Pond')
    expect(trigger().className.split(' ')).not.toContain('border-dashed')
  })

  test('passes its parts their props, and says when a search finds nothing', async () => {
    render(
      <DirectionProvider dir="rtl">
        <Root
          commandEmpty="No pond."
          commandInput={{ className: 'tall', placeholder: 'Search ponds' }}
          items={ponds}
          popoverContent={{ className: 'wide' }}>
          {(items) => (
            <ComboboxGroup heading="Ponds">
              {items.map((pond) => (
                <Item item={pond} key={pond.value} />
              ))}
            </ComboboxGroup>
          )}
        </Root>
      </DirectionProvider>,
    )

    await open()
    const search = screen.getByPlaceholderText('Search ponds')
    expect(search.className.split(' ')).toContain('tall')
    expect(search.className.split(' ')).not.toContain('placeholder')
    expect(screen.getByText('Ponds')).toBeTruthy()
    const content = document.querySelector('[data-slot="popover-content"]') as HTMLElement
    expect(content.className.split(' ')).toContain('wide')
    expect(content.getAttribute('dir')).toBe('rtl')

    await act(async () => {
      fireEvent.change(search, { target: { value: 'zzz' } })
    })
    expect(screen.getByText('No pond.')).toBeTruthy()
  })

  test('opens from its popover props, and tells them when a single pick closes it', async () => {
    const onOpenChange = vi.fn()
    render(
      <Root items={ponds} popover={{ defaultOpen: true, onOpenChange }}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    await pick('Lake')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })

  test('leaves the search out when told to', async () => {
    render(
      <Root items={ponds} withSearch={false}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    await open()
    expect(within(screen.getByRole('dialog')).queryByRole('combobox')).toBeNull()
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  test('names its list after the trigger when there is no search to name it, by the trigger id it was given', async () => {
    render(
      <>
        <Root items={ponds} popoverTrigger={{ 'aria-label': 'Pond' }} withSearch={false}>
          {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
        </Root>
        <Root items={ponds} popoverTrigger={{ 'aria-label': 'Water', id: 'water' }} withSearch={false}>
          {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
        </Root>
      </>,
    )
    const [pond, water] = document.querySelectorAll<HTMLButtonElement>('[data-slot="popover-trigger"]')

    await act(async () => {
      fireEvent.click(pond as HTMLButtonElement)
    })
    expect(screen.getByRole('listbox', { name: 'Pond' })).toBeTruthy()

    await act(async () => {
      fireEvent.click(water as HTMLButtonElement)
    })
    expect(water?.id).toBe('water')
    expect(screen.getByRole('listbox', { name: 'Water' }).getAttribute('aria-labelledby')).toBe('water')
  })

  test('names its search-less list as its popover is named, for a trigger named by a label', async () => {
    render(
      <>
        <label htmlFor="pond" id="pond-label">
          Pond
        </label>
        <Root
          items={ponds}
          popoverContent={{ 'aria-labelledby': 'pond-label' }}
          popoverTrigger={{ id: 'pond' }}
          withSearch={false}>
          {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
        </Root>
      </>,
    )

    await open()

    expect(screen.getByRole('dialog', { name: 'Pond' })).toBeTruthy()
    expect(screen.getByRole('listbox').getAttribute('aria-labelledby')).toBe('pond-label')
  })

  test('works as a plain item outside a combobox, from its own checked and onSelect', async () => {
    const onSelect = vi.fn()
    const { Command, CommandList } = await import('../../command')
    render(
      <Command>
        <CommandList>
          <Item checked item={ponds[0]} onSelect={onSelect} />
          <Item item={ponds[1]} />
        </CommandList>
      </Command>,
    )

    expect(checked('Mill pond')).toBe(true)
    expect(checked('Lake')).toBe(false)
    await pick('Mill pond')
    expect(onSelect).toHaveBeenCalledWith('mill')
    expect(screen.getByRole('option', { name: 'Lake' }).getAttribute('data-value')).toBe('lake')
  })

  test('names a picked value no item holds by the value itself', () => {
    render(
      <Root defaultValue="pond-9" items={ponds}>
        {(items) => items.map((pond) => <Item item={pond} key={pond.value} />)}
      </Root>,
    )

    expect(trigger().textContent).toBe('pond-9')
  })

  test('marks an item partly picked with a dash, and tells assistive technology it is mixed', async () => {
    const { Command, CommandList } = await import('../../command')
    render(
      <Command>
        <CommandList>
          <Item checked="indeterminate" item={ponds[0]} />
        </CommandList>
      </Command>,
    )

    const option = screen.getByRole('option', { name: 'Mill pond' })
    expect(option.getAttribute('aria-checked')).toBe('mixed')
    expect(option.querySelector('.lucide-minus')).not.toBeNull()
    expect(option.querySelector('.lucide-check')).toBeNull()
  })
})
