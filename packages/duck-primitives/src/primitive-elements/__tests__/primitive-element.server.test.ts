// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { primitiveElement } from '../primitive-element'

describe('primitiveElement on the server', () => {
  it('loads where there is no window, and names the element it renders', () => {
    expect([typeof window, primitiveElement('div', false)]).toEqual(['undefined', 'div'])
  })
})
