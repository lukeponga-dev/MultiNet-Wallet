
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy } from "lucide-react";
import QRCode from "qrcode.react";

export function ReceiveModal({ open, onClose, address }) {
    const { toast } = useToast();

    const handleCopy = () => {
        navigator.clipboard.writeText(address);
        toast({ title: "Address copied!" });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="font-headline">Receive</DialogTitle>
                    <DialogDescription>
                        Share this address to receive funds.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center justify-center gap-4 py-4">
                    <div className="p-4 bg-white rounded-lg">
                       <QRCode value={address} size={192} />
                    </div>
                    <div className="text-center text-sm text-muted-foreground break-all px-4">{address}</div>
                </div>
                <Button onClick={handleCopy} className="w-full">
                    <Copy className="mr-2 h-4 w-4" /> Copy Address
                </Button>
            </DialogContent>
        </Dialog>
    );
}
