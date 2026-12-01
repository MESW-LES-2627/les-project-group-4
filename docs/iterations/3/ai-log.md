# AI Log - Iteration 3

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| OpenCode (DeepSeek V4.1 Flash) | Francisca | CH-04 (#65), US-10 (#32), CH-06 (#103), the estimation scale (#92) and the Iteration 3 docs. |
| Claude (Claude Code) | João | US-11 split and US-11a collision model (#97), US-05 delete room (#100), US-04 edit room (#101), US-11b highlight (#98), the plan fixes in #107 and #109, and help reviewing #94, #95, #102 and #105. |
| Claude | Nicolas | US-08b price range (#102), US-08c filter panel (#110), US-12b room budget (#85), helped reviewing #107, #108 and #109. |

## Francisca (OpenCode)

### What I used it for

- **Feature folders (CH-04, #65).** First versions of the move from
  `src/components/`, `src/hooks/` and `src/lib/` into `src/features/*`, the
  extraction of the shared `lib/` helpers, the target-tree document and the
  CH-04 acceptance checks that keep the structure from drifting back. I ran
  the move commit by commit, fixed the imports and the tests, and reviewed the
  183-file diff before #93.
- **Drag and rotate (US-10, #32).** First versions of the pointer hit-testing
  through the plan camera, the drag session with pointer capture, the clamp
  inside the room, rotation around the item's centre, `usePlanDrag` and the
  US-10 acceptance tests. The first review found three real bugs; I fixed them
  and added the interaction tests before merge.
- **Coverage (CH-06, #103).** First versions of the V8 coverage config, the
  per-layer minima in `tools/coverage/layers.mts`, the report tool and CI
  summary, the restored suites and `docs/iterations/3/testing.md`. João's
  review asked for the layer table to lead instead of the global number, a DoD
  item and a blocking gate; I changed all three before #105.
- **Docs.** The estimation scale (#92) and this iteration's closeout pages.

### One place the model was wrong

**What the model produced.** A clean feature-folder refactor: 183 files moved,
the shared layer reduced to `lib/`, every import rewritten, the CH-04 structure
checks passing and CI green. It looked like the safest possible way to do
CH-04.

**What was wrong.** It moved the source files but not seven unit suites.
`roomValidation` (9 tests), `seedData` (12), the item schema (7),
`databaseUrl` (5), `location` (15), `Plan2D` (5) and most of `RoomScene` (10 of
11) disappeared. CI stayed green because it ran the tests that still existed,
not the tests that should exist. The 183-file diff hid the loss, and the review
was looking at the tree, not at the test inventory.

**What we changed.** CH-06 (#103) restored the suites colocated with their
modules, added coverage over all of `src/**` so a file no test imports counts
as 0%, set a global floor plus per-layer minima, and put the test-file/test
count in the CI summary. The threshold is a ratchet: a PR may raise it but
never lower it. #105 is the result.

**Why it matters.** A refactor's Definition of Done is not "the tests that
still exist pass". It is "the same tests still exist and run". Counting test
files before and after would have caught this in the PR.

A smaller miss in the same iteration: the first US-10 version rotated an item
on the first click and allowed a rotation that left the item outside the room.
João and Nicolas found both by running the branch, and the fixes are in #95.

### What I checked before merging

- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
- `npm run acceptance:check -- --issue <n>` for the story the PR closes, and
  `--offline` when the registry read was not needed.
- **A manual walkthrough of every Iteration 3 change**, on the PR branch before
  it merged:
  - **CH-04 (#93):** `/`, `/rooms`, a room page and `/catalog` after the move;
    the shared imports; the empty-layout guard from #89 still works.
  - **US-10 (#95):** drag from the catalog and from the placed-items list; the
    drop at the cursor and at the walls; the second click rotates; a rotation
    that does not fit is refused with the message; the keyboard rotate button;
    a saved layout still opens after the move.
  - **CH-06 (#105):** `npm run test:coverage` passes, a lowered threshold fails
    with the metric named, the layered summary reads the same numbers as the
    config, and the untested modules are present in the report.
  - **US-11b (#108):** two overlapping items turn red, the label says
    `overlaps`, the caption counts them, dragging one away clears it, and an
    item outside the room is red with a dashed border.
  - **#107 / #109:** the plan does not jump when the caption changes; Remove
    all confirms, empties the plan and sends focus to the Placed items heading.
- I reviewed #94, #95, #100, #102, #105 and #108.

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
- **Delete and edit a room (US-05 #100, US-04 #101).** First versions of the
  delete and edit dialogs, the `PATCH /api/rooms/:id` handler and the
  acceptance tests. Francisca's review found three real problems in the delete
  flow and two smaller ones in the edit flow. I went through each one, fixed
  them with Claude's help and asked for a re-review.
- **US-11b (#98).** Asked Claude to build the highlight on top of the US-11a
  model. It wrote the status per item (overlaps or outside the room), which the
  plan, the item labels and the caption all read, plus the scene and component
  tests for AT-1..AT-4. It checked each test by breaking the code it covers and
  seeing the test fail, and it ran the app in a browser for further testing.

### One place the model was wrong

**What the model produced.** The delete-room confirmation for #100. Before
deleting, it warns how many saved layouts go with the room. The tests passed
and it looked right in the browser.

**What was wrong.** The warning counted the layouts the server sent when the
page loaded, not the ones on screen. Delete a layout on the page, then open
the delete-room dialog, and the warning still counts it. The tests never
deleted a layout first, so they could not see it. Francisca found it in review.

**What we changed.** The page now keeps one list of saved layouts
(`useRoomLayouts`), and the list, the save form and the delete warning all
read it (1eface1). A test deletes a layout and then checks the warning.

**Why it matters.** Two parts of the page each kept their own copy of the same
data, and the model only updated one of them. When two places show the same
thing, they should read the same source.

### What I checked before merging

- CI green on every PR, and the acceptance tests of the story passing on my
  machine before asking for review.
- The overrides: US-11 AT-4/AT-5 now point to US-11a and AT-1..AT-3 to US-11b,
  and US-06b/AT-5 (item-vs-item overlap) is no longer deferred.
- **Testing my own changes on my machine:**
  - **US-11b (#108):** the tests passed, but I found three problems they did
    not catch. The plan jumped every time an item was selected, the caption
    grew with each new item until the plan shrank, and with items both
    overlapping and outside the room the caption was cut off with "…". I asked
    for a caption of fixed height that counts the problems ("4 items
    overlap."), and the part that came from US-10 went into its own PR (#107).
  - **#109:** while testing I noticed there was no way to empty the plan
    except one item at a time, and asked for "Remove all".
- **Reviewing the others' PRs:** I reviewed #92, #93, #94, #95, #102, #105 and
  #110.
  - **US-10 (#95):** in the browser, the first click rotated the item, a
    rotation could be stored outside the room, small jitter counted as a drag,
    there were no tests for the plan interaction and no keyboard rotation. I
    chose which ones to post as inline comments and re-checked the fixes.
  - **US-08b (#102):** a click on a style checkbox was lost when the price
    error line went away, because everything below moved up before the mouse
    was released. Nicolas fixed it at the cause, and I approved once the new
    tests failed with the old behaviour.
  - **CH-06 (#105):** I checked it against the Iteration 1 feedback and asked
    for the per-layer table to lead instead of the global number, a DoD item
    and a blocking gate.

## Nicolas (Claude)

### What I used it for

- **Price range (US-08b, #102).** First versions of the minimum/maximum
  fields without the slider the range check and the URL, then the fixes for the
  review comments: a click lost while the error line changed, the summary
  when the minimum is above the maximum, and the slider's arrow keys. It
  traced each comment to its cause in the code and proposed fixes that keep
  the folder structure; I chose the smaller one after comparing them.
- **Filter panel (US-08c, #110).** The filters in one side panel, style and
  room tags as toggle chips, "Clear filters" in the panel header, and an
  invalid price link that shows the catalog with the error instead of the
  not-found page. I found that "Show all items" on that page did not bring
  the items back (US-07); the fix is its own commit in the same PR.
- **Room budget (US-12b, #85).** It compared where the budget could live and
  where to enter it, and the team agreed on the room and the Edit room
  dialog. Then first versions of the budget column with its CHECK, the PATCH
  field, the form field, the budget line under the Total and the unit,
  schema and acceptance tests. It broke the code on purpose (21 ways) to show
  each test fails, and ran the API on a real database and the page in a
  browser.
- **Reviews.** For #107, #109 it ran the branches alone and merged
  together, at phone and desktop widths, listed the edge cases from the ATs
  and drafted the comments. I tested and kept only what I had
  seen, and decided what to post as "Request changes" and what to leave as a
  follow-up.

### One place the model was wrong

**What the model produced.** For the US-08b slider, a guide step to add the
shadcn slider with the CLI (`npx shadcn add slider`).

**What was wrong.** The repo already had a slider with a `thumbLabels` prop
("Minimum price" / "Maximum price") and the project's `@/lib/utils` import.
The CLI wrote its own version over it, without `thumbLabels` and with a
different `cn` import, and 7 tests failed. The model had assumed the
generated file would match the one in the repo.

**What we changed.** Keep the CLI's file and add back `thumbLabels` and the
`@/lib/utils` import, with a comment in the file saying what differs from
the generated version. After any generator, run `git diff` on what it
touched.

**Why it matters.** A generator does not know what we changed in its files.
Smaller misses:
- In the #108 review, the model's own screenshot showed one item label
  covering another, and it did not see it. I found it on my machine, and it
  became a review point.
- The first US-12b guide said #85 was "Blocked by CH-04"; the issue said
  US-11b and I had to correct that.

### What I checked before merging

- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
- `npm run acceptance:check -- --issue <n>` for the story the PR closes.
- Tests broken on purpose to see that they fail. For US-12b:
  - an equal total counted as over budget (`<=` to `<`)
  - the API refusing a body without the budget (`.optional()` removed)
- On the PR branch:
  - **US-08b (#102):** typing "abc" as the minimum still let the style and
    room filters change the list. I found it in the browser, and it was
    fixed before merge.
  - **US-08c (#110):** the panel and chips at phone and desktop widths, a
    shared link with an invalid range, and "Show all items" opening the
    catalog in the same tab. That was my choice over the proposed button.
  - **US-12b (#85):** setting, clearing and going over the budget, and the
    page after a reload.
  - **Reviews:** each PR's "How to verify". On #109, clicking Cancel seemed
    to lose focus; it had only lost the focus ring.