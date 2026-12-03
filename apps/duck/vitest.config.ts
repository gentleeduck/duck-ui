import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: [{ find: /^~\//, replacement: `${import.meta.dirname}/` }] },
  test: {
    include: [
      'config/**/__tests__/**/*.test.ts',
      'lib/**/__tests__/**/*.test.ts',
      'plugins/**/__tests__/**/*.test.ts',
      'server/**/__tests__/**/*.test.ts',
    ],
    testTimeout: 15_000,
  },
})
