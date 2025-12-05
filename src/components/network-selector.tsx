
"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Network } from "@/context/WalletContext";

export function NetworkPill({ current, onOpen, disabled = false }: { current: Network, onOpen: () => void, disabled?: boolean }) {
  return (
    <button onClick={onOpen} disabled={disabled} className="rounded-full border border-input bg-background hover:bg-accent hover:text-accent-foreground px-3 py-1 text-sm font-headline flex items-center gap-2 transition-colors disabled:opacity-50 disabled:pointer-events-none">
      <span className="h-2 w-2 rounded-full bg-green-500"></span>
      {current.name}
      {!disabled && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="m6 9 6 6 6-6"/></svg>}
    </button>
  );
}

export function NetworkModal({ open, networks, onSelect, onClose }: { open: boolean, networks: Network[], onSelect: (n: Network) => void, onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="font-headline text-lg">Select network</DialogTitle>
        </DialogHeader>
        <ul className="divide-y divide-border px-6">
          {networks.map((n) => (
            <li key={n.chainId ?? n.name} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                <div>
                    <p className="font-medium font-headline">{n.name} <span className="text-xs text-muted-foreground">{n.token}</span></p>
                    <p className="text-xs text-muted-foreground">Chain ID: {n.chainId ?? "—"} · {n.status}</p>
                </div>
              </div>
              <Button variant="ghost" onClick={() => onSelect(n)}>Switch</Button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2 p-6 pt-4 bg-muted/50 rounded-b-lg">
          <Button variant="ghost">Manage RPC endpoints</Button>
          <Button>Add custom network</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
