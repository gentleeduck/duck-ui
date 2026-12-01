import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@gentleduck/registry-ui/field'
import { RadioGroup, RadioGroupItem } from '@gentleduck/registry-ui/radio-group'

export default function Field8() {
  return (
    <div className="w-full max-w-md">
      <FieldSet>
        <FieldLegend variant="label">Subscription Plan</FieldLegend>
        <FieldDescription>Yearly and lifetime plans offer significant savings.</FieldDescription>
        <RadioGroup defaultValue="monthly">
          <Field orientation="horizontal">
            <RadioGroupItem id="field-8-monthly" value="monthly" />
            <FieldLabel className="font-normal" htmlFor="field-8-monthly">
              Monthly ($9.99/month)
            </FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem id="field-8-yearly" value="yearly" />
            <FieldLabel className="font-normal" htmlFor="field-8-yearly">
              Yearly ($99.99/year)
            </FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem id="field-8-lifetime" value="lifetime" />
            <FieldLabel className="font-normal" htmlFor="field-8-lifetime">
              Lifetime ($299.99)
            </FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
    </div>
  )
}
