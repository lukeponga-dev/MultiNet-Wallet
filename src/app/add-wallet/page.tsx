
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PhraseInput } from "@/components/add-wallet/phrase-input";
import { SecretField } from "@/components/add-wallet/secret-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { ArrowLeft, Clipboard } from "lucide-react";
import { useRouter } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { importFromPhrase, importFromPrivateKey, encryptSecret } from "@/lib/wallet-engine";
import { Wallet } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function AddWallet() {
  const [method, setMethod] = useState("phrase"); // "phrase" | "key"
  const [words, setWords] = useState(Array(12).fill(""));
  const [pk, setPk] = useState("");
  const [name, setName] = useState("");
  const [primaryNet, setPrimaryNet] = useState<any>("ethereum");

  const { toast } = useToast();
  const { addWallet } = useWallet();
  const router = useRouter();

  const validPhrase = words.every(w => w.length > 0);
  const validKey = pk.length > 60; // Basic private key length check
  const canContinue = method === "phrase" ? validPhrase : validKey;

  const handlePasteFromClipboard = async () => {
    try {
        const text = await navigator.clipboard.readText();
        const pastedWords = text.trim().split(/\s+/).filter(Boolean);
        if (pastedWords.length > 0) {
            const newWords = [...words];
            pastedWords.slice(0, 12).forEach((word, index) => {
                newWords[index] = word;
            });
            setWords(newWords);
            toast({ title: "Pasted from clipboard!" });
        } else {
            toast({ variant: "error", title: "Clipboard is empty or contains no words." });
        }
    } catch (err) {
        console.error('Failed to read clipboard contents: ', err);
        toast({ variant: "error", title: "Could not paste from clipboard." });
    }
  };


  const handleContinue = async () => {
    try {
        let imported;
        if (method === 'phrase') {
            imported = importFromPhrase(words.join(' '), primaryNet);
        } else {
            imported = importFromPrivateKey(pk, primaryNet);
        }
        
        const secretToEncrypt = imported.type === 'evm' ? imported.privateKey : Buffer.from(imported.secretKey).toString('hex');
        
        const password = "user-chosen-pass"; // IMPORTANT: Replace with secure password input
        
        const { ciphertext, iv } = await encryptSecret(secretToEncrypt, password);
        
        const newWallet: Wallet = {
            id: self.crypto.randomUUID(),
            name: name || `${primaryNet.charAt(0).toUpperCase() + primaryNet.slice(1)} Wallet`,
            address: imported.publicAddress,
            network: primaryNet,
            type: imported.type,
            encryptedSecret: { ciphertext, iv }
        };
        
        addWallet(newWallet);

        toast({
            variant: "success",
            title: "Wallet Imported!",
            description: "Your wallet has been securely added.",
        });
        
        router.push("/");

    } catch (e: any) {
        console.error("Failed to import wallet:", e);
        toast({
            variant: "error",
            title: "Import Failed",
            description: e.message || "An unexpected error occurred.",
        });
    }
  };
  
  const switchMethod = (newMethod: string) => {
    if (newMethod !== method) {
      setMethod(newMethod);
      setWords(Array(12).fill(""));
      setPk("");
    }
  };

  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Back"><ArrowLeft /></Link>
        </Button>
        <h1 className="text-lg font-headline">Import wallet</h1>
      </header>

      <div className="grid grid-cols-2 gap-2 rounded-md bg-muted p-1">
        <Button variant={method === "phrase" ? "secondary" : "ghost"} onClick={() => switchMethod("phrase")} className="font-headline">Recovery phrase</Button>
        <Button variant={method === "key" ? "secondary" : "ghost"} onClick={() => switchMethod("key")} className="font-headline">Private key</Button>
      </div>

      {method === "phrase" ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-muted-foreground text-center">Enter your 12 or 24-word recovery phrase. We never upload or share your words.</p>
             <Button variant="link" onClick={handlePasteFromClipboard}>
                <Clipboard className="mr-2 h-4 w-4" />
                Paste from clipboard
            </Button>
          </div>
          <PhraseInput count={12} value={words} onChange={setWords} />
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground text-center">Paste your private key. Keep it secret, keep it safe.</p>
          <SecretField value={pk} onChange={setPk} />
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="wallet-name" className="font-headline">Wallet name (optional)</Label>
          <Input id="wallet-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="space-y-1">
          <Label className="font-headline">Primary network</Label>
           <Select value={primaryNet} onValueChange={setPrimaryNet}>
            <SelectTrigger>
                <SelectValue placeholder="Select network" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="ethereum">Ethereum</SelectItem>
                <SelectItem value="polygon">Polygon</SelectItem>
                <SelectItem value="base">Base</SelectItem>
                <SelectItem value="bnb">BNB Smart Chain</SelectItem>
                <SelectItem value="avalanche">Avalanche</SelectItem>
                <SelectItem value="solana">Solana</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button disabled={!canContinue} onClick={handleContinue} className="w-full font-headline">Continue</Button>
    </div>
  );
}
