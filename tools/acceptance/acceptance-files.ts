// The acceptance test files that `npm run acceptance:check` scans for tags.
// Shared so CH-05/AT-6 checks the same file list as the CLI instead of a copy:
// if the CLI stopped finding a kind of file (e.g. `*.dom.test.tsx`), the test
// would fail too.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const ACCEPTANCE_DIR = join(ROOT, "tests/acceptance");
const E2E_DIR = join(ROOT, "tests/e2e");

/**
 * Every `*.test.ts(x)` under tests/acceptance and every Playwright `*.spec.ts`
 * under tests/e2e, with its source, sorted by path.
 */
export function acceptanceFilesForCheck(): Array<{ file: string; source: string }> {
  return [
    ...readMatching(ACCEPTANCE_DIR, "tests/acceptance", /\.test\.(ts|tsx)$/),
    ...readMatching(E2E_DIR, "tests/e2e", /\.spec\.ts$/),
  ].sort((a, b) => a.file.localeCompare(b.file));
}

function readMatching(
  dir: string,
  prefix: string,
  pattern: RegExp,
): Array<{ file: string; source: string }> {
  if (!existsSync(dir)) return [];

  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => pattern.test(name))
    .map((name) => ({
      file: join(prefix, name),
      source: readFileSync(join(dir, name), "utf8"),
    }));
}
