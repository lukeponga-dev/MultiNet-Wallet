
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { Network } from "@/context/WalletContext";

type AddNetworkFormProps = {
    onSave: (network: Omit<Network, 'status' | 'isCustom' | 'networkKey' | 'lastChecked'>) => void;
    onCancel: () => void;
}

export function AddNetworkForm({ onSave, onCancel }: AddNetworkFormProps) {
    const [name, setName] = useState("");
    const [rpcUrl, setRpcUrl] = useState("");
    const [chainId, setChainId] = useState("");
    const [token, setToken] = useState("");
    const { toast } = useToast();

    const handleSave = () => {
        if (!name || !rpcUrl || !chainId || !token) {
            toast({
                variant: 'error',
                title: "Missing Fields",
                description: "Please fill out all required fields.",
            });
            return;
        }

        const newNetwork = {
            name,
            rpcUrl,
            chainId: parseInt(chainId, 10),
            token,
        };

        onSave(newNetwork);
    };

    return (
        <>
            <DialogHeader className="p-6 pb-4">
                <DialogTitle className="font-headline text-lg">Add a network</DialogTitle>
            </DialogHeader>
            <div className="px-6 space-y-4">
                <div className="space-y-1">
                    <Label htmlFor="net-name">Network name</Label>
                    <Input id="net-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. My Testnet" />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="net-rpc">RPC URL</Label>
                    <Input id="net-rpc" value={rpcUrl} onChange={e => setRpcUrl(e.target.value)} placeholder="https://" />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="net-chain">Chain ID</Label>
                    <Input id="net-chain" type="number" value={chainId} onChange={e => setChainId(e.target.value)} placeholder="e.g. 123" />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="net-token">Currency symbol</Label>
                    <Input id="net-token" value={token} onChange={e => setToken(e.target.value)} placeholder="e.g. ETH" />
                </div>
            </div>
            <DialogFooter className="p-6 pt-4 flex gap-2">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSave}>Save</Button>
            </DialogFooter>
        </>
    )
}
