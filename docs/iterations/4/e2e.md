# End-to-end tests

> FurniMi · LES - Team D · FEUP 2026/27

The last layer of the suite: a real Chromium opens the real app, talks to the
route handlers over HTTP and writes to a real Postgres. The unit, acceptance and
component projects still own the fast feedback; this suite owns the few flows
where the browser, the server and the database all matter. CH-07a
([#115](https://github.com/MESW-LES-2627/les-project-group-4/issues/115)) added
the harness. CH-07b
([#116](https://github.com/MESW-LES-2627/les-project-group-4/issues/116)) teaches
`acceptance:check` to read these specs, so their `US`/`AT` tags count like the
Vitest files.

| Project | Command | Environment |
| --- | --- | --- |
| `e2e` | `npm run test:e2e` | Chromium + Next.js on 3100 + `furnimi_e2e` |

## First run

Requirements: Node 22, Docker, and the Chromium build Playwright downloads.

```sh
npm install
npm run test:e2e:install   # npx playwright install chromium
npm run test:e2e
```

`npm install` also generates the Prisma client. If a page fails with
`Unknown field … for model …`, run `npx prisma generate` and try again.

## The database is separate

The suite never uses your local `furnimi` database. It uses `furnimi_e2e`, and
[`tests/e2e/global-setup.ts`](../../../tests/e2e/global-setup.ts) resets it once
per run by calling [`tools/e2e/db.sh`](../../../tools/e2e/db.sh):

1. starts the Docker Postgres and creates `furnimi_e2e` when missing;
2. applies every Prisma migration;
3. truncates `room` with `RESTART IDENTITY CASCADE`, which also removes its
   layouts and layout items;
4. runs the idempotent seed, so the cities and catalog items stay available.

Run it by hand (for example after a migration) with:

```sh
npm run e2e:db
```

The script refuses any URL whose database is not named exactly `furnimi_e2e`, so
it cannot truncate `furnimi`. By default the local reset goes through the Docker
container. Set `E2E_DATABASE_URL` to run against another Postgres instance: the
script then uses `psql` (and creates the database when missing), so the app and
the reset always target the same database.

## Running

```sh
npm run test:e2e                                  # all specs
npm run test:e2e -- tests/e2e/smoke.spec.ts       # one file
npm run test:e2e -- --headed                      # watch the browser
npm run test:e2e -- --debug                       # step through the test
npm run test:e2e:ui                               # interactive UI mode
npm run e2e:report                                # summary of the last run
```

[`playwright.config.ts`](../../../playwright.config.ts) starts the app on
**3100** and builds into `.next-e2e`, so the suite can run while `npm run dev`
holds `.next/dev` on 3000 (Next 16 refuses a second dev server in the same
directory, even on another port). Locally it runs `next dev`; in CI it builds
once and runs `next start`. `reuseExistingServer` is on outside CI, so a server
already listening on 3100 is reused: stop it if it points at the dev database.

The config also writes Playwright's JSON report to `reports/e2e.json` (inside the
git-ignored `reports/` directory). `npm run e2e:report` reads it and prints the
counts, the spec/AT table and any failures; pass `-- --json <path>` to read a
different file. When `GITHUB_STEP_SUMMARY` is set the command also appends the
Markdown summary. It does not run the tests, and a missing report warns and
exits 0.

## Tags and traceability

Every spec carries exactly one story tag and one AT tag in Playwright's own
array:

```ts
test('creates a room', { tag: ['@US-01', '@AT-5'] }, async ({ page }) => {
  // ...
})
```

The `@` is required by Playwright and stripped by the scanner before it matches
the registry. `npm run acceptance:check` scans `tests/e2e/**/*.spec.ts` as well as
the Vitest files; a spec with no tag, two story tags or an unknown tag fails the
check. The full convention, the failure cases, the lifecycle evidence and the
jsdom boundary are in [e2e-traceability.md](e2e-traceability.md).

## Reading a failure

A failed test keeps a screenshot and a video in `test-results/`, and the HTML
report lists every run:

```sh
npx playwright show-report
```

CI retries a failed test (`retries: 2`), and the first retry records a trace
(`trace: 'on-first-retry'`). Locally there are no retries, so force one:

```sh
npm run test:e2e -- --trace on tests/e2e/US-01-create-room/AT-5-full-flow.spec.ts
npx playwright show-trace test-results/<test-folder>/trace.zip
```

Both `playwright-report/` and `test-results/` are git-ignored.

## In CI

The `E2E` job in [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)
starts a fresh `postgres:16-alpine` service with `POSTGRES_DB: furnimi_e2e`,
installs Chromium, runs the suite, writes the job summary with
`npm run e2e:report -- --json reports/e2e.json`, and uploads the report and
traces when it fails. The summary step uses `if: always()` so failures stay
visible: it reports passed/failed/flaky/skipped counts, one row per spec with
its `US/AT` tag, failure messages, retry counts and a link to the run's
artefacts. The test step still owns the job result. The E2E job is part of the
required `CI` aggregate.

## Layout

```
tests/e2e/
  env.ts                  # the e2e database URL
  global-setup.ts         # resets furnimi_e2e before the suite
  helpers.ts              # unique room names, API room creation, a pg client
  smoke.spec.ts           # landing page and health
  US-01-create-room/
    AT-5-full-flow.spec.ts
  US-04-edit-room/
    AT-3-persisted.spec.ts
  US-05-delete-room/
    AT-4-deleted.spec.ts
    AT-5-cascade.spec.ts
  US-09-add-item/
    AT-1-add.spec.ts
  US-13b-save-layout-form/
    AT-5-current-items.spec.ts
```

Specs use accessible selectors (`getByLabel`, `getByRole`) and add a
`data-testid` only when nothing on screen has an accessible name. Parallel
workers share the database, so anything a test creates needs a unique name
(`roomName(testInfo)`).

## Windows

`tools/e2e/db.sh` is bash, like the existing `tools/deploy.sh`. Run the suite
from WSL or Git Bash; the remaining commands are cross-platform.
