import { AnimationIcon, Button } from '@gentleduck/registry-ui/button'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export default function Button20() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="expandIcon">
        <AnimationIcon
          animationIcon={{ icon: <ArrowLeft className="rtl:rotate-180" aria-hidden="true" />, iconPlacement: 'left' }}>
          Back
        </AnimationIcon>
      </Button>
      <Button variant="expandIcon">
        <AnimationIcon
          animationIcon={{
            icon: <ArrowRight className="rtl:rotate-180" aria-hidden="true" />,
            iconPlacement: 'right',
          }}>
          Next
        </AnimationIcon>
      </Button>
    </div>
  )
}
