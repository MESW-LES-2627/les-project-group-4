# End-to-end tests

Playwright opens the real app against the dedicated `furnimi_e2e` database. The
full harness guide — setup, database reset, CI and traces — is
[docs/iterations/4/e2e.md](../../docs/iterations/4/e2e.md).

Every `*.spec.ts` is also part of the US/AT traceability and must carry exactly
one story tag and one AT tag in Playwright's `tag` array:

```ts
test('creates a room', { tag: ['@US-01', '@AT-5'] }, async ({ page }) => {
  // ...
})
```

The scanner rules, the failure cases, the lifecycle specs and the reason the
Vitest `components` project stays in jsdom are documented in
[docs/iterations/4/e2e-traceability.md](../../docs/iterations/4/e2e-traceability.md).
