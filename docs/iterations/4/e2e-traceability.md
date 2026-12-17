# E2E tests in the US/AT traceability

> FurniMi · LES - Team D · FEUP 2026/27

CH-07b ([#116](https://github.com/MESW-LES-2627/les-project-group-4/issues/116))
wires the Playwright specs under `tests/e2e/` into the same US/AT harness as the
Vitest files. The harness itself — setup, database reset, CI and traces — is in
[e2e.md](e2e.md). This page is the reference for the tag convention.

## Tag convention

`npm run acceptance:check` scans `tests/e2e/**/*.spec.ts` in addition to
`tests/acceptance/**/*.test.ts(x)`. Every spec must carry exactly one story tag
and one AT tag in Playwright's own `tag` array:

```ts
test('creates a room', { tag: ['@US-01', '@AT-5'] }, async ({ page }) => {
  // ...
})
```

- The `@` prefix is required by Playwright. The scanner strips it before matching
  `tests/registry.json`, so `@US-01` counts as `US-01`.
- Use one story (`US-xx`, `CH-xx`, or a sub-story such as `US-09a`) and one AT
  (`AT-n`). Two story tags or two AT tags are reported instead of guessed.
- Keep the array literal in the test call. A tag list built at runtime is
  invisible to the scanner.
- AT ids are only unique inside a story, so the traceability key is always
  `US-01/AT-5`, never `AT-5` alone.

The Vitest form still works the same way; the scanner accepts both
`tags: ['acceptance', 'US-15', 'AT-3']` and `tag: ['@US-15', '@AT-3']`.

## What the check rejects

- A spec with no story or AT tag, reported as untagged.
- Two story tags or two AT tags in one array.
- An unknown story/AT pair, with the file and the line where the array starts.

## What the lifecycle specs prove

| Spec | AT | Evidence |
| --- | --- | --- |
| `US-01-create-room/AT-5-full-flow.spec.ts` | `US-01/AT-5` | The create form writes a room that the server-rendered list reads back |
| `US-04-edit-room/AT-3-persisted.spec.ts` | `US-04/AT-3` | Edited dimensions survive a reload |
| `US-05-delete-room/AT-4-deleted.spec.ts` | `US-05/AT-4` | A deleted room is gone from the list and its old URL |
| `US-05-delete-room/AT-5-cascade.spec.ts` | `US-05/AT-5` | PostgreSQL removes the `layout` and `layout_item` rows with the room |
| `US-09-add-item/AT-1-add.spec.ts` | `US-09a/AT-1` | A catalog item appears in `PlacedItemsList` and the running total |
| `US-13b-save-layout-form/AT-5-current-items.spec.ts` | `US-13b/AT-5` | The current plan is saved and listed again after a reload |

The smoke spec is tagged `CH-07a/AT-1`; it proves the harness starts the real
product against `furnimi_e2e`.

## Why components still runs in jsdom

`npm test` stays self-contained: the `unit`, `acceptance` and `components`
projects need no Docker, no server and no browser. The `components` project runs
in jsdom because it only needs a DOM to render React components. Playwright owns
the flows where Chromium, the route handlers and PostgreSQL all matter, and runs
separately with `npm run test:e2e`. `npm test` downloads no browser; only
`npm run test:e2e:install` installs Chromium.

## Related pages

- [The Playwright harness](e2e.md)
- [`tests/e2e/README.md`](../../../tests/e2e/README.md) — the short in-folder
  pointer
- [`tests/acceptance/README.md`](../../../tests/acceptance/README.md) — the
  Vitest acceptance and component projects
