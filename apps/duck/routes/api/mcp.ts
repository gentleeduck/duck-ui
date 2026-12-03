import { createFileRoute } from '@tanstack/react-router'
import { DELETE, GET, OPTIONS, POST } from '~/server/mcp/handler'

export const Route = createFileRoute('/api/mcp')({
  server: {
    handlers: {
      DELETE: ({ request }) => DELETE(request),
      GET: ({ request }) => GET(request),
      OPTIONS: () => OPTIONS(),
      POST: ({ request }) => POST(request),
    },
  },
})
