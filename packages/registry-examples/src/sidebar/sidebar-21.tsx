'use client'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarTrigger,
} from '@gentleduck/registry-ui/sidebar'
import { Home, Inbox, PanelLeftOpen, Settings } from 'lucide-react'

const ITEMS = [
  { icon: Home, title: 'Home' },
  { icon: Inbox, title: 'Inbox' },
  { icon: Settings, title: 'Settings' },
]

export default function Sidebar21() {
  return (
    <div className="relative flex h-full w-full overflow-hidden [transform:translateZ(0)]">
      <SidebarProvider className="min-h-0" defaultOpen={false}>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarMenu>
                {ITEMS.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton tooltip={item.title} variant="outline">
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Loading projects</SidebarGroupLabel>
              <SidebarMenu>
                {['70%', '45%', '60%'].map((width) => (
                  <SidebarMenuItem key={width}>
                    <SidebarMenuSkeleton showIcon width={width} />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset asChild>
          <div>
            <header className="flex h-12 items-center gap-2 px-4">
              <SidebarTrigger icon={<PanelLeftOpen aria-hidden="true" />} />
              <span className="text-muted-foreground text-sm">Starts collapsed to icons.</span>
            </header>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
