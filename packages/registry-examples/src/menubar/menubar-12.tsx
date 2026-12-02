'use client'

import { Label } from '@gentleduck/registry-ui/label'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@gentleduck/registry-ui/menubar'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

export default function Menubar12() {
  const [bookmarks, setBookmarks] = React.useState(true)
  const [fullUrls, setFullUrls] = React.useState(false)
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="menubar-12-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="menubar-12-highlight">Sliding highlight</Label>
      </div>
      <Menubar highlight={highlight}>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent highlight={highlight}>
            <MenubarItem>New tab</MenubarItem>
            <MenubarItem>New window</MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email link</MenubarItem>
                <MenubarItem>Messages</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Print</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent highlight={highlight}>
            <MenubarCheckboxItem checked={bookmarks} onCheckedChange={(checked) => setBookmarks(checked === true)}>
              Bookmarks bar
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={fullUrls} onCheckedChange={(checked) => setFullUrls(checked === true)}>
              Full URLs
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem>Reload</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
