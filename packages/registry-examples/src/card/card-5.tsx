'use client'

import { MotionButton } from '@gentleduck/registry-ui/button'
import {
  CardDescription,
  CardTitle,
  MotionCard,
  MotionCardContent,
  MotionCardFooter,
  MotionCardHeader,
} from '@gentleduck/registry-ui/card'
import { MotionInput } from '@gentleduck/registry-ui/input'
import { MotionLabel } from '@gentleduck/registry-ui/label'
import {
  MotionSelect,
  MotionSelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@gentleduck/registry-ui/select'

export default function Card5() {
  return (
    <MotionCard className="w-87.5">
      <MotionCardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>Deploy your new project in one-click.</CardDescription>
      </MotionCardHeader>
      <MotionCardContent>
        <form id="card-5-form" onSubmit={(event) => event.preventDefault()}>
          <div className="grid w-full items-center gap-4">
            <div className="grid gap-1.5">
              <MotionLabel htmlFor="card-5-name" index={0}>
                Name
              </MotionLabel>
              <MotionInput id="card-5-name" placeholder="Name of your project" index={1} />
            </div>
            <div className="grid gap-1.5">
              <MotionLabel htmlFor="card-5-framework" index={2}>
                Framework
              </MotionLabel>
              <MotionSelect>
                <SelectTrigger id="card-5-framework" className="w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <MotionSelectContent>
                  <SelectItem value="next">Next.js</SelectItem>
                  <SelectItem value="sveltekit">SvelteKit</SelectItem>
                  <SelectItem value="astro">Astro</SelectItem>
                  <SelectItem value="nuxt">Nuxt.js</SelectItem>
                </MotionSelectContent>
              </MotionSelect>
            </div>
          </div>
        </form>
      </MotionCardContent>
      <MotionCardFooter>
        <MotionButton variant="outline">Cancel</MotionButton>
        <MotionButton form="card-5-form" type="submit">
          Deploy
        </MotionButton>
      </MotionCardFooter>
    </MotionCard>
  )
}
