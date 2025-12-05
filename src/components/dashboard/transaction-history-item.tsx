
"use client";

import { StatusChip } from "@/components/status-chip";
import type { Transaction } from "@/app/page";


export function TxItem({ tx }: { tx: Transaction }) {
  const shortCounterparty = `${tx.counterparty.slice(0, 6)}…${tx.counterparty.slice(-4)}`;
  const explorerUrl = tx.token === "SOL" 
    ? `https://solscan.io/tx/${tx.hash}` 
    : `https://etherscan.io/tx/${tx.hash}`;

  return (
    <a href={explorerUrl} target="_blank" rel="noopener noreferrer" className="block border-b py-3 hover:bg-muted/50 px-2 -mx-2 rounded-md transition-colors dark:border-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{tx.type} {Number(tx.amount).toFixed(4)} {tx.token}</p>
            <p className="text-xs text-muted-foreground font-mono">{shortCounterparty}</p>
          </div>
          <StatusChip status={tx.status} />
        </div>
    </a>
  );
}
