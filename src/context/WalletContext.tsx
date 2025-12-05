
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Wallet } from "@/lib/types"; // Assuming types are in a central place

type Transaction = {
  hash: string;
  from: string;
  to: string;
  amount: number;
  status: 'Confirmed' | 'Pending' | 'Failed';
  date: string;
  token: string;
  type: string;
  counterparty: string;
};

type WalletContextType = {
  wallets: Wallet[];
  activeWallet: Wallet | null;
  transactions: Transaction[];
  addWallet: (wallet: Wallet) => void;
  setTransactions: (txs: Transaction[]) => void;
  setActiveWallet: (walletId: string | null) => void;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallets, setWallets] = useState<Wallet[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('wallets');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const [activeWalletId, setActiveWalletId] = useState<string | null>(() => {
     if (typeof window !== 'undefined') {
      return localStorage.getItem('activeWalletId');
    }
    return null;
  });

  const activeWallet = wallets.find(w => w.id === activeWalletId) || null;

  useEffect(() => {
    localStorage.setItem('wallets', JSON.stringify(wallets));
  }, [wallets]);
  
  useEffect(() => {
    if (activeWalletId) {
        localStorage.setItem('activeWalletId', activeWalletId);
    } else {
        localStorage.removeItem('activeWalletId');
    }
  }, [activeWalletId]);

  const addWallet = (wallet: Wallet) => {
    setWallets(prev => {
        const newWallets = [...prev, wallet];
        if (newWallets.length === 1) {
            setActiveWalletId(wallet.id);
        }
        return newWallets;
    });
  };

  const handleSetActiveWallet = (walletId: string | null) => {
    setActiveWalletId(walletId);
    setTransactions([]); // Clear transactions when switching wallet
  }

  return (
    <WalletContext.Provider value={{ wallets, activeWallet, transactions, addWallet, setTransactions, setActiveWallet: handleSetActiveWallet }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
