import { createFileRoute } from '@tanstack/react-router'
import { OPTIONS, POST } from '~/server/chat/handler'

export const Route = createFileRoute('/api/chat')({
  server: { handlers: { OPTIONS: () => OPTIONS(), POST: ({ request }) => POST(request) } },
})
