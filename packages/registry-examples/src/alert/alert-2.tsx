import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { InfoIcon } from 'lucide-react'

export default function Alert2() {
  return (
    <Alert className="max-w-xl">
      <InfoIcon aria-hidden="true" />
      <AlertTitle>Set up Tailwind CSS v4 first</AlertTitle>
      <AlertDescription>
        <p>The components are styled with Tailwind, so your project needs it before you add one:</p>
        <ul className="mt-2 list-inside list-disc">
          <li>Install tailwindcss and the plugin for your bundler</li>
          <li>Import tailwindcss at the top of your main CSS file</li>
          <li>Restart the dev server</li>
        </ul>
        <p>
          The{' '}
          <a className="font-medium underline underline-offset-4" href="https://tailwindcss.com/docs/installation">
            Tailwind install guide
          </a>{' '}
          has the steps for each framework.
        </p>
      </AlertDescription>
    </Alert>
  )
}
