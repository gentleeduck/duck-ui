import type * as React from 'react'
import { type IStoryEntry, stories } from './stories'
import styles from './story-frame.module.css'

/** A story with its name and what it shows above it, centred on a canvas below. */
export function StoryFrame({ id, entry, children }: { id: string; entry: IStoryEntry; children: React.ReactNode }) {
  const siblings = [...stories].filter(([, other]) => other.title === entry.title)
  const index = siblings.findIndex(([key]) => key === id)
  const previous = siblings[index - 1]
  const next = siblings[index + 1]

  return (
    <div className={styles.frame}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <a className={styles.back} href="/">
            All stories
          </a>
          <nav aria-label={`${entry.title} stories`} className={styles.pager}>
            {previous ? (
              <a href={`?id=${previous[0]}`} title={previous[1].name}>
                Previous
              </a>
            ) : (
              <span aria-disabled="true">Previous</span>
            )}
            <span className={styles.count}>
              {index + 1} of {siblings.length}
            </span>
            {next ? (
              <a href={`?id=${next[0]}`} title={next[1].name}>
                Next
              </a>
            ) : (
              <span aria-disabled="true">Next</span>
            )}
          </nav>
        </div>
        <p className={styles.path}>{entry.title.split('/').join(' / ')}</p>
        <h1 className={styles.title}>{entry.name}</h1>
        <p className={styles.description}>{entry.description}</p>
      </header>
      <main className={styles.stage}>
        <div className={styles.canvas}>{children}</div>
      </main>
    </div>
  )
}
