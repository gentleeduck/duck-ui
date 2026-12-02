import {
  MotionTabs,
  MotionTabsContent,
  MotionTabsContents,
  MotionTabsList,
  MotionTabsTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@gentleduck/registry-ui/tabs'

export default function Tabs7() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Tabs className="w-72">
        <TabsList>
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger defaultChecked value="week">
            Week
          </TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>
        <TabsContent value="day">Today's events.</TabsContent>
        <TabsContent value="week">This week's events.</TabsContent>
        <TabsContent value="month">This month's events.</TabsContent>
      </Tabs>
      <MotionTabs className="w-72">
        <MotionTabsList>
          <MotionTabsTrigger value="list">List</MotionTabsTrigger>
          <MotionTabsTrigger defaultChecked value="board">
            Board
          </MotionTabsTrigger>
        </MotionTabsList>
        <MotionTabsContents>
          <MotionTabsContent value="list">Tasks as a list.</MotionTabsContent>
          <MotionTabsContent value="board">Tasks on a board.</MotionTabsContent>
        </MotionTabsContents>
      </MotionTabs>
    </div>
  )
}
