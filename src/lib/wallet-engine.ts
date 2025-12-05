import { ethers } from "ethers";
import * as bip39 from "bip39";
import { derivePath } from "ed25519-hd-key"; // for Solana BIP44
import nacl from "tweetnacl";
import { PublicKey, Connection, Transaction, SystemProgram } from "@solana/web3.js";

export const PATHS = {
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
    const wallet = hd.derivePath(PATHS[network as keyof typeof PATHS]);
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

    // This part is tricky because the original code has an error.
    // `nacl.sign` returns the signed message, not just the signature.
    // The web3.js `addSignature` method expects only the signature.
    // We need to use `nacl.sign.detached` to get just the signature.
    const signature = nacl.sign.detached(tx.serializeMessage(), kp.secretKey);
    tx.addSignature(fromPub, Buffer.from(signature));

    const sig = await conn.sendRawTransaction(tx.serialize());
    return sig;
  },
};