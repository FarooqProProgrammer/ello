import { aiRequestsToday, countDueVocab, listNotifications } from "@repo/db";
import { dailyAiLimit } from "@/lib/ai-env";
import { authEnabled } from "@/lib/auth";
import { isAdmin, requirePageUser as getCurrentUser } from "@/lib/current-user";
import { redirect, unstable_rethrow } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DatabaseNotice } from "@/components/setup-notice";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  let user;
  let dueCount = 0;
  let used = 0;
  let notifications;
  try {
    user = await getCurrentUser();
    [dueCount, used, notifications] = await Promise.all([countDueVocab(user.id), aiRequestsToday(user.id), listNotifications(user.id)]);
  } catch (err) {
    unstable_rethrow(err); // let the sign-in redirect through
    return <DatabaseNotice message={(err as Error).message.split("\n")[0] ?? "Unknown error"} />;
  }
  if (!user.placementCompleted) redirect("/onboarding");
  const account = {
    name: user.name,
    email: user.email,
    plan: user.plan,
    admin: isAdmin(user),
    accounts: authEnabled(),
    used,
    limit: dailyAiLimit(user.plan),
  };
  return (
    <AppShell dueCount={dueCount} account={account} notifications={notifications}>
      {children}
    </AppShell>
  );
}
