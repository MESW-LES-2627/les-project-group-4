# AI Log - Iteration 5

> FurniMi · LES - Team D · FEUP 2026/27

Same rule as the previous iterations: AI was an assistant, not an author. Every
suggestion was read, changed where needed, run locally and reviewed by another
team member before it was merged. Each member records their own.

## Tool

| Tool | Who | What it was used for |
| --- | --- | --- |
| Claude (Claude Code) | João | CH-12 expanded sample catalogue and stores (#141). |

## João (Claude Code)

### What I used it for

- **CH-12 expanded seed (#141).** First version of the larger sample catalogue in
  `prisma/seed-data/index.ts`: 29 new items (45 in total, 5–6 per category), a
  fourth retailer (`sample-loft-loom`), 6 new cities (12 in total) and 16 new
  stores (25 in total, every city has at least one), and plausible street
  addresses in place of the placeholder ones. The original 16 items and 9 stores
  keep their slugs, names and prices, and the new cities are appended so the
  existing city ids do not change. It also wrote the CH-12 AT-1…AT-3 acceptance
  tests and the `manual` override for AT-4.

### What I checked before merging

- No new item is `nordic`, for the `bedroom` and at most 200 €, so the US-16
  sentence "Nordic bedroom under €200" still returns only the writing desk and
  the bedside lamp (CH-12 AT-3 checks it with the real parser).
- `npm run acceptance:sync`, `npm test`, `npm run lint` and `npm run build` pass.
- AT-4 by hand: `npm run db:seed` twice gives the same row counts.
