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

const DAYS = [
  { day: 'Day 1', plan: 'Land in the afternoon, drop the bags and walk down to the river for dinner.' },
  {
    day: 'Day 2',
    plan: 'Take the old tram up the hill early, before the queues, and spend the morning in the castle grounds.',
  },
  { day: 'Day 3', plan: 'A slow day in the market hall, then the museum of tiles until it closes.' },
  { day: 'Day 4', plan: 'Train along the coast to the beach towns, back in time for the sunset from the bluffs.' },
  { day: 'Day 5', plan: 'Rent bikes and follow the river path west as far as the tower.' },
  { day: 'Day 6', plan: 'Day trip to the palaces in the hills. Book the first train, and take a coat.' },
  { day: 'Day 7', plan: 'Nothing planned. Coffee, a bookshop, and a long lunch.' },
  { day: 'Day 8', plan: 'Ferry across the river and walk back over the bridge at dusk.' },
  { day: 'Day 9', plan: 'Cooking class in the morning, then pack whatever did not get eaten.' },
  { day: 'Day 10', plan: 'One last pastry, and leave for the airport by noon.' },
]

const DRAWER_SIDES = ['top', 'right', 'bottom', 'left'] as const

export default function Drawer8() {
  return (
    <div className="flex flex-wrap gap-2">
      {DRAWER_SIDES.map((side) => (
        <Drawer key={side} direction={side}>
          <DrawerTrigger asChild>
            <Button className="capitalize" variant="outline">
              {side}
            </Button>
          </DrawerTrigger>
          <DrawerContent className="data-[direction=bottom]:max-h-[50dvh] data-[direction=top]:max-h-[50dvh]">
            <DrawerHeader>
              <DrawerTitle>Ten days in Lisbon</DrawerTitle>
              <DrawerDescription>A plan for each day of the trip.</DrawerDescription>
            </DrawerHeader>
            <div className="no-scrollbar overflow-y-auto px-4 pb-4">
              {DAYS.map((item) => (
                <p className="mb-4 text-sm leading-normal" key={item.day}>
                  <strong>{item.day}.</strong> {item.plan}
                </p>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button>Got it</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  )
}
