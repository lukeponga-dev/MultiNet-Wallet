
"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy } from "lucide-react";
import QRCode from "qrcode.react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ReceiveView({ address }: { address: string }) {
    const { toast } = useToast();

    const handleCopy = () => {
        navigator.clipboard.writeText(address);
        toast({ title: "Address copied!" });
    };

    return (
        <Card>
             <CardHeader>
                <CardTitle className="font-headline">Receive</CardTitle>
                <CardDescription>
                    Share your address via QR code or by copying it below.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4">
                 <div className="p-4 bg-white rounded-lg">
                    <QRCode value={address} size={192} />
                </div>
                <div className="text-center text-sm text-muted-foreground break-all px-4">{address}</div>
                 <Button onClick={handleCopy} className="w-full">
                    <Copy className="mr-2 h-4 w-4" /> Copy Address
                </Button>
            </CardContent>
        </Card>
    );
}
