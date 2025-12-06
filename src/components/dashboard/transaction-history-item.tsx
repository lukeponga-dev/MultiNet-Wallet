
"use client";

import { StatusChip } from "@/components/status-chip";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import Link from "next/link";
import { getExplorerUrl } from "@/lib/explorer";
import { useWallet } from "@/context/WalletContext";


type Tx = {
    hash: string;
    from: string;
    to: string;
    amount: number;
    status: "Confirmed" | "Pending" | "Failed";
    date: string;
    token: string;
};

export function TxItem({ tx, selfAddress }: { tx: Tx, selfAddress: string }) {
  const isSent = tx.from.toLowerCase() === selfAddress.toLowerCase();
  const counterparty = isSent ? tx.to : tx.from;
  const shortCounterparty = `${counterparty.slice(0, 6)}…${counterparty.slice(-4)}`;
  const { activeNetwork } = useWallet();
  const explorerUrl = getExplorerUrl(tx.hash, activeNetwork.networkKey);
  
  return (
    <Link href={`/tx/${tx.hash}?explorerUrl=${encodeURIComponent(explorerUrl)}`} className="block border-b py-3 transition-colors hover:bg-muted/50 dark:border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isSent ? <ArrowUpRight className="h-5 w-5 text-muted-foreground"/> : <ArrowDownLeft className="h-5 w-5 text-muted-foreground"/>}
            <div>
              <p className="text-sm font-medium">{isSent ? "Sent" : "Received"} {tx.token}</p>
              <p className="text-xs text-muted-foreground font-mono">
                {isSent ? "To" : "From"}: {shortCounterparty}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{tx.amount.toFixed(5)} {tx.token}</p>
            <StatusChip status={tx.status} />
          </div>
        </div>
    </Link>
  );
}
