
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


type WalletCardProps = {
  name: string;
  address: string;
  balance: number;
};


export function WalletCard({ name, address, balance }: WalletCardProps) {
  const { toast } = useToast();
  const short = `${address?.slice(0, 6)}…${address?.slice(-4)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(address);
    toast({ title: "Address copied!" });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <CardTitle className="text-base font-headline">{name}</CardTitle>
        <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">{short}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mt-2 text-2xl font-bold">${Number(balance || 0).toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}
