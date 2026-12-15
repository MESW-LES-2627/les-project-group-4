# AI Log - Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| Claude (Claude Code) | João | US-17 split (#123, #124), US-17a stores API (#127), US-04b edit the room location (#126), the docs fixes from the teachers' feedback, ticking the ATs of the closed stories (CH-09), and help reviewing #122. |

## João (Claude Code)

### What I used it for

- **US-17 split (#39 → #123, #124).** Split US-17 into an API slice (US-17a) and a
  panel slice (US-17b), in the same issue format as CH-07a/CH-07b, with the
  acceptance tests for each half and the overrides that map US-17's ATs to them.
- **US-17a (#127).** First versions of the Store model, migration and seed, the
  distance function, `GET /api/rooms/[id]/stores` and the unit and acceptance tests.
- **US-04b (#126).** While planning US-17b I noticed a room created without a
  location could never get one. Claude added the location to the Edit room dialog
  and to `PATCH /api/rooms/[id]`, with route, schema and component tests.
- **Docs fixes from the teachers' feedback.** After reading the feedback I asked
  for drafts of the Product Vision Board, stakeholders and non-goals in
  `vision.md`, the testing policy in the DoD, the Iteration 4 plan wording for the
  post-MVP items, and the offline Markdown link check in CI.
- **Ticking the closed stories (CH-09).** Claude wrote `tools/tick-closed-stories.py`,
  which ticks the tasks, DoD and ATs of the closed stories and links each AT to its test
  file, and ran it on 34 issues. I decided that ATs marked
  `manual` or `deferred` in `overrides.json` stay unticked with their reason, instead of
  ticking everything, so the issues do not claim tests we do not have. After
  Francisca's review it was ported to TypeScript (`npm run acceptance:tick-closed`), reading
  the test tags like `acceptance:check`, with its own tests.
- **Review of #122 (CH-07a, Francisca).** It found that the e2e dev server cannot
  start while `npm run dev` is running (Next 16's dev lock) and drafted the inline
  comments.

### One place the model was wrong

- My first US-17a test run failed: the new `stores` folder broke the CH-04
  feature-folder check, and the `US-17a` tag was not in the registry because the
  issue did not exist yet. I created the issues, and it fixed the folder list and
  synced the registry.
- Its first wording of the Iteration 4 plan announced that this is the last
  iteration and counted the release as 8 points, which made the commitment look
  like 50 instead of 42. I kept Francisca's capacity text and had the release
  described as DoD work with no estimate.
- An earlier version of the tick script ran from a branch that was behind `develop`
  and left US-12b AT-1/AT-2 unticked although the tests existed. The script now reads
  the tests from the working tree and links to the `origin/develop` commit, and must
  be run on an up-to-date `develop`. Its first version also asked `gh issue list` for
  a field it does not have (`stateReason`) and failed; it now reads the REST API.

### What I checked before merging

- Ran `npm test` and `npm run acceptance:check` for US-17a and US-04b, and tried
  each one myself: the edit dialog in the browser, and the stores API with curl
  (a room in Porto, a room with GPS coordinates, and the error cases).
- Read the docs diff, rewrote the parts that sounded forced, and checked the
  numbers against the board.
