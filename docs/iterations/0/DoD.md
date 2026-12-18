# Definition of Done

> FurniMi · LES – Team D · FEUP 2026/27

This is the shared bar for "done". It has two gates: one for a single change (an issue / PR), and one for an iteration (a tagged increment).
A change is done when it is written, verified, reviewed, and reproducible by someone else.

Nothing here replaces the acceptance criteria of a story; it is what applies _on top_ of every story before it can be called done.

## Per change (issue / PR)

1. **Code is written and peer reviewed.** At least one other team member has read the change and approved it. A PR from a single author with no
   review is not done, no matter how small.

2. **It matches the story.** The acceptance criteria of the issue are met and the change traces to an MVP outcome (O1–O5).

3. **Green locally.** `npm run lint`, `npm run build`, and `npm test` all pass, and the Prisma migrations apply cleanly to a fresh database
   (`npx prisma migrate deploy`).

4. **It is in history.** Merged to `develop` via a reviewed PR (and to `main` at the end of the iteration).

5. **Team-done.** Any teammate could pull the change and reproduce it without the author present. If only the author can open it, it is not
   team-done.

6. **Unit tests are measured.** `npm run test:coverage` clears every threshold, and a change may raise one but never lower it. What is and
   is not unit-tested is in the [testing policy](#testing-policy) below, and the numbers are in
   [`docs/iterations/4/testing.md`](../4/testing.md).

7. **The change carries its tests.** A change in behaviour comes with the tests that prove it, in the same PR, following the
   [testing policy](#testing-policy).

## Per iteration (tagged increment)

1. **It runs from the tag.** From a clean clone following only `README.md`: `npm install`, then `npm run dev` — from the `iter-N` tag, not only on
   one laptop.

2. **A non-author ran the walkthrough.** The end-to-end flow was run by someone who did not write that code.

3. **Scope is honest.** Every _Must_ story for the iteration is done; _Should/Could_ items are either done or explicitly moved to the public
   cut in `stories.md`.

4. **`CLAIM.md` has real permalinks.** Tag, compare link, pipeline, artefacts — no `TBD`, and no score.

5. **Retrospective and AI log are filled** for the iteration.

## Testing policy

What is tested, at which layer, and what is deliberately not. The policy, the coverage ratchet and every coverage exclusion
are in [`docs/iterations/3/testing.md`](../3/testing.md); the numbers at the Iteration 4 close and the E2E layer are in
[`docs/iterations/4/testing.md`](../4/testing.md); the projects are configured in
[`vitest.config.mts`](../../../vitest.config.mts).

### Tested, by layer

| Layer | Runs | What it is responsible for | In CI |
| --- | --- | --- | --- |
| Unit (Vitest `unit`, Node) | `src/**/*.test.{ts,tsx}`, next to the code | Pure logic that can break: `src/features/*/model/**` (plan geometry, collisions, totals, budget, filters, locations, distance), the Zod schemas, `src/lib/**`, and the route handlers in `src/app/api/**` with Prisma mocked (`health/route.ts` is covered by the CH-01 acceptance test instead) | **Unit tests** job, blocking, with the coverage ratchet |
| Acceptance (Vitest `acceptance`, Node) | `tests/acceptance/<story>/AT-n-*.test.ts` | Each story's ATs through its API and data flow, tagged `US-xx`/`AT-n`, with Prisma replaced by an in-memory fake | **Acceptance tests (US/AT)** job; **Acceptance traceability** fails if an AT of a started story has no test |
| Components (Vitest `components`, jsdom) | `tests/acceptance/<story>/AT-n-*.dom.test.tsx` | Each story's UI: what it renders in each state, validation messages and user actions, with `fetch` and the router stubbed | **Acceptance tests (US/AT)** job |
| Database | `prisma/migrations/**`, `prisma/seed.ts` | Every migration applies to an empty Postgres, the schema matches `schema.prisma`, and the seed runs twice (idempotent) | **Migrations and seed on a fresh database** job |
| End to end (Playwright, Chromium) | `tests/e2e/**/*.spec.ts` | The real app in a browser, over HTTP, against a real Postgres (`furnimi_e2e`): smoke and the create-room flow (CH-07a [#115]); the room lifecycle comes with CH-07b ([#116], in flight) | **E2E (Playwright)** job |

### Not tested, and why

| Not tested | Why | What covers it instead |
| --- | --- | --- |
| Page and layout composition (`src/app/**/page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`) | They wire modules together and hold no logic | The route handlers and components they use are tested; the E2E suite loads the pages |
| shadcn/ui primitives (`src/components/ui/**`) | Vendored code, not written here | Exercised through the component tests of the screens that use them |
| The pixels of the plan canvas (react-three-fiber) | jsdom has no WebGL | The geometry is unit-tested (`plan/model`), the scene graph is checked with `@react-three/test-renderer` (e.g. `RoomScene.test.tsx`), and the page-level component tests mock the canvas |
| A live database in unit and acceptance tests | Tests must run without Postgres | The Database job and the E2E suite use a real Postgres |
| Deploy, secrets and environments (CH-01) | Need the hosting platforms, not code | Checked on each merge to `develop`/`main` and at release; listed as `manual` in [`overrides.json`](../../../tests/acceptance/overrides.json) |
| ATs that still need a browser or a person (e.g. US-01/AT-5, US-05/AT-5, some US-07, US-09b, US-13b, US-14b rendering ATs) | Written before the DOM harness (CH-05) or the E2E suite existed | Each is `manual` in `overrides.json` with its reason; CH-07b moves US-01/AT-5 and US-05/AT-5 to E2E specs |
| Generated code (`src/generated/**`) and tests themselves | Not our product code | — |

### Rules

- A PR that changes behaviour adds or updates the tests that prove it in the same PR. Tests arrive with the change, not in a
  final campaign.
- Every AT of a started story has a tagged test, or an entry in `overrides.json` with a reason (`manual`, `deferred` or
  `covered-by`). `npm run acceptance:check` enforces this in CI.
- A closed story has every AT ticked with a link to its test, or the override reason next to it
  (`npm run acceptance:tick-closed`, in [`tools/acceptance/tick-closed.ts`](../../../tools/acceptance/tick-closed.ts), does this from the test tags).
- Logic goes in `model/` modules or route handlers, where the unit suite can reach it, not inside components.
- Coverage thresholds are a ratchet: a PR may raise one, never lower one. A new coverage exclusion is added to
  [`testing.md`](../3/testing.md) in the same PR, with its reason.
- A hand check is not "covered": it is a `manual` override with a reason, and moves to an automated test when a harness for it exists.
- A red check is a stop: a PR is not merged while any CI job is red.

[#115]: https://github.com/MESW-LES-2627/les-project-group-4/issues/115
[#116]: https://github.com/MESW-LES-2627/les-project-group-4/issues/116
