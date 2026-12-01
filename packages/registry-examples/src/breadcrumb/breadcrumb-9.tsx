'use client'

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  MotionBreadcrumbItem,
  MotionBreadcrumbList,
  MotionBreadcrumbSeparator,
} from '@gentleduck/registry-ui/breadcrumb'

export default function Breadcrumb9() {
  return (
    <Breadcrumb aria-label="Breadcrumb with a staggered entrance">
      <MotionBreadcrumbList>
        <MotionBreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </MotionBreadcrumbItem>
        <MotionBreadcrumbSeparator />
        <MotionBreadcrumbItem>
          <BreadcrumbLink href="/www/introduction">Docs</BreadcrumbLink>
        </MotionBreadcrumbItem>
        <MotionBreadcrumbSeparator />
        <MotionBreadcrumbItem>
          <BreadcrumbLink href="/duck-ui">Duck UI</BreadcrumbLink>
        </MotionBreadcrumbItem>
        <MotionBreadcrumbSeparator />
        <MotionBreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </MotionBreadcrumbItem>
      </MotionBreadcrumbList>
    </Breadcrumb>
  )
}
