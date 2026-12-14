#!/usr/bin/env python3
"""Ticks the checkboxes of closed stories and links each AT to the test that proves it.

    python3 tools/tick-closed-stories.py            # dry run: prints the diff of every issue body
    python3 tools/tick-closed-stories.py --apply    # PATCHes the issue bodies on GitHub

Run it from the repository root on an up-to-date develop: it reads tests/acceptance/ and
tests/acceptance/overrides.json from the working tree, and the links point at the commit of
origin/develop, so they keep working after files move.

For every issue closed as completed whose title starts with a story key (US-xx, CH-xx):

- an "- [ ] **AT-n — ...**" line is ticked when the story's folder has AT-n-*.test.ts(x) files,
  and the files are linked after the line;
- an AT marked covered-by in overrides.json is ticked and links to the folder of the story that
  covers it;
- an AT marked manual or deferred stays unticked, with the reason from overrides.json after it;
- an AT with nothing at all stays unticked and is listed at the end;
- every other "- [ ]" line (tasks, Definition of Done) is ticked, since the issue is closed.

A sub-story without its own folder uses its parent's (US-09a -> US-09-add-item). Running it twice
changes nothing. At the end it lists the issues of the milestone (default "Iteration 4") that
have no Estimate on the board (project 6, "LES Project").

Needs `gh` logged in with write access to the issues.
"""

import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = "MESW-LES-2627/les-project-group-4"
OWNER = "MESW-LES-2627"
PROJECT = 6
ROOT = Path("tests/acceptance")

STORY_KEY = re.compile(r"^((?:US|CH)-\d+[a-z]?)\b")
OPEN_AT = re.compile(r"^(\s*)- \[ \] (\*\*AT-(\d+)\b.*)$")
OPEN_BOX = re.compile(r"^\s*- \[ \] ")


def gh(*args, stdin=None):
    return subprocess.run(
        ["gh", *args], check=True, capture_output=True, text=True, input=stdin
    ).stdout


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout.strip()


def story_folders(story, folders):
    """US-04 -> [US-04-edit-room] (not US-04b-...); US-09a -> [US-09-add-item] as a fallback."""
    own = [f for f in folders if f.startswith(story + "-")]
    if own:
        return own
    parent = re.sub(r"[a-z]$", "", story)
    return [f for f in folders if f.startswith(parent + "-")] if parent != story else []


def at_files(story, n, folders):
    return [
        (folder, path.name)
        for folder in story_folders(story, folders)
        for path in sorted((ROOT / folder).iterdir())
        if re.match(rf"AT-{n}-.*\.test\.tsx?$", path.name)
    ]


def tick_body(story, body, folders, overrides, base):
    """Returns the new body and one note per AT that was not ticked."""
    out, notes = [], []
    for line in body.split("\n"):
        at = OPEN_AT.match(line)
        if at:
            indent, rest, n = at.groups()
            files = at_files(story, n, folders)
            override = overrides.get(f"{story}/AT-{n}")
            if files:
                links = ", ".join(f"[`{name}`]({base}/{folder}/{name})" for folder, name in files)
                out.append(f"{indent}- [x] {rest} Test: {links}")
            elif override and override["status"] == "covered-by":
                by = story_folders(override["by"], folders)
                link = f" ([`{by[0]}`]({base}/{by[0]}))" if by else ""
                out.append(f"{indent}- [x] {rest} Covered by {override['by']}{link}: {override.get('note', '')}")
            elif override:
                reason = f"_({override['status']}: {override.get('note', '')})_"
                out.append(line if line.endswith(reason) else f"{line} {reason}")
                notes.append(f"AT-{n} {override['status']}")
            else:
                out.append(line)
                notes.append(f"AT-{n} has no test or override")
        elif OPEN_BOX.match(line):
            out.append(line.replace("- [ ] ", "- [x] ", 1))
        else:
            out.append(line)
    return "\n".join(out), notes


ESTIMATES = """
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
}"""


def without_estimate(milestone):
    missing, cursor = [], None
    while True:
        args = ["api", "graphql", "-f", f"query={ESTIMATES}", "-f", f"owner={OWNER}", "-F", f"number={PROJECT}"]
        if cursor:
            args += ["-f", f"cursor={cursor}"]
        items = json.loads(gh(*args))["data"]["organization"]["projectV2"]["items"]
        for node in items["nodes"]:
            issue = node.get("content") or {}
            if (issue.get("repository") or {}).get("nameWithOwner") != REPO:
                continue
            if (issue.get("milestone") or {}).get("title") != milestone:
                continue
            if (node.get("estimate") or {}).get("number") is None:
                missing.append(f"#{issue['number']} {issue['title']} ({issue['state'].lower()})")
        if not items["pageInfo"]["hasNextPage"]:
            return missing
        cursor = items["pageInfo"]["endCursor"]


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--apply", action="store_true", help="update the issues on GitHub")
    parser.add_argument("--milestone", default="Iteration 4", help="milestone for the estimate check")
    args = parser.parse_args()

    if not ROOT.is_dir():
        sys.exit("Run this from the repository root: tests/acceptance/ was not found.")

    sha = git("rev-parse", "origin/develop")
    base = f"https://github.com/{REPO}/blob/{sha}/tests/acceptance"
    folders = sorted(d.name for d in ROOT.iterdir() if d.is_dir())
    overrides = json.loads((ROOT / "overrides.json").read_text())
    # One JSON object per line; pull requests are dropped, and so are issues closed as not planned.
    issues = [
        json.loads(line)
        for line in gh(
            "api", "--paginate", f"repos/{REPO}/issues?state=closed&per_page=100",
            "--jq", '.[] | select(.pull_request == null and .state_reason == "completed")'
            " | {number, title, body}",
        ).splitlines()
    ]

    changed, unticked = 0, []
    for issue in sorted(issues, key=lambda i: i["number"]):
        key = STORY_KEY.match(issue["title"])
        if not key or "- [ ]" not in (issue["body"] or ""):
            continue
        old = issue["body"]
        new, notes = tick_body(key.group(1), old, folders, overrides, base)
        unticked += [f"#{issue['number']} {key.group(1)} {note}" for note in notes]
        if new == old:
            continue
        changed += 1
        print(f"=== #{issue['number']} {issue['title']}")
        sys.stdout.writelines(
            difflib.unified_diff(old.splitlines(True), new.splitlines(True), "before", "after", n=0)
        )
        print()
        if args.apply:
            gh("api", "-X", "PATCH", f"repos/{REPO}/issues/{issue['number']}", "-F", "body=@-",
               "--silent", stdin=new)
            print(f"    updated #{issue['number']}")

    print(f"\n{changed} issue(s) {'updated' if args.apply else 'to update'}.")
    if unticked:
        print(f"\nATs left unticked ({len(unticked)}):")
        for item in unticked:
            print("  " + item)

    try:
        missing = without_estimate(args.milestone)
        print(f"\n{args.milestone} issues without an Estimate on the board ({len(missing)}):")
        for item in missing:
            print("  " + item)
    except subprocess.CalledProcessError as error:
        print(f"\nCould not read the board (project {PROJECT}): {error.stderr.strip()}")

    if not args.apply:
        print("\nDry run: nothing was changed. Run again with --apply to update the issues.")


if __name__ == "__main__":
    main()
