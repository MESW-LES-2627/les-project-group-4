// CH-09: ticks the checkboxes of closed stories and links each AT to the tests that prove it.
// Pure functions only; tick-closed-cli.ts reads the issues and writes them back.
//
// Coverage comes from the `US-xx` / `AT-n` tags inside the test files (scanTags), the same
// source `npm run acceptance:check` uses, not from file or folder names: a file tagged with
// two ATs proves both, and a file can move without losing its AT.

import { scanTags, type Overrides } from "./coverage";

/** `US-04/AT-1` -> the test files tagged with it, sorted, without repeats. */
export type TestsByAt = Map<string, string[]>;

export function testsByAt(files: ReadonlyArray<{ file: string; source: string }>): TestsByAt {
  const map: TestsByAt = new Map();
  for (const { file, source } of files) {
    for (const pair of scanTags(file, source).pairs) {
      const key = `${pair.story}/${pair.at}`;
      const list = map.get(key) ?? [];
      if (!list.includes(file)) list.push(file);
      map.set(key, list);
    }
  }
  for (const list of map.values()) list.sort();
  return map;
}

/** The folder of each file tagged with `story`, sorted, without repeats. */
export function storyFolders(story: string, tests: TestsByAt): string[] {
  const folders = new Set<string>();
  for (const [key, files] of tests) {
    if (!key.startsWith(`${story}/`)) continue;
    for (const file of files) folders.add(file.slice(0, file.lastIndexOf("/")));
  }
  return [...folders].sort();
}

// A ticked box can be written `[x]` or `[X]` (GitHub accepts both); the box is kept as written.
const AT_LINE = /^(\s*)- \[( |x|X)\] (\*\*AT-(\d+)\b.*)$/;

type Box = " " | "x" | "X";
const OPEN_BOX = /^(\s*)- \[ \] /;

/**
 * The notes this tool appends to an AT line. They are stripped before the current note is
 * written, so a re-run replaces a stale link or an edited reason instead of adding a copy.
 */
const OUR_NOTES = [
  / Test: \[`/,
  / Covered by (?:US|CH)-\d+[a-z]?\b/,
  / _\((?:manual|deferred): /,
];

/** The AT text without any note this tool added after it. */
export function stripNote(text: string): string {
  let end = text.length;
  for (const note of OUR_NOTES) {
    const index = text.search(note);
    if (index !== -1 && index < end) end = index;
  }
  return text.slice(0, end).trimEnd();
}

/** The repository paths an existing note links to (`.../blob/<sha>/<path>)`). */
function linkedPaths(text: string): string[] {
  return [...text.matchAll(/\/blob\/[0-9a-f]+\/([^)\s]+)\)/g)].map((match) => match[1]);
}

const sameList = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

/** Where an AT stands, from the tags and overrides.json. */
export type AtStatus =
  | { kind: "tested"; files: string[] }
  | { kind: "covered-by"; by: string; folders: string[]; note: string }
  | { kind: "manual" | "deferred"; note: string }
  | { kind: "none" };

/**
 * A `covered-by` override that points to another story wins over files (US-09 is covered by
 * US-09a's tests even though they sit in a folder named US-09-...). Then tagged tests, then a
 * manual or deferred reason.
 */
export function atStatus(
  story: string,
  at: string,
  tests: TestsByAt,
  overrides: Overrides,
): AtStatus {
  const override = overrides[`${story}/${at}`];
  if (override?.status === "covered-by" && override.by !== undefined && override.by !== story) {
    return {
      kind: "covered-by",
      by: override.by,
      folders: storyFolders(override.by, tests),
      note: override.note ?? "",
    };
  }
  const files = tests.get(`${story}/${at}`);
  if (files !== undefined && files.length > 0) return { kind: "tested", files };
  if (override?.status === "manual" || override?.status === "deferred") {
    return { kind: override.status, note: override.note ?? "" };
  }
  return { kind: "none" };
}

/** Links a repository path at the pinned commit (`base` is `https://github.com/o/r/blob/<sha>`). */
const link = (base: string, path: string) =>
  `[\`${path.slice(path.lastIndexOf("/") + 1)}\`](${base}/${path})`;

/**
 * The new AT line. Tested and covered ATs are ticked; a manual or deferred AT keeps its box as
 * it is (a hand tick is not undone) with the current reason. When the linked files are the
 * same as before, the old line is kept, so a new commit on develop alone changes nothing.
 */
function atLine(
  line: string,
  indent: string,
  box: Box,
  text: string,
  status: AtStatus,
  base: string,
): string {
  const plain = stripNote(text);
  const ticked = box !== " ";
  // A tick is written as the issue already had it (`x` or `X`), or `x` for a new one.
  const tick = ticked ? box : "x";
  switch (status.kind) {
    case "tested": {
      if (ticked && sameList(linkedPaths(text), status.files)) return line;
      const links = status.files.map((file) => link(base, file)).join(", ");
      return `${indent}- [${tick}] ${plain} Test: ${links}`;
    }
    case "covered-by": {
      const folder = status.folders[0];
      if (ticked && text.includes(` Covered by ${status.by}`)) {
        const kept = linkedPaths(text);
        const same = folder === undefined ? kept.length === 0 : sameList(kept, [folder]);
        if (same && text.endsWith(`: ${status.note}`)) return line;
      }
      const where = folder === undefined ? "" : ` (${link(base, folder)})`;
      return `${indent}- [${tick}] ${plain} Covered by ${status.by}${where}: ${status.note}`;
    }
    case "manual":
    case "deferred":
      return `${indent}- [${box}] ${plain} _(${status.kind}: ${status.note})_`;
    case "none":
      return line;
  }
}

export interface TickResult {
  body: string;
  /** One note per AT that was not ticked: `AT-3 manual`, `AT-4 has no test or override`. */
  notes: string[];
}

/**
 * The body of a closed story with its ATs ticked and linked (ticked or not before), and every
 * other open checkbox (tasks, Definition of Done) ticked. Running it on its own output with the
 * same tests and overrides returns the same body.
 */
export function tickBody(
  story: string,
  body: string,
  tests: TestsByAt,
  overrides: Overrides,
  base: string,
): TickResult {
  const notes: string[] = [];
  const lines = body.split("\n").map((line) => {
    const at = AT_LINE.exec(line);
    if (at !== null) {
      const [, indent, box, text, n] = at;
      const status = atStatus(story, `AT-${n}`, tests, overrides);
      if (status.kind === "manual" || status.kind === "deferred") notes.push(`AT-${n} ${status.kind}`);
      if (status.kind === "none") notes.push(`AT-${n} has no test or override`);
      return atLine(line, indent, box as Box, text, status, base);
    }
    return line.replace(OPEN_BOX, "$1- [x] ");
  });
  return { body: lines.join("\n"), notes };
}

/** The changed lines of two bodies with the same line count, as a small `-`/`+` diff. */
export function lineDiff(before: string, after: string): string[] {
  const old = before.split("\n");
  const next = after.split("\n");
  const out: string[] = [];
  for (let i = 0; i < Math.max(old.length, next.length); i++) {
    if (old[i] === next[i]) continue;
    if (old[i] !== undefined) out.push(`- ${old[i]}`);
    if (next[i] !== undefined) out.push(`+ ${next[i]}`);
  }
  return out;
}
