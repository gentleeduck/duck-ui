import { Highlight } from '..'
import styles from './highlight.stories.module.css'

export default {
  title: 'Components/Highlight',
  description: 'One highlight under a list that slides to the item the pointer is over or the keyboard is on.',
  stories: {
    List: 'A menu of actions: the highlight slides from one to the next and passes over the one that is disabled.',
    Grid: 'Nine tiles: it slides across and down alike, from wherever it is to wherever it goes.',
  },
}

const ACTIONS = ['New file', 'Open recent', 'Duplicate', 'Rename', 'Move to trash']

export const List = () => (
  <div className={styles.page}>
    <div aria-label="File" className={styles.menu} role="menu">
      <Highlight className={styles.highlight} items='[role="menuitem"]' />
      {ACTIONS.map((action) => (
        <button
          className={styles.item}
          disabled={action === 'Rename'}
          key={action}
          role="menuitem"
          tabIndex={0}
          type="button">
          {action}
        </button>
      ))}
    </div>
  </div>
)

const TILES = ['Mallard', 'Teal', 'Wigeon', 'Pintail', 'Gadwall', 'Shoveler', 'Eider', 'Scoter', 'Merganser']

export const Grid = () => (
  <div className={styles.page}>
    <div aria-label="Ducks" className={styles.grid} role="group">
      <Highlight className={styles.highlight} items="button" />
      {TILES.map((tile) => (
        <button className={styles.tile} key={tile} type="button">
          {tile}
        </button>
      ))}
    </div>
  </div>
)
