
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { evm, sol, decryptSecret } from "@/lib/wallet-engine";
import type { Wallet } from "@/app/page";

// This is a placeholder. In a real app, you would have a more robust system.
const RPC_URLS: { [key: string]: string } = {
    ethereum: "https://rpc.ankr.com/eth",
    polygon: "https://rpc.ankr.com/polygon",
    base: "https://rpc.ankr.com/base",
    bnb: "https://rpc.ankr.com/bsc",
    avalanche: "https://rpc.ankr.com/avalanche",
    solana: "https://api.mainnet-beta.solana.com",
};

export function SendModal({ open, onClose, wallet }: { open: boolean, onClose: () => void, wallet: Wallet }) {
    const [to, setTo] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    const handleSend = async () => {
        if (!to || !amount) {
            toast({ variant: "destructive", title: "Missing fields", description: "Please enter a recipient and amount." });
            return;
        }

        setLoading(true);
        try {
            // This is a simplified example. A real app needs to securely retrieve the decrypted private/secret key.
            const password = "user-chosen-pass";
            const decryptedSecret = await decryptSecret(wallet.encryptedSecret.ciphertext, wallet.encryptedSecret.iv, password);
            
            let txHash;

            if (wallet.type === "evm") {
                const rpcUrl = RPC_URLS[wallet.network] || RPC_URLS.ethereum;
                const tx = await evm.send(rpcUrl, decryptedSecret, to, amount);
                txHash = tx.hash;
            } else {
                const rpcUrl = RPC_URLS.solana;
                const secretKey = Uint8Array.from(Buffer.from(decryptedSecret, 'hex'));
                txHash = await sol.send(rpcUrl, secretKey, to, amount);
            }
            
            toast({
                title: "Transaction Submitted",
                description: `Hash: ${txHash.slice(0,10)}...`,
            });
            onClose();

        } catch (e: any) {
            console.error("Send failed:", e);
            toast({
                variant: "destructive",
                title: "Send Failed",
                description: e.message || "An unknown error occurred.",
            });
        } finally {
            setLoading(false);
            setTo("");
            setAmount("");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
          if (!isOpen) {
            setTo("");
            setAmount("");
            onClose();
          }
        }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">Send from {wallet.name}</DialogTitle>
                    <DialogDescription>
                        Enter the recipient's address and the amount to send. Double-check the address before proceeding.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="recipient-address">Recipient Address</Label>
                        <Input id="recipient-address" value={to} onChange={(e) => setTo(e.target.value)} placeholder={wallet.type === 'evm' ? '0x...' : 'Solana address...'} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="0.0" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSend} disabled={loading}>{loading ? "Sending..." : "Send"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

