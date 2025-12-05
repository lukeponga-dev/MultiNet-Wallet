
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Wallet } from "@/lib/types";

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
    networkKey: "sepolia" | "amoy" | "base_sepolia" | "bnb_testnet" | "fuji" | "solana";
};


type WalletContextType = {
  wallets: Wallet[];
  activeWallet: Wallet | null;
  transactions: Transaction[];
  addWallet: (wallet: Wallet) => void;
  setTransactions: (txs: Transaction[]) => void;
  setActiveWallet: (walletId: string | null) => void;
  networks: Network[];
  activeNetwork: Network;
  setActiveNetwork: (network: Network) => void;
  isClient: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const supportedNetworks: Network[] = [
    { name: "Sepolia", token: "ETH", chainId: 11155111, status: "Connected", networkKey: "sepolia" },
    { name: "Amoy", token: "MATIC", chainId: 80002, status: "Connected", networkKey: "amoy" },
    { name: "Solana Devnet", token: "SOL", status: "Healthy", networkKey: "solana" },
    { name: "Base Sepolia", token: "ETH", chainId: 84532, status: "Connected", networkKey: "base_sepolia"},
    { name: "BNB Testnet", token: "BNB", chainId: 97, status: "Connected", networkKey: "bnb_testnet"},
    { name: "Fuji", token: "AVAX", chainId: 43113, status: "Connected", networkKey: "fuji"},
];

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [activeNetwork, setActiveNetwork] = useState<Network>(supportedNetworks[0]);

  useEffect(() => {
    setIsClient(true);
    const savedWallets = localStorage.getItem('wallets');
    const parsedWallets = savedWallets ? JSON.parse(savedWallets) : [];
    setWallets(parsedWallets);

    const savedId = localStorage.getItem('activeWalletId');
    if (savedId) {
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
          setActiveWalletId(wallets[0].id);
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
        const walletNetwork = supportedNetworks.find(n => n.networkKey === activeWallet.network);
        if (activeWallet.type === 'solana' && activeNetwork.networkKey !== 'solana') {
            const solanaNetwork = supportedNetworks.find(n => n.networkKey === 'solana');
            if(solanaNetwork) setActiveNetwork(solanaNetwork);
        } else if (activeWallet.type === 'evm' && walletNetwork && activeNetwork.networkKey !== walletNetwork.networkKey) {
            setActiveNetwork(walletNetwork);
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
  return ctx;
}
