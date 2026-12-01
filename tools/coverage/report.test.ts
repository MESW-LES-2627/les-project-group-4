import { describe, expect, it } from "vitest";

import type { CoverageLayer } from "./layers.mts";
import {
  biggestGaps,
  buildReport,
  formatAnnotations,
  formatMarkdown,
  formatText,
  globToRegExp,
  readTestRun,
  toRepoPath,
} from "./report";
import type {
  CoverageSummary,
  MetricTotals,
  VitestJsonReport,
} from "./report";

const metric = (covered: number, total: number) => ({
  total,
  covered,
  skipped: 0,
  pct: total === 0 ? 100 : (covered / total) * 100,
});

/** Every metric the same, so a test says "this file is 90% covered". */
const totals = (covered: number, total: number): MetricTotals => ({
  lines: metric(covered, total),
  statements: metric(covered, total),
  functions: metric(covered, total),
  branches: metric(covered, total),
});

const layers: CoverageLayer[] = [
  {
    glob: "src/features/*/model/**",
    thresholds: { lines: 85, statements: 85, functions: 85, branches: 85 },
  },
  {
    glob: "src/lib/**",
    thresholds: { lines: 50, statements: 50, functions: 50, branches: 50 },
  },
];

const floor = { lines: 30, statements: 30, functions: 30, branches: 30 };
const relaxed = layers.map((layer) => ({
  ...layer,
  thresholds: { lines: 10, statements: 10, functions: 10, branches: 10 },
}));

const vitestReport: VitestJsonReport = {
  numTotalTests: 12,
  numPassedTests: 10,
  numFailedTests: 1,
  numPendingTests: 1,
  testResults: [
    { startTime: 1_000, endTime: 1_400, assertionResults: [{ duration: 5 }] },
    { startTime: 1_100, endTime: 2_500, assertionResults: [{ duration: 5 }] },
  ],
};

const summary: CoverageSummary = {
  total: totals(36, 100),
  "/repo/src/features/rooms/model/save.ts": totals(9, 10),
  "/repo/src/features/rooms/model/load.ts": totals(9, 10),
  "/repo/src/lib/env.ts": totals(8, 10),
  "/repo/src/lib/http.ts": totals(1, 10),
  "/repo/src/app/api/rooms/route.ts": totals(9, 10),
  "/repo/src/features/rooms/components/Scene.tsx": totals(0, 50),
};

describe("toRepoPath", () => {
  it("makes an absolute path repository-relative", () => {
    expect(toRepoPath("/repo/src/lib/env.ts", "/repo")).toBe("src/lib/env.ts");
  });

  it("leaves a relative path alone and strips the leading ./", () => {
    expect(toRepoPath("./src/lib/env.ts")).toBe("src/lib/env.ts");
    expect(toRepoPath("src/lib/env.ts")).toBe("src/lib/env.ts");
  });

  it("normalises Windows separators", () => {
    expect(toRepoPath("src\\lib\\env.ts")).toBe("src/lib/env.ts");
  });
});

describe("globToRegExp", () => {
  const matches = (glob: string, path: string) => globToRegExp(glob).test(path);

  it("matches a directory and everything under it", () => {
    expect(matches("src/lib/**", "src/lib/env.ts")).toBe(true);
    expect(matches("src/lib/**", "src/lib/http/client.ts")).toBe(true);
  });

  it("does not match a sibling with the same prefix", () => {
    expect(matches("src/lib/**", "src/library/env.ts")).toBe(false);
    expect(matches("src/lib/**", "src/app/lib/env.ts")).toBe(false);
  });

  it("matches one directory segment for a single star", () => {
    expect(matches("src/features/*/model/**", "src/features/rooms/model/save.ts")).toBe(
      true,
    );
    expect(
      matches("src/features/*/model/**", "src/features/rooms/server/save.ts"),
    ).toBe(false);
    expect(
      matches("src/features/*/model/**", "src/features/rooms/plan/model/save.ts"),
    ).toBe(false);
  });

  it("matches nested route handlers", () => {
    expect(matches("src/app/api/**", "src/app/api/rooms/route.ts")).toBe(true);
    expect(matches("src/app/api/**", "src/app/api/health/route.ts")).toBe(true);
  });
});

describe("readTestRun", () => {
  it("reads the counts from the run's own totals", () => {
    expect(readTestRun(vitestReport)).toMatchObject({
      files: 2,
      tests: 12,
      passed: 10,
      failed: 1,
      skipped: 1,
    });
  });

  it("measures the run from the first file start to the last file end", () => {
    expect(readTestRun(vitestReport).seconds).toBeCloseTo(1.5);
  });

  it("falls back to the assertion durations when there are no file timings", () => {
    const run = readTestRun({
      testResults: [
        { assertionResults: [{ duration: 100 }, { duration: 50 }] },
      ],
    });

    expect(run).toMatchObject({ files: 1, tests: 2, passed: 2, failed: 0 });
    expect(run.seconds).toBeCloseTo(0.15);
  });

  it("reports no duration when the report has none", () => {
    expect(readTestRun({ numTotalTests: 3 })).toMatchObject({
      files: 0,
      tests: 3,
      seconds: null,
    });
  });
});

describe("buildReport", () => {
  const report = buildReport(summary, layers, floor, "/repo");

  it("keeps each file under its repository-relative path", () => {
    expect(report.files.map((file) => file.path)).toContain(
      "src/lib/env.ts",
    );
    expect(report.files).toHaveLength(6);
  });

  it("aggregates each layer over the files that match its glob", () => {
    const model = report.layers[0];
    const lib = report.layers[1];

    expect(model.totals.lines.covered).toBe(18);
    expect(model.totals.lines.total).toBe(20);
    expect(lib.totals.lines.covered).toBe(9);
    expect(lib.totals.lines.total).toBe(20);
  });

  it("uses the report total for the global floor", () => {
    expect(report.global.totals.lines.covered).toBe(36);
    expect(report.global.totals.lines.total).toBe(100);
  });

  it("lists every metric below its minimum, for the layer and the floor", () => {
    expect(report.breaches.map((breach) => breach.scope.glob)).toEqual([
      "src/lib/**",
      "src/lib/**",
      "src/lib/**",
      "src/lib/**",
    ]);
    expect(report.breaches[0]).toMatchObject({
      metric: "lines",
      pct: 45,
      minimum: 50,
    });
  });

  it("does not report a breach when every scope clears its floor", () => {
    const clear = buildReport(summary, relaxed, floor, "/repo");

    expect(clear.breaches).toEqual([]);
  });

  it("ranks the files with the most uncovered lines", () => {
    expect(report.gaps[0]).toMatchObject({
      path: "src/lib/http.ts",
      uncovered: 9,
    });
    expect(report.gaps[1].path).toBe("src/lib/env.ts");
  });

  it("leaves components out of the gaps: they are not unit-test gaps", () => {
    const ui = buildReport(
      {
        total: totals(0, 10),
        "/repo/src/features/rooms/components/Scene.tsx": totals(0, 10),
        "/repo/src/components/form/Field.tsx": totals(0, 10),
        "/repo/src/features/rooms/hooks/useRoomForm.ts": totals(0, 6),
      },
      [],
      floor,
      "/repo",
    );

    expect(ui.gaps.map((gap) => gap.path)).toEqual([
      "src/features/rooms/hooks/useRoomForm.ts",
    ]);
  });
});

describe("biggestGaps", () => {
  it("skips fully covered files and caps the list", () => {
    const files = [
      { path: "src/a.ts", totals: totals(10, 10) },
      { path: "src/b.ts", totals: totals(0, 4) },
      { path: "src/c.ts", totals: totals(1, 4) },
      { path: "src/d.ts", totals: totals(2, 4) },
    ];

    expect(biggestGaps(files, 2).map((gap) => gap.path)).toEqual([
      "src/b.ts",
      "src/c.ts",
    ]);
  });

  it("breaks ties by path so the summary is stable", () => {
    const files = [
      { path: "src/z.ts", totals: totals(1, 4) },
      { path: "src/a.ts", totals: totals(1, 4) },
    ];

    expect(biggestGaps(files).map((gap) => gap.path)).toEqual([
      "src/a.ts",
      "src/z.ts",
    ]);
  });
});

describe("formatMarkdown", () => {
  const report = buildReport(summary, layers, floor, "/repo");

  it("renders a row per layer and the global row", () => {
    const markdown = formatMarkdown(report);

    expect(markdown).toContain("## Unit coverage");
    expect(markdown).toContain("| Layer | Lines | Statements | Functions | Branches |");
    expect(markdown).toContain("`src/features/*/model/**`");
    expect(markdown).toContain("`src/lib/**`");
    expect(markdown).toContain("All of `src/`");
  });

  it("does not lead with the global percentage, which is only a floor", () => {
    const markdown = formatMarkdown(report);
    const headline = markdown
      .split("\n")
      .find((line) => line.includes("source files measured"));

    expect(headline).toBeDefined();
    expect(headline).not.toContain("%");
    expect(markdown).toContain("All of `src/` (floor)");
  });

  it("marks a value below its minimum in bold and lists the breach", () => {
    const markdown = formatMarkdown(report);

    expect(markdown).toContain("**45.00% (≥ 50)**");
    expect(markdown).toContain("❌ `src/lib/**` lines: 45.00% < 50%");
  });

  it("says so when every threshold is met", () => {
    const markdown = formatMarkdown(buildReport(summary, relaxed, floor, "/repo"));

    expect(markdown).toContain("✅ Every threshold met.");
    expect(markdown).not.toContain("❌");
  });

  it("puts the biggest gaps behind a details block, most uncovered first", () => {
    const markdown = formatMarkdown(report);

    expect(markdown).toContain("<details>");
    expect(markdown).toContain("5 files with the most uncovered lines");
    expect(markdown).not.toContain("Scene.tsx");
    expect(markdown.indexOf("src/lib/http.ts")).toBeLessThan(
      markdown.indexOf("src/lib/env.ts"),
    );
    expect(markdown).toContain(
      "Rendering is measured by the `components` and `acceptance` projects",
    );
  });

  it("links the run's artefacts when the URL is known", () => {
    const markdown = formatMarkdown(report, {
      runUrl: "https://github.com/owner/repo/actions/runs/42",
    });

    expect(markdown).toContain(
      "[`coverage` artefact](https://github.com/owner/repo/actions/runs/42#artifacts)",
    );
  });

  it("falls back to plain text without a run URL", () => {
    const markdown = formatMarkdown(report);

    expect(markdown).toContain("Full report: the `coverage` artefact.");
    expect(markdown).not.toContain("#artifacts");
  });

  it("puts the run's counts and duration above the table", () => {
    const markdown = formatMarkdown(report, { run: readTestRun(vitestReport) });

    expect(markdown).toContain(
      "2 test files · 12 tests · 1 failed · 1 skipped · 1.5s · 6 source files measured",
    );
  });

  it("truncates to two decimals like the coverage reporter", () => {
    const markdown = formatMarkdown(
      buildReport({ total: totals(662, 1560) }, [], floor, "/repo"),
    );

    // 662/1560 is 42.4358…; Vitest reports (and the gate compares) 42.43.
    expect(markdown).toContain("42.43% (≥ 30)");
  });
});

describe("formatText", () => {
  it("prints one line per layer plus the global floor", () => {
    const text = formatText(buildReport(summary, layers, floor, "/repo"));

    expect(text).toContain("6 source files");
    expect(text).toContain("src/features/*/model/**");
    expect(text).toContain("all of src/");
    expect(text).toContain("Biggest gaps:");
  });

  it("prefixes the line with the run when one is given", () => {
    const text = formatText(buildReport(summary, layers, floor, "/repo"), {
      run: readTestRun(vitestReport),
    });

    expect(text).toContain(
      "Unit coverage: 2 test files · 12 tests · 1 failed · 1 skipped · 1.5s · 6 source files",
    );
  });
});

describe("formatAnnotations", () => {
  it("warns once per breach, naming the scope and the metric", () => {
    const annotations = formatAnnotations(
      buildReport(summary, layers, floor, "/repo"),
    );

    expect(annotations).toHaveLength(4);
    expect(annotations[0]).toBe(
      "::warning title=Coverage below minimum::src/lib/** lines: 45.00% < 50%",
    );
  });
});
