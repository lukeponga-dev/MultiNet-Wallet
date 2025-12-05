
"use client";

import { ethers } from "ethers";
import * as bip39 from "bip39";
import { derivePath } from "ed25519-hd-key"; // for Solana BIP44
import nacl from "tweetnacl";
import { PublicKey, Connection, Transaction, SystemProgram, } from "@solana/web3.js";

export const PATHS: { [key: string]: string } = {
  sepolia: "m/44'/60'/0'/0/0",
  amoy: "m/44'/60'/0'/0/0",
  bnb_testnet: "m/44'/60'/0'/0/0",
  fuji: "m/44'/60'/0'/0/0",
  base_sepolia: "m/44'/60'/0'/0/0",
  solana: "m/44'/501'/0'/0'", // Solana BIP44
};

export function importFromPhrase(phrase: string, network = "sepolia") {
  if (!bip39.validateMnemonic(phrase)) throw new Error("Invalid recovery phrase");
  const seed = bip39.mnemonicToSeedSync(phrase);
  if (network === "solana") {
    const d = derivePath(PATHS.solana, seed.toString("hex")).key;
    const kp = nacl.sign.keyPair.fromSeed(d);
    return { type: "solana" as const, publicAddress: new PublicKey(kp.publicKey).toBase58(), secretKey: kp.secretKey };
  } else {
    const hd = ethers.HDNodeWallet.fromSeed(seed);
    const wallet = hd.derivePath(PATHS[network] || PATHS.sepolia);
    return { type: "evm" as const, publicAddress: wallet.address, privateKey: wallet.privateKey };
  }
}

export function importFromPrivateKey(secret: string | Uint8Array, network = "sepolia") {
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


// EVM actions
const ANKR_RPC_URL_BASE = "https://rpc.ankr.com";
const ANKR_API_KEY = "c5ce91497af29f726480e02c8b915bbc91ffe240697e99a14a55bf98d479d347";

const RPC_URLS: { [key: string]: string } = {
    sepolia: `${ANKR_RPC_URL_BASE}/eth_sepolia/${ANKR_API_KEY}`,
    amoy: `${ANKR_RPC_URL_BASE}/polygon_amoy/${ANKR_API_KEY}`,
    base_sepolia: `${ANKR_RPC_URL_BASE}/base_sepolia/${ANKR_API_KEY}`,
    bnb_testnet: `https://data-seed-prebsc-1-s1.binance.org:8545/`,
    fuji: `${ANKR_RPC_URL_BASE}/avalanche_fuji/${ANKR_API_KEY}`,
    solana: "https://api.devnet.solana.com",
};

const API_URLS: { [key: string]: string } = {
    sepolia: "https://api-sepolia.etherscan.io/api",
    amoy: "https://api-amoy.polygonscan.com/api",
    base_sepolia: "https://api-sepolia.basescan.org/api",
    bnb_testnet: "https://api-testnet.bscscan.com/api",
    fuji: "https://api-testnet.snowtrace.io/api",
};

export const evm = {
  async getBalance(address: string, network: string) {
    const rpcUrl = RPC_URLS[network] || RPC_URLS.sepolia;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wei = await provider.getBalance(address);
    return Number(ethers.formatEther(wei));
  },
  async send(privateKey: string, to: string, amountEth: string | number, network: string) {
    const rpcUrl = RPC_URLS[network] || RPC_URLS.sepolia;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    const tx = await wallet.sendTransaction({ to, value: ethers.parseEther(String(amountEth)) });
    return tx;
  },
  async getHistory(address: string, network: string) {
    const apiKey = "YOUR_API_KEY"; // IMPORTANT: Replace with your actual key
    const baseUrl = API_URLS[network];
    if (!baseUrl) return [];

    const url = `${baseUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${apiKey}`;
    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.status === "0") {
            if (data.message === 'NOTOK' && data.result?.includes("Invalid API Key")) {
              console.error("Invalid Etherscan API Key. Please add a valid key to `lib/wallet-engine.ts`.");
            } else if (data.message === 'NOTOK') {
              console.error("API returned an error:", data.message, data.result);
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
            token: {sepolia: "ETH", amoy: "MATIC", base_sepolia: "ETH", bnb_testnet: "BNB", fuji: "AVAX"}[network] || "???"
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
    const rpcUrl = RPC_URLS.solana;
    const conn = new Connection(rpcUrl, "confirmed");
    const lamports = await conn.getBalance(new PublicKey(address));
    return lamports / 1_000_000_000;
  },
  async send(secretKey: Uint8Array, to: string, amountSol: string | number) {
    const rpcUrl = RPC_URLS.solana;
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
    
    const fromWallet = {
      publicKey: fromPubkey,
      secretKey: fromKeypair.secretKey,
      signTransaction: async (tx: Transaction) => {
        tx.sign(fromKeypair);
        return tx;
      },
      signAllTransactions: async (txs: Transaction[]) => {
        return txs.map(t => {
          t.sign(fromKeypair);
          return t;
        });
      }
    };
    tx.sign(fromWallet);
    
    const sig = await conn.sendRawTransaction(tx.serialize());
    return sig;
  },
  async getHistory(address: string) {
      const rpcUrl = RPC_URLS.solana;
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
