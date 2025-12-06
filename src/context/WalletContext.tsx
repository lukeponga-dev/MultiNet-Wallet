
"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { Wallet } from "@/lib/types";
import { useToast } from '@/hooks/use-toast';

type Transaction = {
  hash: string;
  from: string;
  to: string;
  amount: number;
  status: 'Confirmed' | 'Pending' | 'Failed';
  date: string;
  token: string;
};

export type Network = {
    name: string;
    token: string;
    chainId?: number;
    status: "Connected" | "Healthy";
    networkKey: "ethereum" | "polygon" | "base" | "bnb" | "avalanche" | "solana";
};


type WalletContextType = {
  wallets: Wallet[];
  activeWallet: Wallet | null;
  transactions: Transaction[];
  addWallet: (wallet: Wallet) => void;
  removeWallet: (walletId: string) => void;
  setTransactions: (txs: Transaction[]) => void;
  setActiveWallet: (walletId: string | null) => void;
  networks: Network[];
  activeNetwork: Network;
  setActiveNetwork: (network: Network) => void;
  isClient: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const supportedNetworks: Network[] = [
    { name: "Ethereum", token: "ETH", chainId: 1, status: "Connected", networkKey: "ethereum" },
    { name: "Polygon", token: "MATIC", chainId: 137, status: "Connected", networkKey: "polygon" },
    { name: "Solana", token: "SOL", status: "Healthy", networkKey: "solana" },
    { name: "Base", token: "ETH", chainId: 8453, status: "Connected", networkKey: "base"},
    { name: "BNB Smart Chain", token: "BNB", chainId: 56, status: "Connected", networkKey: "bnb"},
    { name: "Avalanche", token: "AVAX", chainId: 43114, status: "Connected", networkKey: "avalanche"},
];

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [activeNetwork, setActiveNetwork] = useState<Network>(supportedNetworks[0]);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const savedWallets = localStorage.getItem('wallets');
    const parsedWallets = savedWallets ? JSON.parse(savedWallets) : [];
    setWallets(parsedWallets);

    const savedId = localStorage.getItem('activeWalletId');
    if (savedId && parsedWallets.some((w: Wallet) => w.id === savedId)) {
      setActiveWalletId(savedId);
    } else if (parsedWallets.length > 0) {
      setActiveWalletId(parsedWallets[0].id);
    }
  }, []);

  const activeWallet = wallets.find(w => w.id === activeWalletId) || (wallets.length > 0 ? wallets[0] : null);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('wallets', JSON.stringify(wallets));
      if (wallets.length === 0) {
          localStorage.removeItem('activeWalletId');
          setActiveWalletId(null);
      } else if (!activeWalletId && wallets.length > 0) {
          // If there's no active wallet but there are wallets, set the first one as active.
          const newActiveId = wallets[0].id;
          setActiveWalletId(newActiveId);
          localStorage.setItem('activeWalletId', newActiveId);
      } else if (activeWalletId && !wallets.some(w => w.id === activeWalletId)) {
          // If the active wallet was removed, set a new one
          const newActiveId = wallets.length > 0 ? wallets[0].id : null;
          setActiveWalletId(newActiveId);
          if (newActiveId) {
            localStorage.setItem('activeWalletId', newActiveId);
          } else {
            localStorage.removeItem('activeWalletId');
          }
      }
    }
  }, [wallets, activeWalletId, isClient]);
  
  useEffect(() => {
    if (isClient) {
      if (activeWalletId) {
          localStorage.setItem('activeWalletId', activeWalletId);
      } else {
          localStorage.removeItem('activeWalletId');
      }
    }
  }, [activeWalletId, isClient]);
  
  // When active wallet changes, switch active network if needed
  useEffect(() => {
    if (activeWallet) {
        const walletNetworkInfo = supportedNetworks.find(n => n.networkKey === activeWallet.network);
        if (activeWallet.type === 'solana' && activeNetwork.networkKey !== 'solana') {
            const solanaNetwork = supportedNetworks.find(n => n.networkKey === 'solana');
            if(solanaNetwork) setActiveNetwork(solanaNetwork);
        } else if (activeWallet.type === 'evm' && walletNetworkInfo && activeNetwork.networkKey !== walletNetworkInfo.networkKey) {
            setActiveNetwork(walletNetworkInfo);
        }
    }
  }, [activeWallet, activeNetwork.networkKey]);


  const addWallet = (wallet: Wallet) => {
    setWallets(prev => {
        const newWallets = [...prev, wallet];
        if (newWallets.length === 1 || !activeWalletId) {
            setActiveWalletId(wallet.id);
        }
        return newWallets;
    });
  };

  const removeWallet = (walletIdToRemove: string) => {
    const walletToRemove = wallets.find(w => w.id === walletIdToRemove);
    if (!walletToRemove) return;

    setWallets(prevWallets => prevWallets.filter(w => w.id !== walletIdToRemove));
    toast({
        title: "Wallet Removed",
        description: `The wallet "${walletToRemove.name}" has been removed.`,
    })
  };

  const handleSetActiveWallet = (walletId: string | null) => {
    setActiveWalletId(walletId);
    setTransactions([]); 
  }

  const handleSetActiveNetwork = (network: Network) => {
    if (activeWallet?.type === 'evm') {
      setActiveNetwork(network);
      setTransactions([]); // Clear history on network change
    }
  }

  return (
    <WalletContext.Provider value={{ 
        wallets, 
        activeWallet, 
        transactions, 
        addWallet,
        removeWallet,
        setTransactions, 
        setActiveWallet: handleSetActiveWallet,
        networks: supportedNetworks,
        activeNetwork,
        setActiveNetwork: handleSetActiveNetwork,
        isClient
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  const { activeWallet, ...rest } = ctx;
  
  // Memoize the activeNetwork object to prevent re-renders
  const activeNetworkWithAddress = useMemo(() => ({
      ...ctx.activeNetwork,
      address: activeWallet?.address || ''
  }), [ctx.activeNetwork, activeWallet]);


  return { ...rest, activeWallet, activeNetwork: activeNetworkWithAddress };
}
