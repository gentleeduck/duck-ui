import { resolve } from 'node:path'

// The working directory is the app in dev and in the prerender, and on Vercel the function's own folder, where the
// build copies the docs (`vite.config.ts`).
export const CONTENT_DIR = resolve(process.cwd(), 'content', 'docs')
