"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WalletCard({ name, address, balance }: { name: string, address: string, balance: number }) {
  const short = `${address?.slice(0, 6)}…${address?.slice(-4)}`;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-headline">{name}</CardTitle>
        <span className="text-xs text-muted-foreground">{short}</span>
      </CardHeader>
      <CardContent>
        <p className="mt-2 text-xl font-bold">${Number(balance).toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}
