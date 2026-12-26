import { cn } from "@repo/ui";
import Link from "next/link";
import { activeHref, NAV_GROUPS } from "@/lib/nav";

/** The grouped destinations, shared by the desktop sidebar and the mobile menu. */
export function NavLinks({ pathname, dueCount, collapsed, onNavigate }: { pathname: string; dueCount: number; collapsed?: boolean; onNavigate?: () => void }) {
  const active = activeHref(pathname);
  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-0.5">
          <p className={cn("px-3 pb-1 text-xs text-muted-foreground", collapsed && "sr-only")}>{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-current={active === item.href ? "page" : undefined}
              className={cn(
                "flex min-h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                collapsed && "justify-center px-0",
                active === item.href && "bg-primary-soft font-semibold text-primary hover:bg-primary-soft hover:text-primary",
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span className={cn("flex-1", collapsed && "sr-only")}>{item.label}</span>
              {item.href === "/review" && dueCount > 0 && !collapsed ? (
                <span className="rounded-full bg-mistake px-1.5 text-xs font-semibold tabular-nums text-on-accent">{dueCount}</span>
              ) : null}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
