# Board - before vs after Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Two snapshots of the Iteration 4 project board: [before.png](board/before.png)
(taken on 8 Dec, at planning) and `after.png` (iteration closeout, 18 Dec; add
the screenshot at the close and replace the placeholder below).

| Before                                                  | After                                                 |
| :-----------------------------------------------------: | :---------------------------------------------------: |
| ![Before the iteration](board/before.png)               | *After snapshot at closeout (18 Dec)*                 |

## Column totals

| Column      | Before | After (target) | Change |
| ----------- | :----: | :------------: | ------ |
| Backlog     |   5    |       4        | -1     |
| Ready       |   5    |       0        | -5     |
| In progress |   0    |       0        | -      |
| In review   |   0    |       0        | -      |
| Done        |   38   |       44       | +6     |
| **Total**   | **48** |     **48**     | **-**  |

The before board is the first board in the project where **Ready is exactly the
commitment**: **42 estimate points** across five cards (plus the CH-07 parent
container). That is the Iteration 3 retro action — the board and
`docs/iterations/4/estimation.md` agree on day one.

If the iteration closes honestly, the five committed cards and the CH-07 parent
move to `Done`, and `Ready`, `In progress` and `In review` are empty. The four
Backlog cards stay: the three cut items (US-19, CH-08a, CH-08b) and the CH-08
parent. The total stays 48; Backlog loses the CH-07 parent and Done gains it.

## Estimate totals

| Column      | Before | After (target) | Change |
| ----------- | :----: | :------------: | ------ |
| Backlog     |   18   |       18       | -      |
| Ready       |   42   |       0        | -42    |
| In progress |   0    |       0        | -      |
| In review   |   0    |       0        | -      |
| Done        |  236   |      278       | +42    |
| **Total**   | **296**|    **296**     | **-**  |

The Backlog total of **18** is the public cut: US-19 (5), CH-08a (8) and CH-08b
(5). The two parent cards carry no estimate. The target `Done` total is
**278**, exactly 42 more than the before board.

## What is expected to move from Ready to Done

| Issue | Title | Estimate | Track | Linked PR(s) |
| ----- | ----- | -------: | ----- | ------------ |
| #38 | US-16: Natural-language filter input | 13 | B | |
| #39 | US-17: See nearby stores stocking selected items | 13 | A | |
| #45 | US-18: Fallback when a natural-language sentence is not understood | 3 | B | |
| #115 | CH-07a: Add the Playwright harness, an isolated E2E database and a CI job | 8 | C | |
| #116 | CH-07b: Count the E2E specs in US/AT traceability and cover the room lifecycle | 5 | C | |
| | **Total** | **42** | | |

Fill the `Linked PR(s)` column at the closeout, the way Iterations 2 and 3 did.

## What is expected to stay in Backlog

| Issue | Title | Estimate | Milestone | Why |
| ----- | ----- | -------: | --------- | --- |
| #96 | US-19: Update a saved layout | 5 | Iteration 5 | Should; O4 is already complete |
| #118 | CH-08a: Set up SonarQube Cloud and a coverage-aware advisory analysis job | 8 | Iteration 5 | Quality tooling, not an MVP outcome |
| #119 | CH-08b: Turn the SonarQube Cloud quality gate into a required CI check | 5 | Iteration 5 | Depends on CH-08a |
| #120 | CH-08: SonarQube Cloud code-quality gate | — | Iteration 5 | Parent container |

#117 is not in this table. The planning snapshot shows it in `Backlog` with 0/2
while its children #115 and #116 were in `Ready`; it was moved to `Ready` on
8 Dec, after the snapshot, so the parent sits with its children. It carries no
estimate, so the 42-point total is unchanged. When #115 and #116 close, move
#117 to `Done` as well; `Backlog` becomes 4 and `Done` becomes 44.

## Before observations

- **The board and the commitment match.** `Ready` holds the five committed cards
  and **42 estimate points**, the same five cards and the same total as
  `docs/iterations/4/estimation.md`.
- **The cut is visible.** The 18 points in `Backlog` are exactly CH-08a (8),
  CH-08b (5) and US-19 (5). Nothing uncommitted sits in `Ready`.
- **No work is in flight.** The snapshot is a planning snapshot taken before the
  first card is pulled, so `In progress` and `In review` are empty. As in
  Iterations 1–3, the two boundary snapshots do not show the work flowing
  through those columns; the retro covers that.
- **The parent was the one inconsistency.** The snapshot shows #117 in `Backlog`
  with 0/2 while its children were committed. It was moved to `Ready` on 8 Dec,
  after the snapshot, so the E2E track is visible beside its children.

## What would fail the comparison

- A committed card still in `Ready`, `In progress` or `In review` at the close.
- `Done` below **278** without a public cut in
  `docs/iterations/0/stories.md`.
- A cut card moved into Iteration 4 without updating
  `docs/iterations/4/estimation.md` and the cut.
- A parent showing **2/2** while its children are still open, or **0/2** after
  both children close.

## How to complete this page at the closeout

1. Move every committed card to `Done`, or record the slip in the public cut.
2. Take a full-board screenshot and save it as `board/after.png`.
3. Replace the "After snapshot at closeout (18 Dec)" cell with
   `![After the iteration](board/after.png)`.
4. Fill the `After` columns and the `Linked PR(s)` column with the actual
   values.
5. Leave the before snapshot and the before values unchanged — they are the
   evidence that the commitment was the board's starting state.
