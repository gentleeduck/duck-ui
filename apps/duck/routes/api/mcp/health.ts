import { createFileRoute } from '@tanstack/react-router'
import { GET, OPTIONS } from '~/server/mcp/health'

export const Route = createFileRoute('/api/mcp/health')({
  server: { handlers: { GET: () => GET(), OPTIONS: () => OPTIONS() } },
})
