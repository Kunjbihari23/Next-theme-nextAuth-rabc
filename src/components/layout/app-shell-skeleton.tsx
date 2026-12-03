import { Skeleton } from "@/components/ui/skeleton";

/** Shown while the session is read on the server. */
export function AppShellSkeleton() {
  return (
    <div className="flex h-svh gap-2 bg-sidebar p-2">
      <div className="hidden w-64 flex-col gap-3 p-2 md:flex">
        <Skeleton className="h-9 w-40" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
      <div className="flex-1 rounded-xl border bg-background p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    </div>
  );
}
