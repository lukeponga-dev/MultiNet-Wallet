"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { walletData } from "@/lib/data"
import { Copy, Send, Download } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type WalletSummaryProps = {
  onReceiveClick: () => void;
  onSendClick: () => void;
  onCopyClick: () => void;
}

export function WalletSummary({ onReceiveClick, onSendClick, onCopyClick }: WalletSummaryProps) {
  const formattedBalance = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(walletData.totalUsdValue)

  const truncatedAddress = `${walletData.address.slice(0, 6)}...${walletData.address.slice(-4)}`

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-lg text-muted-foreground">Total Balance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-4xl md:text-5xl font-bold font-headline tracking-tight">{formattedBalance}</p>
            <div className="flex items-center gap-2 mt-2 text-muted-foreground">
              <span>{truncatedAddress}</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button onClick={onCopyClick} className="hover:text-primary transition-colors">
                      <Copy className="size-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy address</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="lg" onClick={onSendClick} className="bg-primary hover:bg-primary/90">
              <Send className="mr-2" />
              Send
            </Button>
            <Button size="lg" onClick={onReceiveClick} variant="outline">
              <Download className="mr-2" />
              Receive
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
