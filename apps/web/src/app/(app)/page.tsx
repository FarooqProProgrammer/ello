import { CEFR_DESCRIPTIONS, dailyActivity, isoWeekKey, localClock, recommendGrammarTopics, setupChecklist, SKILLS, weekProgress } from "@repo/core";
import { countDueVocab, dashboardCounts, findSessionByTitle, getGrammarProgress, getProgress, syncAchievements } from "@repo/db";
import { requirePageUser as getCurrentUser } from "@/lib/current-user";
import { REPORT_ACTIVITY } from "@repo/jobs";
import { Button, Card, CardTitle, EmptyState, LevelStamp, ProgressBar } from "@repo/ui";
import { BookOpen, CalendarCheck, Check, ChevronRight, Circle, Layers, MessageCircle, PenLine, Target } from "lucide-react";
import Link from "next/link";
import { humanizeCategory, SKILL_LABELS } from "@/lib/labels";
import { DismissChecklist, GoalPicker } from "./dashboard-actions";

export default async function HomePage() {
  const user = await getCurrentUser();
  const [progress, due, grammarProgress, weekReport, badges, counts] = await Promise.all([
    getProgress(user.id),
    countDueVocab(user.id),
    getGrammarProgress(user.id),
    findSessionByTitle(user.id, REPORT_ACTIVITY, isoWeekKey()),
    syncAchievements(user.id),
    dashboardCounts(user.id),
  ]);
  const localHour = Number(localClock(new Date(), user.timeZone).hhmm.slice(0, 2));
  const reportHeadline = (weekReport?.data as { report?: { headline?: string } } | null)?.report?.headline ?? null;
  const grammarPick = recommendGrammarTopics(user.cefrLevel, progress.weakAreas, grammarProgress, 1)[0];

  const hello = localHour < 12 ? "Good morning" : localHour < 18 ? "Good afternoon" : "Good evening";
  const activity = dailyActivity(counts.sessionDates, 30);
  const week = weekProgress(activity.filter((d) => d.count > 0).map((d) => d.key), user.weeklyGoal ?? 5);
  const practicedToday = week.days.some((d) => d.isToday && d.done);
  const maxCount = Math.max(1, ...activity.map((d) => d.count));
  const checklist = setupChecklist({
    placementCompleted: user.placementCompleted,
    chats: counts.chats,
    reviews: counts.reviews,
    goalSet: user.weeklyGoal !== null,
    reminders: user.reminderEnabled,
  });
  const stats = [
    { label: "Day streak", value: progress.streak },
    { label: "Cards due", value: due },
    { label: "Sessions, last 30 days", value: counts.sessionDates.length },
    { label: "Words saved", value: Object.values(progress.vocab).reduce((n, v) => n + v, 0) },
  ];
  const topWeak = progress.weakAreas[0];

  const plan = [
    { href: "/daily", icon: CalendarCheck, tone: "bg-correct-soft", title: "Daily review", meta: "About 10 minutes: flashcards and your own mistakes" },
    due > 0
      ? { href: "/review", icon: Layers, tone: "bg-highlight-soft", title: `Review ${due} card${due === 1 ? "" : "s"}`, meta: `About ${Math.max(2, Math.ceil(due / 4))} minutes` }
      : null,
    { href: "/tutor?topic=daily", icon: MessageCircle, tone: "bg-primary-soft", title: "Talk about your day", meta: "About 5 minutes" },
    grammarPick
      ? {
          href: `/grammar/${grammarPick.topic.id}`,
          icon: BookOpen,
          tone: "bg-streak-soft",
          title: `Grammar: ${grammarPick.topic.title}`,
          meta: `About 8 minutes. ${grammarPick.reason}`,
        }
      : null,
    topWeak
      ? {
          href: `/tutor?topic=free&focus=${encodeURIComponent(topWeak.category)}`,
          icon: PenLine,
          tone: "bg-mistake-soft",
          title: `Fix your top mistake: ${humanizeCategory(topWeak.category)}`,
          meta: `${topWeak.count} recent`,
        }
      : { href: "/tutor?topic=work", icon: Target, tone: "bg-correct-soft", title: "Role-play a work meeting", meta: "About 5 minutes" },
  ].filter((x) => x !== null);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 md:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">
            {hello}, {user.name ?? "learner"}
          </h1>
          <Link href="/progress" className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <LevelStamp level={user.cefrLevel} />
            {CEFR_DESCRIPTIONS[user.cefrLevel].split(" — ")[0]}
          </Link>
        </div>
        <Link href="/daily" className="pressable inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
          {practicedToday ? "Practise more" : "Start daily review"}
        </Link>
      </header>

      {!user.checklistDismissedAt && !checklist.complete ? (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>
              Get set up, {checklist.done} of {checklist.steps.length} done
            </CardTitle>
            <DismissChecklist />
          </div>
          <ProgressBar value={(checklist.done / checklist.steps.length) * 100} label="Setup progress" />
          <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-5">
            {checklist.steps.map((step) => (
              <li key={step.id}>
                <Link href={step.href} className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm hover:bg-muted">
                  {step.done ? <Check className="size-4 shrink-0 text-correct" aria-label="Done" /> : <Circle className="size-4 shrink-0 text-muted-foreground" aria-label="To do" />}
                  <span className={step.done ? "text-muted-foreground line-through" : "font-medium"}>{step.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-border bg-border lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end bg-card p-4">
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="text-3xl font-bold tabular-nums tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card className="p-0 md:p-0">
            <CardTitle className="border-b border-border px-4 py-3">Today&apos;s plan</CardTitle>
            <ul className="divide-y divide-border">
              {plan.map((item) => (
                <li key={item.title}>
                  <Link href={item.href} className="flex items-center gap-3 px-4 py-3 hover:bg-muted">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${item.tone}`}>
                      <item.icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="block text-sm text-muted-foreground">{item.meta}</span>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3">
            <CardTitle>Activity, last 30 days</CardTitle>
            {counts.sessionDates.length === 0 ? (
              <p className="text-sm text-muted-foreground">Your sessions will appear here after your first one.</p>
            ) : (
              <ol className="flex h-24 items-end gap-1" aria-label="Sessions per day">
                {activity.map((d) => (
                  <li key={d.key} title={`${d.key}: ${d.count} sessions`} className="flex h-full flex-1 items-end">
                    <span className={`block w-full rounded-sm ${d.count ? "bg-primary" : "bg-muted"}`} style={{ height: d.count ? `${(d.count / maxCount) * 100}%` : "4px" }} />
                    <span className="sr-only">
                      {d.key}: {d.count}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card className="flex flex-col gap-2">
            <CardTitle>Watch out for</CardTitle>
            {progress.weakAreas.length === 0 ? (
              <EmptyState
                icon={<PenLine className="size-5" />}
                title="No patterns yet"
                body="We'll spot your common mistakes after your first chat."
                action={
                  <Link href="/tutor">
                    <Button size="sm">Start a chat</Button>
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {progress.weakAreas.slice(0, 4).map((w) => (
                  <li key={`${w.type}-${w.category}`} className="flex items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="mistake-mark text-sm font-semibold">{humanizeCategory(w.category)}</span>
                      <span className="block text-xs text-muted-foreground">
                        {w.count} times in the last 30 days
                      </span>
                    </span>
                    <Link href={`/tutor?topic=free&focus=${encodeURIComponent(w.category)}`} className="inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft">
                      Practise
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card className="flex flex-col gap-3" id="weekly-goal">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>This week</CardTitle>
              <GoalPicker goal={week.goal} />
            </div>
            <p className="text-sm text-muted-foreground">
              {week.met ? "Weekly goal reached." : `${week.done} of ${week.goal} practice days.`}
            </p>
            <ol className="grid grid-cols-7 gap-1">
              {week.days.map((d, i) => (
                <li key={d.key} className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                  <span
                    className={`grid size-8 place-items-center rounded-full ${d.done ? "bg-correct text-on-accent" : d.isToday ? "border-2 border-primary" : "bg-muted"}`}
                    aria-label={`${d.key}: ${d.done ? "practised" : "no practice"}`}
                  >
                    {d.done ? <Check className="size-4" aria-hidden /> : null}
                  </span>
                  {"MTWTFSS"[i]}
                </li>
              ))}
            </ol>
          </Card>

          {weekReport || badges.newlyEarned.length ? (
            <Card className="flex flex-col gap-2 text-sm">
              {weekReport ? (
                <Link href={`/reports?id=${weekReport.id}`} className="font-semibold text-primary">
                  {reportHeadline ?? "Your weekly report is ready"}
                </Link>
              ) : null}
              {badges.newlyEarned.length ? (
                <Link href="/achievements" className="font-semibold text-primary">
                  New badge: {badges.newlyEarned.map((b) => b.title).join(", ")}
                </Link>
              ) : null}
            </Card>
          ) : null}

          <Card className="flex flex-col gap-3">
            <CardTitle>Skills</CardTitle>
            <ul className="flex flex-col gap-3">
              {SKILLS.map((skill) => {
                const score = progress.latest[skill];
                return (
                  <li key={skill}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{SKILL_LABELS[skill]}</span>
                      <span className="tabular-nums text-muted-foreground">{score === null ? "Not yet" : Math.round(score)}</span>
                    </div>
                    <ProgressBar value={score ?? 0} color={`var(--skill-${skill.toLowerCase()})`} label={`${SKILL_LABELS[skill]} score`} />
                  </li>
                );
              })}
            </ul>
            <Link href="/progress" className="text-sm font-semibold text-primary">
              See progress
            </Link>
          </Card>
        </aside>
      </div>
    </main>
  );
}
