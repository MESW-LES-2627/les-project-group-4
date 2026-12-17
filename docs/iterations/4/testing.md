# Testing at the Iteration 4 close

> FurniMi · LES - Team D · FEUP 2026/27

The testing policy, the unit coverage ratchet and every coverage exclusion are
in [Iteration 3's testing.md](../3/testing.md). This page records what
Iteration 4 added to the suite and the numbers at the close.

## Four layers

| Layer | Runner | Files | Environment | What it proves |
| --- | --- | --- | --- | --- |
| `unit` | Vitest, Node | `src/**/*.test.{ts,tsx}`, `tools/**/*.test.{ts,tsx}` | Node | One module, helper, schema or route handler behaves as specified, including boundary cases and the repo tools. |
| `acceptance` | Vitest, Node | `tests/acceptance/**/*.test.{ts,tsx}` | Node | A story's API and data flow work end to end, grouped by story and AT. |
| `components` | Vitest, jsdom | `tests/acceptance/**/*.dom.test.tsx` | jsdom | A story's UI renders and responds to the user. |
| `e2e` | Playwright, Chromium | `tests/e2e/**/*.spec.ts` | Real Chromium, Next.js on 3100, `furnimi_e2e` Postgres | The full stack through the real browser: smoke, room lifecycle, add item, save layout and the PostgreSQL delete cascade. |

The first three projects are configured in
[`vitest.config.mts`](../../../vitest.config.mts); the E2E suite is configured
in [`playwright.config.ts`](../../../playwright.config.ts) and documented in
[e2e.md](e2e.md). The tag convention that makes both kinds of tests count in
the same US/AT report is in [e2e-traceability.md](e2e-traceability.md).

## How to run them

```sh
npm test                                  # unit, acceptance and components
npm test -- --project unit                # only the unit project
npm run test:coverage                     # unit + v8 coverage, the blocking gate
npm run test:e2e                          # Playwright, resetting furnimi_e2e first
npm run test:e2e -- tests/e2e/smoke.spec.ts
npm run acceptance:check                  # US/AT traceability (includes E2E specs)
```

`npm test` still needs no Docker, server or browser. The E2E suite needs Docker
(and `npm run test:e2e:install` once for Chromium); see [e2e.md](e2e.md).

## Current numbers

Measured at the Iteration 4 close, after #131 (CH-09) and #133 (US-17b) are
merged:

| Project | Files | Tests |
| --- | ---: | ---: |
| `unit` | 55 | 844 |
| `acceptance` | 138 | 583 |
| `components` | 51 | 150 |
| **Vitest total** | **244** | **1,577** |
| `e2e` (Chromium) | 7 specs | 8 |

Iteration 3 closed at 185 files / 1,205 Vitest tests; Iteration 4 adds 59
files and 372 tests. The E2E layer has 7 specs covering smoke and the room
lifecycle; their tags and the evidence each spec provides are listed in
[e2e-traceability.md](e2e-traceability.md).

## Unit coverage

The unit gate measures `src/**` with the V8 provider. The numbers at the close:

| Layer | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| `src/features/*/model/**` | 95.51% | 93.95% | 94.11% | 94.88% |
| `src/lib/**` | 63.88% | 43.75% | 70.58% | 63.76% |
| `src/app/api/**` | 82.91% | 76.81% | 95.00% | 82.66% |
| All of `src/` (the floor) | 56.18% | 53.53% | 51.24% | 55.40% |

The thresholds in [`tools/coverage/layers.mts`](../../../tools/coverage/layers.mts)
did not move down: `model/` 91 lines, `lib/` 55, `api/` 79 and the global floor
41. Measured across all three Vitest projects (`npx vitest run --coverage`),
the tree reaches **84.83% lines, 85.71% branches, 84.09% statements and 82.91%
functions**. The all-project number includes the jsdom component tests; it is
not the unit gate.

## Acceptance traceability

`npm run acceptance:check` at the close:

- **196 tagged groups** across the Vitest projects and the Playwright specs;
- **160/254 ATs covered** by automated tests;
- **38 ATs covered by another story** (the parent/split overrides);
- **33 manual/deferred ATs** (31 `manual`, 2 `deferred`), down from 35 at the
  Iteration 3 close: CH-07b retired `US-01/AT-5` and `US-05/AT-5` when the E2E
  lifecycle specs landed;
- every started story covered; the gate passes.

The remaining `manual`/`deferred` entries are:

- **CH-01** (deploy, environments, smoke, fail-fast and the claim check),
  **CH-02** (seed idempotency and deploy seed) and **CH-04/AT-2** (no behaviour
  change in the refactor);
- **CH-06/AT-1…AT-5** (coverage report, threshold failure, CI summary, restored
  suites and the testing page);
- **US-06a/AT-6** and **US-06b/AT-7…AT-9** (geometry meta checks and deferred
  auto-placement);
- **US-07/AT-1…AT-4** (catalog rendering, category UI, empty state and sample
  data label), **US-09a/AT-6** (session-only state), **US-09b/AT-1, AT-2, AT-4
  and AT-5** (layout and accessibility), **US-13b/AT-2, AT-6** and
  **US-14b/AT-1, AT-2** (layout UI states).

The manual AT cleanup is listed as not delivered in
[`docs/iterations/0/stories.md`](../0/stories.md) and in the Iteration 4 retro;
it is post-MVP backlog, not a hidden gap.

## E2E specifics

- Every spec carries exactly one story tag and one AT tag in Playwright's own
  `tag` array (`@US-xx`, `@AT-n`); the scanner strips the `@` and matches the
  same registry as Vitest. See [e2e-traceability.md](e2e-traceability.md).
- The suite uses `furnimi_e2e` only. The reset script refuses a URL whose
  database is not exactly `furnimi_e2e`, applies every migration, truncates
  `room` with `RESTART IDENTITY CASCADE` and re-runs the idempotent seed.
- It runs on port 3100 and builds into `.next-e2e`, so it can run beside
  `npm run dev` on 3000. In CI it builds once and runs `next start` against a
  fresh `postgres:16-alpine` service; the job publishes a per-spec summary with
  `npm run e2e:report` even when tests fail.
- Locally there are no retries; CI retries twice and records a trace on the
  first retry. Screenshots, videos and traces live under the git-ignored
  `test-results/` and `playwright-report/`.

The coverage exclusions and what is deliberately not unit-tested remain the
ones documented in [Iteration 3's testing.md](../3/testing.md#exclusions-and-their-reasons).
