
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Network, useWallet } from "@/context/WalletContext";
import { AddNetworkForm } from "./add-network-form";

export function NetworkPill({ current, onOpen, disabled = false }: { current: Network, onOpen: () => void, disabled?: boolean }) {
  return (
    <button onClick={onOpen} disabled={disabled} className="rounded-full border border-input bg-background hover:bg-accent hover:text-accent-foreground px-3 py-1 text-sm font-headline flex items-center gap-2 transition-colors disabled:opacity-50 disabled:pointer-events-none">
      <span className="h-2 w-2 rounded-full bg-green-500"></span>
      {current.name}
      {!disabled && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="m6 9 6 6 6-6"/></svg>}
    </button>
  );
}

export function NetworkModal({ open, onSelect, onClose }: { open: boolean, onSelect: (n: Network) => void, onClose: () => void }) {
  const [view, setView] = useState('list'); // 'list' or 'add'
  const { networks, addNetwork } = useWallet();

  const handleAddNetwork = (network: Omit<Network, 'status' | 'isCustom' | 'networkKey'>) => {
    addNetwork({ ...network, networkKey: `custom-${network.chainId}`, isCustom: true });
    setView('list'); // Switch back to list view after adding
  };
  
  const handleClose = () => {
    setView('list');
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px] p-0">
        {view === 'list' && (
          <>
            <DialogHeader className="p-6 pb-4">
              <DialogTitle className="font-headline text-lg">Select network</DialogTitle>
            </DialogHeader>
            <ul className="divide-y divide-border px-2 max-h-[60vh] overflow-y-auto">
              {networks.map((n) => (
                <li key={n.chainId ?? n.name} className="flex items-center justify-between py-3 px-4">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    <div>
                        <p className="font-medium font-headline">{n.name} <span className="text-xs text-muted-foreground">{n.token}</span></p>
                        <p className="text-xs text-muted-foreground">Chain ID: {n.chainId > 0 ? n.chainId : "—"} · Status: {n.status}</p>
                    </div>
                  </div>
                  <Button variant="ghost" onClick={() => onSelect(n)}>Switch</Button>
                </li>
              ))}
            </ul>
            <DialogFooter className="flex gap-2 p-6 pt-4 bg-muted/50 rounded-b-lg">
              <Button variant="outline">Manage RPC endpoints</Button>
              <Button onClick={() => setView('add')}>Add custom network</Button>
            </DialogFooter>
          </>
        )}
        {view === 'add' && (
           <AddNetworkForm onSave={handleAddNetwork} onCancel={() => setView('list')} />
        )}
      </DialogContent>
    </Dialog>
  );
}
