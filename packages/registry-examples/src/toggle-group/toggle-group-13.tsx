import {
  MotionToggleGroup,
  MotionToggleGroupItem,
  ToggleGroup,
  ToggleGroupItem,
} from '@gentleduck/registry-ui/toggle-group'

export default function ToggleGroup13() {
  return (
    <div className="flex flex-col items-center gap-4">
      <ToggleGroup aria-label="Plan" defaultValue="pro" type="single">
        <ToggleGroupItem value="free">Free</ToggleGroupItem>
        <ToggleGroupItem size="lg" value="pro" variant="outline">
          Pro
        </ToggleGroupItem>
        <ToggleGroupItem value="team">Team</ToggleGroupItem>
      </ToggleGroup>
      <MotionToggleGroup aria-label="Billing" defaultValue="yearly" type="single">
        <MotionToggleGroupItem size="sm" value="monthly">
          Monthly
        </MotionToggleGroupItem>
        <MotionToggleGroupItem size="sm" value="yearly" variant="outline">
          Yearly
        </MotionToggleGroupItem>
      </MotionToggleGroup>
    </div>
  )
}
