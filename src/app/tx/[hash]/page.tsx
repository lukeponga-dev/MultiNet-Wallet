
"use client";

import { useParams, useSearchParams } from 'next/navigation';
import { useWallet } from '@/context/WalletContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { StatusChip } from '@/components/status-chip';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

function DetailRow({ label, value, isAddress = false }: { label: string, value: string, isAddress?: boolean }) {
    const { toast } = useToast();

    const handleCopy = () => {
        navigator.clipboard.writeText(value);
        toast({ title: `${label} Copied!` });
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-muted-foreground">{label}</span>
            <div 
              className="flex items-center gap-2 text-sm font-mono break-all cursor-pointer"
              onClick={handleCopy}
            >
              {isAddress ? `${value.slice(0,10)}...${value.slice(-10)}` : value }
            </div>
        </div>
    );
}


export default function TransactionDetailPage() {
    const { hash } = useParams();
    const searchParams = useSearchParams();
    const { transactions, activeNetwork } = useWallet();
    const explorerUrl = searchParams.get('explorerUrl');

    const tx = transactions.find(t => t.hash === hash);

    if (!tx) {
        return (
             <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
                <CardHeader>
                    <CardTitle>Loading...</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </CardContent>
            </div>
        );
    }
    
    const isSent = tx.from.toLowerCase() === activeNetwork.address.toLowerCase();

    return (
        <div className="mx-auto max-w-md p-6 space-y-6 bg-background text-foreground font-body">
            <header className="flex items-center gap-2">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/" aria-label="Back"><ArrowLeft /></Link>
                </Button>
                <h1 className="text-lg font-headline">Transaction Details</h1>
            </header>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span className="text-2xl font-bold">{isSent ? '-' : '+'} {tx.amount.toFixed(6)} {tx.token}</span>
                        <StatusChip status={tx.status} />
                    </CardTitle>
                    <CardDescription>{tx.date}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <DetailRow label="From" value={tx.from} isAddress />
                    <DetailRow label="To" value={tx.to} isAddress />
                    <DetailRow label="Transaction Hash" value={tx.hash} isAddress/>
                    {/* Placeholder for fee, would require more detailed API response */}
                    <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Network Fee</span>
                        <span className="font-mono">≈ 0.0004 {tx.token}</span>
                    </div>

                    {explorerUrl && (
                        <Button asChild className="w-full mt-4">
                            <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
                                View on Explorer <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

// Add a simple check for activeNetwork address
const useWalletWithCheck = () => {
    const context = useWallet();
    if (!context.activeWallet) {
        return { ...context, activeNetwork: { ...context.activeNetwork, address: '' } };
    }
    return { ...context, activeNetwork: { ...context.activeNetwork, address: context.activeWallet.address } };
};

// We need to pass the active wallet address to the context for comparison
const originalUseWallet = useWallet;
Object.assign(originalUseWallet, { useWalletWithCheck });
