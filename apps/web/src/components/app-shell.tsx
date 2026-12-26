"use client";

import { cn } from "@repo/ui";
import { Sheet, SheetContent, SheetTitle } from "@repo/ui/components/sheet";
import { Dumbbell, House, Layers, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { activeTab } from "@/lib/nav";
import { SelectionVocab } from "./selection-vocab";
import { CommandMenu } from "./shell/command-menu";
import { NavLinks } from "./shell/nav-links";
import { TopBar } from "./shell/top-bar";
import type { ShellAccount, ShellNotifications } from "./shell/types";
import { UsageMeter } from "./shell/usage-meter";

/** Screens with their own header that fill the viewport: no top bar or tab bar. */
const FOCUS_ROUTES = ["/tutor", "/review"];
const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/tutor", label: "Tutor", icon: MessageCircle },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/review", label: "Review", icon: Layers },
];
const STORAGE_KEY = "ello.sidebar-collapsed";

export function AppShell({
  children,
  dueCount,
  account,
  notifications,
}: {
  children: React.ReactNode;
  dueCount: number;
  account: ShellAccount;
  notifications: ShellNotifications;
}) {
  const pathname = usePathname();
  const focus = FOCUS_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  // Read after mount so server and client render the same first frame. Storage can be blocked.
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "true");
    } catch {}
  }, []);

  function toggle() {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem(STORAGE_KEY, String(!collapsed));
    } catch {}
  }

  return (
    <div className="min-h-dvh lg:flex">
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-sidebar lg:flex", collapsed ? "w-16" : "w-60")}>
        <div className={cn("flex h-14 shrink-0 items-center justify-between px-4", collapsed && "justify-center px-0")}>
          <Link href="/" className={cn("text-xl font-bold tracking-tight", collapsed && "hidden")}>
            ello
          </Link>
          <button type="button" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
            {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          <NavLinks pathname={pathname} dueCount={dueCount} collapsed={collapsed} />
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-2">
          {collapsed ? null : <UsageMeter account={account} />}
          <Link href="/settings" title="Settings" className={cn("flex min-h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", collapsed && "justify-center px-0")}>
            <Settings2 className="size-4" aria-hidden /> <span className={cn(collapsed && "sr-only")}>Settings</span>
          </Link>
        </div>
      </aside>

      <div className={cn("min-w-0 flex-1", !focus && "pb-20 lg:pb-0")}>
        {focus ? null : <TopBar account={account} notifications={notifications} onSearch={() => setSearch(true)} />}
        {children}
      </div>
      <SelectionVocab />
      <CommandMenu open={search} onOpenChange={setSearch} />

      {!focus ? (
        <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
          {TABS.map((tab) => (
            <Link key={tab.href} href={tab.href} className={cn("relative flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground", activeTab(pathname) === tab.href && "text-primary")}>
              <tab.icon className="size-5" aria-hidden />
              {tab.label}
              {tab.href === "/review" && dueCount > 0 ? (
                <span className="absolute right-[calc(50%-22px)] top-2 rounded-full bg-mistake px-1.5 text-[10px] font-semibold text-on-accent">{dueCount}</span>
              ) : null}
            </Link>
          ))}
          <button type="button" onClick={() => setMenu(true)} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground aria-[current]:text-primary" aria-current={activeTab(pathname) === "more" ? "page" : undefined}>
            <Menu className="size-5" aria-hidden />
            More
          </button>
        </nav>
      ) : null}

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="overflow-y-auto p-3">
          <SheetTitle className="px-3 pt-1 text-lg font-bold">ello</SheetTitle>
          <NavLinks pathname={pathname} dueCount={dueCount} onNavigate={() => setMenu(false)} />
          <UsageMeter account={account} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
