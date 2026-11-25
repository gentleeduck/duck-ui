import * as React from 'react'
import * as Avatar from '..'
import styles from './avatar.stories.module.css'

export default {
  title: 'Components/Avatar',
  description: 'A photo of a person, with a fallback while it loads or when it fails.',
  stories: {
    Loaded: 'A photo that loads beside a name, logging each status it moves through.',
    Broken: 'A photo that fails to load, so the initials show and the broken image stays out of sight.',
    NoSource: 'No photo at all, so the initials show at once.',
    DelayedFallback: 'The initials wait 600ms before showing, so a photo that loads fast never flashes them.',
    ChangingSource: 'Swaps the photo between a broken and a working source, falling back and recovering each time.',
    Slow: 'A photo the server sends after 1.5s. The initials hold its place, and with delayMs the circle waits 600ms first, each time it loads.',
    SrcSet: 'Picks its photo from srcSet alone, with no src: the 2x one on a sharp screen.',
    Sizes: 'From 24px to 80px, the initials scaled to each.',
    Shapes: 'A circle and a rounded square, the fallback taking the same corners.',
    Fallbacks: 'Initials on grey, a person icon, and initials tinted from the name.',
    Group: 'Overlapping faces ringed in white, the rest counted in a chip a screen reader names.',
    Presence: 'A status dot on the corner of each, named for a screen reader.',
    AsChild: 'The avatar rendered as a link to a profile, with its focus ring.',
    Motion: "MotionAvatar's spring: each face scales up out of a blur, one after another.",
    Rtl: 'Arabic names, right to left, the group overlapping the other way.',
  },
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

const photo = (hue: number, ms = 0, version = 0) => `/portrait.svg?hue=${hue}${ms ? `&ms=${ms}&v=${version}` : ''}`

const BROKEN = 'data:image/png;base64,broken'

interface IPerson {
  name: string
  initials: string
  hue: number
}

const ADA: IPerson = { name: 'Ada Lovelace', initials: 'AL', hue: 200 }
const TEAM: IPerson[] = [
  ADA,
  { name: 'Grace Hopper', initials: 'GH', hue: 330 },
  { name: 'Alan Turing', initials: 'AT', hue: 150 },
  { name: 'Katherine Johnson', initials: 'KJ', hue: 30 },
  { name: 'Margaret Hamilton', initials: 'MH', hue: 265 },
  { name: 'Linus Torvalds', initials: 'LT', hue: 95 },
]

type Size = React.CSSProperties & { '--avatar-size'?: string; '--hue'?: number; '--index'?: number }

function Face({
  person,
  src = photo(person.hue),
  className,
  fallbackClassName,
  style,
  delayMs,
  named,
  onLoadingStatusChange,
}: {
  person: IPerson
  src?: string
  className?: string
  fallbackClassName?: string
  style?: Size
  delayMs?: number
  /** The fallback carries the name too, so the avatar is called the same before and after the photo loads. */
  named?: boolean
  onLoadingStatusChange?: (status: Avatar.IAvatar.ImageLoadingStatus) => void
}) {
  return (
    <Avatar.Root className={cx(styles.avatar, className)} style={style}>
      <Avatar.Image
        alt={person.name}
        className={styles.image}
        onLoadingStatusChange={onLoadingStatusChange}
        src={src}
      />
      <Avatar.Fallback
        aria-label={named ? person.name : undefined}
        className={cx(styles.fallback, fallbackClassName)}
        delayMs={delayMs}
        role={named ? 'img' : undefined}>
        {person.initials}
      </Avatar.Fallback>
    </Avatar.Root>
  )
}

function PersonIcon() {
  return (
    <svg aria-hidden="true" className={styles.icon} fill="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
    </svg>
  )
}

export const Loaded = () => {
  const [statuses, setStatuses] = React.useState<string[]>([])
  return (
    <div className={styles.page}>
      <div className={styles.person}>
        <Face onLoadingStatusChange={(status) => setStatuses((seen) => [...seen, status])} person={ADA} />
        <div className={styles.who}>
          <span className={styles.name}>Ada Lovelace</span>
          <span className={styles.detail}>ada@analytical.engine</span>
        </div>
      </div>
      <p className={styles.status}>Statuses {statuses.join(' ')}</p>
    </div>
  )
}

export const Broken = () => (
  <div className={styles.page}>
    <Face person={ADA} src={BROKEN} />
  </div>
)

export const NoSource = () => (
  <div className={styles.page}>
    <Avatar.Root className={styles.avatar}>
      <Avatar.Image alt="Ada Lovelace" className={styles.image} />
      <Avatar.Fallback className={styles.fallback}>AL</Avatar.Fallback>
    </Avatar.Root>
  </div>
)

export const DelayedFallback = () => (
  <div className={styles.page}>
    <Face delayMs={600} person={ADA} src={BROKEN} />
  </div>
)

export const ChangingSource = () => {
  const [working, setWorking] = React.useState(false)
  return (
    <div className={styles.page}>
      <Face person={ADA} src={working ? photo(ADA.hue) : BROKEN} />
      <button className={styles.button} onClick={() => setWorking((current) => !current)} type="button">
        Swap
      </button>
      <p className={styles.status}>Source {working ? 'working' : 'broken'}</p>
    </div>
  )
}

export const Slow = () => {
  const [version, setVersion] = React.useState(0)
  const [status, setStatus] = React.useState<string>('idle')
  const src = photo(ADA.hue, 1500, version)
  return (
    <div className={styles.page}>
      <div className={styles.row}>
        <figure className={styles.figure}>
          <Face onLoadingStatusChange={setStatus} person={ADA} src={src} />
          <figcaption>At once</figcaption>
        </figure>
        <figure className={styles.figure}>
          <Face delayMs={600} person={{ ...ADA, name: 'Ada Lovelace, after a delay' }} src={src} />
          <figcaption>delayMs 600</figcaption>
        </figure>
      </div>
      <button className={styles.button} onClick={() => setVersion((count) => count + 1)} type="button">
        Load again
      </button>
      <p className={styles.status}>Status {status}</p>
    </div>
  )
}

export const SrcSet = () => {
  const [status, setStatus] = React.useState<string>('idle')
  return (
    <div className={styles.page}>
      <Avatar.Root className={styles.avatar} style={{ '--avatar-size': '56px' } as Size}>
        <Avatar.Image
          alt="Ada Lovelace"
          className={styles.image}
          onLoadingStatusChange={setStatus}
          sizes="56px"
          srcSet={`${photo(200)} 1x, ${photo(20)} 2x`}
        />
        <Avatar.Fallback className={styles.fallback}>AL</Avatar.Fallback>
      </Avatar.Root>
      <p className={styles.status}>Status {status}</p>
    </div>
  )
}

const SIZES = [24, 32, 40, 56, 80]

export const Sizes = () => (
  <div className={styles.page}>
    <div className={styles.row}>
      {SIZES.map((size) => (
        <figure className={styles.figure} key={size}>
          <Face person={ADA} style={{ '--avatar-size': `${size}px` }} />
          <figcaption>{size}px</figcaption>
        </figure>
      ))}
    </div>
    <div className={styles.row}>
      {SIZES.map((size) => (
        <Face key={size} person={ADA} src={BROKEN} style={{ '--avatar-size': `${size}px` }} />
      ))}
    </div>
  </div>
)

export const Shapes = () => (
  <div className={styles.page}>
    <div className={styles.row}>
      <figure className={styles.figure}>
        <Face person={ADA} style={{ '--avatar-size': '56px' }} />
        <figcaption>Circle</figcaption>
      </figure>
      <figure className={styles.figure}>
        <Face className={styles.square} person={ADA} style={{ '--avatar-size': '56px' }} />
        <figcaption>Rounded</figcaption>
      </figure>
      <figure className={styles.figure}>
        <Face className={styles.square} person={ADA} src={BROKEN} style={{ '--avatar-size': '56px' }} />
        <figcaption>Rounded, fallen back</figcaption>
      </figure>
    </div>
  </div>
)

export const Fallbacks = () => (
  <div className={styles.page}>
    <div className={styles.row}>
      <figure className={styles.figure}>
        <Face person={ADA} src={BROKEN} style={{ '--avatar-size': '48px' }} />
        <figcaption>Initials</figcaption>
      </figure>
      <figure className={styles.figure}>
        <Avatar.Root className={styles.avatar} style={{ '--avatar-size': '48px' } as Size}>
          <Avatar.Image alt="A guest" className={styles.image} src={BROKEN} />
          <Avatar.Fallback aria-label="A guest" className={styles.fallback} role="img">
            <PersonIcon />
          </Avatar.Fallback>
        </Avatar.Root>
        <figcaption>Icon</figcaption>
      </figure>
      {TEAM.slice(1, 4).map((person) => (
        <figure className={styles.figure} key={person.name}>
          <Face
            fallbackClassName={styles.tinted}
            person={person}
            src={BROKEN}
            style={{ '--avatar-size': '48px', '--hue': person.hue }}
          />
          <figcaption>{person.name.split(' ')[0]}</figcaption>
        </figure>
      ))}
    </div>
  </div>
)

function Stack({ people, shown = 4 }: { people: IPerson[]; shown?: number }) {
  const rest = people.length - shown
  return (
    <div className={styles.group}>
      {people.slice(0, shown).map((person, index) => (
        <Face
          key={person.name}
          named
          person={person}
          src={index === 2 ? BROKEN : photo(person.hue)}
          style={{ '--hue': person.hue }}
        />
      ))}
      {rest > 0 && (
        <span aria-label={`${rest} more`} className={styles.more} role="img">
          +{rest}
        </span>
      )}
    </div>
  )
}

export const Group = () => (
  <div className={styles.page}>
    <Stack people={TEAM} />
    <Stack people={TEAM.slice(0, 3)} shown={3} />
  </div>
)

const PRESENCE = [
  ['online', 'Online'],
  ['away', 'Away'],
  ['busy', 'Busy'],
  ['offline', 'Offline'],
] as const

export const Presence = () => (
  <div className={styles.page}>
    <div className={styles.row}>
      {PRESENCE.map(([presence, label], index) => {
        const person = TEAM[index] ?? ADA
        return (
          <figure className={styles.figure} key={presence}>
            <span className={styles.withPresence}>
              <Face person={person} />
              <span aria-label={label} className={styles.presence} data-presence={presence} role="img" />
            </span>
            <figcaption>{label}</figcaption>
          </figure>
        )
      })}
    </div>
  </div>
)

export const AsChild = () => (
  <div className={styles.page}>
    <div className={styles.row}>
      {TEAM.slice(0, 3).map((person) => (
        <Avatar.Root asChild className={cx(styles.avatar, styles.link)} key={person.name}>
          <a aria-label={`${person.name}'s profile`} href={`#${person.initials.toLowerCase()}`}>
            <Avatar.Image alt="" className={styles.image} src={photo(person.hue)} />
            <Avatar.Fallback className={styles.fallback}>{person.initials}</Avatar.Fallback>
          </a>
        </Avatar.Root>
      ))}
    </div>
  </div>
)

export const Motion = () => {
  const [round, setRound] = React.useState(0)
  return (
    <div className={styles.page}>
      <div className={styles.group} key={round}>
        {TEAM.slice(0, 4).map((person, index) => (
          <Face className={styles.spring} key={person.name} named person={person} style={{ '--index': index }} />
        ))}
        <span
          aria-label="2 more"
          className={cx(styles.more, styles.spring)}
          role="img"
          style={{ '--index': 4 } as Size}>
          +2
        </span>
      </div>
      <button className={styles.button} onClick={() => setRound((count) => count + 1)} type="button">
        Replay
      </button>
    </div>
  )
}

const ARABIC: IPerson[] = [
  { name: 'أحمد علي', initials: 'أع', hue: 200 },
  { name: 'سارة محمود', initials: 'سم', hue: 330 },
  { name: 'ليلى حسن', initials: 'لح', hue: 150 },
  { name: 'عمر خالد', initials: 'عخ', hue: 30 },
  { name: 'نور سالم', initials: 'نس', hue: 265 },
]

export const Rtl = () => (
  <div className={styles.page} dir="rtl" lang="ar">
    <div className={styles.person}>
      <Face named person={ARABIC[0] ?? ADA} />
      <div className={styles.who}>
        <span className={styles.name}>أحمد علي</span>
        <span className={styles.detail}>مطوّر واجهات أمامية</span>
      </div>
    </div>
    <div className={styles.group}>
      {ARABIC.slice(0, 3).map((person, index) => (
        <Face key={person.name} named person={person} src={index === 1 ? BROKEN : photo(person.hue)} />
      ))}
      <span aria-label="2 آخران" className={styles.more} role="img">
        +2
      </span>
    </div>
  </div>
)
