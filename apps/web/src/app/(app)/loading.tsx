import { Skeleton } from "@repo/ui";

export default function Loading() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 md:px-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-24" />
      <Skeleton className="h-64" />
    </main>
  );
}
