import { describe, expect, it } from "vitest";
import { badgeWords, cardsTypePointer, editorItem, keywordsPreviewPointer } from "./selection.js";

// Task 11 (#604): the keyword styles are edited with the keywords, and the preview beside the
// keywords shows a card of the first type.

describe("editorItem", () => {
  it("sends a pointer into the keyword styles to the keywords item", () => {
    expect(editorItem("/keywordSeverityStyles")).toBe("/keywords");
    expect(editorItem("/keywordSeverityStyles/critical")).toBe("/keywords");
    expect(editorItem("/keywordSeverityStyles/critical/color")).toBe("/keywords");
  });

  it("leaves every other pointer as it is", () => {
    for (const p of ["/keywords", "/keywords/2/except/0", "/keywordSeverityStylesX", "/theme"])
      expect(editorItem(p)).toBe(p);
  });
});

describe("keywordsPreviewPointer", () => {
  const types = [{ code: "PER" }, { code: "VEH" }];

  it("is the type of the first card", () => {
    expect(
      keywordsPreviewPointer({ queryTypes: types, responseMappings: [{ queryType: "VEH" }] }),
    ).toBe(cardsTypePointer("VEH"));
  });

  it("is the first query type when there are no cards", () => {
    expect(keywordsPreviewPointer({ queryTypes: types, responseMappings: [] })).toBe(
      cardsTypePointer("PER"),
    );
  });

  it("is null for a draft with neither", () => {
    expect(keywordsPreviewPointer({})).toBeNull();
  });
});

// WCAG 2.5.3: a badge shows the total, so its words lead with that total when it has two parts.
describe("badgeWords", () => {
  const t = (key: string, p?: Record<string, unknown>) =>
    `${key}(${Object.entries(p ?? {})
      .map(([k, v]) => `${k}=${String(v)}`)
      .join(",")})`;
  it("is the plain issue words when only errors or only warnings show", () => {
    expect(badgeWords(t, 2, 0)).toBe("admin.issues.errors(count=2)");
    expect(badgeWords(t, 0, 1)).toBe("admin.issues.warning(count=1)");
  });
  it("leads with the badge's total when both show", () => {
    expect(badgeWords(t, 1, 2)).toBe(
      "admin.issues.total(count=3,parts=admin.issues.error(count=1), admin.issues.warnings(count=2))",
    );
  });
});
