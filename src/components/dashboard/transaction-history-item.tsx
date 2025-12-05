
"use client";

import { StatusChip } from "@/components/status-chip";

export function TxItem({ tx }: { tx: { type: string, amount: string, token: string, counterparty: string, status: "Confirmed" | "Pending" | "Failed" } }) {
  return (
    <div className="flex items-center justify-between border-b py-3 dark:border-border">
      <div>
        <p className="text-sm font-medium">{tx.type} {tx.amount} {tx.token}</p>
        <p className="text-xs text-muted-foreground">{tx.counterparty}</p>
      </div>
      <StatusChip status={tx.status} />
    </div>
  );
}
