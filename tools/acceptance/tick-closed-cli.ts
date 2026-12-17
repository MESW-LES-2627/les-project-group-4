// CH-09: ticks the checkboxes of closed stories and links each AT to the tests that prove it.
//
//   npm run acceptance:tick-closed               dry run: prints the changed lines of every issue
//   npm run acceptance:tick-closed -- --apply    updates the issue bodies on GitHub
//
// Run it on an up-to-date develop. Coverage comes from the US/AT tags in the working tree
// (as in acceptance:check) and tests/acceptance/overrides.json; links point at the commit of
// origin/develop, so they keep working after files move. Issues closed as completed whose
// title starts with a story key are updated; the rules are in tick-closed.ts. Running it twice
// changes nothing. At the end it lists the milestone's issues (default "Iteration 4") with no
// Estimate on the board. Needs `gh` logged in with write access to the issues.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { acceptanceFilesForCheck } from "./acceptance-files";
import type { Overrides } from "./coverage";
import { gh, resolveRepository } from "./github";
import { storyKey } from "./registry";
import { lineDiff, testsByAt, tickBody } from "./tick-closed";

const OVERRIDES_PATH = fileURLToPath(new URL("../../tests/acceptance/overrides.json", import.meta.url));
const PROJECT = 6;

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const milestoneIndex = args.indexOf("--milestone");
const milestone = milestoneIndex === -1 ? "Iteration 4" : args[milestoneIndex + 1];

interface ClosedIssue {
  number: number;
  title: string;
  body: string | null;
}

const repository = resolveRepository();
const sha = execFileSync("git", ["rev-parse", "origin/develop"], { encoding: "utf8" }).trim();
const base = `https://github.com/${repository}/blob/${sha}`;
const tests = testsByAt(acceptanceFilesForCheck());
const overrides = JSON.parse(readFileSync(OVERRIDES_PATH, "utf8")) as Overrides;

// One JSON object per line; pull requests and issues closed as not planned are left out.
const issues = gh([
  "api",
  "--paginate",
  `repos/${repository}/issues?state=closed&per_page=100`,
  "--jq",
  '.[] | select(.pull_request == null and .state_reason == "completed") | {number, title, body}',
])
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line) as ClosedIssue)
  .sort((a, b) => a.number - b.number);

let changed = 0;
const unticked: string[] = [];
for (const issue of issues) {
  const story = storyKey(issue.title);
  if (story === null || issue.body === null || !/- \[[ xX]\] /.test(issue.body)) continue;

  const { body, notes } = tickBody(story, issue.body, tests, overrides, base);
  unticked.push(...notes.map((note) => `#${issue.number} ${story} ${note}`));
  if (body === issue.body) continue;

  changed++;
  console.log(`=== #${issue.number} ${issue.title}`);
  for (const line of lineDiff(issue.body, body)) console.log(line);
  console.log();
  if (apply) {
    execFileSync("gh", ["api", "-X", "PATCH", `repos/${repository}/issues/${issue.number}`, "-F", "body=@-", "--silent"], {
      input: body,
    });
    console.log(`    updated #${issue.number}`);
  }
}

console.log(`\n${changed} issue(s) ${apply ? "updated" : "to update"}.`);
if (unticked.length > 0) {
  console.log(`\nATs left unticked (${unticked.length}):`);
  for (const item of unticked) console.log(`  ${item}`);
}

const ESTIMATES = `
query($owner: String!, $number: Int!, $cursor: String) {
  organization(login: $owner) {
    projectV2(number: $number) {
      items(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          content { ... on Issue { number title state repository { nameWithOwner } milestone { title } } }
          estimate: fieldValueByName(name: "Estimate") { ... on ProjectV2ItemFieldNumberValue { number } }
        }
      }
    }
  }
}`;

interface BoardPage {
  data: {
    organization: {
      projectV2: {
        items: {
          pageInfo: { hasNextPage: boolean; endCursor: string };
          nodes: Array<{
            content: {
              number?: number;
              title?: string;
              state?: string;
              repository?: { nameWithOwner: string };
              milestone?: { title: string } | null;
            } | null;
            estimate: { number?: number } | null;
          }>;
        };
      };
    };
  };
}

try {
  const owner = repository.split("/")[0];
  const missing: string[] = [];
  let cursor: string | null = null;
  do {
    const query = ["api", "graphql", "-f", `query=${ESTIMATES}`, "-f", `owner=${owner}`, "-F", `number=${PROJECT}`];
    if (cursor !== null) query.push("-f", `cursor=${cursor}`);
    const items: BoardPage["data"]["organization"]["projectV2"]["items"] = (JSON.parse(gh(query)) as BoardPage).data
      .organization.projectV2.items;
    for (const { content, estimate } of items.nodes) {
      if (content?.repository?.nameWithOwner !== repository) continue;
      if (content.milestone?.title !== milestone) continue;
      if (estimate?.number === undefined) {
        missing.push(`#${content.number} ${content.title} (${content.state?.toLowerCase()})`);
      }
    }
    cursor = items.pageInfo.hasNextPage ? items.pageInfo.endCursor : null;
  } while (cursor !== null);
  console.log(`\n${milestone} issues without an Estimate on the board (${missing.length}):`);
  for (const item of missing) console.log(`  ${item}`);
} catch (error) {
  console.log(`\nCould not read the board (project ${PROJECT}): ${error instanceof Error ? error.message : error}`);
}

if (!apply) console.log("\nDry run: nothing was changed. Run again with --apply to update the issues.");
