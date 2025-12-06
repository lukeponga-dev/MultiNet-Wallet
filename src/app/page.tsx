
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { WalletCard } from "@/components/dashboard/wallet-card";
import { NetworkPill, NetworkModal } from "@/components/network-selector";
import { TxItem } from "@/components/dashboard/transaction-history-item";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PlusCircle, Wallet as WalletIcon, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useWallet } from "@/context/WalletContext";
import { evm, sol } from "@/lib/wallet-engine";
import { Skeleton } from "@/components/ui/skeleton";
import { DarkModeToggle } from "@/components/dashboard/dark-mode-toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SendForm } from "@/components/dashboard/send-form";
import { ReceiveView } from "@/components/dashboard/receive-view";
import { RemoveWalletDialog } from "@/components/dashboard/remove-wallet-dialog";
import { Identicon } from "@/components/dashboard/identicon";


export default function Home() {
  const [netOpen, setNetOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const { 
    wallets, 
    activeWallet, 
    setActiveWallet, 
    removeWallet,
    transactions, 
    setTransactions,
    networks,
    activeNetwork,
    setActiveNetwork
  } = useWallet();
  
  useEffect(() => {
    async function fetchHistory() {
      if (!activeWallet) {
          setHistoryLoading(false);
          setTransactions([]);
          return;
      };
      setHistoryLoading(true);
      try {
        let history;
        if (activeWallet.type === 'evm') {
          history = await evm.getHistory(activeWallet.address, activeNetwork.networkKey);
        } else {
          history = await sol.getHistory(activeWallet.address);
        }
        setTransactions(history || []);
      } catch (error) {
        console.error("Failed to fetch transaction history:", error);
        setTransactions([]);
      } finally {
        setHistoryLoading(false);
      }
    }
    if (isClient) {
      fetchHistory();
    }
  }, [activeWallet, activeNetwork, setTransactions, isClient]);

  const hasWallets = wallets.length > 0;
  const otherWallets = wallets.filter(w => w.id !== activeWallet?.id);
  
  const handleRemoveWallet = () => {
    if (activeWallet) {
        removeWallet(activeWallet.id);
    }
    setShowRemoveDialog(false);
  };

  if (!isClient) {
    return (
        <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
            <header className="flex items-center justify-between">
                <Skeleton className="h-8 w-28 rounded-full" />
                <div className="flex items-center gap-2">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-10 w-10 rounded-full" />
                </div>
            </header>
            <section className="space-y-4">
                <Skeleton className="h-40 w-full" />
            </section>
             <section className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-32 w-full" />
            </section>
        </div>
    );
  }

  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center justify-between">
        <NetworkPill current={activeNetwork} onOpen={() => setNetOpen(true)} disabled={activeWallet?.type === 'solana'} />
        <div className="flex items-center gap-2">
            <DarkModeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu">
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
                 {otherWallets.length > 0 && (
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <WalletIcon className="mr-2 h-4 w-4" />
                            Switch Wallet
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                            {otherWallets.map(w => (
                                <DropdownMenuItem key={w.id} onClick={() => setActiveWallet(w.id)}>
                                    {w.name}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                    </DropdownMenuSub>
                )}
                 {hasWallets && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setShowRemoveDialog(true)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove Wallet
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Avatar>
              <AvatarFallback>
                {activeWallet && <Identicon address={activeWallet.address} />}
              </AvatarFallback>
            </Avatar>
        </div>
      </header>

      {hasWallets && activeWallet ? (
        <>
            <section className="space-y-4">
                <WalletCard wallet={activeWallet} />
            </section>

            <Tabs defaultValue="send">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="send">Send</TabsTrigger>
                <TabsTrigger value="receive">Receive</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              <TabsContent value="send">
                <SendForm wallet={activeWallet} />
              </TabsContent>
              <TabsContent value="receive">
                <ReceiveView address={activeWallet.address} />
              </TabsContent>
              <TabsContent value="history">
                 <div className="flex flex-col mt-4">
                  {historyLoading ? (
                    <div className="space-y-3">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ) : transactions.length > 0 ? (
                    transactions.map((t) => <TxItem key={t.hash} tx={t} selfAddress={activeWallet.address} />)
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No transactions yet.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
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
        networks={networks.filter(n => n.networkKey !== 'solana')}
        onSelect={(n) => { setActiveNetwork(n); setNetOpen(false); }}
        onClose={() => setNetOpen(false)}
      />
      
      <RemoveWalletDialog
        open={showRemoveDialog}
        onClose={() => setShowRemoveDialog(false)}
        onConfirm={handleRemoveWallet}
        walletName={activeWallet?.name || ""}
      />
    </div>
  );
}
