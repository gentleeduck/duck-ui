/** A package's name and summary, for its landing's head and for labels that name the package. */
export const LANDING_HEADS: Record<string, { title: string; description: string }> = {
  'duck-auth': {
    description:
      'Passwords, magic links, OAuth, passkeys, API keys, and SAML behind one typed engine. Bring your own framework, database, and mailer.',
    title: 'Duck Auth',
  },
  'duck-calendar': {
    description:
      'Headless date logic with full keyboard and ARIA support. Four calendar systems and seven date adapters in about 5 KB gzipped.',
    title: 'Duck Calendar',
  },
  'duck-cli': {
    description:
      'Scaffold a project and copy gentleduck/ui components into it. Five commands: init, add, update, diff, and list.',
    title: 'Duck CLI',
  },
  'duck-error': {
    description:
      'Typed error classes built from a registry of codes. Secrets stay out of your logs, and it runs anywhere with zero dependencies.',
    title: '@gentleduck/error',
  },
  'duck-gen': {
    description:
      'Duck Gen reads your TypeScript server and writes .d.ts files, so client types always match your routes and message keys.',
    title: 'Duck Gen',
  },
  'duck-hooks': {
    description:
      'Debounce, media queries, clipboard, composed refs, and stable IDs. Each hook has its own subpath, so you only bundle what you import.',
    title: 'Duck Hooks',
  },
  'duck-iam': {
    description:
      'Roles and attribute rules in one access control engine. Enforce policies on Express, NestJS, Hono, or Next.js, and reuse them in React or Vue.',
    title: 'Duck IAM',
  },
  'duck-lazy': {
    description:
      'Lazy-load components and images in React with IntersectionObserver. SSR-safe, with zero dependencies.',
    title: 'Duck Lazy',
  },
  'duck-libs': {
    description:
      'cn(), filteredObject, groupArray, parseDate, and the other small utilities gentleduck runs on. Each helper has its own subpath.',
    title: 'Duck Libs',
  },
  'duck-motion': {
    description:
      'Duration tokens, easing curves, springs, and presets that respect reduced motion. Optional loaders keep the motion library light.',
    title: 'Duck Motion',
  },
  'duck-primitives': {
    description:
      'Headless React primitives with roles, focus, and keyboard handled for you. Shared internals keep Alert Dialog at 1.6 KB and Popover at 2.4 KB.',
    title: 'Duck Primitives',
  },
  'duck-query': {
    description:
      'A typed Axios client. Feed it a Duck Gen route map or your own, and bodies, params, queries, and responses are all typed.',
    title: 'Duck Query',
  },
  'duck-registry-build': {
    description:
      'A build system for component registries, driven by extensions. Typed sources, a configurable pipeline, and a UI preset to start from.',
    title: 'Duck Registry Build',
  },
  'duck-shortcut': {
    description:
      'A React hook for keyboard shortcuts, now deprecated in favor of @gentleduck/vim. The docs stay up for existing users.',
    title: 'Duck Shortcut',
  },
  'duck-state': {
    description:
      'Atom-based state for React, inspired by Jotai. Derived atoms track their own dependencies, and the store works outside React too.',
    title: 'Duck State',
  },
  'duck-template': {
    description:
      'A project scaffolder written in Rust. Templates are JSON, with variants, remote configs, and CLI flags passed straight into your files.',
    title: 'Duck Template',
  },
  'duck-ttest': {
    description:
      'Compile-time type tests and more than 200 utility types for TypeScript. No test runner and no runtime cost.',
    title: 'Duck TType',
  },
  'duck-ttlog': {
    description:
      'A fast, low-allocation logging framework for Rust. Lock-free ring buffer, compile-time macros, and snapshots that survive a crash.',
    title: 'Duck TTLog',
  },
  'duck-ui': {
    description:
      'Styled Tailwind components built on @gentleduck/primitives. The CLI copies the source into your project, so every file is yours.',
    title: 'Duck UI',
  },
  'duck-upload': {
    description:
      'A file upload engine with React bindings. Pause, resume, and retry uploads, and pick them up again after a reload.',
    title: 'Duck Upload',
  },
  'duck-variants': {
    description:
      'A cva() variant system with compound variants, defaults, and a VariantProps helper. Every type comes from your config.',
    title: 'Duck Variants',
  },
  'duck-vim': {
    description:
      'A typed keyboard engine for React. Hotkeys, sequences, chords, a key recorder, and a Mod key that fits each platform.',
    title: 'Duck Vim',
  },
}
