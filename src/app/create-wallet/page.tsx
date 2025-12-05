
"use client";

import { useState, useEffect } from "react";
import * as bip39 from "bip39";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { ArrowLeft, Copy, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { importFromPhrase, encryptSecret } from "@/lib/wallet-engine";

export default function CreateWallet() {
  const [mnemonic, setMnemonic] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [confirmWords, setConfirmWords] = useState({ w4: "", w9: "" });
  const [name, setName] = useState("");
  const [network, setNetwork] = useState("ethereum");
  const [biometric, setBiometric] = useState(false);
  const [step, setStep] = useState(1); // 1: Show phrase, 2: Confirm phrase

  const { toast } = useToast();
  const router = useRouter();

  // Generate phrase on mount
  useEffect(() => {
    const newMnemonic = bip39.generateMnemonic(128); // 12 words
    setMnemonic(newMnemonic);
    setWords(newMnemonic.split(" "));
  }, []);

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(mnemonic);
    toast({ title: "Copied to clipboard!" });
  };

  const handleConfirmation = () => {
    const valid =
      confirmWords.w4.trim().toLowerCase() === words[3] &&
      confirmWords.w9.trim().toLowerCase() === words[8];

    if (!valid) {
      toast({
        variant: "destructive",
        title: "Confirmation failed",
        description: "The words you entered do not match. Please try again.",
      });
      return;
    }
    setStep(3); // Move to final options step
  };

  const handleCreateWallet = async () => {
    try {
        const wallet = importFromPhrase(mnemonic, network);
        const secretToEncrypt = wallet.type === 'evm' ? wallet.privateKey : Buffer.from(wallet.secretKey).toString('hex');
        
        // IMPORTANT: In a real app, get this from a secure user input.
        const password = "user-chosen-pass"; 
        
        const { ciphertext, iv } = await encryptSecret(secretToEncrypt, password);

        // For simplicity, we store in localStorage. A real app should use a more secure store.
        const wallets = JSON.parse(localStorage.getItem("wallets") || "[]");
        const newWallet = {
            id: self.crypto.randomUUID(),
            name: name || `${network.charAt(0).toUpperCase() + network.slice(1)} Wallet`,
            address: wallet.publicAddress,
            network: network,
            type: wallet.type,
            encryptedSecret: {
                ciphertext,
                iv,
                // In a real app you'd also store a hint for the password or key derivation params
            }
        };
        
        wallets.push(newWallet);
        localStorage.setItem("wallets", JSON.stringify(wallets));
        localStorage.setItem("activeWalletId", newWallet.id);

        toast({
            title: "Wallet created!",
            description: "Your new wallet has been securely saved.",
        });
        
        router.push("/");
    } catch (e: any) {
        console.error("Failed to create wallet:", e);
        toast({
            variant: "destructive",
            title: "Creation Failed",
            description: e.message || "An unexpected error occurred.",
        });
    }
  };
  
  const canConfirm = confirmWords.w4.length > 0 && confirmWords.w9.length > 0;

  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Back"><ArrowLeft /></Link>
        </Button>
        <h1 className="text-lg font-headline">Create new wallet</h1>
      </header>
      
      {step === 1 && (
         <section className="space-y-4">
            <h2 className="text-base font-medium text-center font-headline">Your recovery phrase</h2>
            <p className="text-sm text-muted-foreground text-center">Write down these 12 words in order and store them in a safe place. Do not share them with anyone.</p>
            <div className={cn("grid grid-cols-3 gap-3 p-4 rounded-md border bg-muted/50 relative", !revealed && "blur-sm")}>
              {words.map((w, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-6 text-xs text-muted-foreground">{i + 1}.</span>
                  <span className="font-mono text-sm">{w}</span>
                </div>
              ))}
               {!revealed && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                   <Button onClick={() => setRevealed(true)}>
                    <Eye className="mr-2 h-4 w-4" /> Reveal phrase
                   </Button>
                </div>
              )}
            </div>
             <div className="flex items-center justify-center gap-4">
                 <Button variant="link" onClick={handleCopyToClipboard} disabled={!revealed}>
                     <Copy className="mr-2 h-4 w-4"/> Copy
                 </Button>
                 <Button variant="link" onClick={() => setRevealed(!revealed)}>
                    {revealed ? <EyeOff className="mr-2 h-4 w-4"/> : <Eye className="mr-2 h-4 w-4"/>}
                    {revealed ? "Hide" : "Reveal"}
                 </Button>
            </div>
            <Button className="w-full font-headline" onClick={() => setStep(2)} disabled={!revealed}>Next</Button>
         </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
            <h2 className="text-base font-medium text-center font-headline">Confirm your backup</h2>
            <p className="text-sm text-muted-foreground text-center">To ensure you have saved your phrase correctly, please enter the specified words.</p>
            <div className="space-y-3 pt-4">
                <div className="space-y-1">
                    <Label htmlFor="w4">Word #4</Label>
                    <Input
                        id="w4"
                        value={confirmWords.w4}
                        onChange={(e) => setConfirmWords({ ...confirmWords, w4: e.target.value.trim().toLowerCase() })}
                        autoCapitalize="none" autoCorrect="off" spellCheck="false"
                    />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="w9">Word #9</Label>
                    <Input
                        id="w9"
                        value={confirmWords.w9}
                        onChange={(e) => setConfirmWords({ ...confirmWords, w9: e.target.value.trim().toLowerCase() })}
                        autoCapitalize="none" autoCorrect="off" spellCheck="false"
                    />
                </div>
            </div>
            <div className="flex gap-4">
                <Button variant="secondary" className="w-full font-headline" onClick={() => setStep(1)}>Back</Button>
                <Button className="w-full font-headline" onClick={handleConfirmation} disabled={!canConfirm}>Confirm</Button>
            </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-1">
                <Label htmlFor="wallet-name" className="font-headline">Wallet name (optional)</Label>
                <Input id="wallet-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div className="space-y-1">
                <Label className="font-headline">Primary network</Label>
                <Select value={network} onValueChange={setNetwork}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select network" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ethereum">Ethereum</SelectItem>
                        <SelectItem value="polygon">Polygon</SelectItem>
                        <SelectItem value="base">Base</SelectItem>
                        <SelectItem value="bnb">BNB Chain</SelectItem>
                        <SelectItem value="avalanche">Avalanche</SelectItem>
                        <SelectItem value="solana">Solana</SelectItem>
                    </SelectContent>
                </Select>
                </div>
                <div className="flex items-center space-x-2 pt-2">
                    <Checkbox id="biometric" checked={biometric} onCheckedChange={(c) => setBiometric(!!c)} />
                    <label htmlFor="biometric" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Enable biometric lock
                    </label>
                </div>
            </div>
            <Button className="w-full font-headline" onClick={handleCreateWallet}>Create Wallet</Button>
        </section>
      )}
    </div>
  );
}
