// Turns `coverage/coverage-summary.json` (and, when the run wrote one, its
// Vitest JSON report) into the layer table, the threshold breaches and the
// biggest gaps that go to the CI job summary.
//
// The minima come from tools/coverage/layers.mts, the same table the Vitest gate
// reads, so this report cannot present a threshold the gate is not enforcing.

import { isAbsolute, relative, sep } from "node:path";

import type { CoverageLayer, LayerThresholds } from "./layers.mts";
import { coverageLayers, globalThresholds } from "./layers.mts";

export type CoverageMetric =
  | "lines"
  | "statements"
  | "functions"
  | "branches";

export const METRICS: CoverageMetric[] = [
  "lines",
  "statements",
  "functions",
  "branches",
];

/** One metric of one file, as the `json-summary` reporter writes it. */
export interface MetricCoverage {
  total: number;
  covered: number;
  skipped?: number;
  pct?: number;
}

export type MetricTotals = Record<CoverageMetric, MetricCoverage>;

/** `coverage-summary.json`: a `total` key plus one key per measured file. */
export interface CoverageSummary {
  total: MetricTotals;
  [file: string]: MetricTotals;
}

export interface FileEntry {
  /** Repository-relative, with `/` separators. */
  path: string;
  totals: MetricTotals;
}

export interface ScopeMeasure {
  /** The layer glob, or `null` for the global floor. */
  glob: string | null;
  label: string;
  totals: MetricTotals;
  minimums: LayerThresholds;
}

export interface Breach {
  scope: ScopeMeasure;
  metric: CoverageMetric;
  pct: number;
  minimum: number;
}

export interface Gap {
  path: string;
  /** Line coverage percentage of that file. */
  lines: number;
  uncovered: number;
}

export interface Report {
  files: FileEntry[];
  global: ScopeMeasure;
  layers: ScopeMeasure[];
  breaches: Breach[];
  gaps: Gap[];
}

export interface TestFileResult {
  startTime?: number;
  endTime?: number;
  assertionResults?: Array<{ duration?: number; status?: string }>;
}

/** The subset of Vitest's `--reporter=json` output this report reads. */
export interface VitestJsonReport {
  numTotalTests?: number;
  numPassedTests?: number;
  numFailedTests?: number;
  numPendingTests?: number;
  numTodoTests?: number;
  testResults?: TestFileResult[];
}

export interface TestRun {
  files: number;
  tests: number;
  passed: number;
  failed: number;
  skipped: number;
  /**
   * First file start to last file end, in seconds. `null` when the report
   * carries no timings.
   */
  seconds: number | null;
}

/**
 * Paths the unit project does not own. Rendering is the `components` project's
 * job (CH-05) and the scene tests run in `acceptance`, so a component reading
 * 0% here is not a missing unit test. They stay in the denominator: the global
 * number is a ratio over all of `src/`, as documented in testing.md.
 */
export const UI_GLOBS = ["src/components/**", "src/features/*/components/**"];

/** Keep the job summary short even on a tree with hundreds of files. */
export const MAX_GAPS = 10;

/**
 * `coverage-summary.json` keys absolute paths. Make them repository-relative and
 * use `/` on every platform, so globs and the summary agree.
 */
export function toRepoPath(file: string, root: string = process.cwd()): string {
  const path = isAbsolute(file) ? relative(root, file) : file;
  return path.split(sep).join("/").replaceAll("\\", "/").replace(/^\.\//, "");
}

/** Matches the globs used in `coverage.thresholds`, not a general glob syntax. */
export function globToRegExp(glob: string): RegExp {
  let source = "";

  for (let index = 0; index < glob.length; index += 1) {
    const char = glob[index];

    if (char === "*") {
      if (glob[index + 1] !== "*") {
        source += "[^/]*";
      } else if (glob[index + 2] === "/") {
        // `**/` also matches no directory at all.
        source += "(?:.*/)?";
        index += 2;
      } else {
        source += ".*";
        index += 1;
      }
    } else if ("\\^$+?.()|{}[]".includes(char)) {
      source += `\\${char}`;
    } else {
      source += char;
    }
  }

  return new RegExp(`^${source}$`);
}

/**
 * Truncated to two decimals exactly like Vitest's coverage summary, so this
 * report and the gate round the same way. An empty file counts as fully
 * covered, again matching the reporter.
 */
function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function readTestRun(report: VitestJsonReport): TestRun {
  const files = report.testResults ?? [];
  const assertions = files.flatMap((file) => file.assertionResults ?? []);
  const seconds = runSeconds(files, assertions);

  const failed =
    report.numFailedTests ??
    assertions.filter((assertion) => assertion.status === "failed").length;
  const skipped = (report.numPendingTests ?? 0) + (report.numTodoTests ?? 0);
  const tests = report.numTotalTests ?? assertions.length;

  return {
    files: files.length,
    tests,
    passed: report.numPassedTests ?? Math.max(tests - failed - skipped, 0),
    failed,
    skipped,
    seconds,
  };
}

function runSeconds(
  files: ReadonlyArray<TestFileResult>,
  assertions: ReadonlyArray<{ duration?: number }>,
): number | null {
  // The reporter's own `startTime` is written after the first file starts, so
  // the span of the file timings is the honest wall clock.
  const starts = files.map((file) => file.startTime).filter(isNumber);
  const ends = files.map((file) => file.endTime).filter(isNumber);

  if (starts.length > 0 && ends.length > 0) {
    return Math.max(0, (Math.max(...ends) - Math.min(...starts)) / 1000);
  }

  const durations = assertions
    .map((assertion) => assertion.duration)
    .filter(isNumber);

  if (durations.length > 0) {
    return durations.reduce((sum, duration) => sum + duration, 0) / 1000;
  }

  return null;
}

function percent(covered: number, total: number): number {
  return total > 0 ? Math.floor((1e5 * covered) / total / 10) / 100 : 100;
}

export function measureFiles(
  files: ReadonlyArray<MetricTotals>,
): MetricTotals {
  return Object.fromEntries(
    METRICS.map((metric) => {
      const covered = files.reduce(
        (sum, file) => sum + (file[metric]?.covered ?? 0),
        0,
      );
      const total = files.reduce(
        (sum, file) => sum + (file[metric]?.total ?? 0),
        0,
      );

      return [
        metric,
        { covered, total, skipped: 0, pct: percent(covered, total) },
      ];
    }),
  ) as MetricTotals;
}

export function biggestGaps(
  files: ReadonlyArray<FileEntry>,
  limit: number = MAX_GAPS,
): Gap[] {
  return files
    .map((file) => ({
      path: file.path,
      lines: percent(file.totals.lines.covered, file.totals.lines.total),
      uncovered: Math.max(
        file.totals.lines.total - file.totals.lines.covered,
        0,
      ),
    }))
    .filter((gap) => gap.uncovered > 0)
    .sort(
      (a, b) => b.uncovered - a.uncovered || a.path.localeCompare(b.path),
    )
    .slice(0, limit);
}

export function buildReport(
  summary: CoverageSummary,
  layers: ReadonlyArray<CoverageLayer> = coverageLayers,
  floor: LayerThresholds = globalThresholds,
  root: string = process.cwd(),
): Report {
  const files: FileEntry[] = Object.entries(summary)
    .filter(([key]) => key !== "total")
    .map(([key, totals]) => ({ path: toRepoPath(key, root), totals }));

  const measuredLayers: ScopeMeasure[] = layers.map((layer) => {
    const matcher = globToRegExp(layer.glob);

    return {
      glob: layer.glob,
      label: `\`${layer.glob}\``,
      totals: measureFiles(
        files.filter((file) => matcher.test(file.path)).map((f) => f.totals),
      ),
      minimums: layer.thresholds,
    };
  });

  const global: ScopeMeasure = {
    glob: null,
    label: "All of `src/` (floor)",
    totals: summary.total,
    minimums: floor,
  };

  const breaches: Breach[] = [...measuredLayers, global].flatMap((scope) =>
    METRICS.flatMap((metric) => {
      const pct = pctOf(scope.totals[metric]);
      const minimum = scope.minimums[metric];

      // Same rounded value the gate compares, so the summary never claims a
      // pass the gate would reject.
      return pct < minimum ? [{ scope, metric, pct, minimum }] : [];
    }),
  );

  const uiMatchers = UI_GLOBS.map(globToRegExp);

  return {
    files,
    global,
    layers: measuredLayers,
    breaches,
    gaps: biggestGaps(
      files.filter((file) => !uiMatchers.some((matcher) => matcher.test(file.path))),
    ),
  };
}

/** Recomputed from the counts, which the layer aggregates do not carry. */
function pctOf(value: MetricCoverage): number {
  return percent(value.covered, value.total);
}

const PERCENT = (pct: number): string => `${pct.toFixed(2)}%`;

function runLine(run: TestRun): string {
  const parts = [`${run.files} test files`, `${run.tests} tests`];

  if (run.failed > 0) parts.push(`${run.failed} failed`);
  if (run.skipped > 0) parts.push(`${run.skipped} skipped`);
  if (run.seconds !== null) parts.push(`${run.seconds.toFixed(1)}s`);

  return parts.join(" · ");
}

function statusLine(report: Report): string {
  return report.breaches.length === 0
    ? "✅ Every threshold met."
    : `❌ ${report.breaches.length} metric(s) below the minimum.`;
}

function tableCell(
  scope: ScopeMeasure,
  metric: CoverageMetric,
): string {
  const pct = pctOf(scope.totals[metric]);
  const minimum = scope.minimums[metric];
  const value = `${PERCENT(pct)} (≥ ${minimum})`;

  return pct < minimum ? `**${value}**` : value;
}

export interface FormatOptions {
  /** Link to the run's artefacts, when the caller knows the run URL. */
  runUrl?: string;
  /** Counts and duration from the unit run's Vitest JSON report. */
  run?: TestRun;
}

export function formatMarkdown(
  report: Report,
  options: FormatOptions = {},
): string {
  const lines: string[] = [];

  lines.push("## Unit coverage");
  lines.push("");
  // The layers come first on purpose: the global number is a floor over all of
  // `src/`, not the headline. It still appears as the last row of the table.
  lines.push(
    (options.run ? `${runLine(options.run)} · ` : "") +
      `${report.files.length} source files measured. ` +
      statusLine(report),
  );

  lines.push("");
  lines.push("| Layer | Lines | Statements | Functions | Branches |");
  lines.push("| --- | ---: | ---: | ---: | ---: |");

  for (const scope of [...report.layers, report.global]) {
    const cells = METRICS.map((metric) => tableCell(scope, metric)).join(" | ");
    lines.push(`| ${scope.label} | ${cells} |`);
  }

  if (report.breaches.length > 0) {
    lines.push("");
    for (const breach of report.breaches) {
      lines.push(
        `- ❌ ${breach.scope.label} ${breach.metric}: ` +
          `${PERCENT(breach.pct)} < ${breach.minimum}%`,
      );
    }
  }

  if (report.gaps.length > 0) {
    lines.push("");
    lines.push("<details>");
    lines.push(
      `<summary>Biggest unit-test gaps — ${report.gaps.length} files with the most uncovered lines</summary>`,
    );
    lines.push("");
    lines.push("| File | Lines | Uncovered |");
    lines.push("| --- | ---: | ---: |");

    for (const gap of report.gaps) {
      lines.push(`| \`${gap.path}\` | ${PERCENT(gap.lines)} | ${gap.uncovered} |`);
    }

    lines.push("");
    lines.push(
      "<sub>Rendering is measured by the `components` and `acceptance` projects, " +
        "so files under `**/components/**` are not listed.</sub>",
    );
    lines.push("</details>");
  }

  const fullReport = options.runUrl
    ? `Full report: the [\`coverage\` artefact](${options.runUrl}#artifacts).`
    : "Full report: the `coverage` artefact.";

  lines.push("");
  lines.push(
    `<sub>Thresholds: \`tools/coverage/layers.mts\` · ${fullReport}</sub>`,
  );

  return lines.join("\n");
}

export function formatText(
  report: Report,
  options: FormatOptions = {},
): string {
  const lines: string[] = [];

  lines.push(
    `Unit coverage: ${options.run ? `${runLine(options.run)} · ` : ""}` +
      `${report.files.length} source files, ` +
      `${PERCENT(pctOf(report.global.totals.lines))} of lines ` +
      `(${report.global.totals.lines.covered}/${report.global.totals.lines.total}). ` +
      statusLine(report),
  );

  for (const scope of [...report.layers, report.global]) {
    lines.push(
      `  ${scope.glob ?? "all of src/"} ` +
        METRICS.map(
          (metric) =>
            `${metric} ${PERCENT(pctOf(scope.totals[metric]))}/${scope.minimums[metric]}`,
        ).join(" · "),
    );
  }

  if (report.gaps.length > 0) {
    lines.push("Biggest gaps:");
    for (const gap of report.gaps) {
      lines.push(
        `  ${String(gap.uncovered).padStart(4)}  ${gap.path}  (${PERCENT(gap.lines)})`,
      );
    }
  }

  return lines.join("\n");
}

export function formatAnnotations(report: Report): string[] {
  return report.breaches.map(
    (breach) =>
      `::warning title=Coverage below minimum::` +
      `${breach.scope.glob ?? "All of src/"} ${breach.metric}: ` +
      `${PERCENT(breach.pct)} < ${breach.minimum}%`,
  );
}
