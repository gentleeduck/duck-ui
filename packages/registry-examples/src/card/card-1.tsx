import { Button } from '@gentleduck/registry-ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@gentleduck/registry-ui/card'
import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@gentleduck/registry-ui/select'

export default function Card1() {
  return (
    <Card className="w-87.5">
      <CardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>Deploy your new project in one-click.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="card-1-form" onSubmit={(event) => event.preventDefault()}>
          <div className="grid w-full items-center gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="card-1-name">Name</Label>
              <Input id="card-1-name" placeholder="Name of your project" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="card-1-framework">Framework</Label>
              <Select>
                <SelectTrigger id="card-1-framework" className="w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="next">Next.js</SelectItem>
                  <SelectItem value="sveltekit">SvelteKit</SelectItem>
                  <SelectItem value="astro">Astro</SelectItem>
                  <SelectItem value="nuxt">Nuxt.js</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter>
        <Button variant="outline">Cancel</Button>
        <Button form="card-1-form" type="submit">
          Deploy
        </Button>
      </CardFooter>
    </Card>
  )
}
