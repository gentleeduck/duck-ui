'use client'

import { Label } from '@gentleduck/registry-ui/label'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from '@gentleduck/registry-ui/sidebar'
import { Switch } from '@gentleduck/registry-ui/switch'
import { Archive, Inbox, Send } from 'lucide-react'
import * as React from 'react'

export default function Sidebar23() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="sidebar-23-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="sidebar-23-highlight">Sliding highlight</Label>
      </div>
      <SidebarProvider className="h-72 min-h-0 w-auto">
        <Sidebar className="h-72 rounded-md border" collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu highlight={highlight}>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <Inbox aria-hidden="true" />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#unread">Unread</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#flagged">Flagged</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Send aria-hidden="true" />
                    <span>Sent</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Archive aria-hidden="true" />
                    <span>Archive</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  )
}
