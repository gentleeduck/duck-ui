'use client'

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  MotionBreadcrumbItem,
  MotionBreadcrumbSeparator,
} from '@gentleduck/registry-ui/breadcrumb'

export default function Breadcrumb7() {
  return (
    <Breadcrumb aria-label="Breadcrumb set by hand">
      <BreadcrumbList>
        <MotionBreadcrumbItem index={4}>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </MotionBreadcrumbItem>
        <MotionBreadcrumbSeparator index={3} />
        <MotionBreadcrumbItem index={2}>
          <BreadcrumbLink href="/duck-ui">Duck UI</BreadcrumbLink>
        </MotionBreadcrumbItem>
        <MotionBreadcrumbSeparator index={1} />
        <MotionBreadcrumbItem index={0}>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </MotionBreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
