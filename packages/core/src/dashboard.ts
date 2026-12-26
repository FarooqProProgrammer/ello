/** Pure numbers behind the dashboard. Day keys are UTC (YYYY-MM-DD), matching streaks. */

const DAY = 86_400_000;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function weekProgress(activeDays: string[], goal: number, now = new Date()) {
  const active = new Set(activeDays);
  const monday = now.getTime() - ((now.getUTCDay() + 6) % 7) * DAY;
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday + i * DAY);
    const key = dayKey(date);
    return { key, done: active.has(key), isToday: key === dayKey(now) };
  });
  const done = days.filter((d) => d.done).length;
  const target = Math.min(7, Math.max(1, goal));
  return { days, done, goal: target, met: done >= target };
}

export function setupChecklist(input: { placementCompleted: boolean; chats: number; reviews: number; goalSet: boolean; reminders: boolean }) {
  const steps = [
    { id: "placement", label: "Find your level", href: "/onboarding", done: input.placementCompleted },
    { id: "chat", label: "Have your first chat", href: "/tutor", done: input.chats > 0 },
    { id: "review", label: "Review a flashcard", href: "/review", done: input.reviews > 0 },
    { id: "goal", label: "Set a weekly goal", href: "/#weekly-goal", done: input.goalSet },
    { id: "reminders", label: "Turn on reminders", href: "/settings", done: input.reminders },
  ];
  const done = steps.filter((s) => s.done).length;
  return { steps, done, complete: done === steps.length };
}

export function dailyActivity(dates: Date[], days: number, now = new Date()) {
  const counts = new Map<string, number>();
  for (const d of dates) counts.set(dayKey(d), (counts.get(dayKey(d)) ?? 0) + 1);
  return Array.from({ length: days }, (_, i) => {
    const key = dayKey(new Date(now.getTime() - (days - 1 - i) * DAY));
    return { key, count: counts.get(key) ?? 0 };
  });
}

/** The daily set is created by a background job before anyone opens it, so it counts once finished. */
export function countsAsPractice(session: { activityId: string; endedAt: Date | null }) {
  if (session.activityId === "weekly-report") return false;
  return session.activityId !== "daily" || session.endedAt !== null;
}

export function usageLevel(used: number, limit: number): "ok" | "near" | "full" {
  if (used >= limit) return "full";
  return used >= limit * 0.8 ? "near" : "ok";
}
