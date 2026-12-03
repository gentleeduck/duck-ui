import { cn } from '@gentleduck/libs/cn'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@gentleduck/registry-ui/tabs'

export function Tab({ className, ...props }: React.ComponentProps<typeof Tabs>) {
  return <Tabs className={cn('relative mt-6 w-full', className)} {...props} />
}

export function TabList({ className, ...props }: React.ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={cn('w-full justify-start rounded-none border-b bg-transparent p-0', className)}
      highlight={false}
      {...props}
    />
  )
}
export function TabTrigger({ className, ...props }: React.ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      className={cn(
        'cursor-pointer rounded-none border-0 border-b-2 border-b-transparent bg-transparent px-12 py-2 font-medium shadow-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:border-b-primary dark:bg-transparent dark:aria-selected:border-b-primary',
        className,
      )}
      {...props}
    />
  )
}

export function TabContent({ className, ...props }: React.ComponentProps<typeof TabsContent>) {
  return (
    <TabsContent
      className={cn(
        'relative [&>div[data-dmc-fragment]]:relative [&>div[data-dmc-fragment]]:my-3 [&>div[data-dmc-fragment]]:rounded-lg [&>div[data-dmc-fragment]]:bg-muted/40',
        className,
      )}
      {...props}
    />
  )
}
