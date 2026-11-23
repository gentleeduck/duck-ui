import { afterEach, describe, expect, it, vi } from 'vitest'
import { focusTrigger, isUsingKeyboardRef, trackKeyboard } from '../keyboard-modality'

const releases: (() => void)[] = []
const track = () => releases.push(trackKeyboard())
afterEach(() => {
  for (const release of releases.splice(0)) release()
})

const key = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
const pointer = (type: 'pointerdown' | 'pointermove') => document.dispatchEvent(new Event(type))

describe('trackKeyboard', () => {
  it('reads a key as keyboard use until the next pointer press or move', () => {
    track()
    const seen = [isUsingKeyboardRef.current]

    key()
    seen.push(isUsingKeyboardRef.current)
    pointer('pointermove')
    seen.push(isUsingKeyboardRef.current)
    key()
    pointer('pointerdown')
    seen.push(isUsingKeyboardRef.current)

    expect(seen).toEqual([false, true, false, false])
  })

  it('keeps listening while any tracker is mounted, and forgets the key once the last one goes', () => {
    track()
    const second = trackKeyboard()

    second()
    key()
    const whileOneIsLeft = isUsingKeyboardRef.current
    releases.pop()?.()
    const afterTheLast = isUsingKeyboardRef.current
    key()

    expect([whileOneIsLeft, afterTheLast, isUsingKeyboardRef.current]).toEqual([true, false, false])
  })
})

describe('focusTrigger', () => {
  it('asks for the ring only after a key, and keeps the options it is given', () => {
    track()
    const trigger = document.createElement('button')
    const focus = vi.spyOn(trigger, 'focus')

    focusTrigger(trigger, { preventScroll: true })
    key()
    focusTrigger(trigger)

    expect(focus.mock.calls).toEqual([[{ preventScroll: true, focusVisible: false }], [{ focusVisible: true }]])
  })

  it('does nothing without an element', () => {
    expect(() => focusTrigger(null)).not.toThrow()
  })
})
