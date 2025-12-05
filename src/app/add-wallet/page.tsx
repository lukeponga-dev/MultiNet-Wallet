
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
import { useToast } from "@/hooks/use-toast";
import { importFromPhrase, importFromPrivateKey } from "@/lib/wallet-engine";

export default function AddWallet() {
  const [method, setMethod] = useState("phrase"); // "phrase" | "key"
  const [words, setWords] = useState(Array(12).fill(""));
  const [pk, setPk] = useState("");
  const [name, setName] = useState("");
  const [primaryNet, setPrimaryNet] = useState("ethereum");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const validPhrase = words.every(w => w.length > 0);
  const validKey = pk.length > 0; // Simple check, real validation is in engine
  const canContinue = method === "phrase" ? validPhrase : validKey;

  const handleContinue = () => {
    setError(null);
    try {
      let wallet;
      if (method === 'phrase') {
        const phrase = words.join(' ');
        wallet = importFromPhrase(phrase, primaryNet);
      } else {
        wallet = importFromPrivateKey(pk, primaryNet);
      }
      
      console.log("Successfully imported wallet:", {
        name: name || "New Wallet",
        network: primaryNet,
        address: wallet.publicAddress,
        // In a real app, never log private keys or secrets
      });

      toast({
        title: "Wallet imported!",
        description: "Your new wallet has been successfully imported.",
      });

      // In a real app, you would securely store the encrypted key and other details
      // then navigate to the main dashboard.
      router.push("/");

    } catch (e: any) {
      console.error("Failed to import wallet:", e);
      setError(e.message || "An unknown error occurred.");
      toast({
        variant: "destructive",
        title: "Import Failed",
        description: e.message || "Could not import the wallet. Please check your details and try again.",
      });
    }
  };

  const switchMethod = (newMethod: string) => {
    if (newMethod !== method) {
      setMethod(newMethod);
      setWords(Array(12).fill(""));
      setPk("");
      setError(null);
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

      {error && (
        <p className="text-sm font-medium text-destructive">{error}</p>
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
                <SelectItem value="bnb">BNB Chain</SelectItem>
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
