
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Wallet } from "@/lib/types";
import { evm, sol } from "@/lib/wallet-engine";
import { Skeleton } from "@/components/ui/skeleton";

type WalletCardProps = {
  wallet: Wallet;
  onSend: () => void;
  onReceive: () => void;
};

export function WalletCard({ wallet, onSend, onReceive }: WalletCardProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();
  const short = `${wallet.address?.slice(0, 6)}…${wallet.address?.slice(-4)}`;

  useEffect(() => {
    async function fetchBalance() {
      if (!wallet) return;
      setLoading(true);
      try {
        let newBalance;
        if (wallet.type === 'evm') {
          newBalance = await evm.getBalance(wallet.address, wallet.network);
        } else {
          newBalance = await sol.getBalance(wallet.address);
        }
        setBalance(newBalance);
      } catch (e) {
        console.error("Failed to fetch balance:", e);
        setBalance(0);
      } finally {
        setLoading(false);
      }
    }
    fetchBalance();
    // Re-fetch balance every 30 seconds
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [wallet]);


  const handleCopy = () => {
    navigator.clipboard.writeText(wallet.address);
    toast({ title: "Address copied!" });
  };

  const tokenSymbol = wallet.type === 'evm' ? {
    ethereum: 'ETH',
    polygon: 'MATIC',
    base: 'ETH',
    bnb: 'BNB',
    avalanche: 'AVAX'
  }[wallet.network] : 'SOL';


  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <CardTitle className="text-base font-headline">{wallet.name}</CardTitle>
        <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">{short}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
           <Skeleton className="h-8 w-3/5" />
        ) : (
          <p className="mt-2 text-2xl font-bold">{balance?.toFixed(4) || '0.00'} {tokenSymbol}</p>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        <Button className="w-full font-headline" onClick={onSend}><ArrowUpRight className="mr-2 h-4 w-4"/>Send</Button>
        <Button className="w-full font-headline" variant="secondary" onClick={onReceive}><ArrowDownLeft className="mr-2 h-4 w-4"/>Receive</Button>
      </CardFooter>
    </Card>
  );
}
