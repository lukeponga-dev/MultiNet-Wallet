
"use client";

import { StatusChip } from "@/components/status-chip";

type Tx = {
    type: string,
    amount: string,
    token: string,
    counterparty: string,
    status: "Confirmed" | "Pending" | "Failed",
}

export function TxItem({ tx }: { tx: Tx }) {
  const shortCounterparty = `${tx.counterparty.slice(0, 6)}…${tx.counterparty.slice(-4)}`;
  return (
    <div className="border-b py-3 dark:border-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{tx.type} {tx.amount} {tx.token}</p>
            <p className="text-xs text-muted-foreground font-mono">{shortCounterparty}</p>
          </div>
          <StatusChip status={tx.status} />
        </div>
    </div>
  );
}
