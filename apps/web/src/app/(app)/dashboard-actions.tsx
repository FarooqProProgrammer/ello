"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client";

function useSaveProfile() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(body: unknown) {
    setBusy(true);
    setError(null);
    try {
      await postJson("/api/profile", body, "PATCH");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return { save, busy, error };
}

export function GoalPicker({ goal }: { goal: number }) {
  const { save, busy, error } = useSaveProfile();
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      Goal
      <select
        value={goal}
        disabled={busy}
        onChange={(e) => save({ weeklyGoal: Number(e.target.value) })}
        className="h-9 rounded-lg border border-border bg-card px-2 text-foreground"
      >
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <option key={n} value={n}>
            {n} {n === 1 ? "day" : "days"}
          </option>
        ))}
      </select>
      {error ? <span className="text-destructive">{error}</span> : null}
    </label>
  );
}

export function DismissChecklist() {
  const { save, busy, error } = useSaveProfile();
  return (
    <button type="button" disabled={busy} onClick={() => save({ dismissChecklist: true })} className="min-h-9 rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground">
      {error ? "Couldn't hide, try again" : "Hide"}
    </button>
  );
}
