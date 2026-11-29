// The arrow outlines its curve in --hover-card-border-color, so every content defines it. The arrow sits outside the
// content's box, where the content's own scroll would clip it, so content holding one keeps no height limit.
export const hoverCardContentStyle =
  'relative z-50 max-h-(--gentleduck-hover-card-content-available-height) w-64 origin-(--gentleduck-hover-card-content-transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-(--hover-card-border-color) bg-popover p-4 text-popover-foreground text-sm shadow-md outline-hidden [--hover-card-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)] has-[[data-slot=popper-arrow]]:max-h-none has-[[data-slot=popper-arrow]]:overflow-visible'
