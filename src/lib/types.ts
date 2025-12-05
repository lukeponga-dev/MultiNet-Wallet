
export type EVMWallet = {
  id: string;
  name: string;
  address: string;
  network: "ethereum" | "polygon" | "base" | "bnb" | "avalanche";
  type: "evm";
  encryptedSecret: {
    ciphertext: string;
    iv: string;
  };
};

export type SolanaWallet = {
  id: string;
  name: string;
  address: string;
  network: "solana";
  type: "solana";
  encryptedSecret: {
    ciphertext: string;
    iv: string;
  };
};

export type Wallet = EVMWallet | SolanaWallet;
