# Retrospective - Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

Iteration 3 (20 Nov - 4 Dec 2026) completed O1 with editing and deleting a
room (US-04, US-05), completed O3 with drag and rotate (US-10), the collision
highlight (US-11) and the total against a room budget (US-12b), and replaced
the source tree with feature folders (CH-04). It also added the jsdom
component harness deferred twice (CH-05) and measured the unit suite (CH-06).
Two O2 follow-ups, US-08b and US-08c, shipped on the way.

O3 is complete: US-10, US-11a/US-11b and US-12b all landed. US-12b (#85) was
the last card to close; it and US-08b (#91) were the two Must stories outside
the 45-point commitment.

## Planned vs delivered

The commitment in `docs/iterations/3/estimation.md` was **45 points**. The board
showed **56** points in `Ready` on 21 Nov; the difference is #85 (8) and #91
(3), which were in the milestone and on the board but not in the 45. We never
wrote that difference down, so the iteration had two plans.

| Committed item | Points | State at close |
| --- | :---: | --- |
| US-04 (#26) | 5 | Done, #101 |
| US-05 (#27) | 3 | Done, #100 |
| US-10 (#32) | 13 | Done, #95 |
| CH-04 (#65) | 8 | Done, #93 |
| CH-05 (#66) | 8 | Done, #94 |
| US-11 (#33) | 8 | Done, #99 (US-11a) and #108 (US-11b) |
| **Total** | **45** | **45 merged** |

Outside the 45: US-08b (#91, 3) and US-08c (#106, 3) shipped; CH-06 (#103, 8)
shipped in #105; US-12b (#85, 8) was in the milestone and shipped last. That is
**67 points delivered**, 45 committed and 22 added or already in the milestone.

## How the Iteration 2 changes went

| Change we promised | What happened |
| --- | --- |
| **Freeze the Must scope at planning.** A story from a later iteration can only move in through a public cut, written in `stories.md`. | **Partly.** Two Must stories were in the milestone and on the board in `Ready` without being in the 45-point commitment: US-08b (#91, created on 20 Nov) and US-12b (#85). No further Must was added after that, but the commitment never matched the Must set. Both shipped, so the milestone closed; the plan did not. |
| **Open each Must PR as a draft by the middle of the iteration, one concern per PR.** | **Partly.** Every Must story except US-11b had a PR open by 25 Nov, which is earlier than in Iteration 2. But #93 was a 183-file refactor and #95 mixed drag, rotate, a keyboard button and the refusal message. "One conversation per PR" happened; "one concern per PR" did not. |
| **Check every AT against the data model during refinement.** | **Done.** The US-11 split kept the collision model (US-11a) separate from the highlight (US-11b), so both could be tested on their own. No AT depended on a field that does not exist; the one that did, US-12b, was already a separate story. |
| **Ship CH-05 (#66): jsdom + Testing Library, and one component test per new interactive component.** | **Partly.** The harness landed (#94) and the new surfaces have DOM tests: the edit dialog, the delete dialog, the price range and the filter panel. But the old `manual` ATs it was meant to retire (US-09b, the layouts list) were not converted. CH-05 removed three overrides; CH-06 then correctly declared five coverage checks manual, so the file ends at 35 manual/deferred, not zero. |
| **Put the shared files in the issue when picking a story.** | **Partly.** The US-11b/#107 conflict in the `RoomPlan` caption was known and handled in the PRs. But US-04, US-05, US-10 and US-11a still met in the same room and plan components at the end, and the merges had to be sequenced by hand. |

## What went well

- **CH-04 landed and is enforced.** The feature folders (#93) moved 183 files,
  split the shared layer into `lib/` and feature folders, and added the CH-04
  acceptance checks for the target tree. The review praised the commit-by-commit
  history, and the checks now fail if a feature file drifts back into
  `src/components/`, `src/hooks/` or `src/lib/`.
- **The component harness paid for itself immediately.** CH-05 (#94) added the
  `components` Vitest project, Testing Library and jest-dom. The 28
  `*.dom.test.tsx` files cover the create-room confirmation, details,
  edit/delete, price range, filter panel, running total and the US-11b
  highlight. The #56 location race is caught by a test that fails if the bug is
  put back.
- **Reviews found bugs, not just style.** On #95, João and Nicolas found that
  the first click on an item rotated it, that a rotation could leave an item
  outside the room, and that the interaction itself had no test. On #100,
  Francisca found six issues in the delete flow, from a stale saved-layout
  count to focus loss. On #102, João found a click that was lost when the
  error line disappeared. All were fixed before merge.
- **O3 closed with the plan work.** Drag, rotate, the collision model, the red
  and dashed highlight, the caption and the budget all shipped. The total now
  reads against the room's budget, which is what US-12b was for.
- **The suite grew with the product.** Iteration 2 closed at 98 test files /
  588 tests. CH-06 brings the three projects to **169 files / 1,095 tests**,
  and US-11b adds its own suites on top. Coverage is measured and ratcheted:
  `model/` at 92.24% lines, `api/` at 79.20%, `lib/` at 55.35% and a global
  floor at 42.85%.
- **Small fixes stayed small.** The plan-caption jump (#107), the remove-all
  button (#109) and the missing save-back flow (#96, written up as an issue
  instead of being forced into US-10) each had their own change.

## What went badly

- **The work was back-loaded again.** Only #93 and #94 merged in the first
  week. Ten of the twelve merged code PRs landed on 28 Nov or later; the final
  week carried US-04, US-05, US-10, US-11a, US-08b and US-08c, and US-11b,
  CH-06 and US-12b closed at the very end.
- **CH-04 silently dropped seven test suites.** The refactor moved
  `src/lib/*` into feature folders, but `roomValidation`, `seedData`, the item
  schema, `databaseUrl`, `location`, `Plan2D` and most of `RoomScene` lost
  their tests. CI stayed green because it ran the tests that still existed,
  not the tests that should exist. CH-06 (#103) restored them and added
  coverage so the next refactor cannot do this quietly.
- **CH-05 did not retire the manual ATs it was built for.** The harness was
  used for new work, but US-09b's four layout/accessibility ATs and the
  saved-layout list ATs are still `manual`, and several notes still say
  "until CH-05 (#66)" although #66 is closed. The harness shipped; the
  cleanup did not.
- **US-11 was split late.** The split into US-11a/US-11b happened on 24 Nov,
  four days before the end. The split was right; the timing pushed US-11b into
  the last days of the iteration.
- **Musts were left out of the commitment.** US-08b (#91, 3) and US-12b
  (#85, 8) were in `Ready` and in the Iteration 3 milestone but not in the
  45-point commitment. #91 shipped mid-iteration, #85 was the last card to be
  picked up. The milestone closed, but only because the team absorbed both at
  the end.
- **The board and the commitment disagreed.** A reviewer cannot tell whether
  45 or 56 points were promised. The estimation page says one thing and the
  board says another; the retro should be able to read the number from one
  place.
- **One PR was merged by mistake.** #104 added the first coverage config and
  was immediately superseded by #105, which repeats the work with the report
  and the restored suites. No product code was affected, but it added a
  confusing entry to the iteration.

## What we will change in Iteration 4

| Change | How we will know it worked |
| --- | --- |
| **Make the board and the commitment the same number.** The `Ready` estimate total is the commitment; a card that is not committed leaves the milestone with a public cut in `stories.md`. | The `Ready` estimate on day one equals the number in the retro, and no uncommitted card is still in the milestone at the close. |
| **Treat a refactor as a test-inventory change.** Record the unit file/test count before and after, and require a restored suite or an explicit note for every file that loses one. | A refactor PR shows the before/after counts; coverage does not fall; no suite disappears without an issue like #103. |
| **Retire the manual AT when the harness lands.** The PR that adds the component test removes the override, and no note points at a closed issue. | The `manual`/`deferred` count falls with each harness PR, and `overrides.json` has no note that mentions #66. |
| **Split a Must story at refinement, not in the last week.** A story that needs an `a`/`b` split gets it when it is estimated. | No Must story is split after the second week of the iteration. |
| **Put every Must in the commitment or cut it publicly.** A Must that is not in the point total cannot stay in the milestone. | No Must card is outside the commitment at planning, and no Must card is picked up for the first time at the close. |
| **Keep the coverage ratchet.** A PR may raise a threshold but never lower one. | `npm run test:coverage` is blocking and the numbers in `testing.md` only go up. |

## Carried into Iteration 4

Nothing from the O3 Must scope carries over. The carry-over is the backlog and
the cleanup:

| Item | Why it is there |
| --- | --- |
| **US-19** Update a saved layout (#96) | Found while testing US-10: a moved plan can only be saved as a new layout. Backlog, O4. |
| **US-17** Nearest stores (#39) | O2 completes in Iteration 4. |
| **US-16 / US-18** Natural-language filters (#38, #45) | O5, Iteration 4. |
| **Manual AT cleanup** | US-09b, US-13b/US-14b and US-07 still carry `manual` overrides written before CH-05. |
