import {
  MotionTypographyH4,
  MotionTypographyLarge,
  MotionTypographyList,
  MotionTypographyListItem,
  MotionTypographySmall,
} from '@gentleduck/registry-ui/typography'

const STEPS = ['Create a project', 'Invite your team', 'Ship the first release']

export default function Typography20() {
  return (
    <div className="max-w-sm">
      <MotionTypographyH4 index={0}>Getting started</MotionTypographyH4>
      <MotionTypographyLarge index={1}>Three steps, each one after the last.</MotionTypographyLarge>
      <MotionTypographyList>
        {STEPS.map((step, i) => (
          <MotionTypographyListItem index={i + 2} key={step}>
            {step}
          </MotionTypographyListItem>
        ))}
      </MotionTypographyList>
      <MotionTypographySmall index={STEPS.length + 2}>
        Each line enters 50ms after the one before.
      </MotionTypographySmall>
    </div>
  )
}
