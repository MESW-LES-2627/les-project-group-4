import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const registry = JSON.parse(
  readFileSync(new URL('./tests/registry.json', import.meta.url), 'utf8'),
) as { stories: Record<string, { ats: Array<{ id: string }> }> }

const storyTags = Object.keys(registry.stories)
const atTags = [
  ...new Set(
    Object.values(registry.stories).flatMap((story) =>
      story.ats.map((at) => at.id),
    ),
  ),
]

const tags = [
  { name: 'acceptance' },
  ...storyTags.map((name) => ({ name })),
  ...atTags.map((name) => ({ name })),
]

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Next resolves `server-only` per bundling layer. In plain Node/Vitest the
      // package throws by design, so tests use a no-op marker instead.
      'server-only': fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    // `npm run test:coverage` measures the unit project against `src/`. The
    // global thresholds are a floor that guards against a collapse, not a
    // target: coverage is a ratio, so a number near the ceiling would fail on
    // new untested UI even with no test regression. The per-layer thresholds
    // are the ones to tighten as the suites improve. Raise either deliberately,
    // in the commit that adds the tests — never through `autoUpdate`, which
    // would turn one good run into a permanent gate. Every exclusion carries its
    // reason below and is argued again in docs/iterations/3/testing.md.
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/*.d.ts',
        // Assets, not code.
        '**/*.css',
        '**/*.svg',
        // Generated on `npm install`, not ours to test.
        'src/generated/**',
        // Next.js composition: a page, layout, loading, error or not-found file
        // wires modules together and holds no logic of its own.
        'src/app/**/page.tsx',
        'src/app/**/layout.tsx',
        'src/app/**/loading.tsx',
        'src/app/**/error.tsx',
        'src/app/**/not-found.tsx',
        // Vendored shadcn/ui primitives (see components.json): copied into the
        // repo rather than written here, and exercised through the components
        // project where they are used.
        'src/components/ui/**',
      ],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      reportsDirectory: 'coverage',
      thresholds: {
        // Never raise these automatically: one unusual run would become a gate
        // every unrelated PR has to clear.
        autoUpdate: false,
        // Global floor — a collapse guard. Do not set it near the ceiling.
        statements: 41,
        branches: 41,
        functions: 40,
        lines: 41,
        // Per-layer minima for the layers the unit suite owns, checked on the
        // aggregate of the matching files. Each sits just below today's number.
        'src/features/*/model/**': {
          lines: 91,
          statements: 91,
          functions: 89,
          branches: 91,
        },
        'src/lib/**': { lines: 55, statements: 56, functions: 58, branches: 40 },
        'src/app/api/**': { lines: 79, statements: 79, functions: 94, branches: 68 },
      },
    },
    // Story and AT tags are generated from the committed registry, so Vitest
    // rejects any tag that is not declared here.
    tags,
    strictTags: true,
    // Three suites with different jobs: unit tests stay next to the code they
    // cover, acceptance tests are grouped by story under tests/acceptance/, and
    // CH-05 component tests (`*.dom.test.tsx`) sit with their story but run in jsdom.
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          // App tests stay in src/; repo tooling tests live under tools/.
          include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'acceptance',
          include: ['tests/acceptance/**/*.test.{ts,tsx}'],
          // Component tests run once, in the components project below.
          exclude: ['**/node_modules/**', '**/*.dom.test.tsx'],
        },
      },
      {
        extends: true,
        test: {
          name: 'components',
          include: ['tests/acceptance/**/*.dom.test.tsx'],
          // CH-05: a browser-like DOM for React components. The other projects stay on node.
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts', './vitest.setup.dom.ts'],
        },
      },
    ],
  },
})
