// The arrow outlines its curve in --popover-border-color, so every content defines it. The arrow sits outside the
// content's box, where the content's own scroll would clip it, so content holding one keeps no height limit.
export const popoverContentStyle =
  'relative z-50 max-h-(--gentleduck-popover-content-available-height) w-72 origin-(--gentleduck-popover-content-transform-origin) flex flex-col gap-4 overflow-y-auto overscroll-contain rounded-md border border-(--popover-border-color) bg-popover p-4 text-start text-popover-foreground text-sm shadow-md outline-hidden [--popover-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)] has-[[data-slot=popper-arrow]]:max-h-none has-[[data-slot=popper-arrow]]:overflow-visible'
