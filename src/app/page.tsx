
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WalletCard } from "@/components/dashboard/wallet-card";
import { NetworkPill, NetworkModal } from "@/components/network-selector";
import { TxItem } from "@/components/dashboard/transaction-history-item";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PlusCircle } from "lucide-react";

export default function Home() {
  const [netOpen, setNetOpen] = useState(false);
  const networks = [
    { name: "Ethereum", token: "ETH", chainId: 1, status: "Connected" },
    { name: "Polygon", token: "MATIC", chainId: 137, status: "Connected" },
    { name: "Solana", token: "SOL", status: "Healthy" },
  ];
  const [current, setCurrent] = useState(networks[0]);

  const wallets = [
    { name: "Main Wallet", address: "0xAbcdef1234567890abcdef1234567890abcdef12", balance: 12450.32 },
    { name: "Test Wallet", address: "0xDef9876543210abcdef9876543210abcdef9876", balance: 320.04 },
  ];
  const txs = [
    { type: "Sent", amount: "0.05", token: "ETH", counterparty: "0x123…", status: "Confirmed" },
    { type: "Received", amount: "10", token: "MATIC", counterparty: "0x456…", status: "Pending" },
    { type: "Sent", amount: "1.2", token: "SOL", counterparty: "Dra…", status: "Failed" },
  ];

  const hasWallets = wallets.length > 0;

  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center justify-between">
        <NetworkPill current={current} onOpen={() => setNetOpen(true)} />
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/add-wallet" aria-label="Add Wallet"><PlusCircle className="h-6 w-6"/></Link>
            </Button>
            <Avatar>
            <AvatarFallback>U</AvatarFallback>
            </Avatar>
        </div>
      </header>

      {hasWallets ? (
        <>
            <section className="space-y-4">
                {wallets.map((w) => <WalletCard key={w.address} {...w} />)}
            </section>

            <section>
                <h2 className="mb-2 text-lg font-headline">Recent activity</h2>
                <div className="flex flex-col">
                    {txs.map((t, i) => <TxItem key={i} tx={t} />)}
                </div>
            </section>
        </>
      ) : (
        <div className="text-center py-20">
            <h2 className="text-xl font-headline mb-2">No wallets yet</h2>
            <p className="text-muted-foreground mb-4">Add a wallet to get started.</p>
            <Button asChild className="font-headline">
                <Link href="/add-wallet">Add wallet</Link>
            </Button>
        </div>
      )}


      <NetworkModal
        open={netOpen}
        networks={networks}
        onSelect={(n) => { setCurrent(n); setNetOpen(false); }}
        onClose={() => setNetOpen(false)}
      />
    </div>
  );
}
