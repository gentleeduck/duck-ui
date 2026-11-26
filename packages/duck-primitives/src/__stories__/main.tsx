import * as React from 'react'
import { createRoot } from 'react-dom/client'
import { stories } from './stories'
import { StoryFrame } from './story-frame'
import { StoryIndex } from './story-index'

const params = new URLSearchParams(window.location.search)
const id = params.get('id')
// The e2e tests open a story with `bare`, so the frame's text and links are never theirs to find.
const bare = params.has('bare')
if (!bare) document.body.dataset.frame = ''
const entry = id === null ? undefined : stories.get(id)
if (entry) document.title = `${entry.title} / ${entry.name}`
const container = document.getElementById('root')
if (!container) throw new Error('iframe.html has no #root')

// React commits a task after load, so a test that presses a key before this mark presses it on the body.
function Mounted({ children }: { children: React.ReactNode }) {
  React.useLayoutEffect(() => {
    document.body.dataset.storyMounted = 'true'
  }, [])
  return children
}

// Radix's Storybook renders every story in strict mode.
createRoot(container).render(
  <React.StrictMode>
    {id === null ? (
      <StoryIndex />
    ) : entry ? (
      <Mounted>
        {bare ? (
          <entry.Story />
        ) : (
          <StoryFrame entry={entry} id={id}>
            <entry.Story />
          </StoryFrame>
        )}
      </Mounted>
    ) : (
      <p>No story named {id}</p>
    )}
  </React.StrictMode>,
)
