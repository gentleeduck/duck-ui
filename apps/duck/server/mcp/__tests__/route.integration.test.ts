import { resolve } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'
import { DELETE as MCP_DELETE, GET as MCP_GET, OPTIONS as MCP_OPTIONS, POST as MCP_POST } from '../handler'
import { GET as MCP_HEALTH_GET, OPTIONS as MCP_HEALTH_OPTIONS } from '../health'

const CONTENT_DIR_ENV_VAR = 'DUCK_UI_DOCS_CONTENT_DIR'
const DOCS_CONTENT_DIR = resolve(import.meta.dirname, '../../../content/docs/duck-ui')
const MCP_URL = new URL('http://localhost/api/mcp')
const MCP_HEALTH_URL = new URL('http://localhost/api/mcp/health')

const openResponses = new Set<Response>()

function trackResponse(response: Response): Response {
  openResponses.add(response)
  return response
}

async function closeTrackedResponses(): Promise<void> {
  await Promise.allSettled(
    [...openResponses].map(async (response) => {
      openResponses.delete(response)
      await response.body?.cancel()
    }),
  )
}

async function routeFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const request =
    input instanceof Request ? input : new Request(input instanceof URL ? input.toString() : String(input), init)

  const url = new URL(request.url)

  if (url.pathname === '/api/mcp') {
    if (request.method === 'POST') return trackResponse(await MCP_POST(request))
    if (request.method === 'GET') return trackResponse(await MCP_GET(request))
    if (request.method === 'DELETE') return trackResponse(await MCP_DELETE(request))
    if (request.method === 'OPTIONS') return trackResponse(await MCP_OPTIONS())
  }

  if (url.pathname === '/api/mcp/health') {
    if (request.method === 'GET') return trackResponse(await MCP_HEALTH_GET())
    if (request.method === 'OPTIONS') return trackResponse(await MCP_HEALTH_OPTIONS())
  }

  return trackResponse(new Response('Not found', { status: 404 }))
}

describe('MCP route integration', () => {
  const previousContentDir = process.env[CONTENT_DIR_ENV_VAR]

  beforeAll(() => {
    process.env[CONTENT_DIR_ENV_VAR] = DOCS_CONTENT_DIR
  })

  afterAll(() => {
    if (previousContentDir === undefined) {
      delete process.env[CONTENT_DIR_ENV_VAR]
    } else {
      process.env[CONTENT_DIR_ENV_VAR] = previousContentDir
    }
  })

  afterEach(async () => {
    await closeTrackedResponses()
  })

  test('health route reports docs and tools', async () => {
    const response = await MCP_HEALTH_GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('access-control-allow-origin')).toBe('*')
    expect(response.headers.get('access-control-allow-headers')).toContain('Mcp-Session-Id')

    const payload = (await response.json()) as {
      status: string
      toolCount: number
      docs: {
        docCount: number
        categories: string[]
        indexedTermCount: number
        cacheAgeMs: number
        cacheTtlMs: number
        cache: {
          source: 'memory' | 'persistent' | 'incremental' | 'rebuild'
          cacheFilePath: string | null
          persistedEntries: number
        }
      }
    }

    expect(payload.status).toBe('ok')
    expect(payload.toolCount).toBe(9)
    expect(payload.docs.docCount).toBeGreaterThan(0)
    expect(payload.docs.categories).toContain('components')
    expect(payload.docs.indexedTermCount).toBeGreaterThan(0)
    expect(payload.docs.cacheAgeMs).toBeGreaterThanOrEqual(0)
    expect(payload.docs.cacheTtlMs).toBeGreaterThan(0)
    expect(payload.docs.cache.source).toBeTruthy()
    expect(payload.docs.cache.persistedEntries).toBeGreaterThan(0)
  })

  test('OPTIONS responses advertise MCP browser transport headers', async () => {
    const mcpOptions = await MCP_OPTIONS()
    expect(mcpOptions.status).toBe(204)
    expect(mcpOptions.headers.get('access-control-allow-headers')).toContain('Mcp-Session-Id')
    expect(mcpOptions.headers.get('access-control-expose-headers')).toContain('Mcp-Session-Id')
    expect(mcpOptions.headers.get('access-control-max-age')).toBe('86400')

    const healthOptions = await MCP_HEALTH_OPTIONS()
    expect(healthOptions.status).toBe(204)
    expect(healthOptions.headers.get('access-control-allow-headers')).toContain('Mcp-Session-Id')
    expect(healthOptions.headers.get('access-control-max-age')).toBe('86400')
  })

  test('initialize answers JSON with no session, so the next request may reach any instance', async () => {
    const response = await MCP_POST(
      new Request(MCP_URL, {
        body: JSON.stringify({
          id: 1,
          jsonrpc: '2.0',
          method: 'initialize',
          params: {
            capabilities: {},
            clientInfo: { name: 'duck-ui-manual-route-test', version: '1.0.0' },
            protocolVersion: '2025-03-26',
          },
        }),
        headers: { accept: 'application/json, text/event-stream', 'content-type': 'application/json' },
        method: 'POST',
      }),
    )

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    expect(response.headers.get('mcp-session-id')).toBeNull()
    const payload = (await response.json()) as { result?: { serverInfo?: { name: string } } }
    expect(payload.result?.serverInfo?.name).toBeTruthy()
  })

  test('a GET is refused with a JSON-RPC error, since the server keeps no stream to resume', async () => {
    for (const method of ['GET', 'DELETE'] as const) {
      const response = await (method === 'GET' ? MCP_GET : MCP_DELETE)(
        new Request(MCP_URL, { headers: { accept: 'text/event-stream' }, method }),
      )

      expect(response.status).toBe(405)
      expect(response.headers.get('access-control-allow-origin')).toBe('*')
      const payload = (await response.json()) as { error?: { code: number; message: string } }
      expect(payload.error).toEqual({ code: -32000, message: expect.stringContaining('stateless') })
    }
  })

  test('an SDK client lists and calls tools with no session', async () => {
    const transport = new StreamableHTTPClientTransport(MCP_URL, { fetch: routeFetch })
    const client = new Client({ name: 'duck-ui-route-test-client', version: '1.0.0' })

    try {
      await client.connect(transport)

      const tools = await client.listTools()
      expect(tools.tools).toHaveLength(9)
      expect(transport.sessionId).toBeUndefined()

      const result = await client.callTool({
        arguments: { category: 'components', limit: 2, query: 'button' },
        name: 'search_docs',
      })
      const text =
        result.content
          ?.filter((item) => item.type === 'text')
          .map((item) => item.text ?? '')
          .join('\n') ?? ''

      expect(text).toContain('`components/button`')
    } finally {
      await Promise.allSettled([client.close(), transport.close()])
    }
  })
})
