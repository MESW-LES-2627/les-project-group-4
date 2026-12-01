# AI Log - Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| Claude (Claude Code) | João | US-11 split, US-11a collision model (#97), US-11b highlight (#98), help reviewing #94 and #95. |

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
- **US-11b (#98).** Asked Claude to build the highlight on top of the US-11a
  model. It wrote the status per item (overlaps or outside the room), which the
  plan, the item labels and the caption all read, plus the scene and component
  tests for AT-1..AT-4. It checked each test by breaking the code it covers and
  seeing the test fail, and it ran the app in a browser for further testing.

### What I checked or changed myself

- The overrides: US-11 AT-4/AT-5 now point to US-11a and AT-1..AT-3 to US-11b,
  and US-06b/AT-5 (item-vs-item overlap) is no longer deferred.
- US-11b: I tested it on my machine and found two problems the tests did not
  catch. The plan jumped every time an item was selected, and the overlap
  caption grew with each new item until the plan shrank. I asked for a caption
  of fixed height that names at most three items ("and N more"). The part of
  the fix that came from US-10 went into its own PR (#107).
