# CI changes in Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

The full pipeline — static checks, unit tests, build, the database job,
deployment and rollback — is documented in [Iteration 1's ci.md](../1/ci.md),
updated for the acceptance work in [Iteration 2's ci.md](../2/ci.md). This page
records what Iteration 3 changed and what a reviewer should look at in the
Iteration 3 runs.

## What CH-04 added

| Change | Where | What it does |
| --- | --- | --- |
| **Feature-folder checks** | `tests/acceptance/CH-04-feature-folders/` | AT-1 checks one home per feature, AT-3 that `app/` stays delivery-only, AT-4 the boundaries between features, AT-5 that the shared layer stays small, and AT-6 that `docs/iterations/3/folder-structure.md` and the README still match the real tree. |
| **Structure documentation** | `docs/iterations/3/folder-structure.md` | The target tree and the five layers. New code follows it; AT-6 fails if the document and the tree drift apart. |

The checks run in the existing acceptance job, so a file that drifts back into
`src/components/`, `src/hooks/` or `src/lib/` fails a required check rather
than being caught in review.

## What CH-05 added

| Change | Where | What it does |
| --- | --- | --- |
| **A third Vitest project** | `vitest.config.mts` | `components` runs `tests/acceptance/**/*.dom.test.tsx` in jsdom with Testing Library and jest-dom. `acceptance` excludes those files, so each test runs exactly once. |
| **Component tests next to their story** | `tests/acceptance/US-xx-*/AT-n-*.dom.test.tsx` | The same US/AT tags as the rest of the acceptance suite; a failure still names the story and the AT. |
| **Baseline includes components** | `tools/acceptance/baseline.ts` | The merge-base comparison runs the acceptance and components projects, so a component test that regresses is labelled `regression` like any other AT. |
| **Overrides removed** | `tests/acceptance/overrides.json` | The create-room confirmation (US-01/AT-4) and the details rendering (US-03/AT-1, AT-4) are now automated. CH-05's own ATs are `covered-by` the stories whose component tests prove them. |

The harness is the reason the new US-04, US-05, US-08b, US-08c and US-11b work
has DOM tests. The plan work (US-10, US-11b) uses the R3F test renderer plus
jsdom where it can. The #56 location race is now caught by a test that fails if
the bug is put back.

## What CH-06 added

CH-06 (#103) was opened after CH-04 dropped seven unit suites. It closes the
gap with measurement, a ratchet, visible CI output and the restored suites.

| Change | Where | What it does |
| --- | --- | --- |
| **V8 coverage** | `vitest.config.mts`, `@vitest/coverage-v8` | `npm run test:coverage` measures the `unit` project over all of `src/**`, including files no test imports. |
| **A ratchet, not a target** | `tools/coverage/layers.mts` | A global floor plus per-layer minima for `src/features/*/model/**`, `src/lib/**` and `src/app/api/**`. A PR may raise a threshold but never lower one. |
| **Blocking coverage step** | `.github/workflows/ci.yml` | The unit job runs the suite, then the coverage step. The step is blocking: a metric under its minimum fails the job. |
| **Visible number** | CI job summary and `coverage` artifact | One row per layer with the measured value and its minimum, the ten files with the most uncovered lines, and the run's test-file/test count and duration. |
| **Restored suites** | `src/features/**/model/*.test.ts`, `src/lib/*.test.ts` | `roomValidation`, `roomEdit`, `catalogFilters`, `catalog`, `location`, `lastLocation`, `lib/validation` and `lib/env`, with boundary and failure cases. |
| **The policy in writing** | `docs/iterations/3/testing.md` | The three projects, how to run each, the current numbers, every exclusion with its reason, and what is deliberately not unit-tested. |

The iteration closes at **185 files / 1,205 tests**: 48 unit files / 642
tests, 107 acceptance files / 457 tests and 30 components files / 106 tests.
The unit gate is `model/` at 93.38% lines (minimum 91), `api/` at 79.20%
(minimum 79), `lib/` at 55.35% (minimum 55) and all of `src/` at 51.56%
(minimum 41). Across all three projects the tree reaches 82.10% lines, 81.04%
statements, 81.75% branches and 80.23% functions. The global number is a floor,
not the headline: the per-layer table is what the rubric asks for.

## What is still manual

`npm run acceptance:check` reports **35 manual/deferred ATs**. Iteration 2
ended at 32; CH-05 removed three overrides, and CH-06 added five checks that
only a CI run or a document review can prove.

- **US-09b**: AT-1 (workspace layout), AT-2 (card hierarchy), AT-4 (empty
  state) and AT-5 (keyboard/focus).
- **US-13b / US-14b**: save confirmation, the empty-plan guard, and the saved
  layouts list/empty state.
- **US-07**: catalog rendering, category filter UI, empty state and sample
  data label.
- **US-01/AT-5** (full UI-to-database flow), **US-05/AT-5** (the PostgreSQL
  cascade), **US-06a/AT-6** and **US-06b/AT-7/8/9** (geometry meta checks).
- **CH-01** (deploy, secrets, smoke test and the release checklist) and
  **CH-02** (seed, idempotency and deploy seed).
- **CH-04/AT-2** (the refactor changes no route, API shape or migration).
- **CH-06**: AT-1 (the coverage report and its contents), AT-2 (the threshold
  failure), AT-3 (the CI artifact and summary), AT-4 (the restored suites) and
  AT-5 (the testing page).

CH-05 removed three overrides but did not retire the component-level ATs it
was built for: US-09b and the saved-layout list are still `manual`, and several
notes still say "until CH-05 (#66)" although #66 is closed. Cleaning those up
is a task for Iteration 4, not a reason to reopen the harness.

## Running the checks locally

```sh
npm test                                      # unit, acceptance and components
npm test -- --project components              # only the jsdom tests
npm run test:coverage                         # unit + v8 coverage, blocking in CI
npm run coverage:report                       # the same summary CI writes
npm run acceptance:check -- --issue 98        # the story a PR closes
npm run acceptance:check -- --offline         # skip the GitHub registry read
```

See [tests/acceptance/README.md](../../../tests/acceptance/README.md) for the
report and baseline commands, and [tests/registry.json](../../../tests/registry.json)
for the current story/AT mapping.

## Deployment

Unchanged: `develop` deploys staging, `main` deploys production, both run
`prisma migrate deploy` and the idempotent seed, then the `/api/health` smoke
test. The Iteration 3 release is a `develop` → `main` pull request, as in
Iterations 1 and 2. See [deployment.md](../1/deployment.md).
