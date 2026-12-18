# AI Log - Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| OpenCode (DeepSeek V4.1 Flash) | Francisca | CH-07a Playwright harness (#122), CH-07b E2E traceability (#129), US-18 fallback (#134), reviews of #131 and #133, and the Iteration 4 plan and closeout docs. |
| Claude (Claude Code) | João | US-17 split (#123, #124), US-17a stores API (#127), US-17b stores panel (#133), US-04b edit the room location (#126), the docs fixes from the teachers' feedback, ticking the ATs of the closed stories (CH-09, #131), and help reviewing #122. |
| Claude (Claude Code) | Nicolas | US-16 natural-language filter (#132) and help reviewing #129 and #134. |

## Francisca (OpenCode)

### What I used it for

- **Playwright harness (CH-07a, #122).** First versions of
  `playwright.config.ts` on port 3100 with its own `.next-e2e` build directory,
  `tools/e2e/db.sh` and the global setup that create and reset only
  `furnimi_e2e`, the smoke and create-room specs, the required E2E job in CI,
  the CH-05 gate rewrite, and `docs/iterations/4/e2e.md`. João's review found
  that Next 16's dev lock stops a second `next dev` beside `npm run dev`, that
  the database-name guard accepted suffixes, and that `E2E_DATABASE_URL` did
  not reset a remote database; I fixed all three (`4afb081`, `297c47e`) and
  shared the Vitest file helper (`67add7a`).
- **E2E traceability (CH-07b, #129).** Extended the acceptance scanner to
  `tests/e2e/**/*.spec.ts` and Playwright's `@US`/`@AT` tags, added the edit,
  delete, cascade, add-item and save-layout specs, retired `US-01/AT-5` and
  `US-05/AT-5` from `overrides.json`, added the E2E JSON report and job summary
  (`e2e:report`), and wrote `docs/iterations/4/e2e-traceability.md`. The
  summary step runs with `if: always()` and never owns the job result.
- **US-18 fallback (#134).** Extracted `SentenceFallback` from
  `NaturalLanguageFilter`, keeping the `role="alert"` message, the
  `aria-describedby` link and clear-on-edit, and added the US-18 AT-1…AT-5
  Node and DOM tests that prove the fallback does not fake understanding,
  leaves manual filters usable and never touches a layout.
- **Reviews.** For #133 and #131 I read the branches against the ATs: #133's
  `AbortSignal.any` would leave the panel on "Looking for stores…" on older
  Safari, Firefox and Chrome, and its retry and late-answer path had no test;
  #131's tick tool matched file names instead of test tags, missed already
  ticked ATs, had no tests and duplicated edited reasons. João fixed both
  (`5cd65f7`, `0ec1fe4`) and added the tests; I re-checked and approved.
- **Docs.** The Iteration 4 plan and closeout pages.

### One place the model was wrong

**What the model produced.** The CH-07b scanner extension that reads
`@US`/`@AT` tags from the new Playwright specs and adds the lifecycle specs.
It was green locally on macOS and in CI.

**What was wrong.** On Windows `npm test` failed (1 failed, 1337 passed).
The scanner built paths with `join()`, so Windows got
`tests\e2e\smoke.spec.ts`, while the existing `listFiles` helper and the
reports use `/`. The assertion in the CH-07b scanner test compared the two and
only failed on Windows; CI is Linux, so it stayed green. Nicolas ran the branch
on Windows and posted the failing result.

**What we changed.** Commit a68a3d2 normalises the scan path with
`join(prefix, name).split(sep).join("/")`, with a comment explaining that paths
match the reports on every platform. The existing scanner test now passes on
Windows without being relaxed.

**Why it matters.** The path was right on the machine that wrote it and in CI;
a path is a string that changes with the platform. A cross-platform tool has to
normalise at the boundary, not trust `join()`.

A smaller miss in the same work: the first CH-07a guide said port 3100 was
enough to run beside `npm run dev`. Next 16 locks `<distDir>/dev`, so a second
`next dev` in the same directory exits. João found it by running the branch
with dev open; the fix (`4afb081`) gives the E2E run its own `.next-e2e`
directory.

### What I checked before merging

- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` and
  `npm run build`, plus `npm run acceptance:check` for the story the PR closes.
- **CH-07a (#122):** `npm run test:e2e` (3/3 at that point) against
  `furnimi_e2e`, one spec, trace recording, a local `CI=1` run of the
  production path (`next build && next start -p 3100`), and the suite with
  `npm run dev` running on 3000 after the `.next-e2e` fix.
- **CH-07b (#129):** after merging `develop`, `npm test` (212 files / 1,338
  tests at that PR), `npm run test:e2e` (8 specs), the fresh database reset
  applying all 10 migrations, and the cascade asserted through Postgres with
  `withDb()`.
- **US-18 (#134):** `npm test -- tests/acceptance/US-16-natural-language-filter
  tests/acceptance/US-18-natural-language-fallback`, `npm run acceptance:check`,
  and in the browser: `asdf qwerty` shows the fallback and keeps the full list,
  category/price/tag filters still work after it, `Nordic bedroom under €500`
  maps to filters, and a sentence on `/catalog` does not change an open room's
  draft.
- **Reviews:** #133 and #131 on their branches and fix commits; every review
  comment I kept had been run or reproduced.

## João (Claude Code)

### What I used it for

- **US-17 split (#39 → #123, #124).** Split US-17 into an API slice (US-17a) and a
  panel slice (US-17b), in the same issue format as CH-07a/CH-07b, with the
  acceptance tests for each half and the overrides that map US-17's ATs to them.
- **US-17a (#127).** First versions of the Store model, migration and seed, the
  distance function, `GET /api/rooms/[id]/stores` and the unit and acceptance tests.
- **US-04b (#125, PR #126).** While planning US-17b I noticed a room created without a
  location could never get one: US-04 (#26) edits the name and dimensions, but the
  location was left out. So US-04b is a follow-up of US-04, the same way US-13b
  (Nicolas) was a follow-up of US-13 in Iteration 2. Claude added the location to the Edit room dialog
  and to `PATCH /api/rooms/[id]`, with route, schema and component tests.
- **US-17b (#124, PR #133).** First version of the "Where to buy" panel on the room page:
  the client for the stores API, a hook that only asks again when the set of
  placed items or the room location changes (not on drag), the panel states
  (no items, no location with a "Set location" button that opens Edit room,
  loading, error, no store) and the AT-1…AT-6 component tests. After trying it
  I asked for a filter by item: selecting an item on the plan, in the list or in a
  store row now shows only the stores that have it, and each row says how many
  of the items it has, with the names behind "Show items".
- **Docs fixes from the teachers' feedback.** After reading the feedback I asked
  for drafts of the Product Vision Board, stakeholders and non-goals in
  `vision.md`, the testing policy in the DoD, the Iteration 4 plan wording for the
  post-MVP items, and the offline Markdown link check in CI.
- **Ticking the closed stories (CH-09, #130, PR #131).** Claude wrote a first version of a tool
  that ticks the tasks, DoD and ATs of the closed stories and links each AT to its test
  file, and ran it on 34 issues. I decided that ATs marked
  `manual` or `deferred` in `overrides.json` stay unticked with their reason, instead of
  ticking everything, so the issues do not claim tests we do not have. That first version
  was a Python script and never reached the repo: after Francisca's review it was rewritten
  in TypeScript (`tools/acceptance/tick-closed.ts`, run with `npm run acceptance:tick-closed`),
  reading the test tags like `acceptance:check`, with its own tests (`tick-closed.test.ts`).
  On 17 Dec, after #133 and #131 merged, I ran `npm run acceptance:tick-closed -- --apply`
  on an up-to-date `develop`; it updated 15 issues. Before that run Claude found that
  some issues had ATs ticked by hand with a capital `X` (`- [X]`), which the script
  skipped, so they got no test link; the fix (`72e88c2`) accepts both and has tests.
  ATs it reported with no test or override stayed unticked.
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
- In US-17b it combined the request's cancel and timeout with `AbortSignal.any`,
  which some browsers we support do not have, so the panel could hang on
  "Looking for stores…". Francisca caught it in review; the shared `request()`
  now does it with a plain `AbortController`, with a test without
  `AbortSignal.any`.

### What I checked before merging

- Ran `npm test` and `npm run acceptance:check` for US-17a and US-04b, and tried
  each one myself: the edit dialog in the browser, and the stores API with curl
  (a room in Porto, a room with GPS coordinates, and the error cases).
- For US-17b (#133) and CH-09 (#131): re-ran `npm test` and `npm run acceptance:check`
  after the review fixes, tried the "Where to buy" panel in the browser (no items, no
  location, select an item, "Show items"), and ran the tick script without `--apply`
  first to read the list of changes before applying it to the issues.
- Read the docs diff, rewrote the parts that sounded forced, and checked the
  numbers against the board.

## Nicolas (Claude Code)

### What I used it for

- **US-16 plan (#38).** Before coding, it read the issue, the stories and the
  catalog code and showed that the filters, the OR/AND logic and
  `GET /api/items` already existed. US-16 only needed a sentence parser and a
  text box, with no schema or API change. It also drafted the parser contract
  for US-18.
- **Natural-language filter (US-16, #132).** First versions of the rule-based
  parser (`naturalLanguage.ts`, no LLM), the sentence box in the Filters
  panel, the unit tests and a Node and a page test for each AT. The words come
  from the catalog's own tags, and the box goes through the same `apply()` as
  the chips. I shortened the not-understood message to one line.
- **João's review of #132.** It traced his two comments to the lines in the
  parser and proposed the fix in one commit: "1k" or "2 thousand" is never a
  price, and a negation covers the whole or-list. It drafted the replies; I
  chose "drop the whole list" over a "neither" filter, because the catalog has
  no exclude filter and AT-4 says not to invent one.
- **Reviews.** For #129 and #134 it ran each branch in a clean
  copy, broke the code on purpose to see the tests fail, read the diff against
  the DoD and drafted the comments. I kept only what I had seen and decided
  what was blocking.

### One place the model was wrong

**What the model produced.** The first US-16 parser and its unit tests, at
100% coverage.

**What was wrong.** João found in the review that it still guessed, which
AT-4 forbids. "sofa under 1k" became a maximum price of 1 €, and in
"not nordic or modern" the negation only dropped nordic, so modern was
applied. Every line was covered, but no test used these sentences.

**What we changed.** Commit 6fdc754: a number glued to letters or followed by
k/thousand/million is reported in "Not used", and a negation drops the whole
or-list. New unit cases cover both, including João's exact sentences (131 cases
now), and two break checks show they fail without the fix.

**Why it matters.** Full coverage says each line ran, not that it reads a
real sentence the way a user means it. Smaller misses:
- The first message for a sentence it did not understand was written before
  reading US-18's ATs. I had it checked against them, and the wording and a
  test that the chips still work came from US-18 AT-2.

### What I checked before merging

- `npm run lint`, `npm run typecheck`, `npm test`,
  `npm run test:coverage` and `npm run build`.
- `npm run acceptance:check -- --issue 38`. On Windows it reports
  `tests/registry.json` as out of date because of the CRLF checkout, also on
  plain develop, so I used `--offline` there and wrote it in the PR.
- Tests broken on purpose to see that they fail. For US-16:
  - "under" made exclusive (AT-1), OR dropped (AT-3), an invented filter
    (AT-4) and a touched draft layout (AT-5)
  - the k/thousand check and the negated list turned off (2 and 5 failures)
- In the browser: "Nordic bedroom under €200", "sofa under 1k",
  "not nordic or modern", an unknown sentence followed by a chip click, and a
  sentence asking for a layout, which left the room's plan unchanged.
- **Reviews:** each PR's "How to verify" on a clean copy. One finding came
  from running it, not from reading it: #129 made `npm test` fail on Windows
  (`\` in the scanner paths).
