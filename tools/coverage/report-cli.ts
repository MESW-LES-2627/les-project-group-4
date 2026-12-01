// Prints the coverage report and appends it to the CI job summary.
//
//   npm run coverage:report
//   npm run coverage:report -- --summary coverage/coverage-summary.json
//
// Run it after `npm run test:coverage`. It never fails on a threshold breach:
// this iteration the coverage step is advisory, so the step that runs the tests
// owns the exit code. A missing file (the coverage run crashed before writing
// it) is reported and skipped rather than turned into a second failure.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildReport,
  formatAnnotations,
  formatMarkdown,
  formatText,
} from "./report";
import type { CoverageSummary } from "./report";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const summaryPath =
  argValue("--summary") ?? join(ROOT, "coverage/coverage-summary.json");

if (!existsSync(summaryPath)) {
  console.warn(
    `No coverage summary at ${summaryPath}. Run \`npm run test:coverage\` first.`,
  );
  process.exit(0);
}

const summary = JSON.parse(
  readFileSync(summaryPath, "utf8"),
) as CoverageSummary;

const report = buildReport(summary, undefined, undefined, ROOT);

console.log(formatText(report));
for (const annotation of formatAnnotations(report)) {
  console.log(annotation);
}

const jobSummary = process.env.GITHUB_STEP_SUMMARY;
if (jobSummary) {
  appendFileSync(
    jobSummary,
    `${formatMarkdown(report, { runUrl: runUrl() })}\n`,
  );
}

/** The run's artifacts page, for the "download the HTML report" link. */
function runUrl(): string | undefined {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  if (!GITHUB_SERVER_URL || !GITHUB_REPOSITORY || !GITHUB_RUN_ID) {
    return undefined;
  }

  return `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
}
