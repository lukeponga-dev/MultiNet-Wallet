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

export default function AddWallet() {
  const [method, setMethod] = useState("phrase"); // "phrase" | "key"
  const [words, setWords] = useState(Array(12).fill(""));
  const [pk, setPk] = useState("");
  const [name, setName] = useState("");
  const [primaryNet, setPrimaryNet] = useState("ethereum");

  const validPhrase = words.every(w => w.length > 0);
  const validKey = pk.length >= 64;
  const canContinue = method === "phrase" ? validPhrase : validKey;

  return (
    <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
      <header className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Back"><ArrowLeft /></Link>
        </Button>
        <h1 className="text-lg font-headline">Add wallet</h1>
      </header>

      <div className="flex gap-2">
        <Button variant={method === "phrase" ? "default" : "ghost"} onClick={() => setMethod("phrase")} className="font-headline">Recovery phrase</Button>
        <Button variant={method === "key" ? "default" : "ghost"} onClick={() => setMethod("key")} className="font-headline">Private key</Button>
      </div>

      {method === "phrase" ? (
        <>
          <p className="text-sm text-muted-foreground">Enter your 12 or 24-word recovery phrase. We never upload or share your words.</p>
          <PhraseInput count={12} value={words} onChange={setWords} />
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Paste your private key. Keep it secret, keep it safe.</p>
          <SecretField value={pk} onChange={setPk} />
        </>
      )}

      <div className="space-y-3">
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
                <SelectItem value="bnb">BNB Chain</SelectItem>
                <SelectItem value="avalanche">Avalanche</SelectItem>
                <SelectItem value="solana">Solana</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button disabled={!canContinue} className="w-full font-headline">Continue</Button>
    </div>
  );
}
