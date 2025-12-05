
"use client";

import { ethers } from "ethers";
import * as bip39 from "bip39";
import { derivePath } from "ed25519-hd-key"; // for Solana BIP44
import nacl from "tweetnacl";
import { PublicKey, Connection, Transaction, SystemProgram } from "@solana/web3.js";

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
    return { type: "solana", publicAddress: new PublicKey(kp.publicKey).toBase58(), secretKey: kp.secretKey };
  } else {
    const hd = ethers.HDNodeWallet.fromSeed(seed);
    const wallet = hd.derivePath(PATHS[network]);
    return { type: "evm", publicAddress: wallet.address, privateKey: wallet.privateKey };
  }
}

export function importFromPrivateKey(secret: string | Uint8Array, network = "ethereum") {
  if (network === "solana") {
    const sk = typeof secret === "string" ? Uint8Array.from(Buffer.from(secret, "hex")) : secret;
    const pub = new PublicKey(nacl.sign.keyPair.fromSecretKey(sk).publicKey).toBase58();
    return { type: "solana", publicAddress: pub, secretKey: sk };
  } else {
    const wallet = new ethers.Wallet(secret as string);
    return { type: "evm", publicAddress: wallet.address, privateKey: wallet.privateKey };
  }
}

// Encrypt private key with WebCrypto
export async function encryptSecret(secret: string, password: string) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: enc.encode("wallet-salt"), // Use a unique salt per user in a real app
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      enc.encode(secret)
    );
    // Return iv and ciphertext as hex strings for easier storage
    return { 
        ciphertext: Buffer.from(ciphertext).toString('hex'), 
        iv: Buffer.from(iv).toString('hex') 
    };
}
  
// Decrypt private key
export async function decryptSecret(ciphertext: string, iv: string, password: string) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: enc.encode("wallet-salt"),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );

    const ivArray = new Uint8Array(Buffer.from(iv, 'hex'));
    const ciphertextArray = new Uint8Array(Buffer.from(ciphertext, 'hex'));

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: ivArray },
      key,
      ciphertextArray
    );
    return new TextDecoder().decode(decrypted);
}

const EVM_EXPLORER_API_URLS: { [key: string]: string } = {
  ethereum: "https://api.etherscan.io/api",
  polygon: "https://api.polygonscan.com/api",
  base: "https://api.basescan.org/api",
  bnb: "https://api.bscscan.com/api",
  avalanche: "https://api.snowtrace.io/api",
};

// EVM actions
export const evm = {
  async getBalance(rpcUrl: string, address: string) {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wei = await provider.getBalance(address);
    return Number(ethers.formatEther(wei));
  },
  async send(rpcUrl: string, privateKey: string, to: string, amountEth: string | number) {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    const tx = await wallet.sendTransaction({ to, value: ethers.parseEther(String(amountEth)) });
    return tx;
  },
  async getHistory(network: string, address: string) {
    // IMPORTANT: Replace "YOUR_API_KEY" with your actual explorer API key.
    // You can get one from Etherscan, Polygonscan, etc.
    const apiKey = "YOUR_API_KEY"; 
    const baseUrl = EVM_EXPLORER_API_URLS[network];
    if (!baseUrl) return [];
    
    const url = `${baseUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${apiKey}`;
    
    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      if (data.status !== "1") return [];

      return data.result.slice(0, 10).map((tx: any) => ({
        type: tx.from.toLowerCase() === address.toLowerCase() ? "Sent" : "Received",
        amount: ethers.formatEther(tx.value),
        token: "ETH", // Simplified for now
        counterparty: tx.from.toLowerCase() === address.toLowerCase() ? tx.to : tx.from,
        status: tx.txreceipt_status === "1" ? "Confirmed" : "Failed",
        hash: tx.hash,
      }));
    } catch(e) {
      console.error("Failed to fetch EVM history", e);
      return [];
    }
  },
};

// Solana actions
export const sol = {
  async getBalance(rpcUrl: string, address: string) {
    const conn = new Connection(rpcUrl, "confirmed");
    const lamports = await conn.getBalance(new PublicKey(address));
    return lamports / 1_000_000_000;
  },
  async send(rpcUrl: string, secretKey: Uint8Array, to: string, amountSol: string | number) {
    const conn = new Connection(rpcUrl, "confirmed");
    const keypair = nacl.sign.keyPair.fromSecretKey(secretKey);
    const fromPub = new PublicKey(keypair.publicKey);
    
    const tx = new Transaction().add(SystemProgram.transfer({
      fromPubkey: fromPub,
      toPubkey: new PublicKey(to),
      lamports: Math.floor(Number(amountSol) * 1_000_000_000),
    }));
    
    const { blockhash } = await conn.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = fromPub;
    
    tx.sign({
        publicKey: fromPub,
        secretKey: keypair.secretKey,
    });
    
    const sig = await conn.sendRawTransaction(tx.serialize());
    return sig;
  },
  async getHistory(rpcUrl: string, address: string) {
    const conn = new Connection(rpcUrl, "confirmed");
    try {
      const signatures = await conn.getSignaturesForAddress(new PublicKey(address), { limit: 10 });
      const txs = [];
      for (const sigInfo of signatures) {
        const txDetails = await conn.getTransaction(sigInfo.signature, { maxSupportedTransactionVersion: 0 });
        if (!txDetails) continue;

        const { transaction, meta } = txDetails;
        const msg = transaction.message;
        const isSent = msg.accountKeys[0].toBase58() === address;
        
        // This is a simplified amount calculation, real logic can be complex
        const pre = meta?.preBalances || [];
        const post = meta?.postBalances || [];
        const amountChange = pre.length > 1 && post.length > 1 ? Math.abs(post[0] - pre[0]) / 1e9 : 0;
        
        txs.push({
          type: isSent ? "Sent" : "Received",
          amount: amountChange.toFixed(6),
          token: "SOL",
          counterparty: isSent ? msg.accountKeys[1].toBase58() : msg.accountKeys[0].toBase58(),
          status: meta?.err ? "Failed" : "Confirmed",
          hash: sigInfo.signature,
        });
      }
      return txs;
    } catch(e) {
      console.error("Failed to fetch Solana history", e);
      return [];
    }
  },
};
