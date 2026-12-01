import { Checkbox } from '@gentleduck/registry-ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@gentleduck/registry-ui/field'
import { Switch } from '@gentleduck/registry-ui/switch'

export default function Field11() {
  return (
    <div className="w-full max-w-md">
      <FieldGroup>
        <FieldSet>
          <FieldLegend variant="label">Notifications</FieldLegend>
          <FieldDescription>Pick where updates reach you.</FieldDescription>
          <FieldGroup className="gap-3">
            <FieldLabel htmlFor="field-11-email">
              <Field orientation="horizontal">
                <Checkbox defaultChecked id="field-11-email" />
                <FieldContent>
                  <FieldTitle>Email</FieldTitle>
                  <FieldDescription>A digest of the day&apos;s activity.</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
            <FieldLabel htmlFor="field-11-push">
              <Field orientation="horizontal">
                <Checkbox id="field-11-push" />
                <FieldContent>
                  <FieldTitle>Push</FieldTitle>
                  <FieldDescription>Mentions and replies, as they happen.</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
          </FieldGroup>
        </FieldSet>
        <FieldLabel htmlFor="field-11-share-usage">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>Share usage data</FieldTitle>
              <FieldDescription>Help improve the product with anonymous usage data.</FieldDescription>
            </FieldContent>
            <Switch id="field-11-share-usage" />
          </Field>
        </FieldLabel>
      </FieldGroup>
    </div>
  )
}
