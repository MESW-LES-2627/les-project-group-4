// Turns Playwright's JSON report (`reports/e2e.json`) into the text and
// Markdown summary for the E2E CI job.
//
// Playwright writes tags without the `@` prefix, while hand-written fixtures
// may keep it; `atPair` accepts both.

const STORY_TAG = /^(?:US|CH)-\d+[a-z]?$/;
const AT_TAG = /^AT-\d+$/;
const E2E_PREFIX = "tests/e2e/";

export interface PlaywrightJsonError {
  message: string;
}

export interface PlaywrightJsonResult {
  status?: string;
  duration?: number;
  retry?: number;
  error?: PlaywrightJsonError;
  errors?: PlaywrightJsonError[];
}

export interface PlaywrightJsonTest {
  projectName?: string;
  status?: string;
  results?: PlaywrightJsonResult[];
}

export interface PlaywrightJsonSpec {
  title: string;
  tags?: string[];
  file?: string;
  line?: number;
  tests?: PlaywrightJsonTest[];
}

export interface PlaywrightJsonSuite {
  file?: string;
  specs?: PlaywrightJsonSpec[];
  suites?: PlaywrightJsonSuite[];
}

export interface PlaywrightJsonReport {
  suites?: PlaywrightJsonSuite[];
  errors?: PlaywrightJsonError[];
  stats?: {
    duration?: number;
    expected?: number;
    unexpected?: number;
    flaky?: number;
    skipped?: number;
  };
  config?: { projects?: Array<{ name?: string }> };
}

export type E2eStatus = "passed" | "failed" | "flaky" | "skipped";

export interface E2eSpecResult {
  file: string;
  line: number | null;
  title: string;
  at: string | null;
  status: E2eStatus;
  durationMs: number;
  retries: number;
  project: string | null;
  message: string | null;
}

export interface E2eSummary {
  rows: E2eSpecResult[];
  projects: string[];
  passed: number;
  failed: number;
  flaky: number;
  skipped: number;
  durationMs: number;
  errors: string[];
}

export interface E2eFormatOptions {
  /** Link to the run's artefacts, when the caller knows the run URL. */
  runUrl?: string;
}

const ICON: Record<E2eStatus, string> = {
  passed: "✅",
  failed: "❌",
  flaky: "⚠️",
  skipped: "⏭️",
};

const LABEL: Record<E2eStatus, string> = {
  passed: "passed",
  failed: "failed",
  flaky: "flaky",
  skipped: "skipped",
};

export function atPair(tags: readonly string[] = []): string | null {
  const normalised = tags.map((tag) => tag.replace(/^@/, ""));
  const story = normalised.find((tag) => STORY_TAG.test(tag));
  const at = normalised.find((tag) => AT_TAG.test(tag));
  return story && at ? `${story}/${at}` : null;
}

function firstLine(message: string): string {
  return message.split(/\r?\n/)[0] ?? message;
}

function normaliseFile(file: string | undefined): string {
  const clean = (file ?? "").split("\\").join("/").replace(/^\.\//, "");
  if (!clean) return "";
  return clean.startsWith(E2E_PREFIX) ? clean : `${E2E_PREFIX}${clean}`;
}

function specStatus(tests: readonly PlaywrightJsonTest[]): E2eStatus {
  const statuses = tests.map((test) => test.status);
  if (statuses.includes("unexpected")) return "failed";
  if (statuses.includes("flaky")) return "flaky";
  if (statuses.length === 0 || statuses.every((status) => status === "skipped")) {
    return "skipped";
  }
  return "passed";
}

function specDurationMs(tests: readonly PlaywrightJsonTest[]): number {
  return tests.reduce((total, test) => {
    const results = test.results ?? [];
    const last = results[results.length - 1];
    return total + (last?.duration ?? 0);
  }, 0);
}

function specRetries(tests: readonly PlaywrightJsonTest[]): number {
  let retries = 0;

  for (const test of tests) {
    const results = test.results ?? [];
    retries = Math.max(retries, Math.max(0, results.length - 1));
    for (const result of results) retries = Math.max(retries, result.retry ?? 0);
  }

  return retries;
}

function errorMessage(tests: readonly PlaywrightJsonTest[]): string | null {
  for (const test of tests) {
    for (const result of test.results ?? []) {
      const message = result.error?.message ?? result.errors?.[0]?.message;
      if (message) return firstLine(message);
    }
  }

  return null;
}

function collectRows(report: PlaywrightJsonReport): E2eSpecResult[] {
  const rows: E2eSpecResult[] = [];

  const visit = (suite: PlaywrightJsonSuite, parentFile: string | undefined) => {
    const file = suite.file ?? parentFile;

    for (const spec of suite.specs ?? []) {
      const tests = spec.tests ?? [];
      const status = specStatus(tests);
      const project =
        tests.find((test) => test.projectName)?.projectName ?? null;

      rows.push({
        file: normaliseFile(spec.file ?? file),
        line: spec.line ?? null,
        title: spec.title,
        at: atPair(spec.tags),
        status,
        durationMs: specDurationMs(tests),
        retries: specRetries(tests),
        project,
        message:
          status === "failed" || status === "flaky"
            ? errorMessage(tests)
            : null,
      });
    }

    for (const child of suite.suites ?? []) visit(child, file);
  };

  for (const suite of report.suites ?? []) visit(suite, undefined);

  rows.sort(
    (a, b) =>
      a.file.localeCompare(b.file) ||
      (a.line ?? 0) - (b.line ?? 0) ||
      a.title.localeCompare(b.title),
  );

  return rows;
}

export function buildE2eSummary(report: PlaywrightJsonReport): E2eSummary {
  const rows = collectRows(report);
  const projects = [
    ...new Set([
      ...rows
        .map((row) => row.project)
        .filter((name): name is string => name !== null),
      ...(report.config?.projects ?? [])
        .map((project) => project.name)
        .filter((name): name is string => Boolean(name)),
    ]),
  ].sort();
  const errors = (report.errors ?? []).map((error) => firstLine(error.message));
  const stats = report.stats;

  return {
    rows,
    projects,
    passed:
      stats?.expected ?? rows.filter((row) => row.status === "passed").length,
    failed:
      stats?.unexpected ?? rows.filter((row) => row.status === "failed").length,
    flaky: stats?.flaky ?? rows.filter((row) => row.status === "flaky").length,
    skipped:
      stats?.skipped ?? rows.filter((row) => row.status === "skipped").length,
    durationMs:
      stats?.duration ?? rows.reduce((total, row) => total + row.durationMs, 0),
    errors,
  };
}

function formatDuration(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

function retryText(retries: number): string {
  return retries === 1 ? "1 retry" : `${retries} retries`;
}

function cell(value: string): string {
  return value.replaceAll("|", "\\|").replace(/\s*\r?\n\s*/g, " ");
}

export function formatE2eMarkdown(
  summary: E2eSummary,
  options: E2eFormatOptions = {},
): string {
  const lines: string[] = [];
  const failed = summary.failed > 0 || summary.errors.length > 0;
  const projects =
    summary.projects.length > 0 ? ` · ${summary.projects.join(", ")}` : "";

  lines.push("## E2E (Playwright)");
  lines.push("");
  lines.push(
    `${failed ? "❌ **Failed**" : "✅ **Passed**"} · ` +
      `${summary.passed} passed · ${summary.failed} failed · ` +
      `${summary.flaky} flaky · ${summary.skipped} skipped · ` +
      `${formatDuration(summary.durationMs)}${projects}`,
  );

  if (summary.rows.length === 0) {
    lines.push("");
    lines.push("No specs ran.");
  } else {
    lines.push("");
    lines.push("| Spec | AT | Result | Time |");
    lines.push("| --- | --- | --- | ---: |");

    for (const row of summary.rows) {
      lines.push(
        `| \`${cell(row.file || "(unknown)")}\` | ${row.at ?? "—"} | ` +
          `${ICON[row.status]} ${LABEL[row.status]} | ` +
          `${formatDuration(row.durationMs)} |`,
      );
    }
  }

  const failedRows = summary.rows.filter((row) => row.status === "failed");
  if (failedRows.length > 0) {
    lines.push("");
    lines.push(`### Failures (${failedRows.length})`);
    lines.push("");

    for (const row of failedRows) {
      const location =
        row.line === null ? row.file : `${row.file}:${row.line}`;
      lines.push(`- ❌ \`${cell(location)}\` — ${cell(row.title)}`);
      if (row.message) lines.push(`  - ${cell(row.message)}`);
      if (row.retries > 0) lines.push(`  - ${retryText(row.retries)}`);
    }
  }

  const flakyRows = summary.rows.filter((row) => row.status === "flaky");
  if (flakyRows.length > 0) {
    lines.push("");
    lines.push(`### Flaky (${flakyRows.length})`);
    lines.push("");

    for (const row of flakyRows) {
      const retry =
        row.retries > 0 ? ` — passed after ${retryText(row.retries)}` : "";
      lines.push(`- ⚠️ \`${cell(row.file)}\` — ${cell(row.title)}${retry}`);
      if (row.message) lines.push(`  - ${cell(row.message)}`);
    }
  }

  if (summary.errors.length > 0) {
    lines.push("");
    lines.push(`### Report errors (${summary.errors.length})`);
    lines.push("");
    for (const error of summary.errors) lines.push(`- ❌ ${cell(error)}`);
  }

  lines.push("");
  const artefacts = options.runUrl
    ? `Failure artefacts: [\`playwright-report\` and \`test-results\`](${options.runUrl}#artifacts).`
    : "Failure artefacts: `playwright-report` and `test-results` (uploaded on failure).";
  lines.push(`<sub>${artefacts}</sub>`);

  return lines.join("\n");
}

export function formatE2eText(summary: E2eSummary): string {
  const lines: string[] = [];
  const projects =
    summary.projects.length > 0 ? ` · ${summary.projects.join(", ")}` : "";

  lines.push(
    `E2E report: ${summary.passed} passed, ${summary.failed} failed, ` +
      `${summary.flaky} flaky, ${summary.skipped} skipped ` +
      `(${formatDuration(summary.durationMs)})${projects}`,
  );

  for (const row of summary.rows) {
    const at = (row.at ?? "untagged").padEnd(12);
    const retry = row.retries > 0 ? `, ${retryText(row.retries)}` : "";
    lines.push(
      `  ${ICON[row.status]} ${at} ${row.file}  ${row.title} ` +
        `(${formatDuration(row.durationMs)}${retry})`,
    );
    if (row.message && (row.status === "failed" || row.status === "flaky")) {
      lines.push(`      ${row.message}`);
    }
  }

  for (const error of summary.errors) lines.push(`  ❌ ${error}`);

  return lines.join("\n");
}
