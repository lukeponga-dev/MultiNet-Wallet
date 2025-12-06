
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { evm, sol, decryptSecret } from "@/lib/wallet-engine";
import type { Wallet } from "@/lib/types";
import { useWallet } from "@/context/WalletContext";

export function SendModal({ open, onClose, wallet }: { open: boolean, onClose: () => void, wallet: Wallet }) {
    const [to, setTo] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const { activeNetwork } = useWallet();

    const handleSend = async () => {
        if (!to || !amount) {
            toast({ variant: "destructive", title: "Missing fields", description: "Please enter a recipient and amount." });
            return;
        }

        setLoading(true);
        try {
            // Pre-flight balance check
            let currentBalance;
            if (wallet.type === 'evm') {
                currentBalance = await evm.getBalance(wallet.address, activeNetwork.networkKey);
            } else {
                currentBalance = await sol.getBalance(wallet.address);
            }

            if (currentBalance < parseFloat(amount)) {
                toast({
                    variant: "destructive",
                    title: "Insufficient Funds",
                    description: `Your balance of ${currentBalance.toFixed(4)} ${activeNetwork.token} is not enough to send ${amount} ${activeNetwork.token}.`,
                });
                setLoading(false);
                return;
            }


            const password = "user-chosen-pass"; // IMPORTANT: In a real app, get this from a secure user input.
            const decryptedSecret = await decryptSecret(wallet.encryptedSecret.ciphertext, wallet.encryptedSecret.iv, password);
            
            let txHash;

            if (wallet.type === "evm") {
                const tx = await evm.send(decryptedSecret, to, amount, activeNetwork.networkKey);
                txHash = tx.hash;
            } else {
                const secretKey = Uint8Array.from(Buffer.from(decryptedSecret, 'hex'));
                txHash = await sol.send(secretKey, to, amount);
            }
            
            toast({
                title: "Transaction Submitted",
                description: `Hash: ${txHash.slice(0,10)}...`,
            });
            onClose();

        } catch (e: any) {
            console.error("Send failed:", e);
            let description = e.message || "An unknown error occurred.";
            if (e.code === 'INSUFFICIENT_FUNDS') {
                description = "You do not have enough funds to cover the transaction amount and network gas fees.";
            }
            toast({
                variant: "destructive",
                title: "Send Failed",
                description: description,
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

    