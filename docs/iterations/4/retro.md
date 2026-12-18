# Retrospective - Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Iteration 4 (8–18 December 2026) closed O2 with the stores API and the "Where to
buy" panel (US-17a, US-17b) and closed O5 with the natural-language filter
(US-16) and its honest fallback (US-18). With those, all MVP outcomes O1–O5 are
complete. It also added the Playwright E2E suite to the test layers (CH-07a,
CH-07b), the room location in Edit room (US-04b), and the tool that ticks and
links the closed stories' acceptance tests (CH-09).

All four Must stories (the three committed plus US-04b) were delivered; no Must story was cut. The post-MVP
items (CH-08a/CH-08b, US-19 and the manual AT cleanup) stay public as not
delivered.

## Planned vs delivered

The commitment in `docs/iterations/4/estimation.md` was **42 points**. The
board's `Ready` column on day one was the same five cards and the same 42
points; the Iteration 3 promise that the board and the commitment agree at
planning held.

| Committed item | Points | State at close |
| --- | :---: | --- |
| US-16 (#38) | 13 | Done, #132 |
| US-17 (#39) | 13 | Done, #127 (US-17a, #123) and #133 (US-17b, #124) |
| US-18 (#45) | 3 | Done, #134 |
| CH-07a (#115) | 8 | Done, #122 |
| CH-07b (#116) | 5 | Done, #129 |
| **Total** | **42** | **42 merged** |

Outside the 42: US-04b (#125, Must, 3) and CH-09 (#130, Should, 2) were created
mid-iteration and shipped in #126 and #131. That is **5 points outside the
commitment**. US-17 was split on 12 Dec into US-17a (#123, 5) and US-17b
(#124, 5); the two child estimates sum to 10, three less than US-17's original
13.

On the original commitment scale, **42 committed + 5 outside = 47 issue points
delivered**. On the board's leaf estimates the eight delivered cards sum to
**44** (#38 13, #123 5, #124 5, #45 3, #115 8, #116 5, #125 3, #130 2). The
difference is the split: US-17 went from one 13-point card to two 5-point
cards.

## How the Iteration 3 changes went

| Change we promised | What happened |
| --- | --- |
| **Make the board and the commitment the same number.** The `Ready` estimate total is the commitment; a card that is not committed leaves the milestone with a public cut in `stories.md`. | **Partly.** At planning, `Ready` was exactly 42 and matched `estimation.md`, and no uncommitted card sat in `Ready`. Mid-iteration broke the second half: #125 (Must, 3) and #130 (Should, 2) were added to the milestone and the board without updating `estimation.md`, and the US-17 split added #123 and #124 while #39 kept its 13-point estimate. The board total grew from 296 to 311; clearing the parent estimate leaves 298, the sum of the leaf cards. |
| **Treat a refactor as a test-inventory change.** Record the unit file/test count before and after, and require a restored suite or an explicit note for every file that loses one. | **Held; no refactor.** No bulk move this iteration. CH-07b extended the acceptance scanner to Playwright specs and added lifecycle specs; no suite disappeared. The Vitest suite grew from **185 files / 1,205 tests** to **244 files / 1,597 tests**, plus **7 E2E specs / 8 tests** in Chromium. Coverage did not fall. |
| **Retire the manual AT when the harness lands.** The PR that adds the component test removes the override, and no note points at a closed issue. | **Partly.** CH-07b retired `US-01/AT-5` and `US-05/AT-5`; manual/deferred ATs went from **35 to 33**. The older CH-05 overrides (US-07, US-09b, US-13b/US-14b, US-09a/AT-6) were not cleaned up and are listed as post-MVP. Some notes still point at CH-05 (#66). |
| **Split a Must story at refinement, not in the last week.** A story that needs an `a`/`b` split gets it when it is estimated. | **Partly.** CH-07a/CH-07b were split at planning. US-17 was split on 12 Dec, day 5, not at refinement; it was better timed than US-11 in Iteration 3, but US-17b still closed last. |
| **Put every Must in the commitment or cut it publicly.** A Must that is not in the point total cannot stay in the milestone. | **Not done.** US-04b (#125) was created on 12 Dec as a Must, added to the Iteration 4 milestone, and shipped in #126, but it was never added to the 42-point commitment in `estimation.md`. No Must was cut, so the outcome was honest; the process rule was not followed. |
| **Keep the coverage ratchet.** A PR may raise a threshold but never lower one. | **Done.** Every minimum held and no threshold was lowered. The unit gate is higher: `model/` 94.88% lines (minimum 91), `lib/` 63.76% (55), `api/` 82.66% (79) and all of `src/` 55.40% (41). Across the three Vitest projects the tree reaches **84.83% lines** (85.71% branches, 84.09% statements, 82.91% functions). |

## What went well

- **The MVP outcomes closed.** O2 now has the seeded stores, the distance-ranked
  API and the "Where to buy" panel with its no-location, empty, loading and
  error states. O5 maps a sentence to the catalog's own filters, with no LLM and
  no invented filter: an unknown sentence shows the fallback and leaves every
  manual filter usable. A sentence never touches a layout. US-04b also fixed a
  real gap found while planning US-17b: a room created without a location could
  never get one.
- **The E2E layer is real and gates the full stack.** CH-07a added Playwright on
  Chromium against a real Next.js server and a dedicated `furnimi_e2e` database,
  a required CI job, traces on retry and a newcomer guide. CH-07b wired the
  specs into `acceptance:check`, added the lifecycle specs (edit, delete,
  cascade, add item, save layout), retired two manual overrides and published a
  per-spec E2E job summary. The isolated database script refuses any database
  not named `furnimi_e2e`, so a local run cannot truncate `furnimi`.
- **Reviews found real bugs, not style.** On #132, João found that the parser
  turned "sofa under 1k" into a maximum price of 1 € and that "not nordic or
  modern" still applied modern. The fix (6fdc754) drops the whole negated list
  and reports numbers glued to k/thousand; the unit tests grew to 131 cases. On
  #133, Francisca found that `AbortSignal.any` is missing in supported older
  Safari, Firefox and Chrome, where the panel stayed on "Looking for stores…"
  forever, and that retry and late answers had no tests. João fixed the shared
  HTTP helper with a plain `AbortController` (5cd65f7) and added the tests. On
  #131, Francisca's review found that the tick tool matched file names instead
  of test tags, missed already-ticked ATs, had no tests and duplicated edited
  reasons; João ported it to TypeScript with its own tests, and the CH-09 ATs
  became real tests. On #129, Nicolas ran the branch on Windows and found the
  scanner's `join()` paths used backslashes; Francisca normalised them
  (a68a3d2).
- **The traceability gate is stricter and the suite is bigger.** The acceptance
  check now reads both Vitest tags and Playwright's `tag` arrays, reporting
  untagged specs, double story/AT tags and unknown pairs. At the close it
  reports **196 tagged groups, 160/254 ATs covered, 38 covered-by and 33
  manual/deferred**, with every started story covered.
- **The feedback fixes stayed small and checked.** The teacher feedback changes
  (vision board, stakeholders, non-goals, DoD testing policy, Iteration 4 plan
  wording) went in with an offline Markdown link check. CH-09 ticked the tasks,
  DoD and tested ATs of 34 closed issues, linking each AT to its test and
  leaving `manual`/`deferred` ones unticked with their reason.
- **The suite grew faster than the product.** Iteration 3 closed at 185 files /
  1,205 tests. Iteration 4 closes at **244 files / 1,597 Vitest tests** plus
  **7 Playwright specs / 8 browser tests**, with coverage up in every layer.

## What went badly

- **The work was back-loaded again.** The plan landed on 8 Dec (#121), but the
  first code PR was #122 on 12 Dec. Then #126, #127 and #128 merged on 13 Dec,
  #129 on 14 Dec, #132 on 15 Dec and #134 on 17 Dec; US-17b (#133) and CH-09
  (#131) were the last cards and merged on 17 Dec. The 11 Dec checkpoints
  (US-17 API, US-16 parser) slipped to 13 and 15
  Dec; no Must flow was demonstrable on `develop` at the 12 Dec mid-iteration
  demo.
- **Two cards entered the iteration without a public cut or an estimate
  update.** US-04b (#125, Must, 3) came out of planning US-17b on 12 Dec and
  CH-09 (#130, Should, 2) came from the Iteration 3 feedback on 14 Dec. Both
  shipped, so nothing was hidden, but `estimation.md` still says 42 committed
  and does not mention either card. The Iteration 3 retro's rule was about
  Must cards staying inside the commitment; creating a new Must mid-iteration
  without updating the plan repeated the problem in a new form.
- **US-17's parent estimate was never cleared after the split.** #123 and #124
  were added with 5 points each while #39 kept its 13-point estimate. The
  estimation scale says only leaf issues carry points; the board now counts
  US-17 both on the parent and on its children. That is why the after board
  shows 311 points where the leaf cards sum to 298.
- **A green, fully covered parser was still wrong.** The first US-16 parser had
  100% coverage and unit tests, but no test used a real "1k" price or a negated
  or-list. Coverage proved lines ran, not that the sentence meant what a user
  means. João found both in review and the fix arrived with the missing cases;
  the lesson is to test the sentences and edge cases from the story, not only
  the code paths.
- **The last card had a browser-compatibility bug.** US-17b's first request
  code relied on `AbortSignal.any`, and its tests passed because the test
  environment has it. The review caught it, and the fix added a test with
  `AbortSignal.any` undefined, but a card merged at the end leaves less room
  for that kind of discovery. The branch also conflicted with `develop` in
  `tests/acceptance/README.md` and had to be brought up to date before merge.
- **Issue closure was not automatic everywhere.** #134 merged with "Closes #45"
  but #45 stayed open; #39 and #124 needed the same closure check. The release
  checklist has to close remaining issues and update the board before the tag,
  not assume the PR keyword did it.
- **The manual AT cleanup did not happen.** The iteration 3 retro carried it and
  the iteration 4 public cut listed it (5 points), but US-07, US-09b, US-13b,
  US-14b and US-09a/AT-6 still have `manual` overrides, several with notes that
  mention the closed CH-05 (#66).
- **The non-author walkthrough was not recorded.** The DoD asks a non-author to
  run the end-to-end flow before the tag, but neither the release PR nor the
  docs named who ran it or what they verified. It is now a gate on the release
  PR checklist; record the runner and the flows they checked before tagging
  `iter-4`.

## What we would change in Iteration 5

| Change | How we would know it worked |
| --- | --- |
| **Update `estimation.md`, the milestone and the board in the same hour a card is added or split.** A new Must is either added to the commitment with its points or cut publicly; a split moves the points to the children and clears the parent. | The day-one `Ready` total equals the retro's commitment; the board's leaf estimates sum to the committed plus explicitly added points; no parent with sub-issues carries an estimate. |
| **Split a Must at refinement or day 1.** If a story is too big to review in one PR, decide that before the iteration starts. | No Must story is split after the first week; no Must card first merges in the final three days. |
| **Get one Must flow onto `develop` before the middle of the iteration and demo it.** Do not let the first code PR wait until day 5. | A Must flow is demoable on `develop` at the mid-iteration checkpoint; the merge dates of the Must PRs are spread across both weeks. |
| **Test the user's sentences and environments, not only the code paths.** Add the review's edge cases as failing tests before fixing; run the browser and supported-browser checks, not only jsdom defaults. | A review fix on a parser or browser API lands with a test that fails without it (for example a "1k" sentence and `AbortSignal.any` undefined); no 100%-covered feature is accepted without an AT-level sentence or state test. |
| **Close the loop on issues and the board before the release PR.** Open a closure check as part of the closeout, not after it. | Every closed story has its ATs ticked and linked, every linked PR closes its issue, and the board's `Done` column matches the milestone before `develop → main`. |
| **Make the non-author walkthrough a release gate.** Put it on the release PR checklist, name the runner and record what they checked. | Before `iter-4` is tagged, the release PR records a non-author running the end-to-end flow from the candidate build, and the retro links that record. |

## Carried into the post-MVP backlog

No Must or MVP outcome carries over: O1–O5 are complete. The remaining items are
not delivered and are not in the MVP:

| Item | Points | Why / where it went |
| --- | ---: | --- |
| CH-08a SonarQube Cloud setup (#118) | 8 | Quality tooling, not an MVP outcome; closed as not planned |
| CH-08b blocking quality gate (#119) | 5 | Depends on CH-08a; closed as not planned |
| CH-08 parent (#120) | — | Parent of CH-08a/CH-08b; closed as not planned |
| US-19 update a saved layout (#96) | 5 | O4 is complete; update-in-place is a Should; closed as not planned |
| Manual AT cleanup: US-07, US-09a/AT-6, US-09b, US-13b, US-14b | 5 | Old CH-05 overrides; listed in `docs/iterations/4/estimation.md` and still `manual` |

The stores are still seeded sample data sorted by straight-line distance: live
stock, prices, maps, routes, 3D, accounts, generated layouts and checkout stay
in [Vision](../0/vision.md), not in the backlog.
