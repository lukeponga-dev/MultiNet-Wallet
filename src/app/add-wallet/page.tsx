
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PhraseInput } from "@/components/add-wallet/phrase-input";
import { SecretField } from "@/components/add-wallet/secret-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AddWallet() {
  const [method, setMethod] = useState("phrase"); // "phrase" | "key"
  const [words, setWords] = useState(Array(12).fill(""));
  const [pk, setPk] = useState("");
  const [name, setName] = useState("");
  const [primaryNet, setPrimaryNet] = useState("sepolia");

  const validPhrase = words.every(w => w.length > 0);
  const validKey = pk.length > 0; // Simple check for now
  const canContinue = method === "phrase" ? validPhrase : validKey;

  const handleContinue = () => {
    // Logic to import wallet using wallet-engine
    console.log("Importing wallet...", { method, words: words.join(' '), pk, name, primaryNet });
    // On success, redirect to home
    // router.push("/");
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
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground text-center">Enter your 12 or 24-word recovery phrase. We never upload or share your words.</p>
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
                <SelectItem value="sepolia">Sepolia</SelectItem>
                <SelectItem value="amoy">Amoy</SelectItem>
                <SelectItem value="base_sepolia">Base Sepolia</SelectItem>
                <SelectItem value="bnb_testnet">BNB Testnet</SelectItem>
                <SelectItem value="fuji">Fuji (Avalanche)</SelectItem>
                <SelectItem value="solana">Solana Devnet</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button disabled={!canContinue} onClick={handleContinue} className="w-full font-headline">Continue</Button>
    </div>
  );
}
