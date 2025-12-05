"use client";

import { Button } from "@/components/ui/button";

export function NetworkPill({ current, onOpen }: { current: { name: string }, onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="rounded-full border border-input px-3 py-1 text-sm font-headline">
      {current.name} · Connected ▼
    </button>
  );
}

export function NetworkModal({ open, networks, onSelect, onClose }: { open: boolean, networks: any[], onSelect: (n: any) => void, onClose: () => void }) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      <div className="w-full sm:w-[480px] rounded-t-2xl sm:rounded-2xl bg-background p-4 font-body">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-headline">Select network</h2>
          <button onClick={onClose} className="text-sm">Close</button>
        </div>
        <ul className="mt-2 divide-y divide-border">
          {networks.map((n) => (
            <li key={n.chainId ?? n.name} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium font-headline">{n.name} <span className="text-xs text-muted-foreground">{n.token}</span></p>
                <p className="text-xs text-muted-foreground">Chain ID: {n.chainId ?? "—"} · {n.status}</p>
              </div>
              <Button variant="ghost" onClick={() => onSelect(n)}>Switch</Button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <Button variant="ghost">Manage RPC endpoints</Button>
          <Button>Add custom network</Button>
        </div>
      </div>
    </div>
  );
}
