'use client'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@gentleduck/registry-ui/sidebar'

export default function Sidebar17() {
  // The transform holds the sidebar's fixed panel inside the example instead of the page.
  return (
    <div className="relative flex h-full w-full overflow-hidden [transform:translateZ(0)]">
      <SidebarProvider className="min-h-0">
        <Sidebar mobileDescription="Every page of the help centre." mobileTitle="Help centre">
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {['Getting started', 'Billing', 'Accounts'].map((page) => (
                  <SidebarMenuItem key={page}>
                    <SidebarMenuButton>{page}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <div className="flex items-center gap-2 p-4 text-sm">
          <SidebarTrigger />
          On a phone the sidebar opens as a sheet named by mobileTitle and mobileDescription.
        </div>
      </SidebarProvider>
    </div>
  )
}
