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
import * as React from 'react'

type Point = [number, number]

interface IStroke {
  id: number
  points: Point[]
}

export default function Drawer13() {
  const [strokes, setStrokes] = React.useState<IStroke[]>([])
  const drawing = React.useRef(false)
  const nextId = React.useRef(0)

  function at(event: React.PointerEvent<SVGSVGElement>): Point {
    const box = event.currentTarget.getBoundingClientRect()
    return [Math.round(event.clientX - box.left), Math.round(event.clientY - box.top)]
  }

  return (
    <Drawer handleOnly>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Sign for the parcel</DrawerTitle>
            <DrawerDescription>Draw inside the box. Only the handle above moves the drawer.</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <svg
              aria-label="Signature"
              className="h-40 w-full touch-none rounded-md border bg-muted/40"
              onPointerDown={(event) => {
                drawing.current = true
                event.currentTarget.setPointerCapture(event.pointerId)
                const stroke = { id: nextId.current++, points: [at(event)] }
                setStrokes((current) => [...current, stroke])
              }}
              onPointerMove={(event) => {
                if (!drawing.current) return
                const point = at(event)
                setStrokes((current) =>
                  current.map((stroke, index) =>
                    index === current.length - 1 ? { ...stroke, points: [...stroke.points, point] } : stroke,
                  ),
                )
              }}
              onPointerUp={() => {
                drawing.current = false
              }}
              role="img">
              {strokes.map((stroke) => (
                <polyline
                  className="fill-none stroke-2 stroke-foreground"
                  key={stroke.id}
                  points={stroke.points.map((point) => point.join(',')).join(' ')}
                />
              ))}
            </svg>
          </div>
        </div>
        <DrawerFooter className="px-0">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-2 px-4">
            <DrawerClose asChild>
              <Button disabled={strokes.length === 0}>Confirm</Button>
            </DrawerClose>
            <Button onClick={() => setStrokes([])} variant="outline">
              Clear
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
