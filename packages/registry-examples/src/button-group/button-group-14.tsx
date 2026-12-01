import { Button } from '@gentleduck/registry-ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@gentleduck/registry-ui/button-group'

export default function ButtonGroup14() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Text alignment" orientation="horizontal">
        <Button variant="secondary">Left</Button>
        <ButtonGroupSeparator orientation="vertical" />
        <Button variant="secondary">Center</Button>
        <ButtonGroupSeparator orientation="vertical" />
        <Button variant="secondary">Right</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Layer order" orientation="vertical">
        <Button variant="secondary">Bring forward</Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button variant="secondary">Send backward</Button>
      </ButtonGroup>
    </div>
  )
}
