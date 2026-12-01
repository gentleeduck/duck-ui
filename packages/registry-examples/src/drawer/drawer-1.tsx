'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gentleduck/registry-ui/drawer'
import { Minus, Plus } from 'lucide-react'
import * as React from 'react'
import { Bar, BarChart } from 'recharts'

const HISTORY = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349].map((goal) => ({ goal }))

export default function Drawer1() {
  const [goal, setGoal] = React.useState(350)

  function adjust(by: number) {
    setGoal((current) => Math.max(200, Math.min(400, current + by)))
  }

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Move Goal</DrawerTitle>
            <DrawerDescription>Set your daily activity goal.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            <div className="flex items-center justify-center gap-2">
              <Button
                className="shrink-0 rounded-full"
                disabled={goal <= 200}
                onClick={() => adjust(-10)}
                size="icon-sm"
                variant="outline">
                <Minus aria-hidden="true" />
                <span className="sr-only">Decrease</span>
              </Button>
              <div className="flex-1 text-center">
                <div aria-live="polite" className="font-bold text-7xl tracking-tighter">
                  {goal}
                </div>
                <div className="text-muted-foreground text-xs uppercase">Calories/day</div>
              </div>
              <Button
                className="shrink-0 rounded-full"
                disabled={goal >= 400}
                onClick={() => adjust(10)}
                size="icon-sm"
                variant="outline">
                <Plus aria-hidden="true" />
                <span className="sr-only">Increase</span>
              </Button>
            </div>
            <div className="mt-3 h-30">
              <BarChart data={HISTORY} height={120} width={320}>
                <Bar dataKey="goal" style={{ fill: 'var(--foreground)', opacity: 0.9 }} />
              </BarChart>
            </div>
          </div>
        </div>
        <DrawerFooter className="px-0">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
            <DrawerClose asChild>
              <Button>Submit</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
