'use client'

import { Label } from '@gentleduck/registry-ui/label'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@gentleduck/registry-ui/navigation-menu'
import { Switch } from '@gentleduck/registry-ui/switch'
import * as React from 'react'

const sections = [
  { links: ['Analytics', 'Automations', 'Reports'], name: 'Products' },
  { links: ['Guides', 'Changelog', 'Community'], name: 'Resources' },
]

export default function NavigationMenu8() {
  const [highlight, setHighlight] = React.useState(true)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch checked={highlight} id="navigation-menu-8-highlight" onCheckedChange={setHighlight} />
        <Label htmlFor="navigation-menu-8-highlight">Sliding highlight</Label>
      </div>
      <NavigationMenu aria-label="Site" highlight={highlight}>
        <NavigationMenuList>
          {sections.map((section) => (
            <NavigationMenuItem key={section.name} value={section.name}>
              <NavigationMenuTrigger>{section.name}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-48 gap-1 p-2">
                  {section.links.map((link) => (
                    <li key={link}>
                      <NavigationMenuLink href={`#${link.toLowerCase()}`}>{link}</NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
          <NavigationMenuItem>
            <NavigationMenuLink className={navigationMenuTriggerStyle()} href="#pricing">
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
