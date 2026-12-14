// Prints the E2E report from Playwright's JSON output and appends it to the CI
// job summary.
//
//   npm run e2e:report
//   npm run e2e:report -- --json reports/e2e.json
//
// Run it after `npm run test:e2e` (the config writes `reports/e2e.json`). A
// missing report is reported and skipped rather than turned into a second
// failure; the E2E test step owns the exit code.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildE2eSummary, formatE2eMarkdown, formatE2eText } from "./summary";
import type { PlaywrightJsonReport } from "./summary";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const jsonPath = argValue("--json") ?? join(ROOT, "reports/e2e.json");

if (!existsSync(jsonPath)) {
  console.warn(
    `No E2E JSON report at ${jsonPath}. Run \`npm run test:e2e\` first.`,
  );
  process.exit(0);
}

const report = JSON.parse(
  readFileSync(jsonPath, "utf8"),
) as PlaywrightJsonReport;
const summary = buildE2eSummary(report);

console.log(formatE2eText(summary));

const jobSummary = process.env.GITHUB_STEP_SUMMARY;
if (jobSummary) {
  appendFileSync(
    jobSummary,
    `${formatE2eMarkdown(summary, { runUrl: runUrl() })}\n`,
  );
}

/** The run's artifacts page, for the failure-artefact link. */
function runUrl(): string | undefined {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  if (!GITHUB_SERVER_URL || !GITHUB_REPOSITORY || !GITHUB_RUN_ID) {
    return undefined;
  }

  return `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
}
