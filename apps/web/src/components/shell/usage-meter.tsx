import { usageLevel } from "@repo/core";
import { ProgressBar } from "@repo/ui";
import Link from "next/link";
import type { ShellAccount } from "./types";

const COLOR = { ok: "var(--primary)", near: "var(--streak)", full: "var(--mistake)" };

export function UsageMeter({ account }: { account: ShellAccount }) {
  if (!account.accounts) return null;
  const level = usageLevel(account.used, account.limit);
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3 text-xs">
      <div className="flex justify-between gap-2">
        <span className="font-semibold">{account.plan === "pro" ? "Pro plan" : "Free plan"}</span>
        <span className="tabular-nums text-muted-foreground">
          {Math.min(account.used, account.limit)} of {account.limit}
        </span>
      </div>
      <ProgressBar value={(account.used / account.limit) * 100} color={COLOR[level]} label="AI requests used today" />
      {level !== "ok" && account.plan !== "pro" ? (
        <Link href="/billing" className="font-semibold text-primary">
          {level === "full" ? "Daily limit reached. Upgrade" : "Running low. Upgrade"}
        </Link>
      ) : (
        <span className="text-muted-foreground">AI requests today</span>
      )}
    </div>
  );
}
