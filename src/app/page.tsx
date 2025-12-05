"use client"

import * as React from "react"
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter
} from "@/components/ui/sidebar"
import {
  LayoutDashboard,
  Wallet,
  ArrowRightLeft,
  Settings,
  Copy,
  ArrowUpRight,
  ArrowDownLeft,
  QrCode,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { NetworkSelector } from "@/components/network-selector"
import { WalletSummary } from "@/components/dashboard/wallet-summary"
import { AssetList } from "@/components/dashboard/asset-list"
import { TransactionHistory } from "@/components/dashboard/transaction-history"
import { walletData } from "@/lib/data"
import { QrCodeIcon } from "@/components/icons"

export default function DashboardPage() {
  const [isReceiveOpen, setReceiveOpen] = React.useState(false)
  const [isSendOpen, setSendOpen] = React.useState(false)
  const { toast } = useToast()

  const copyAddress = () => {
    navigator.clipboard.writeText(walletData.address)
    toast({
      title: "Address Copied",
      description: "Your wallet address has been copied to the clipboard.",
    })
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-10 rounded-lg bg-primary text-primary-foreground">
                <Wallet className="size-6" />
              </div>
              <span className="text-xl font-semibold font-headline text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                Sleep Wallet
              </span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Dashboard">
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Assets">
                  <Wallet />
                  <span>Assets</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Transactions">
                  <ArrowRightLeft />
                  <span>Transactions</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings">
                  <Settings />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center gap-3 p-2">
                  <Avatar className="size-8">
                    <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                    <span className="text-sm font-medium text-sidebar-foreground">User</span>
                    <span className="text-xs text-sidebar-foreground/70">user@email.com</span>
                  </div>
                </div>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex items-center justify-between p-4 border-b md:p-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="md:hidden" />
              <h1 className="text-2xl font-semibold font-headline md:text-3xl">
                Dashboard
              </h1>
            </div>
            <NetworkSelector />
          </header>
          <main className="grid flex-1 gap-4 p-4 overflow-auto md:grid-cols-3 lg:grid-cols-4 md:p-6 md:gap-6">
            <div className="space-y-6 md:col-span-3 lg:col-span-4">
              <WalletSummary
                onReceiveClick={() => setReceiveOpen(true)}
                onSendClick={() => setSendOpen(true)}
                onCopyClick={copyAddress}
              />
            </div>
            <div className="md:col-span-3 lg:col-span-2">
              <AssetList />
            </div>
            <div className="md:col-span-3 lg:col-span-2">
              <TransactionHistory />
            </div>
          </main>
        </SidebarInset>
      </div>

      <Dialog open={isReceiveOpen} onOpenChange={setReceiveOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline">Receive Asset</DialogTitle>
            <DialogDescription>
              Share your address to receive cryptocurrency.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-4 space-y-4 rounded-lg bg-secondary">
            <div className="p-4 bg-white rounded-lg shadow-md">
              <QrCodeIcon className="w-40 h-40" />
            </div>
            <div className="flex items-center w-full max-w-sm p-2 space-x-2 rounded-md bg-background">
              <Input
                id="address"
                readOnly
                value={walletData.address}
                className="flex-1 text-sm bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button type="button" size="icon" variant="ghost" onClick={copyAddress}>
                      <Copy className="w-4 h-4" />
                      <span className="sr-only">Copy Address</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy address</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button type="button" variant="secondary" onClick={() => setReceiveOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isSendOpen} onOpenChange={setSendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-headline">Send Asset</DialogTitle>
            <DialogDescription>
              Enter the recipient's address and amount to send.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Address</Label>
              <Input id="recipient" placeholder="0x..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" placeholder="0.0" type="number" />
            </div>
             <div className="space-y-2">
              <Label>Asset</Label>
              <p className="text-sm font-medium">Ethereum (ETH)</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setSendOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}
