
"use client";

import { cn } from "@/lib/utils";

type Status = "Confirmed" | "Pending" | "Failed";

export function StatusChip({ status }: { status: Status }) {
  const map: Record<Status, string> = {
    Confirmed: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400",
    Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400",
    Failed: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400",
  };
  return <span className={cn("rounded px-2 py-0.5 text-xs font-medium", map[status])}>{status}</span>;
}
