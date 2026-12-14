# CI changes in Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

The pipeline is documented in [Iteration 1's ci.md](../1/ci.md), with the
acceptance work in [Iteration 2's ci.md](../2/ci.md) and the coverage and
feature-folder checks in [Iteration 3's ci.md](../3/ci.md). This page records
what Iteration 4 added.

## E2E job summary

The `e2e` job now writes a summary to its GitHub job page, alongside the unit
coverage, traceability and acceptance summaries. Playwright's JSON reporter
writes `reports/e2e.json`; `npm run e2e:report -- --json reports/e2e.json`
formats it and appends the Markdown to `GITHUB_STEP_SUMMARY`.

The summary shows:

- passed, failed, flaky and skipped counts, the run duration and the browser
  project;
- one row per spec with its `US-xx/AT-n` tag, result and time;
- failures with the first error line and retry count;
- flaky tests separately, and top-level report errors when no spec ran;
- a link to the run's artefacts for `playwright-report/` and `test-results/`.

The summary step runs even when the E2E tests fail and never owns the job
result; a missing report warns and is skipped. It is documented with the
harness in [e2e.md](e2e.md).

## Extra checks

### Markdown links

A `docs` job ("Markdown links") runs [lychee](https://github.com/lycheeverse/lychee)
in offline mode over every `*.md` file in the repository. It checks that relative
links point to files that exist (not the `#section` part), so it needs no network
and does not fail on external sites being down. A broken link to a moved or
renamed doc fails the run.

- It runs on every push and pull request, including docs-only changes, which
  skip the code jobs.
- It is not yet part of the `ci` required check. CH-03b AT-5 asserts that list's
  exact text, and CH-07a ([#122]) was changing it at the same time, so the job
  joins it in a follow-up PR that updates both.
- `board/after.png` is excluded because the Iteration 4 closeout snapshot is
  only added at closeout. Remove that exclude in the closeout PR.

Run it locally (needs [lychee installed](https://lychee.cli.rs/installation/)):

```bash
lychee --offline --exclude-path node_modules --exclude 'board/after\.png' './**/*.md'
```

[#122]: https://github.com/MESW-LES-2627/les-project-group-4/pull/122
