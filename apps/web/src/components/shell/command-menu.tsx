"use client";

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@repo/ui/components/command";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_GROUPS } from "@/lib/nav";

interface Word {
  id: string;
  term: string;
  translation: string | null;
}

const EXTRA = [
  { href: "/practice", label: "All practice activities" },
  { href: "/dictionary/quiz", label: "Vocabulary quiz" },
  { href: "/offline-review", label: "Offline flashcards" },
  { href: "/settings", label: "Settings" },
  { href: "/billing", label: "Plan and billing" },
];

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [words, setWords] = useState<Word[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!query.trim()) return setWords([]);
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/vocab/search?q=${encodeURIComponent(query)}`, { signal: abort.signal })
        .then((r) => (r.ok ? r.json() : { words: [] }))
        .then((d: { words: Word[] }) => setWords(d.words))
        .catch(() => undefined);
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  function go(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search" description="Find a page or one of your words">
      <Command>
        <CommandInput value={query} onValueChange={setQuery} placeholder="Search pages and your words" />
        <CommandList>
          <CommandEmpty>Nothing matches that.</CommandEmpty>
          <CommandGroup heading="Pages">
            {[...NAV_GROUPS.flatMap((g) => g.items), ...EXTRA].map((item) => (
              <CommandItem key={item.href} value={item.label} onSelect={() => go(item.href)}>
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
          {words.length ? (
            <CommandGroup heading="Your words">
              {words.map((w) => (
                <CommandItem key={w.id} value={w.term} keywords={w.translation ? [w.translation] : []} onSelect={() => go(`/dictionary?q=${encodeURIComponent(w.term)}`)}>
                  <span className="flex-1">{w.term}</span>
                  {w.translation ? <span className="text-muted-foreground" dir="auto">{w.translation}</span> : null}
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
