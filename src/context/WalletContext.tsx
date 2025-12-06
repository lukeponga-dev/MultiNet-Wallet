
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
    chainId: number;
    status: "Connected" | "Healthy" | "Unknown";
    networkKey: string; // "ethereum", "polygon", etc. or a custom identifier
    rpcUrl: string;
    explorerUrl?: string;
    isCustom?: boolean;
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
  addNetwork: (network: Omit<Network, 'status'>) => void;
  isClient: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const defaultNetworks: Omit<Network, 'status'>[] = [
    { name: "Ethereum", token: "ETH", chainId: 1, networkKey: "ethereum", rpcUrl: "https://eth-mainnet.public.blastapi.io", explorerUrl: "https://etherscan.io" },
    { name: "Polygon", token: "MATIC", chainId: 137, networkKey: "polygon", rpcUrl: "https://polygon-mainnet.public.blastapi.io", explorerUrl: "https://polygonscan.com" },
    { name: "Solana", token: "SOL", chainId: -1, networkKey: "solana", rpcUrl: "https://api.mainnet-beta.solana.com", explorerUrl: "https://solscan.io" },
    { name: "Base", token: "ETH", chainId: 8453, networkKey: "base", rpcUrl: "https://base-mainnet.public.blastapi.io", explorerUrl: "https://basescan.org" },
    { name: "BNB Smart Chain", token: "BNB", chainId: 56, networkKey: "bnb", rpcUrl: "https://bsc-mainnet.public.blastapi.io", explorerUrl: "https://bscscan.com" },
    { name: "Avalanche", token: "AVAX", chainId: 43114, networkKey: "avalanche", rpcUrl: "https://ava-mainnet.public.blastapi.io", explorerUrl: "https://snowtrace.io" },
];

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  
  const [networks, setNetworks] = useState<Network[]>(() => defaultNetworks.map(n => ({...n, status: 'Unknown'})));
  const [activeNetwork, setActiveNetworkInternal] = useState<Network>(() => networks.find(n => n.networkKey === 'ethereum') || {...defaultNetworks[0], status: 'Unknown'});

  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    // Wallets
    const savedWallets = localStorage.getItem('wallets');
    const parsedWallets = savedWallets ? JSON.parse(savedWallets) : [];
    setWallets(parsedWallets);

    // Active Wallet
    const savedId = localStorage.getItem('activeWalletId');
    if (savedId && parsedWallets.some((w: Wallet) => w.id === savedId)) {
      setActiveWalletId(savedId);
    } else if (parsedWallets.length > 0) {
      setActiveWalletId(parsedWallets[0].id);
    }
    
    // Custom Networks
    const savedNetworks = localStorage.getItem('customNetworks');
    const customNetworks = savedNetworks ? JSON.parse(savedNetworks) : [];
    const allNetworks = [...defaultNetworks.map(n => ({...n, status: 'Unknown'})), ...customNetworks];
    setNetworks(allNetworks);
    
    // Active Network
    const savedActiveNetworkKey = localStorage.getItem('activeNetworkKey');
    const savedActiveNetwork = allNetworks.find(n => n.networkKey === savedActiveNetworkKey);
    if (savedActiveNetwork) {
        setActiveNetworkInternal(savedActiveNetwork);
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
          const newActiveId = wallets[0].id;
          setActiveWalletId(newActiveId);
          localStorage.setItem('activeWalletId', newActiveId);
      } else if (activeWalletId && !wallets.some(w => w.id === activeWalletId)) {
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
        const solanaNetwork = networks.find(n => n.networkKey === 'solana');
        if (activeWallet.type === 'solana' && activeNetwork.networkKey !== 'solana' && solanaNetwork) {
            setActiveNetworkInternal(solanaNetwork);
        } else if (activeWallet.type === 'evm') {
            const walletNetwork = networks.find(n => n.networkKey === activeWallet.network);
            if(walletNetwork && activeNetwork.networkKey !== walletNetwork.networkKey) {
                // This case is less common now that active network is persisted.
                // It handles syncing if localStorage gets out of sync.
                setActiveNetworkInternal(walletNetwork);
            }
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeWallet]);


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

  const addNetwork = (network: Omit<Network, 'status'>) => {
    const newNetwork: Network = { ...network, status: 'Unknown', isCustom: true };
    setNetworks(prev => {
        const updatedNetworks = [...prev, newNetwork];
        const customNetworks = updatedNetworks.filter(n => n.isCustom);
        if (isClient) {
            localStorage.setItem('customNetworks', JSON.stringify(customNetworks));
        }
        return updatedNetworks;
    });
    toast({
        variant: "success",
        title: "Network Added",
        description: `Successfully added ${network.name}.`,
    });
  }

  const handleSetActiveWallet = (walletId: string | null) => {
    setActiveWalletId(walletId);
    setTransactions([]); 
  }

  const handleSetActiveNetwork = (network: Network) => {
    if (activeWallet?.type === 'solana') {
        toast({
            variant: 'warning',
            title: "Network Switching Disabled",
            description: "You cannot switch networks for a Solana wallet.",
        });
        return;
    }
    setActiveNetworkInternal(network);
    setTransactions([]); // Clear history on network change
    if(isClient) {
        localStorage.setItem('activeNetworkKey', network.networkKey);
    }
    toast({
        title: "Network Switched",
        description: `Active network is now ${network.name}.`
    });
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
        networks,
        activeNetwork,
        setActiveNetwork: handleSetActiveNetwork,
        addNetwork,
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
