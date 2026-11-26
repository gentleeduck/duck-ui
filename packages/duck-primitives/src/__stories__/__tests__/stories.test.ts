import { describe, expect, it } from 'vitest'
import { stories } from '../stories'

describe('the stories server', () => {
  it('describes every story, and the component each belongs to, for the frame to show', () => {
    const undescribed = [...stories].filter(([, entry]) => !entry.description || !entry.component).map(([id]) => id)

    expect(stories.size).toBeGreaterThan(200)
    expect(undescribed).toEqual([])
  })
})
