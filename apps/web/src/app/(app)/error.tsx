"use client";

import { Button } from "@repo/ui";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">Your progress is saved. Try loading the page again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}
