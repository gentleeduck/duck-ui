import stories from './iframe.html'
import { portrait } from './portrait'

const server = Bun.serve({
  development: { hmr: false },
  port: 9009,
  routes: {
    '/': stories,
    '/iframe.html': stories,
    // Sent after `ms`, up to five seconds, so a story can show a photo still loading.
    '/portrait.svg': async (request) => {
      const query = new URL(request.url).searchParams
      const ms = Math.min(Number(query.get('ms')) || 0, 5000)
      if (ms) await Bun.sleep(ms)
      return new Response(portrait(Number(query.get('hue')) || 0), {
        headers: { 'cache-control': ms ? 'no-store' : 'max-age=3600', 'content-type': 'image/svg+xml' },
      })
    },
  },
})
console.log(`Stories at ${server.url}`)
