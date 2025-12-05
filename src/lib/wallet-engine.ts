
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
    const kp = nacl.sign.keyPair.fromSecretKey(secretKey);
    const fromPub = new PublicKey(kp.publicKey);
    const tx = new Transaction().add(SystemProgram.transfer({
      fromPubkey: fromPub,
      toPubkey: new PublicKey(to),
      lamports: Math.floor(Number(amountSol) * 1_000_000_000),
    }));
    const { blockhash } = await conn.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = fromPub;
    
    const signature = nacl.sign.detached(tx.serializeMessage(), kp.secretKey);
    tx.addSignature(fromPub, Buffer.from(signature));
    
    const sig = await conn.sendRawTransaction(tx.serialize());
    return sig;
  },
};

