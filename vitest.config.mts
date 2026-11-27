import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { environment: 'node', include: ['**/*.{spec,test}.ts'], exclude: ['node_modules', '.next'] },
})
