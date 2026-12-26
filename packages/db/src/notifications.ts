import { countsAsPractice } from "@repo/core";
import { db } from "./client";

export interface NewNotification {
  key: string;
  kind: "badge" | "report" | "streak" | "plan";
  title: string;
  href: string;
}

/** Adds notifications once per key; repeats are ignored. Never throws: the action it rides on matters more. */
export async function notify(userId: string, items: NewNotification[]) {
  if (!items.length) return;
  try {
    await db().notification.createMany({ data: items.map((n) => ({ userId, ...n })), skipDuplicates: true });
  } catch (err) {
    console.error("[notifications] couldn't save", err);
  }
}

export async function listNotifications(userId: string) {
  const [items, unread] = await Promise.all([
    db().notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, title: true, href: true, readAt: true },
    }),
    db().notification.count({ where: { userId, readAt: null } }),
  ]);
  return { items: items.map(({ readAt, ...n }) => ({ ...n, read: Boolean(readAt) })), unread };
}

export async function markNotificationsRead(userId: string) {
  await db().notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
}

/** Counts behind the setup checklist and the activity chart. */
export async function dashboardCounts(userId: string) {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [chats, reviews, sessions] = await Promise.all([
    db().activitySession.count({ where: { userId, activityId: "tutor-chat" } }),
    db().vocabItem.count({ where: { userId, reps: { gt: 0 } } }),
    db().activitySession.findMany({
      where: { userId, startedAt: { gte: since } },
      select: { startedAt: true, activityId: true, endedAt: true },
    }),
  ]);
  return { chats, reviews, sessionDates: sessions.filter(countsAsPractice).map((s) => s.startedAt) };
}
