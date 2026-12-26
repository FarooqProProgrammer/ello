import { describe, expect, it } from "vitest";
import { activeHref, activeTab, matchWords, NAV_GROUPS } from "./nav";

describe("activeHref", () => {
  it.each([["/", "/"], ["/review", "/review"], ["/reviews-x", null], ["/reading/abc", "/reading"], ["/dictionary/quiz", "/dictionary"], ["/settings", null], ["/practice", null]])(
    "%s",
    (path, href) => expect(activeHref(path!)).toBe(href),
  );
  it("lists 16 destinations once", () => {
    const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));
    expect([new Set(hrefs).size, hrefs.length]).toEqual([16, 16]);
  });
});

describe("matchWords", () => {
  const items = [{ term: "Apple (fruit)", translation: "سیب" }, { term: "banana", translation: null }];
  it("matches term or translation, ignoring case", () => {
    expect(matchWords(items, "apple")).toHaveLength(1);
    expect(matchWords(items, "سیب")).toHaveLength(1);
  });
  it("treats symbols literally, ignores blank text and honours the limit", () => {
    expect(matchWords(items, "(")).toHaveLength(1);
    expect(matchWords(items, "*")).toHaveLength(0);
    expect(matchWords(items, "  ")).toEqual([]);
    expect(matchWords(items, "a", 1)).toHaveLength(1);
  });
});

describe("activeTab", () => {
  it.each([["/", "/"], ["/tutor/abc", "/tutor"], ["/review", "/review"], ["/practice", "/practice"], ["/reading/abc", "/practice"], ["/dictionary/quiz", "/practice"], ["/progress", "more"], ["/settings", "more"]])(
    "%s",
    (path, tab) => expect(activeTab(path!)).toBe(tab),
  );
});
