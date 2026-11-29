import { cva } from '@gentleduck/variants'

// Each item overlaps the one before by a pixel so their borders merge; the item after a separator must not, or it
// covers the separator, and neither must an item in a group of groups, or the gap between them loses that pixel.
export const buttonGroupVariants = cva(
  "flex w-fit items-stretch has-[>[data-slot=button-group]]:gap-2 [&>*]:relative [&>*]:hover:z-[1] [&>*]:focus-visible:z-10 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-md [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    defaultVariants: {
      orientation: 'horizontal',
    },
    variants: {
      orientation: {
        horizontal: `
[&>*:not(:first-child)]:rounded-s-none
[&>*:not(:last-child)]:rounded-e-none
[&>*:nth-last-child(2):has(+span[aria-hidden])]:!rounded-e-md
[&>*:not(:first-child)]:-ms-px
[&>[data-slot=separator]+*]:ms-0
has-[>[data-slot=button-group]]:[&>*:not(:first-child)]:ms-0
`,
        vertical: `
flex-col
[&>*:not(:first-child)]:rounded-t-none
[&>*:not(:last-child)]:rounded-b-none
[&>*:not(:first-child)]:-mt-px
[&>[data-slot=separator]+*]:mt-0
has-[>[data-slot=button-group]]:[&>*:not(:first-child)]:mt-0
`,
      },
    },
  },
)
