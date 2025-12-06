
import { Network } from "@/context/WalletContext";

const explorerBaseUrls: Record<Network['networkKey'], string> = {
    ethereum: "https://etherscan.io/tx/",
    polygon: "https://polygonscan.com/tx/",
    base: "https://basescan.org/tx/",
    bnb: "https://bscscan.com/tx/",
    avalanche: "https://snowtrace.io/tx/",
    solana: "https://solscan.io/tx/",
};

export function getExplorerUrl(txHash: string, networkKey: Network['networkKey']): string {
    const baseUrl = explorerBaseUrls[networkKey];
    if (!baseUrl) {
        console.warn(`No explorer URL configured for network: ${networkKey}`);
        // Return a generic Etherscan URL as a fallback, which might not be correct.
        return `https://etherscan.io/tx/${txHash}`;
    }
    return `${baseUrl}${txHash}`;
}
