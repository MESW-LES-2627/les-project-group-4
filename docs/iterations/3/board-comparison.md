# Board - before vs after Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

Two snapshots of the Iteration 3 project board: [before.png](board/before.png)
(taken on 21 Nov, the day after the iteration started) and
[after.png](board/after.png) (iteration closeout, 2 Dec).

| Before                                                  | After                                                 |
| :-----------------------------------------------------: | :---------------------------------------------------: |
| ![Before the iteration](board/before.png)               | ![After the iteration](board/after.png)                |

## Column totals

| Column      | Before | After  | Change |
| ----------- | :----: | :----: | ------ |
| Backlog     |   3    |   4    | +1     |
| Ready       |   8    |   0    | -8     |
| In progress |   0    |   0    | -      |
| In review   |   0    |   0    | -      |
| Done        |   26   |   39   | +13    |
| **Total**   | **37** | **43** | **+6** |

The before board sums **29 points in Backlog, 56 in Ready and 169 in Done**.
The 56 in Ready is 45 committed points plus US-12b (#85, 8) and US-08b (#91,
3), which is why the board and `docs/iterations/3/estimation.md` did not agree.

The after board has six more cards than the before board: the five new issues
#96, #97, #98, #103 and #106, plus the pull-request card #102. Every Iteration 3
issue card is in `Done`, and `Ready`, `In progress` and `In review` are empty.
The backlog holds #38, #39, #45 and the new #96.

## What moved from Ready to Done

| Issue | Title | Linked PR(s) |
| ----- | ----- | ------------ |
| #26 | US-04: Edit a room's name and dimensions | #101 |
| #27 | US-05: Delete a room | #100 |
| #32 | US-10: Drag and rotate items on the floor plan | #95 |
| #33 | US-11: Highlight colliding items in red | #99 (US-11a), #108 (US-11b) |
| #65 | CH-04: Refactor the source tree into feature-based folders | #93 |
| #66 | CH-05: Add a DOM component test harness with jsdom and Testing Library | #94 |
| #85 | US-12b: Show the running total against a room budget | #112 |
| #91 | US-08b: Filter items by a price range | #102 |

All eight Ready cards are Done. US-11 closed through its two halves: the
collision model in #99 and the highlight in #108. US-12b (#85) was the last
issue to close, through #112.

## What was added during the iteration

| Card | Title | Created | State after the iteration |
| ----- | ----- | ------- | ------------------------- |
| #96 | US-19: Update a saved layout | 24 Nov | Open, Backlog, no milestone |
| #97 | US-11a: Collision detection model | 24 Nov | Closed (#99) |
| #98 | US-11b: Highlight collisions on the plan | 24 Nov | Closed (#108) |
| #102 | PR: filter items by a price range (US-08b) | 28 Nov | Done, PR card |
| #103 | CH-06: Measure unit-test coverage and restore the suites lost in the feature refactor | 28 Nov | Closed (#105) |
| #106 | US-08c: Catalog filter side panel with toggle chips | 28 Nov | Closed (#110) |

#97 and #98 are the two halves of US-11 (#33): the collision model first, the
highlight on the plan second. #103 came out of CH-04 (#93), which moved
`src/lib/*` into feature folders and did not recreate seven unit suites. #96
was found while testing US-10: after opening a saved layout and moving items,
there is no way to save the result back into that layout. #106 is the follow-up
to the #91 review: the side panel and toggle chips were split out so the price
range stayed reviewable before the milestone. #102 is the US-08b pull request,
and the only PR that the project board counts as a card.

#91 was created on 20 Nov, after planning but before the before snapshot, so it
is already visible in `Ready` and is not in the table. #92-#95, #99-#101,
#104-#105 and #107-#112 are pull requests, not issue cards; #102 is the only
PR card. #104 was merged by mistake and is superseded by #105.

## What stayed in the backlog

| Issue | Title | Why |
| ----- | ----- | --- |
| #96 | US-19: Update a saved layout | New, Should, O4. Backlog for Iteration 4. |
| #38 | US-16: Natural-language filter input | Iteration 4 |
| #39 | US-17: See nearby stores stocking selected items | Iteration 4 |
| #45 | US-18: Fallback when a natural-language sentence is not understood | Iteration 4 |

US-12b (#85) is not in this table: it was an Iteration 3 Must and it closed
with the iteration.

No Iteration 3 story is open. The milestone is complete.

## Smaller differences

- **Sub-issue progress.** #33 (US-11) goes from **0/2, 0%** to **2/2, 100%**
  once #97 and #98 close. The before board shows the parent before the split,
  so #97 and #98 do not exist yet.
- **The milestone is complete.** Every Iteration 3 issue is closed; #85 and
  #103 were the last two, both on 2 Dec. GitHub may count the release PR in the
  milestone, so its open counter can stay non-zero until that PR merges; no
  story is open.
- **One PR is a card.** #102 (US-08b) was added to the project after the before
  snapshot and is counted in `Done`, which is why the total grows by six cards
  rather than five and `Done` reaches 39 rather than 38. It carries 3 of the
  236 Done points; US-08c (#106) has no estimate.
- **The before snapshot is one day into the iteration.** It was taken on
  21 Nov, after the estimation scale landed, so it shows #91 and CH-04 already
  in `Ready`. As in Iterations 1 and 2, the two boundary snapshots do not show
  the work flowing through `In progress` and `In review`; the retro covers
  that.
- **#96 has no milestone.** It is the only new issue deliberately outside the
  iteration. It sits in `Backlog` and is the reason the backlog grows by one.
