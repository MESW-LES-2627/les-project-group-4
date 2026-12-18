import { describe, expect, it } from "vitest";

import type { Overrides } from "./coverage";
import { stripNote, testsByAt, tickBody } from "./tick-closed";

const BASE = "https://github.com/o/r/blob/abc123";
const NEW_BASE = "https://github.com/o/r/blob/def456";

const tagged = (story: string, ...ats: string[]) =>
  ats.map((at) => `describe('x', { tags: ['acceptance', '${story}', '${at}'] }, () => {})`).join("\n");

const files = [
  { file: "tests/acceptance/US-04-edit-room/AT-1-prefilled.dom.test.tsx", source: tagged("US-04", "AT-1") },
  // One file that proves two ATs.
  { file: "tests/acceptance/US-04-edit-room/flows.test.ts", source: tagged("US-04", "AT-2", "AT-3") },
  // US-09a's tests live in a folder named after US-09.
  { file: "tests/acceptance/US-09-add-item/AT-1-add.dom.test.tsx", source: tagged("US-09a", "AT-1") },
];
const tests = testsByAt(files);

const overrides: Overrides = {
  "US-09/AT-1": { status: "covered-by", by: "US-09a", note: "the functional slice is US-09a" },
  "US-04/AT-4": { status: "manual", note: "checked in the browser" },
};

const at = (n: number, box = " ") => `- [${box}] **AT-${n} — Title ${n}:** Given something, then it works.`;

describe("testsByAt", () => {
  it("reads the ATs from the tags inside the files, not from their names", () => {
    expect(tests.get("US-04/AT-2")).toEqual(["tests/acceptance/US-04-edit-room/flows.test.ts"]);
    expect(tests.get("US-04/AT-3")).toEqual(["tests/acceptance/US-04-edit-room/flows.test.ts"]);
    expect(tests.get("US-09/AT-1")).toBeUndefined();
    expect(tests.get("US-09a/AT-1")).toEqual(["tests/acceptance/US-09-add-item/AT-1-add.dom.test.tsx"]);
  });
});

describe("tickBody", () => {
  it("ticks and links every AT a multi-AT file is tagged with", () => {
    const { body } = tickBody("US-04", [at(2), at(3)].join("\n"), tests, overrides, BASE);

    expect(body.split("\n")).toEqual([
      `- [x] **AT-2 — Title 2:** Given something, then it works. Test: [\`flows.test.ts\`](${BASE}/tests/acceptance/US-04-edit-room/flows.test.ts)`,
      `- [x] **AT-3 — Title 3:** Given something, then it works. Test: [\`flows.test.ts\`](${BASE}/tests/acceptance/US-04-edit-room/flows.test.ts)`,
    ]);
  });

  it("lets a covered-by override win over a folder whose name matches the story", () => {
    const { body } = tickBody("US-09", at(1), tests, overrides, BASE);

    expect(body).toBe(
      `- [x] **AT-1 — Title 1:** Given something, then it works. Covered by US-09a ([\`US-09-add-item\`](${BASE}/tests/acceptance/US-09-add-item)): the functional slice is US-09a`,
    );
  });

  it("adds the link to an AT that was already ticked by hand", () => {
    const { body } = tickBody("US-04", at(1, "x"), tests, overrides, BASE);

    expect(body).toBe(
      `- [x] **AT-1 — Title 1:** Given something, then it works. Test: [\`AT-1-prefilled.dom.test.tsx\`](${BASE}/tests/acceptance/US-04-edit-room/AT-1-prefilled.dom.test.tsx)`,
    );
  });

  it("replaces a stale link when the test file moved, and keeps the line when it did not", () => {
    const stale = `- [x] **AT-1 — Title 1:** Given something, then it works. Test: [\`old.test.ts\`](${BASE}/tests/acceptance/US-04-old/old.test.ts)`;
    const moved = tickBody("US-04", stale, tests, overrides, NEW_BASE).body;

    expect(moved).toContain(`(${NEW_BASE}/tests/acceptance/US-04-edit-room/AT-1-prefilled.dom.test.tsx)`);
    expect(moved).not.toContain("old.test.ts");
    // Same files at a newer develop commit: nothing to update.
    expect(tickBody("US-04", moved, tests, overrides, `${BASE}999`).body).toBe(moved);
  });

  it("replaces an edited manual reason instead of adding it beside the old one", () => {
    const first = tickBody("US-04", at(4), tests, overrides, BASE).body;
    const edited: Overrides = { ...overrides, "US-04/AT-4": { status: "manual", note: "checked on staging" } };

    const second = tickBody("US-04", first, tests, edited, BASE).body;

    expect(second).toBe("- [ ] **AT-4 — Title 4:** Given something, then it works. _(manual: checked on staging)_");
    expect(tickBody("US-04", second, tests, edited, BASE).body).toBe(second);
  });

  it("treats a capital X as ticked: adds the link and keeps the X as written", () => {
    const { body } = tickBody("US-04", at(1, "X"), tests, overrides, BASE);

    expect(body).toBe(
      `- [X] **AT-1 — Title 1:** Given something, then it works. Test: [\`AT-1-prefilled.dom.test.tsx\`](${BASE}/tests/acceptance/US-04-edit-room/AT-1-prefilled.dom.test.tsx)`,
    );
    expect(tickBody("US-04", body, tests, overrides, BASE).body).toBe(body);
  });

  it("gives a manual AT ticked with a capital X its reason and reports it", () => {
    const { body, notes } = tickBody("US-04", at(4, "X"), tests, overrides, BASE);

    expect(body).toBe("- [X] **AT-4 — Title 4:** Given something, then it works. _(manual: checked in the browser)_");
    expect(notes).toEqual(["AT-4 manual"]);
  });

  it("reports an AT ticked with a capital X that has no test or override", () => {
    const { body, notes } = tickBody("US-04", at(9, "X"), tests, overrides, BASE);

    expect(body).toBe(at(9, "X"));
    expect(notes).toEqual(["AT-9 has no test or override"]);
  });

  it("keeps a manual AT's box as it is and reports it", () => {
    const { body, notes } = tickBody("US-04", at(4, "x"), tests, overrides, BASE);

    expect(body).toBe("- [x] **AT-4 — Title 4:** Given something, then it works. _(manual: checked in the browser)_");
    expect(notes).toEqual(["AT-4 manual"]);
  });

  it("leaves an AT with no test or override as it is and reports it", () => {
    const { body, notes } = tickBody("US-04", at(9), tests, overrides, BASE);

    expect(body).toBe(at(9));
    expect(notes).toEqual(["AT-9 has no test or override"]);
  });

  it("ticks the other open boxes of a closed story", () => {
    const { body } = tickBody("US-04", "## Tasks\n\n- [ ] Write it\n  - [ ] nested", tests, overrides, BASE);

    expect(body).toBe("## Tasks\n\n- [x] Write it\n  - [x] nested");
  });

  it("changes nothing on a second run", () => {
    const body = ["## Acceptance tests", at(1), at(2), at(3, "x"), at(4), at(9), "- [ ] Reviewed"].join("\n");
    const once = tickBody("US-04", body, tests, overrides, BASE).body;

    expect(tickBody("US-04", once, tests, overrides, BASE).body).toBe(once);
  });
});

describe("stripNote", () => {
  it("removes only the note this tool added", () => {
    expect(stripNote("**AT-1 — A:** text. Test: [`a.test.ts`](x)")).toBe("**AT-1 — A:** text.");
    expect(stripNote("**AT-1 — A:** text. _(deferred: later)_")).toBe("**AT-1 — A:** text.");
    expect(stripNote("**AT-1 — A:** text. Covered by US-09a: note")).toBe("**AT-1 — A:** text.");
    expect(stripNote("**AT-1 — A:** the item is covered by a cloth.")).toBe("**AT-1 — A:** the item is covered by a cloth.");
  });
});
