# Board - before vs after Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Two snapshots of the Iteration 4 project board: [before.png](board/before.png)
(taken on 8 Dec, at planning) and the after snapshot (iteration closeout,
18 Dec; save it as `board/after.png` and replace the placeholder below).

| Before                                                  | After                                                 |
| :-----------------------------------------------------: | :---------------------------------------------------: |
| ![Before the iteration](board/before.png)               | *After snapshot at closeout (18 Dec)*                 |

## Column totals

| Column      | Before | After | Change |
| ----------- | :----: | :---: | ------ |
| Backlog     |   4    |   0   | -4     |
| Ready       |   6    |   0   | -6     |
| In progress |   0    |   0   | -      |
| In review   |   0    |   0   | -      |
| Done        |   38   |   52  | +14    |
| **Total**   | **48** | **52** | **+4** |

The before board was the first board in the project where **Ready is exactly the
commitment**: **42 estimate points** across five estimated cards, plus the
CH-07 parent container. That is the Iteration 3 retro action — the board and
`docs/iterations/4/estimation.md` agree on day one.

At the close, every card is in `Done`: the five committed cards, the parent
CH-07 (#117), and the four cards added during the iteration (#123, #124, #125,
#130). `Backlog`, `Ready`, `In progress` and `In review` are empty. The total
grows from 48 to 52 because four cards were created during the iteration; no
card was deleted.

## Estimate totals

| Column      | Before | After | Change |
| ----------- | :----: | :---: | ------ |
| Backlog     |   18   |   0   | -18    |
| Ready       |   42   |   0   | -42    |
| In progress |   0    |   0   | -      |
| In review   |   0    |   0   | -      |
| Done        |  236   |  311  | +75    |
| **Total**   | **296**| **311**| **+15**|

The after board's `Done` total of **311** includes three things that need
explaining:

- **The post-MVP cut moved to `Done`.** #96 (US-19, 5), #118 (CH-08a, 8) and
  #119 (CH-08b, 5) were closed as not planned on 10 Dec; the project board
  shows closed cards in `Done`. They are **not delivered** (18 points), and
  their parent #120 carries no estimate.
- **The four new cards add 15 points.** #123 (US-17a, 5), #124 (US-17b, 5),
  #125 (US-04b, 3) and #130 (CH-09, 2).
- **#39 still carries its 13-point parent estimate.** US-17 was split on 12 Dec
  into #123 (5) and #124 (5); the estimation scale says a parent with
  sub-issues carries no estimate, but #39's estimate was not removed. The board
  therefore counts US-17 on both the parent and the children. Clearing #39's
  estimate leaves `Done` and `Total` at **298**, the sum of the leaf cards.

The after `Done` estimate on the leaf cards is **298** (the 236 before + 18 cut
+ 44 delivered leaf points), and the committed 42 points are all delivered;
US-04b (3) and CH-09 (2) are the 5 points added outside the original
commitment.

## What moved from Ready to Done

| Issue | Title | Estimate | Linked PR(s) |
| ----- | ----- | -------: | ------------ |
| #38 | US-16: Natural-language filter input | 13 | #132 |
| #39 | US-17: See nearby stores stocking selected items | 13 | #127 (US-17a), #133 (US-17b) |
| #45 | US-18: Fallback when a natural-language sentence is not understood | 3 | #134 |
| #115 | CH-07a: Add the Playwright harness, an isolated E2E database and a CI job | 8 | #122 |
| #116 | CH-07b: Count the E2E specs in US/AT traceability and cover the room lifecycle | 5 | #129 |
| #117 | CH-07: Add a Playwright end-to-end suite against a real server and database | — | #122, #129 (parent) |
| | **Total** | **42** | |

All six `Ready` cards moved to `Done`. US-17 closed through its two halves:
US-17a (#123) in #127 and US-17b (#124) in #133. #117 closed when both CH-07a
and CH-07b closed. The five committed cards are the 42-point commitment.

## What was added during the iteration

| Issue | Title | Estimate | Created | State after the iteration |
| ----- | ----- | -------: | ------- | ------------------------- |
| #123 | US-17a: Stores model, seed and API | 5 | 12 Dec | Closed, #127 |
| #124 | US-17b: Stores panel in the room | 5 | 12 Dec | Closed, #133 |
| #125 | US-04b: Edit a room's location | 3 | 12 Dec | Closed, #126 |
| #130 | CH-09: Tick the ATs of closed stories and link each to its test | 2 | 14 Dec | Closed, #131 |

#123 and #124 are the two halves of US-17 (#39); their estimates total 10,
three less than #39's original 13. #125 was added while planning US-17b because
a room created without a location could not get one through Edit room. #130 is
the Should chore from the Iteration 3 feedback. Both #125 and #130 entered the
Iteration 4 milestone; neither was added to `estimation.md` (see the
retrospective).

## What was not delivered (post-MVP backlog)

| Issue | Title | Estimate | Where it went |
| ----- | ----- | -------: | ------------- |
| #96 | US-19: Update a saved layout | 5 | not delivered (post-MVP backlog) |
| #118 | CH-08a: Set up SonarQube Cloud and a coverage-aware advisory analysis job | 8 | not delivered (post-MVP backlog) |
| #119 | CH-08b: Turn the SonarQube Cloud quality gate into a required CI check | 5 | not delivered (post-MVP backlog) |
| #120 | CH-08: SonarQube Cloud code-quality gate | — | not delivered (post-MVP backlog) |

These four cards were closed as **not planned** on 10 Dec. Their state is
`Closed`, so the project board shows them in `Done`; they are still the public
cut and are not delivered. The manual AT cleanup (US-07, US-09a/AT-6, US-09b,
US-13b/US-14b overrides, 5 points) is also in the public cut and remains
`manual` in `overrides.json`.

## Smaller differences

- **Sub-issue progress.** Before the split #39 had no sub-issues; after it has
  **2/2, 100%** once #123 and #124 close. #117 (CH-07) went from **0/2, 0%** to
  **2/2, 100%** when #115 and #116 closed. The parent #39 still carries its
  original estimate while its children carry their own.
- **The milestone is complete.** Every Iteration 4 issue is closed once #45,
  #39, #124 and #130 are closed after their merges; #117, #123 and #125 closed
  earlier. The release PR may stay in the milestone until it merges, as in
  Iterations 2 and 3; no story is open.
- **Post-MVP cards in `Done`.** #96, #118, #119 and #120 were closed as not
  planned, so the board's `Done` column includes them (18 points) even though
  they were never delivered. `Backlog` is empty for that reason, not because
  the cut was delivered.
- **The before snapshot is at planning.** It was taken on 8 Dec before the
  first card was pulled, so `In progress` and `In review` are empty in both
  boundary snapshots. As in Iterations 1–3, the snapshots do not show the work
  flowing through those columns; the retro covers the timing.
- **No PR card was added to the project this iteration.** All four new cards
  are issues; #121, #122, #126, #127, #128, #129, #131, #132, #133, #134 and
  #135 are pull requests, not board cards.
