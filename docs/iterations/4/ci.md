# CI changes in Iteration 4

> FurniMi · LES - Team D · FEUP 2026/27

The pipeline is documented in [Iteration 1's ci.md](../1/ci.md), with the
acceptance work in [Iteration 2's ci.md](../2/ci.md) and the coverage and
feature-folder checks in [Iteration 3's ci.md](../3/ci.md). This page records
what Iteration 4 added.

## Extra checks

### Markdown links

A `docs` job ("Markdown links") runs [lychee](https://github.com/lycheeverse/lychee)
in offline mode over every `*.md` file in the repository. It checks relative
links and anchors only, so it needs no network and does not fail on external
sites being down. A broken link to a moved or renamed doc fails the run.

- It runs on every push and pull request, including docs-only changes, which
  skip the code jobs.
- It is not yet part of the `ci` required check. That list is changed by CH-07a
  ([#122]), and CH-03b AT-5 asserts its exact text, so the job joins it in a
  follow-up once #122 is merged.
- `board/after.png` is excluded because the Iteration 4 closeout snapshot is
  only added at closeout. Remove that exclude in the closeout PR.

Run it locally (needs [lychee installed](https://lychee.cli.rs/installation/)):

```bash
lychee --offline --exclude-path node_modules --exclude 'board/after\.png' './**/*.md'
```

[#122]: https://github.com/MESW-LES-2627/les-project-group-4/pull/122
