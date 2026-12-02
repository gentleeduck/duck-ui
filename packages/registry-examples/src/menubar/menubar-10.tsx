import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@gentleduck/registry-ui/menubar'

export default function Menubar10() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent className="w-52">
          <MenubarLabel inset>Appearance</MenubarLabel>
          <MenubarItem inset>Zoom In</MenubarItem>
          <MenubarItem inset>Zoom Out</MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger inset>Panels</MenubarSubTrigger>
            <MenubarPortal>
              <MenubarSubContent>
                <MenubarItem>Sidebar</MenubarItem>
                <MenubarItem>Terminal</MenubarItem>
              </MenubarSubContent>
            </MenubarPortal>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
