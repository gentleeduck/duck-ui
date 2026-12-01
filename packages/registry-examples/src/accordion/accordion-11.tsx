'use client'

import {
  MotionAccordion,
  MotionAccordionContent,
  MotionAccordionItem,
  MotionAccordionTrigger,
} from '@gentleduck/registry-ui/accordion'

const RELEASES = [
  { notes: 'Search across every workspace, and exports twice as fast.', version: 'Version 2.4' },
  { notes: 'Dark mode follows your system setting.', version: 'Version 2.3' },
  { notes: 'Shared links can expire after a time you choose.', version: 'Version 2.2' },
]

export default function Accordion11() {
  return (
    <MotionAccordion className="w-87.5" defaultValue="Version 2.4" type="single">
      {RELEASES.map((release) => (
        <MotionAccordionItem key={release.version} value={release.version}>
          <MotionAccordionTrigger>{release.version}</MotionAccordionTrigger>
          <MotionAccordionContent>{release.notes}</MotionAccordionContent>
        </MotionAccordionItem>
      ))}
    </MotionAccordion>
  )
}
