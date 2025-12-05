
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { WalletCard } from "@/components/dashboard/wallet-card";
import { NetworkPill, NetworkModal } from "@/components/network-selector";
import { TxItem } from "@/components/dashboard/transaction-history-item";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PlusCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SendModal } from "@/components/dashboard/send-modal";
import { ReceiveModal } from "@/components/dashboard/receive-modal";
import { evm, sol } from "@/lib/wallet-engine";
import { Skeleton } from "@/components/ui/skeleton";


export type Wallet = {
  id: string;
  name: string;
  address: string;
  balance: number;
  network: string;
  type: 'evm' | 'solana';
  encryptedSecret: {
    ciphertext: string;
    iv: string;
  }
};

export type Transaction = {
    type: "Sent" | "Received";
    amount: string;
    token: string;
    counterparty: string;
    status: "Confirmed" | "Pending" | "Failed";
    hash: string;
}

// This is a placeholder. In a real app, you would have a more robust system.
const RPC_URLS: { [key: string]: string } = {
    ethereum: "https://rpc.ankr.com/eth",
    polygon: "https://rpc.ankr.com/polygon",
    base: "https://rpc.ankr.com/base",
    bnb: "https://rpc.ankr.com/bsc",
    avalanche: "https://rpc.ankr.com/avalanche",
    solana: "https://api.mainnet-beta.solana.com",
};

export default function Home() {
  const [netOpen, setNetOpen] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [activeWallet, setActiveWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTxs, setLoadingTxs] = useState(false);

  const [sendOpen, setSendOpen] = useState(false);
  const [receiveOpen, setReceiveOpen] = useState(false);


  useEffect(() => {
    // This effect runs only on the client
    const storedWallets = JSON.parse(localStorage.getItem("wallets") || "[]");
    const activeId = localStorage.getItem("activeWalletId");
    
    if (storedWallets.length > 0) {
      const active = storedWallets.find((w: Wallet) => w.id === activeId) || storedWallets[0];
      setWallets(storedWallets);
      setActiveWallet(active);
    }
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
        if (!activeWallet) return;

        setLoadingTxs(true);
        setTransactions([]);

        try {
            let history: Transaction[] = [];
            if (activeWallet.type === 'evm') {
                history = await evm.getHistory(activeWallet.network, activeWallet.address);
            } else {
                const rpcUrl = RPC_URLS.solana;
                history = await sol.getHistory(rpcUrl, activeWallet.address);
            }
            
            setTransactions(history);
        } catch (error) {
            console.error("Failed to fetch transaction history:", error);
            // Optionally, show a toast to the user
        } finally {
            setLoadingTxs(false);
        }
    };

    fetchHistory();
  }, [activeWallet]);


  const networks = [
    { name: "Ethereum", token: "ETH", chainId: 1, status: "Connected" },
    { name: "Polygon", token: "MATIC", chainId: 137, status: "Connected" },
    { name: "Solana", token: "SOL", status: "Healthy" },
  ];
  const [current, setCurrent] = useState(networks[0]);
  
  const hasWallets = wallets.length > 0;

  const handleOpenSend = (wallet: Wallet) => {
    setActiveWallet(wallet);
    setSendOpen(true);
  }

  const handleOpenReceive = (wallet: Wallet) => {
    setActiveWallet(wallet);
    setReceiveOpen(true);
  }


  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center justify-between">
        <NetworkPill current={current} onOpen={() => setNetOpen(true)} />
        <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Add Wallet">
                  <PlusCircle className="h-6 w-6"/>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem asChild>
                  <Link href="/create-wallet">Create new wallet</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/add-wallet">Import wallet</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Avatar>
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
        </div>
      </header>

      {hasWallets ? (
        <>
            <section className="space-y-4">
                {wallets.map((w) => (
                  <WalletCard 
                    key={w.id} 
                    {...w}
                    onSend={() => handleOpenSend(w)}
                    onReceive={() => handleOpenReceive(w)}
                  />
                ))}
            </section>

            <section>
                <h2 className="mb-2 text-lg font-headline">Recent activity</h2>
                <div className="flex flex-col">
                    {loadingTxs ? (
                        <div className="space-y-3">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    ) : transactions.length > 0 ? (
                        transactions.map((t) => <TxItem key={t.hash} tx={t} />)
                    ) : (
                       <p className="text-sm text-muted-foreground text-center py-4">No transactions found.</p>
                    )}
                </div>
            </section>
        </>
      ) : (
        <div className="text-center py-20">
            <h2 className="text-xl font-headline mb-2">No wallets yet</h2>
            <p className="text-muted-foreground mb-4">Add or create a wallet to get started.</p>
            <div className="flex justify-center gap-4">
              <Button asChild className="font-headline">
                  <Link href="/create-wallet">Create wallet</Link>
              </Button>
              <Button asChild variant="secondary" className="font-headline">
                <Link href="/add-wallet">Import wallet</Link>
              </Button>
            </div>
        </div>
      )}


      <NetworkModal
        open={netOpen}
        networks={networks}
        onSelect={(n) => { setCurrent(n); setNetOpen(false); }}
        onClose={() => setNetOpen(false)}
      />

      {activeWallet && (
        <>
          <SendModal 
            open={sendOpen}
            onClose={() => setSendOpen(false)}
            wallet={activeWallet}
          />
          <ReceiveModal
            open={receiveOpen}
            onClose={() => setReceiveOpen(false)}
            address={activeWallet.address}
          />
        </>
      )}
    </div>
  );
}
