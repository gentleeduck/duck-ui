import { createFileRoute } from '@tanstack/react-router'
import { GET } from '~/server/og/image'

export const Route = createFileRoute('/og')({
  server: { handlers: { GET: ({ request }) => GET(request) } },
})
