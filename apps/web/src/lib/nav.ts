import {
  AudioLines, BarChart3, BookMarked, BookOpen, BookOpenText, CalendarCheck, GraduationCap, Headphones, Layers,
  LayoutDashboard, MessageCircle, NotebookPen, PenLine, Quote, TrendingUp, Trophy, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { title: "Learn" | "Practice" | "Track"; items: NavItem[] }[] = [
  {
    title: "Learn",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/daily", label: "Daily review", icon: CalendarCheck },
      { href: "/tutor", label: "Tutor", icon: MessageCircle },
      { href: "/review", label: "Flashcards", icon: Layers },
    ],
  },
  {
    title: "Practice",
    items: [
      { href: "/grammar", label: "Grammar", icon: BookOpen },
      { href: "/reading", label: "Reading", icon: BookOpenText },
      { href: "/writing", label: "Writing", icon: PenLine },
      { href: "/listening", label: "Listening", icon: Headphones },
      { href: "/pronunciation", label: "Pronunciation", icon: AudioLines },
      { href: "/idioms", label: "Idioms", icon: Quote },
      { href: "/ielts", label: "IELTS", icon: GraduationCap },
      { href: "/dictionary", label: "Dictionary", icon: BookMarked },
    ],
  },
  {
    title: "Track",
    items: [
      { href: "/progress", label: "Progress", icon: TrendingUp },
      { href: "/mistakes", label: "Mistakes", icon: NotebookPen },
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/achievements", label: "Achievements", icon: Trophy },
    ],
  },
];

/** The nav item for a path: whole path segments only, so /reviews-x is not Flashcards. */
export function activeHref(pathname: string): string | null {
  const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));
  return hrefs.find((h) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`))) ?? null;
}

/** Which mobile tab to light up; pages outside the four tabs belong to "More". */
export function activeTab(pathname: string): "/" | "/tutor" | "/practice" | "/review" | "more" {
  const href = pathname === "/practice" || pathname === "/offline-review" ? "/practice" : activeHref(pathname);
  if (href === "/" || href === "/tutor" || href === "/review") return href;
  const practice = NAV_GROUPS.find((g) => g.title === "Practice")!.items;
  return href === "/practice" || practice.some((i) => i.href === href) ? "/practice" : "more";
}

export function matchWords<T extends { term: string; translation: string | null }>(items: T[], query: string, limit = 8): T[] {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  return items.filter((i) => `${i.term}\n${i.translation ?? ""}`.toLocaleLowerCase().includes(q)).slice(0, limit);
}
