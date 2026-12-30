/** Each package's install snippet for its landing, which `plugins/landing-install.ts` splits into highlighted steps. */
export const INSTALL_CODE: Record<string, string> = {
  'duck-auth': `# Install
bun add @gentleduck/auth

# Mount on Express
import { mountSignIn } from '@gentleduck/auth/server/express'
app.post('/auth/signin', mountSignIn(auth))`,
  'duck-calendar': `# Install
bun add @gentleduck/calendar

# Use it
import { NativeAdapter, useCalendar } from '@gentleduck/calendar'`,
  'duck-cli': `# Set up your project
npx @gentleduck/cli init

# Add components
npx @gentleduck/cli add button`,
  'duck-error': `# Install
bun add @gentleduck/error

# Define a kit
import { createErrorKit, fault } from '@gentleduck/error'

export const AppError = createErrorKit('AppError', {
  NOT_FOUND: fault<{ id: string }>(404),
})`,
  'duck-gen': `# Install
bun add -D @gentleduck/gen

# Generate types
bunx duck-gen`,
  'duck-hooks': `# Install
bun add @gentleduck/hooks

# Import a hook
import { useDebounce } from '@gentleduck/hooks/use-debounce'`,
  'duck-iam': `# Install
bun add @gentleduck/iam

# Define your actions, resources and roles
import { createIam } from '@gentleduck/iam/core'

export const access = createIam({
  actions: ['read', 'update'] as const,
  resources: ['post'] as const,
  roles: ['viewer', 'editor'] as const,
})`,
  'duck-lazy': `# Install
bun add @gentleduck/lazy

# Lazy-mount a subtree
import { DuckLazyComponent } from '@gentleduck/lazy/lazy-component'`,
  'duck-libs': `# Install
bun add @gentleduck/libs

# Import a helper
import { cn } from '@gentleduck/libs/cn'`,
  'duck-motion': `# Install
bun add @gentleduck/motion

# Import the helpers
import { motionTransition, useDuckReducedMotion } from '@gentleduck/motion'`,
  'duck-primitives': `# Install
bun add @gentleduck/primitives

# Import a primitive
import { Root, Trigger, Portal, Content } from '@gentleduck/primitives/dialog'`,
  'duck-query': `# Install
bun add @gentleduck/query axios

# Create a typed client
import { createDuckQueryClient } from '@gentleduck/query'
import type { Routes } from './generated'

export const api = createDuckQueryClient<Routes>({ baseURL: '/api' })`,
  'duck-registry-build': `# Install
bun add -D @gentleduck/registry-build

# Build your registry
bunx registry-build build`,
  'duck-shortcut': `# Install (deprecated)
bun add @gentleduck/shortcut

# Switch to duck-vim
bun add @gentleduck/vim`,
  'duck-state': `# Install
bun add @gentleduck/state

# Create an atom
import { atom, createStore } from '@gentleduck/state'`,
  'duck-template': `# Install
cargo install duck-template

# New project
duck-template init --name my-app

# From a variant
duck-template create --variant api --name my-api`,
  'duck-ttest': `# Install
bun add -D @gentleduck/ttest

# Write a type test
import type { AssertTrue, Equal } from '@gentleduck/ttest/assert'

type _test = AssertTrue<Equal<Uppercase<'gentle'>, 'GENTLE'>, 'uppercase works'>`,
  'duck-ttlog': `// Add to Cargo.toml
[dependencies]
ttlog = "0.2"

// Use it
use ttlog::{Trace, info};

Trace::init();
info!("hello from ttlog");`,
  'duck-ui': `# Set up your project
npx @gentleduck/cli init

# Add your first component
npx @gentleduck/cli add button`,
  'duck-upload': `# Install
bun add @gentleduck/upload

# Use it
import { useUpload } from '@gentleduck/upload/react'
import { directStrategy } from '@gentleduck/upload/strategies'

const { upload, progress, pause, resume } = useUpload({
  strategy: directStrategy({ endpoint: '/api/upload' }),
})`,
  'duck-variants': `# Install
bun add @gentleduck/variants

# Define variants
import { cva, type VariantProps } from '@gentleduck/variants'`,
  'duck-vim': `# Install
bun add @gentleduck/vim

# Bind your first shortcut
import { KeyProvider, useKeyBind } from '@gentleduck/vim/react'`,
}
