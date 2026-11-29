# AI Log - Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| Claude (Claude Code) | João | US-11 split, US-11a collision model (#97), US-05 delete room (#100), US-04 edit room (#101), US-11b highlight (#98), help reviewing #94 and #95. |

## João (Claude Code)

### What I used it for

- **Splitting US-11 (#33).** Proposed splitting it into US-11a (collision
  model, 5 pts, #97) and US-11b (highlight on the plan, 3 pts, #98), so the
  model can be merged and tested before the UI, which touches the same files
  as US-10 (#32). I checked the split against the estimation scale and ran the
  script that created the issues and updated the board.
- **Collision model (US-11a).** First version of `collision.ts`: exact overlap
  with the separating axis theorem on the rotated footprints (touching edges do
  not count) and out-of-bounds reusing `isInsideRoom`, plus the unit and
  acceptance tests. I read the geometry, checked the rotated cases by hand and
  ran typecheck, lint, tests and `acceptance:check` locally.
- **Reviewing #94 (CH-05 DOM harness, Nicolas).** Checked the new commits
  against Francisca's review comments and drafted my review text.
- **Reviewing #95 (US-10 drag and rotate, Francisca).** Ran the branch in a
  browser and listed what I found (the first click rotated the item, a rotation
  could be stored outside the room, small jitter counted as a drag, no tests
  for the plan interaction, no keyboard rotation). I chose which ones to post as
  inline comments and re-checked her fixes before approving.
- **US-05 (#100) and US-04 (#101).** First versions of the delete and edit
  dialogs with their tests, then the fixes for Francisca's review on #101: a
  newly saved layout shows in the list straight away, the "items outside"
  warning only counts items the new size pushes out, and a request that stalls
  gives up after 15 seconds with a message. Added Nicolas's two extra collision
  tests on #99.
- **US-11b (#98).** Colliding and out-of-bounds items are drawn in red (an
  item outside the room also gets a dashed border), their label says
  "overlaps" or "outside", and the plan caption lists them by name, so the
  problem is not shown by colour alone. Computed from the items as drawn, so it
  follows a drag live. Scene tests with the R3F test renderer and component
  tests for the caption and labels.

### What I checked or changed myself

- The overrides: US-11 AT-4/AT-5 now point to US-11a and AT-1..AT-3 to US-11b,
  and US-06b/AT-5 (item-vs-item overlap) is no longer deferred.
- Every new test was checked by breaking the code it covers and seeing it fail
  (for US-11b: the red fill, the dashed border, the label text and the caption).
- US-11b: I chose the danger red rather than the brand colour, and shortened
  the label to "outside" after the screenshots showed "outside the room" cut
  off at the edge of the plan.
