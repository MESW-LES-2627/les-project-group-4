# Estimation — Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Iteration 4 runs **8–18 December 2026**. This page is the commitment for the
iteration and the public cut for everything that does not fit. It follows the
first action from the Iteration 3 retro: the `Ready` estimate total on the board
is the commitment, and nothing outside it stays in the milestone.

## Capacity

- **3 active devs** (the Iteration 3 count).
- **8 usable working days** (8 December is a public holiday; the milestone is due
  on 18 December).
- The sustainable rate from the Iteration 3 retro is **6.5–7.0 points/day**, not
  the 8.7/day of the Iteration 3 close.
- 8 × 6.5–7.0 = **52–56 points** before the 10–15% review and unplanned buffer.
- This page commits **42**. That leaves 10–14 points for reviews, CI failures
  and the unexpected. If a fourth dev is active, add **CH-08a** (8) from day one
  and raise the commitment to **50**; update this page and the board together.

## Commitment — 42 points

| Issue | Story | Outcome | Priority | Points | Owner | Track |
| --- | --- | --- | --- | ---: | --- | --- |
| [#39](https://github.com/MESW-LES-2627/les-project-group-4/issues/39) | US-17 nearby stores stocking selected items | O2 | Must | 13 | João | A — stores |
| [#38](https://github.com/MESW-LES-2627/les-project-group-4/issues/38) | US-16 natural-language filter input | O5 | Must | 13 | Nicolas | B1 — parser |
| [#45](https://github.com/MESW-LES-2627/les-project-group-4/issues/45) | US-18 fallback when a sentence is not understood | O5 | Must | 3 | Francisca | B2 — fallback |
| [#115](https://github.com/MESW-LES-2627/les-project-group-4/issues/115) | CH-07a Playwright harness, isolated database and CI job | quality | Should | 8 | Francisca | C — E2E |
| [#116](https://github.com/MESW-LES-2627/les-project-group-4/issues/116) | CH-07b E2E traceability and room-lifecycle coverage | quality | Should | 5 | Francisca | C — E2E |
| | **Committed total** | | | **42** | **Francisca 16 · Nicolas 13 · João 13** | |

**All three Must stories are in the commitment.** The retro rule is explicit: a
Must that is not in the point total cannot stay in the milestone. The load is
**Francisca 16** (US-18 + CH-07a + CH-07b), **Nicolas 13** (US-16) and
**João 13** (US-17). Francisca owns one user story, not only chores.

**Sprint goal:** close O2 and O5 — a user sees the nearby stores that stock the
selected items and turns a sentence into catalog filters, with an honest
fallback — and make the E2E suite gate the full-stack flows.

Board snapshots: [board-comparison.md](board-comparison.md) records the before
board (8 Dec, planning) and the target for the after board (18 Dec, closeout).

## Public cut — not in Iteration 4

| Issue | Points | Why it is not here | Where it goes |
| --- | ---: | --- | --- |
| [#118](https://github.com/MESW-LES-2627/les-project-group-4/issues/118) CH-08a | 8 | Sonar is quality tooling, not an MVP outcome. One infrastructure track (CH-07) is enough for this iteration. | not delivered (post-MVP backlog) |
| [#119](https://github.com/MESW-LES-2627/les-project-group-4/issues/119) CH-08b | 5 | Depends on CH-08a. | not delivered (post-MVP backlog) |
| [#96](https://github.com/MESW-LES-2627/les-project-group-4/issues/96) US-19 | 5 | O4 is already complete; update-in-place is a Should. | not delivered (post-MVP backlog), unless pulled in if the Must track is green by 15 Dec |

`tests/registry.json` is synced. CH-07a/CH-07b and CH-08a/CH-08b are in the
registry; CH-08a/CH-08b are not started, so `acceptance:check` ignores their ATs.
They are not delivered (post-MVP backlog). The parent issues #117 and #120 carry no
estimate.

## Tracks

| Track | Owner | Work | Main files | Risk |
| --- | --- | --- | --- | --- |
| **A — Stores (13)** | **João** | `Store` model, migration, seeded stores, distance from the room's location, stores API/view, no-location and empty states, sample-data label | `prisma/schema.prisma`, a new migration, `prisma/seed-data/`, `src/features/locations/model/`, a stores feature or catalog extension | **Highest.** One migration and one new data model. Start day 1. |
| **B1 — Parser (13)** | **Nicolas** | Deterministic sentence → filters mapper with tests, catalog schema/API integration, applied filters, the "filters only" guard | `src/features/catalog/model/`, `schema.ts`, `api.ts`, `hooks/useCatalogItems.ts` | Scope creep into layout generation. The boundary is "filters only". |
| **B2 — Fallback (3)** | **Francisca** | US-18's fallback message, the manual-filter proof and its tests; starts after B1 freezes the parser contract | `CatalogBrowser.tsx`, a fallback component, US-18 tests | Shares `CatalogBrowser` with B1. Sequence B1 first and keep the fallback in its own component. |
| **C — E2E (13)** | **Francisca** | Playwright config, `furnimi_e2e`, CI job, smoke + create-room specs, then CH-07b traceability and lifecycle specs | `playwright.config.ts`, `tests/e2e/`, `.github/workflows/ci.yml`, `tools/acceptance/`, the CH-05/AT-6 test | CI and database setup. Timebox CH-07a. |

CH-07a must also rewrite `tests/acceptance/CH-05-dom-harness/AT-6-registry-and-ci.test.ts`
and edit CH-05/AT-6 on issue #66, or its PR stays red on the "no browser runner"
assertion. Issue #66's AT-6 title is already "Registry and CI wiring" and the
registry is synced.

## Checkpoints

| Date | Checkpoint |
| --- | --- |
| **9 Dec (day 1)** | Refinement of US-16/17/19; board `Ready` total is 42; `acceptance:sync` committed; CH-07a first commit. |
| **11 Dec** | US-17 schema + seed + API merged; US-16 mapper + API merged; CH-07a smoke spec green locally. |
| **12 Dec** | Mid-iteration demo: one Must flow end to end on `develop`. US-16's parser contract is frozen so US-18 can start. |
| **15 Dec** | US-17 UI + distance done; US-16 merged; US-18 in review; CH-07a merged; CH-07b started. |
| **17 Dec** | All Must stories and CH-07b merged or in review. **No new Must after 10 Dec.** |
| **18 Dec** | `develop` release, non-author walkthrough, retro, `develop → main`, `iter-4` tag. |

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| **US-17 grows past 13** | Spike the `Store` model on day 1. If it needs a split, split into `a` (schema/seed/API) and `b` (UI) at refinement, not in the last week. |
| **US-16 becomes an LLM story** | Keep a deterministic mapper. AT-5 is the boundary: no layout, no placement, filters only. If an LLM is used, it is optional and must fall back honestly. |
| **US-16 and US-18 share `CatalogBrowser`** | Freeze the parser contract by 12 Dec, merge US-16 first, and keep US-18's fallback in its own component. If CH-07a slips, US-18 (Must) takes priority and CH-07b is not delivered (post-MVP backlog). |
| **CH-07a CI/DB debugging eats the iteration** | Timebox CH-07a to 15 Dec. If the E2E database/CI is not green, merge CH-07a alone; CH-07b is then not delivered (post-MVP backlog). |
| **Back-loading** | The two Must tracks start day 1; mid-iteration demo on 12 Dec; every PR reviewed by a non-author; no new Must after 10 Dec. |
| **Registry drift** | `acceptance:sync` is a day-1 task, not a last-PR task. The CH-07/CH-08 issues made the registry stale; it is synced now. |

## Release and hardening

The walkthrough, the `stories.md` final cut, `CLAIM.md`, the retro, the AI log
and doc fixes can happen at any point in the iteration. Only the last steps are
fixed: `develop → main`, the production smoke test and the final tag on 18
December. It is DoD work, not a story, so it carries no estimate.

## Not delivered (post-MVP backlog)

These items are not delivered. They are listed here so the cut is public, not
silent.

| Item | Points |
| --- | ---: |
| CH-08a SonarQube Cloud setup | 8 |
| CH-08b blocking quality gate | 5 |
| US-19 update a saved layout | 5 |
| Manual AT cleanup: US-07, US-09b, US-13b, US-14b overrides | 5 |

If a Must slips, it is cut publicly in `stories.md` and `CLAIM.md` with what
is missing.
