import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

describe(
  "AT-5 — Required check: a failing traceability or acceptance job fails CI",
  { tags: ["acceptance", "CH-03b", "AT-5"] },
  () => {
    const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");

    it("has a traceability job and an acceptance job", () => {
      expect(ci).toContain("name: Acceptance traceability (US/AT)");
      expect(ci).toContain("name: Acceptance tests (US/AT)");
    });

    it("makes the aggregate CI check wait for the required jobs", () => {
      expect(ci).toContain(
        "needs: [changes, static, unit, build, traceability, acceptance, database, e2e, docs]",
      );
    });

    it("fails the aggregate when any job fails", () => {
      expect(ci).toContain("STATIC: ${{ needs.static.result }}");
      expect(ci).toContain("UNIT: ${{ needs.unit.result }}");
      expect(ci).toContain("BUILD: ${{ needs.build.result }}");
      expect(ci).toContain("TRACEABILITY: ${{ needs.traceability.result }}");
      expect(ci).toContain("ACCEPTANCE: ${{ needs.acceptance.result }}");
      expect(ci).toContain("E2E: ${{ needs.e2e.result }}");
      expect(ci).toContain("DOCS: ${{ needs.docs.result }}");
      expect(ci).toContain(
        'for result in "$CHANGES" "$STATIC" "$UNIT" "$BUILD" "$TRACEABILITY" "$ACCEPTANCE" "$DATABASE" "$E2E" "$DOCS"; do',
      );
    });
  },
);
