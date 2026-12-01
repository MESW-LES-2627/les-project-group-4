# Testing

> FurniMi · LES - Team D · FEUP 2026/27

Iteration 1 scored **6/10 on Unit Tests**. The suite was not measured:
there was no coverage provider, no CI number and no document saying what
"coverage" meant. CH-06 ([#103]) fixed that. This page is the reference for the
three test projects, the numbers, the ratchet and every exclusion.

The word "coverage" appears twice in this repository with different meanings:

- **Code coverage** on this page — how much of `src/` the unit suite executes.
- **AT traceability** in [`tools/acceptance/coverage.ts`](../../../tools/acceptance/coverage.ts)
  — which user stories and acceptance tests are covered by tagged tests. See
  [Iteration 2's ci.md](../2/ci.md).

## The three projects

Vitest is configured in [`vitest.config.mts`](../../../vitest.config.mts) with
three projects, each with a different job:

| Project | Files | Environment | What it proves |
| --- | --- | --- | --- |
| `unit` | `src/**/*.test.{ts,tsx}`, `tools/**/*.test.{ts,tsx}` | Node | One module or function behaves as specified, including edge cases. Tests sit next to the code they cover. |
| `acceptance` | `tests/acceptance/**/*.test.{ts,tsx}` | Node | A user story's API and data flow work end to end. Grouped by story and AT. |
| `components` | `tests/acceptance/**/*.dom.test.tsx` | jsdom | A story's UI renders and responds to the user. Split from `acceptance` by the `.dom` suffix so each test runs once. |

`unit` also runs the acceptance harness's own tests under `tools/`; those are
tooling tests and are not part of the product coverage number.

## How to run them

```sh
npm test                                              # all three projects
npm test -- --project unit                            # the blocking CI unit job
npx vitest run --project acceptance                   # acceptance tests
npx vitest run --project components                   # DOM component tests
npx vitest run --project unit src/lib/env.test.ts     # one file
npm run test:coverage                                 # unit + v8 coverage
npm run coverage:report                               # the CI summary, locally
```

`npm run test:coverage` is `vitest run --project unit --coverage`. Only the
`unit` project is measured, against `src/**`; acceptance and component tests are
not part of the coverage denominator.

## Current numbers

Measured on the CH-06 branch ([#103]), after `develop` was merged and the suites
lost in the feature-folder refactor ([#65]) were restored:

| Project | Files | Tests |
| --- | ---: | ---: |
| `unit` | 44 | 584 |
| `acceptance` | 101 | 432 |
| `components` | 24 | 79 |
| **Total** | **169** | **1095** |

What the unit gate measures, layer by layer — the numbers that say whether
logic that can break is covered:

| Layer | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| `src/features/*/model/**` | 92.30% | 92.59% | 90.69% | 92.24% |
| `src/lib/**` | 56.14% | 40.90% | 58.33% | 55.35% |
| `src/app/api/**` | 79.54% | 68.62% | 94.44% | 79.20% |
| All of `src/` (the floor) | 43.19% | 42.99% | 42.10% | 42.85% |

The floor is low on purpose: the `unit` project does not test rendering, and its
denominator is all of `src/`. Measured across all three projects
(`npx vitest run --coverage`), the same tree is at 78.72% statements, 78.34%
branches, 77.47% functions and 79.87% lines.

These are a snapshot, not a target. The thresholds below fail the run if the
number falls.

## The coverage report

[`vitest.config.mts`](../../../vitest.config.mts) uses the V8 provider with
`include: ['src/**']`. Because `include` names the whole tree, the report counts
files **no test imports**, not only files a test happened to load. That is
deliberate: a number that only counts touched modules flatters the suite and
hides exactly the modules CH-06 was about.

`npm run test:coverage` writes `coverage/` (git-ignored) in four formats:

| Format | Used for |
| --- | --- |
| `text` | The table and summary printed in the terminal and CI log. |
| `html` | Browsing line-by-line coverage locally (`coverage/index.html`). |
| `json-summary` | The CI job summary (`tools/coverage/report.ts`) and any tooling that needs the totals. |
| `lcov` | Editors and external coverage viewers. |

The CI run also writes Vitest's own JSON report to `reports/unit.json` (the
`json` reporter; not a coverage format). The summary reads it only for the test
count and the duration.

## The ratchet

Thresholds live in
[`tools/coverage/layers.mts`](../../../tools/coverage/layers.mts) and are spread
into [`vitest.config.mts`](../../../vitest.config.mts), so the gate and the CI
summary read the same table. They are a **ratchet, not a target**:

- The global floor guards against a collapse. The per-layer minima track the
  layers the unit suite owns.
- **A change may raise a threshold, never lower one.** A pull request that loses
  coverage is fixed, not accommodated.
- Each threshold sits just below the measured number and is raised in the same
  commit that adds the tests, so the gain becomes permanent.
- `autoUpdate` stays `false`. Letting a good run rewrite the floor would turn
  one unusual measurement into a gate every unrelated pull request has to
  clear.
- The numbers are checked on the aggregate of each glob, so adding a new
  untested file in a covered layer can fail the run even when the total rises.

| Scope | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| Global | 41 | 41 | 40 | 41 |
| `src/features/*/model/**` | 91 | 91 | 89 | 91 |
| `src/lib/**` | 56 | 40 | 58 | 55 |
| `src/app/api/**` | 79 | 68 | 94 | 79 |

### In CI

The **Unit tests** job first runs `npm test -- --project unit`, which is
blocking: a failing test must be reported as a failing test, not as a coverage
calculation. It then runs the coverage command a second time to publish the
number:

- The coverage step is **blocking**. Every minimum passes today, and the ratchet
  means a pull request that drops below one is fixed, not accommodated; the
  summary and the artefact make the reason obvious.
- `npm run coverage:report` turns `coverage/coverage-summary.json` into the job
  summary: one row per layer with the measured value and its minimum, one
  explicit line per metric below its minimum, and the ten files with the most
  uncovered lines. It also prints a `::warning` annotation per breach, so a
  regression is visible on the pull request itself.
- The gap list leaves out `**/components/**`. Rendering is the `components`
  project's job (CH-05), so a component at 0% in this run is not a missing unit
  test; it still counts in the denominator, which is why the global number sits
  in the forties.
- The same report reads `reports/unit.json` for the number of test files, the
  test count and the duration. A suite that silently stops running, or doubles
  in time, shows up next to the coverage number.
- `coverage/` is uploaded as the `coverage` artefact, which the summary links.

The coverage step replaces the default reporters with `--reporter=default` so the
second run does not write a duplicate test report to the job summary. The extra
`--reporter=json` writes `reports/unit.json` and does not touch the summary.

## Exclusions and their reasons

Every exclusion below is in `vitest.config.mts`. Anything not listed is counted.

| Excluded | Reason |
| --- | --- |
| `**/*.test.{ts,tsx}` | Tests are not product code; measuring them would reward testing the tests. |
| `**/*.d.ts` | Type declarations have no runtime code. |
| `**/*.css`, `**/*.svg` | Assets, not executable logic. |
| `src/generated/**` | The Prisma client is generated on `npm install`; it is not ours to test. |
| `src/app/**/page.tsx` | Next.js route composition: a page wires modules together and holds no logic of its own. |
| `src/app/**/layout.tsx` | Next.js layout composition, same reason. |
| `src/app/**/loading.tsx` | Next.js loading-state composition, same reason. |
| `src/app/**/error.tsx` | Next.js error-boundary composition, same reason. |
| `src/app/**/not-found.tsx` | Next.js not-found composition, same reason. |
| `src/components/ui/**` | Vendored shadcn/ui primitives, copied rather than written here; exercised through the components project where they are used. |

## What is deliberately not unit-tested

- **Route and page composition** (`page.tsx`, `layout.tsx`, `loading.tsx`,
  `error.tsx`, `not-found.tsx`). There is no branch to assert; the route
  handlers behind them are unit-tested under `src/app/api/**`.
- **UI rendering and interaction.** React and react-three-fiber components are
  covered by the `components` project with jsdom, not by `unit`. CH-05 ([#66])
  owns that split.
- **Database wiring.** The `database` CI job applies migrations to an empty
  Postgres, checks the schema matches and seeds twice; the route tests mock
  Prisma. A live database is not a unit test.
- **The acceptance harness.** `tools/acceptance/**` is tested, but it is not in
  the product coverage denominator. Its AT coverage is the separate traceability
  number described above.

[#65]: https://github.com/MESW-LES-2627/les-project-group-4/issues/65
[#66]: https://github.com/MESW-LES-2627/les-project-group-4/issues/66
[#103]: https://github.com/MESW-LES-2627/les-project-group-4/issues/103
