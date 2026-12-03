import { createFileRoute } from '@tanstack/react-router'
import { OPTIONS, POST } from '~/server/chat/search'

export const Route = createFileRoute('/api/chat/search')({
  server: { handlers: { OPTIONS: () => OPTIONS(), POST: ({ request }) => POST(request) } },
})
