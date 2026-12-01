import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@gentleduck/registry-ui/field'
import { Input } from '@gentleduck/registry-ui/input'

export default function Field6() {
  return (
    <div className="w-full max-w-md">
      <FieldSet>
        <FieldLegend>Address Information</FieldLegend>
        <FieldDescription>We need your address to deliver your order.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="field-6-street">Street Address</FieldLabel>
            <Input id="field-6-street" placeholder="123 Main St" type="text" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="field-6-city">City</FieldLabel>
              <Input id="field-6-city" placeholder="New York" type="text" />
            </Field>
            <Field>
              <FieldLabel htmlFor="field-6-zip">Postal Code</FieldLabel>
              <Input id="field-6-zip" placeholder="10001" type="text" />
            </Field>
          </div>
        </FieldGroup>
      </FieldSet>
    </div>
  )
}
