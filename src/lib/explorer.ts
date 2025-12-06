

import { Network } from "@/context/WalletContext";

export function getExplorerUrl(txHash: string, network: Network): string {
    if (network.explorerUrl) {
        // Assuming the explorer URL ends with a `/` and the path is `/tx/`
        return `${network.explorerUrl.replace(/\/$/, '')}/tx/${txHash}`;
    }
    
    // Fallback for default networks if explorerUrl is not set for some reason
    const explorerBaseUrls: Record<string, string> = {
        ethereum: "https://etherscan.io/tx/",
        polygon: "https://polygonscan.com/tx/",
        base: "https://basescan.org/tx/",
        bnb: "https://bscscan.com/tx/",
        avalanche: "https://snowtrace.io/tx/",
        solana: "https://solscan.io/tx/",
    };

    const baseUrl = explorerBaseUrls[network.networkKey];
    if (!baseUrl) {
        console.warn(`No explorer URL configured for network: ${network.networkKey}`);
        return `https://etherscan.io/tx/${txHash}`;
    }
    return `${baseUrl}${txHash}`;
}
