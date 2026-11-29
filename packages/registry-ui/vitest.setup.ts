import { loadDomAnimation } from '@gentleduck/motion/motion-features'

// LazyMotion loads motion's features through a dynamic import, which a full parallel run can hold up past a test's
// fixed waits. Loaded here, before any test, every later load resolves from the module cache.
await loadDomAnimation()

// jsdom has no ResizeObserver, which a calendar's viewport measures its months with. This one never reports.
class Unobserving {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= Unobserving as never
