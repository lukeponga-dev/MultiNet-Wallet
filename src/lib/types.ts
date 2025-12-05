
export type EVMWallet = {
  id: string;
  name: string;
  address: string;
  network: "sepolia" | "amoy" | "base_sepolia" | "bnb_testnet" | "fuji";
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
