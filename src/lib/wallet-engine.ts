
"use client";

import { ethers } from "ethers";
import * as bip39 from "bip39";
import { derivePath } from "ed25519-hd-key"; // for Solana BIP44
import nacl from "tweetnacl";
import { PublicKey, Connection, Transaction, SystemProgram, } from "@solana/web3.js";

export const PATHS: { [key: string]: string } = {
  ethereum: "m/44'/60'/0'/0/0",
  polygon: "m/44'/60'/0'/0/0",
  bnb: "m/44'/60'/0'/0/0",
  avalanche: "m/44'/60'/0'/0/0",
  base: "m/44'/60'/0'/0/0",
  solana: "m/44'/501'/0'/0'", // Solana BIP44
};

export function importFromPhrase(phrase: string, network = "ethereum") {
  if (!bip39.validateMnemonic(phrase)) throw new Error("Invalid recovery phrase");
  const seed = bip39.mnemonicToSeedSync(phrase);
  if (network === "solana") {
    const d = derivePath(PATHS.solana, seed.toString("hex")).key;
    const kp = nacl.sign.keyPair.fromSeed(d);
    return { type: "solana" as const, publicAddress: new PublicKey(kp.publicKey).toBase58(), secretKey: kp.secretKey };
  } else {
    const hd = ethers.HDNodeWallet.fromSeed(seed);
    const wallet = hd.derivePath(PATHS[network] || PATHS.ethereum);
    return { type: "evm" as const, publicAddress: wallet.address, privateKey: wallet.privateKey };
  }
}

export function importFromPrivateKey(secret: string | Uint8Array, network = "ethereum") {
  if (network === "solana") {
    const sk = typeof secret === "string" ? Uint8Array.from(Buffer.from(secret, "hex")) : secret;
    const pub = new PublicKey(nacl.sign.keyPair.fromSecretKey(sk).publicKey).toBase58();
    return { type: "solana" as const, publicAddress: pub, secretKey: sk };
  } else {
    const wallet = new ethers.Wallet(secret as string);
    return { type: "evm" as const, publicAddress: wallet.address, privateKey: wallet.privateKey };
  }
}


// --- WebCrypto Encryption/Decryption ---

// Generates a key from a password using PBKDF2
async function getKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await self.crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    return self.crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 100000,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    );
}

// Encrypts a secret string
export async function encryptSecret(secret: string, password: string): Promise<{ ciphertext: string; iv: string; }> {
    const salt = self.crypto.getRandomValues(new Uint8Array(16));
    const key = await getKey(password, salt);
    const iv = self.crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();

    const encryptedContent = await self.crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        key,
        enc.encode(secret)
    );

    const combined = Buffer.concat([salt, iv, Buffer.from(encryptedContent)]).toString('hex');
    
    // The IV is returned separately but it is also part of the ciphertext payload.
    // This is not ideal but matches the existing structure.
    return { ciphertext: combined, iv: Buffer.from(iv).toString('hex') };
}


// Decrypts a secret string
export async function decryptSecret(ciphertextHex: string, ivHex: string, password: string): Promise<string> {
    const buf = Buffer.from(ciphertextHex, 'hex');
    const salt = buf.slice(0, 16);
    const iv = buf.slice(16, 28);
    const encryptedContent = buf.slice(28);
    
    const key = await getKey(password, salt);

    const decryptedContent = await self.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        key,
        encryptedContent
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedContent);
}


// --- Blockchain Actions ---

function getRpcUrl(network: string): string | null {
    const alchemyKey = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;
    if (alchemyKey) {
        const alchemyUrls: { [key: string]: string } = {
            ethereum: `https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}`,
            polygon: `https://polygon-mainnet.g.alchemy.com/v2/${alchemyKey}`,
            base: `https://base-mainnet.g.alchemy.com/v2/${alchemyKey}`,
            avalanche: `https://avax-mainnet.g.alchemy.com/v2/${alchemyKey}`,
            // bnb is not supported by default on alchemy, would require custom app
        };
        if (alchemyUrls[network]) return alchemyUrls[network];
    }
    
    // Fallback to public RPCs if no Alchemy key is provided or network not in alchemy list
    if (alchemyKey) {
        console.warn(`Alchemy key provided, but no specific endpoint for "${network}". Falling back to public RPC.`);
    } else {
        console.warn("NEXT_PUBLIC_ALCHEMY_API_KEY not set. Using public RPCs. This may result in rate-limiting or instability.");
    }

    const publicRpcs: { [key: string]: string } = {
      ethereum: "https://eth-mainnet.public.blastapi.io",
      polygon: "https://polygon-mainnet.public.blastapi.io",
      base: "https://base-mainnet.public.blastapi.io",
      bnb: "https://bsc-mainnet.public.blastapi.io",
      avalanche: "https://ava-mainnet.public.blastapi.io",
    };
    return publicRpcs[network] || null;
}

function getApiUrl(network: string): string | null {
    const etherscanKey = process.env.NEXT_PUBLIC_ETHERSCAN_KEY;
    
    if (!etherscanKey) {
        console.warn("NEXT_PUBLIC_ETHERSCAN_KEY not set. Transaction history may be unavailable or rate-limited.");
    }
    const keyParam = etherscanKey ? `&apikey=${etherscanKey}` : "";

    const apiUrls: { [key: string]: string } = {
        ethereum: 'https://api.etherscan.io/api',
        polygon: 'https://api.polygonscan.com/api',
        base: 'https://api.basescan.org/api',
        bnb: 'https://api.bscscan.com/api',
        avalanche: 'https://api.avax.network/api',
    };

    const baseUrl = apiUrls[network];
    // Correctly constructs the URL for V2 of the API
    return baseUrl ? `${baseUrl}?module=account&action=txlist&sort=desc${keyParam}` : null;
}


export const evm = {
  async getBalance(address: string, network: string) {
    const rpcUrl = getRpcUrl(network);
    if (!rpcUrl) throw new Error(`Unsupported network: ${network}`);
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wei = await provider.getBalance(address);
    return Number(ethers.formatEther(wei));
  },
  async send(privateKey: string, to: string, amountEth: string | number, network: string) {
    const rpcUrl = getRpcUrl(network);
    if (!rpcUrl) throw new Error(`Unsupported network: ${network}`);
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    const tx = await wallet.sendTransaction({ to, value: ethers.parseEther(String(amountEth)) });
    return tx;
  },
  async getHistory(address: string, network: string) {
    const baseUrl = getApiUrl(network);
    if (!baseUrl) return [];

    const url = `${baseUrl}&address=${address}&startblock=0&endblock=99999999`;
    try {
        const res = await fetch(url);
        if (!res.ok) {
            console.error(`Etherscan API request failed with status ${res.status}`);
            return [];
        }
        const data = await res.json();

        if (data.status === "0") {
             if (data.message === 'NOTOK' && data.result?.includes("Invalid API Key")) {
              console.error("Invalid Etherscan API Key. Please check your NEXT_PUBLIC_ETHERSCAN_KEY.");
            } else if (data.message === 'NOTOK') {
              console.error("Etherscan API returned an error:", data.message, data.result);
            }
            return [];
        }

        return data.result.map((tx: any) => ({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            amount: Number(ethers.formatEther(tx.value)),
            status: tx.txreceipt_status === "1" ? "Confirmed" : "Failed",
            date: new Date(tx.timeStamp * 1000).toLocaleString(),
            token: {ethereum: "ETH", polygon: "MATIC", base: "ETH", bnb: "BNB", avalanche: "AVAX"}[network] || "???"
        }));
    } catch(e) {
        console.error("Failed to fetch EVM history:", e);
        return [];
    }
  }
};

// Solana actions
export const sol = {
  async getBalance(address: string) {
    const rpcUrl = "https://api.mainnet-beta.solana.com";
    const conn = new Connection(rpcUrl, "confirmed");
    const lamports = await conn.getBalance(new PublicKey(address));
    return lamports / 1_000_000_000;
  },
  async send(secretKey: Uint8Array, to: string, amountSol: string | number) {
    const rpcUrl = "https://api.mainnet-beta.solana.com";
    const conn = new Connection(rpcUrl, "confirmed");
    const fromKeypair = nacl.sign.keyPair.fromSecretKey(secretKey);
    const fromPubkey = new PublicKey(fromKeypair.publicKey);
    
    const tx = new Transaction().add(SystemProgram.transfer({
      fromPubkey,
      toPubkey: new PublicKey(to),
      lamports: Math.floor(Number(amountSol) * 1_000_000_000),
    }));
    
    const { blockhash } = await conn.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = fromPubkey;
    
    // This signing method is deprecated but works for this simple case.
    // For a real app, use a proper wallet adapter.
    const signedTx = new Transaction();
    signedTx.add(...tx.instructions);
    signedTx.recentBlockhash = tx.recentBlockhash;
    signedTx.feePayer = tx.feePayer;
    signedTx.sign(fromKeypair);
    
    const sig = await conn.sendRawTransaction(signedTx.serialize());
    return sig;
  },
  async getHistory(address: string) {
      const rpcUrl = "https://api.mainnet-beta.solana.com";
      const conn = new Connection(rpcUrl, "confirmed");
      try {
        const sigs = await conn.getSignaturesForAddress(new PublicKey(address), { limit: 20 });
        
        const txs = await Promise.all(sigs.map(async (sigInfo) => {
            const tx = await conn.getParsedTransaction(sigInfo.signature, { maxSupportedTransactionVersion: 0 });
            if (!tx || !tx.meta || !tx.blockTime) return null;

            const selfIndex = tx.transaction.message.accountKeys.findIndex(k => k.pubkey.toBase58() === address);
            if (selfIndex === -1) return null;
            const pre = tx.meta.preBalances[selfIndex] || 0;
            const post = tx.meta.postBalances[selfIndex] || 0;
            const amount = (post - pre) / 1e9; // Lamports to SOL
            
            // Find counterparty
            let counterparty = "Unknown";
            const instruction = tx.transaction.message.instructions.find(
              (inst: any) => inst.parsed?.type === "transfer" && (inst.parsed.info.source === address || inst.parsed.info.destination === address)
            );
            if (instruction && 'parsed' in instruction) {
              const { info } = instruction.parsed as any;
              counterparty = info.source === address ? info.destination : info.source;
            }


            return {
                hash: sigInfo.signature,
                from: amount < 0 ? address : counterparty,
                to: amount < 0 ? counterparty : address,
                amount: Math.abs(amount),
                status: tx.meta.err ? "Failed" : "Confirmed",
                date: new Date(tx.blockTime * 1000).toLocaleString(),
                token: "SOL"
            };
        }));
        return txs.filter(Boolean); // remove nulls
      } catch (e) {
          console.error("Failed to fetch SOL history:", e);
          return [];
      }
  }
};

    