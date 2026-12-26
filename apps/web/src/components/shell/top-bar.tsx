"use client";

import { cn } from "@repo/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@repo/ui/components/dropdown-menu";
import { Bell, Monitor, Moon, Search, Sun, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { authClient } from "@/lib/auth-client";
import { postJson } from "@/lib/client";
import type { ShellAccount, ShellNotifications } from "./types";

const iconButton = "relative grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground";
const THEMES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

export function TopBar({ account, notifications, onSearch }: { account: ShellAccount; notifications: ShellNotifications; onSearch: () => void }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  async function markRead(open: boolean) {
    if (!open || !notifications.unread) return;
    // A failure just leaves them unread for next time.
    await postJson("/api/notifications", {}).then(() => router.refresh(), () => undefined);
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-border bg-background/90 px-4 backdrop-blur md:px-6">
      <Link href="/" className="mr-2 text-lg font-bold tracking-tight lg:hidden">
        ello
      </Link>
      <button type="button" onClick={onSearch} className="mr-auto flex h-10 items-center gap-2 rounded-lg text-sm text-muted-foreground hover:text-foreground sm:w-72 sm:border sm:border-border sm:bg-card sm:px-3">
        <Search className="size-4 max-sm:ml-2" aria-hidden />
        <span className="max-sm:sr-only">Search</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 text-xs sm:inline">Ctrl K</kbd>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger className={iconButton} aria-label="Theme">
          <Sun className="size-5 dark:hidden" aria-hidden />
          <Moon className="hidden size-5 dark:block" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          {THEMES.map((t) => (
            <DropdownMenuItem key={t.id} onClick={() => setTheme(t.id)} className={cn(theme === t.id && "font-semibold text-primary")}>
              <t.icon aria-hidden /> {t.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu onOpenChange={markRead}>
        <DropdownMenuTrigger className={iconButton} aria-label={`Notifications, ${notifications.unread} unread`}>
          <Bell className="size-5" aria-hidden />
          {notifications.unread ? (
            <span className="absolute right-1 top-1 min-w-4 rounded-full bg-mistake px-1 text-[10px] font-semibold tabular-nums text-on-accent">{notifications.unread}</span>
          ) : null}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            {notifications.items.length === 0 ? <p className="px-2 py-4 text-sm text-muted-foreground">Badges and weekly reports will show up here.</p> : null}
            {notifications.items.map((n) => (
              <DropdownMenuItem key={n.id} render={<Link href={n.href} />} className={cn("py-2", !n.read && "font-semibold")}>
                {n.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger className={iconButton} aria-label="Account menu">
          <UserRound className="size-5" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">{account.email ?? account.name ?? "Learner"}</DropdownMenuLabel>
            <DropdownMenuItem render={<Link href="/settings" />}>Settings</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/billing" />}>Plan and billing</DropdownMenuItem>
            {account.admin ? <DropdownMenuItem render={<Link href="/admin" />}>Admin</DropdownMenuItem> : null}
            {account.accounts ? <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem> : null}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
