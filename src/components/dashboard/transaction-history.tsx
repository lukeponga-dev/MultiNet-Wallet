"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { walletData, type Transaction } from "@/lib/data"
import { ArrowUpRight, ArrowDownLeft, ExternalLink } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export function TransactionHistory() {
  const { transactions } = walletData

  return (
    <Card className="shadow-lg h-full">
      <CardHeader>
        <CardTitle className="font-headline">Recent Activity</CardTitle>
        <CardDescription>A list of your recent transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Details</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="text-right">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx: Transaction) => (
              <TableRow key={tx.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-secondary">
                      {tx.type === "send" ? (
                        <ArrowUpRight className="w-5 h-5 text-destructive" />
                      ) : (
                        <ArrowDownLeft className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        <span>{tx.type === "send" ? "Sent" : "Received"} {tx.asset}</span>
                        <a href={tx.explorerUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                          <ExternalLink className="size-3.5"/>
                        </a>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {tx.type === 'send' ? 'To: ' : 'From: '}
                        <span className="font-mono">...{tx.txHash.slice(-6)}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start">
                    <span className={`font-medium ${tx.type === 'send' ? 'text-destructive' : 'text-green-500'}`}>
                      {tx.type === 'send' ? '-' : '+'}
                      {tx.amount.toLocaleString()} {tx.asset}
                    </span>
                     <span className="text-xs text-muted-foreground">
                       ${tx.usdValue.toLocaleString()}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground text-sm">
                  {formatDistanceToNow(new Date(tx.date), { addSuffix: true })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
