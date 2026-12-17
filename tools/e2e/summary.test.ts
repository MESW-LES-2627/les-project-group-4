import { describe, expect, it } from "vitest";

import {
  atPair,
  buildE2eSummary,
  formatE2eMarkdown,
  formatE2eText,
} from "./summary";
import type { PlaywrightJsonReport } from "./summary";

const report: PlaywrightJsonReport = {
  config: { projects: [{ name: "chromium" }] },
  stats: {
    duration: 8400,
    expected: 1,
    unexpected: 1,
    flaky: 1,
    skipped: 1,
  },
  suites: [
    {
      file: "smoke.spec.ts",
      suites: [
        {
          file: "smoke.spec.ts",
          specs: [
            {
              title: "the home page redirects",
              tags: ["CH-07a", "AT-1"],
              file: "smoke.spec.ts",
              line: 10,
              tests: [
                {
                  projectName: "chromium",
                  status: "expected",
                  results: [{ status: "passed", duration: 500, retry: 0 }],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      file: "US-04-edit-room/AT-3-persisted.spec.ts",
      specs: [
        {
          title: "edits a room and reloads",
          tags: ["@US-04", "@AT-3"],
          line: 12,
          tests: [
            {
              projectName: "chromium",
              status: "unexpected",
              results: [
                {
                  status: "failed",
                  duration: 700,
                  retry: 0,
                  error: {
                    message: "Error: expected 280 × 390 cm\n    at fixture.ts:4",
                  },
                },
                {
                  status: "failed",
                  duration: 900,
                  retry: 1,
                  error: {
                    message: "Error: expected 280 × 390 cm\n    at fixture.ts:4",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      file: "US-13b-save-layout-form/AT-5-current-items.spec.ts",
      specs: [
        {
          title: "saves and reloads a layout",
          tags: ["US-13b", "AT-5"],
          line: 5,
          tests: [
            {
              projectName: "chromium",
              status: "flaky",
              results: [
                {
                  status: "failed",
                  duration: 1000,
                  retry: 0,
                  error: { message: "Timeout waiting for Save layout" },
                },
                { status: "passed", duration: 1100, retry: 1 },
              ],
            },
          ],
        },
      ],
    },
    {
      file: "untagged.spec.ts",
      specs: [
        {
          title: "an untagged skipped spec",
          tags: [],
          line: 1,
          tests: [
            {
              projectName: "chromium",
              status: "skipped",
              results: [{ status: "skipped", duration: 0, retry: 0 }],
            },
          ],
        },
      ],
    },
  ],
};

const summary = buildE2eSummary(report);
const byTitle = new Map(summary.rows.map((row) => [row.title, row]));

describe("atPair", () => {
  it("accepts Playwright tags with or without the @ prefix", () => {
    expect(atPair(["CH-07a", "AT-1"])).toBe("CH-07a/AT-1");
    expect(atPair(["@US-04", "@AT-3"])).toBe("US-04/AT-3");
  });

  it("returns null when a story or AT tag is missing", () => {
    expect(atPair(["acceptance", "slow"])).toBeNull();
    expect(atPair(["US-04"])).toBeNull();
  });
});

describe("buildE2eSummary", () => {
  it("collects nested specs, normalises files and tags", () => {
    expect(summary.rows).toHaveLength(4);
    expect(byTitle.get("the home page redirects")).toMatchObject({
      file: "tests/e2e/smoke.spec.ts",
      at: "CH-07a/AT-1",
      status: "passed",
      durationMs: 500,
      retries: 0,
    });
    expect(byTitle.get("edits a room and reloads")).toMatchObject({
      file: "tests/e2e/US-04-edit-room/AT-3-persisted.spec.ts",
      at: "US-04/AT-3",
      status: "failed",
      durationMs: 900,
      retries: 1,
      message: "Error: expected 280 × 390 cm",
    });
    expect(byTitle.get("an untagged skipped spec")).toMatchObject({
      at: null,
      status: "skipped",
    });
  });

  it("uses the report totals, duration and projects", () => {
    expect(summary.passed).toBe(1);
    expect(summary.failed).toBe(1);
    expect(summary.flaky).toBe(1);
    expect(summary.skipped).toBe(1);
    expect(summary.durationMs).toBe(8400);
    expect(summary.projects).toEqual(["chromium"]);
    expect(summary.errors).toEqual([]);
  });

  it("derives counts and duration from the specs when stats are absent", () => {
    const derived = buildE2eSummary({ suites: report.suites });

    expect(derived.passed).toBe(1);
    expect(derived.failed).toBe(1);
    expect(derived.flaky).toBe(1);
    expect(derived.skipped).toBe(1);
    expect(derived.durationMs).toBe(2500);
  });
});

describe("formatE2eMarkdown", () => {
  it("renders the header, table, failures and flaky tests", () => {
    const markdown = formatE2eMarkdown(summary, {
      runUrl: "https://github.com/owner/repo/actions/runs/123",
    });

    expect(markdown).toContain("## E2E (Playwright)");
    expect(markdown).toContain(
      "❌ **Failed** · 1 passed · 1 failed · 1 flaky · 1 skipped · 8.4s · chromium",
    );
    expect(markdown).toContain(
      "| `tests/e2e/US-04-edit-room/AT-3-persisted.spec.ts` | US-04/AT-3 | ❌ failed | 0.9s |",
    );
    expect(markdown).toContain(
      "| `tests/e2e/untagged.spec.ts` | — | ⏭️ skipped | 0.0s |",
    );
    expect(markdown).toContain("### Failures (1)");
    expect(markdown).toContain(
      "- ❌ `tests/e2e/US-04-edit-room/AT-3-persisted.spec.ts:12` — edits a room and reloads",
    );
    expect(markdown).toContain("  - Error: expected 280 × 390 cm");
    expect(markdown).toContain("  - 1 retry");
    expect(markdown).toContain("### Flaky (1)");
    expect(markdown).toContain(
      "- ⚠️ `tests/e2e/US-13b-save-layout-form/AT-5-current-items.spec.ts` — saves and reloads a layout — passed after 1 retry",
    );
    expect(markdown).toContain(
      "(https://github.com/owner/repo/actions/runs/123#artifacts)",
    );
  });

  it("omits failure sections for a passing run", () => {
    const passing = buildE2eSummary({
      stats: { duration: 1200, expected: 2, unexpected: 0, flaky: 0, skipped: 0 },
      suites: [
        {
          file: "smoke.spec.ts",
          specs: [
            {
              title: "health",
              tags: ["CH-07a", "AT-1"],
              tests: [{ status: "expected", results: [{ duration: 100 }] }],
            },
          ],
        },
      ],
    });
    const markdown = formatE2eMarkdown(passing);

    expect(markdown).toContain("✅ **Passed**");
    expect(markdown).not.toContain("### Failures");
    expect(markdown).not.toContain("### Flaky");
    expect(markdown).not.toContain("### Report errors");
  });

  it("reports top-level errors even when no specs ran", () => {
    const broken = buildE2eSummary({
      errors: [{ message: "Error: global setup failed\n    at global-setup.ts:3" }],
      stats: { duration: 0, expected: 0, unexpected: 0, flaky: 0, skipped: 0 },
      suites: [],
    });
    const markdown = formatE2eMarkdown(broken);

    expect(markdown).toContain("❌ **Failed**");
    expect(markdown).toContain("No specs ran.");
    expect(markdown).toContain("### Report errors (1)");
    expect(markdown).toContain("- ❌ Error: global setup failed");
  });
});

describe("formatE2eText", () => {
  it("prints the counts, rows and failure messages", () => {
    const text = formatE2eText(summary);

    expect(text).toContain(
      "E2E report: 1 passed, 1 failed, 1 flaky, 1 skipped (8.4s) · chromium",
    );
    expect(text).toContain("❌ US-04/AT-3");
    expect(text).toContain("Error: expected 280 × 390 cm");
    expect(text).toContain("⚠️ US-13b/AT-5");
  });
});
