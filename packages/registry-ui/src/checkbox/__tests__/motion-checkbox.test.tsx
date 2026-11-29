import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { MotionCheckbox, MotionCheckboxGroup, MotionCheckboxWithLabel } from '../motion-checkbox'

afterEach(cleanup)

const box = () => document.querySelector('input') as HTMLInputElement

describe('registry-ui MotionCheckbox', () => {
  test('hands a ref the input and reports a click', () => {
    const ref = React.createRef<HTMLInputElement>()
    const onCheckedChange = vi.fn()
    render(<MotionCheckbox onCheckedChange={onCheckedChange} ref={ref} />)

    fireEvent.click(box())

    expect(ref.current).toBe(box())
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  test('bounces on every tick, not only the first', async () => {
    const { container } = render(<MotionCheckbox />)
    const bouncing = () => (container.firstElementChild as HTMLElement).style.transform
    fireEvent.click(box())
    await waitFor(() => expect(bouncing()).toContain('scale('))
    await waitFor(() => expect(bouncing()).toBe('none'))

    fireEvent.click(box())

    await waitFor(() => expect(bouncing()).toContain('scale('))
  })
})

describe('registry-ui MotionCheckboxWithLabel', () => {
  test('takes the div props CheckboxWithLabel takes', () => {
    const onClick = vi.fn()
    render(
      <MotionCheckboxWithLabel
        aria-describedby="terms-hint"
        checkbox={{}}
        id="terms"
        label={{ children: 'Accept the terms' }}
        onClick={onClick}
        title="Terms"
      />,
    )
    const row = document.querySelector('[data-slot="checkbox-with-label"]') as HTMLElement

    fireEvent.click(row)

    expect([row.title, row.getAttribute('aria-describedby')]).toEqual(['Terms', 'terms-hint'])
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('registry-ui MotionCheckboxGroup', () => {
  test('starts a subtask on its value and lets it be unticked', () => {
    render(<MotionCheckboxGroup subtasks={[{ checked: true, id: 'wireframes', title: 'Design wireframes' }]} />)
    expect(box().checked).toBe(true)

    fireEvent.click(box())

    expect(box().checked).toBe(false)
  })
})
