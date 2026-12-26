import { describe, expect, it } from "vitest";
import { countsAsPractice, dailyActivity, setupChecklist, usageLevel, weekProgress } from "./dashboard";

const now = new Date("2026-12-23T12:00:00Z"); // a Wednesday

describe("weekProgress", () => {
  it("counts this week's practice days, Monday first", () => {
    const week = weekProgress(["2026-12-20", "2026-12-21", "2026-12-23"], 3, now);
    expect(week.days.map((d) => d.done)).toEqual([true, false, true, false, false, false, false]);
    expect(week.days[2]).toMatchObject({ key: "2026-12-23", isToday: true });
    expect(week).toMatchObject({ done: 2, goal: 3, met: false });
  });
  it("keeps the goal between 1 and 7", () => {
    expect(weekProgress([], 0, now).goal).toBe(1);
    expect(weekProgress([], 99, now).goal).toBe(7);
  });
});

describe("setupChecklist", () => {
  it("ticks finished steps and counts them", () => {
    const list = setupChecklist({ placementCompleted: true, chats: 1, reviews: 0, goalSet: false, reminders: false });
    expect(list.steps.map((s) => s.done)).toEqual([true, true, false, false, false]);
    expect(list).toMatchObject({ done: 2, complete: false });
  });
});

describe("dailyActivity", () => {
  it("returns one count per day, oldest first, ignoring older sessions", () => {
    const days = dailyActivity([new Date("2026-12-23T01:00:00Z"), new Date("2026-12-23T09:00:00Z"), new Date("2026-11-01T00:00:00Z")], 30, now);
    expect(days).toHaveLength(30);
    expect(days.at(-1)).toEqual({ key: "2026-12-23", count: 2 });
    expect(days.reduce((n, d) => n + d.count, 0)).toBe(2);
  });
});

describe("usageLevel", () => {
  it("warns at 80% and stops at 100%", () => {
    expect([usageLevel(0, 10), usageLevel(7, 10), usageLevel(8, 10), usageLevel(10, 10), usageLevel(1, 0)]).toEqual(["ok", "ok", "near", "full", "full"]);
  });
});

describe("countsAsPractice", () => {
  it("ignores reports and daily sets nobody finished", () => {
    expect(countsAsPractice({ activityId: "daily", endedAt: null })).toBe(false);
    expect(countsAsPractice({ activityId: "daily", endedAt: now })).toBe(true);
    expect(countsAsPractice({ activityId: "weekly-report", endedAt: now })).toBe(false);
    expect(countsAsPractice({ activityId: "tutor-chat", endedAt: null })).toBe(true);
  });
});
