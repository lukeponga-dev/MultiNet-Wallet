

export type EVMWallet = {
  id: string;
  name: string;
  address: string;
  // network now refers to the networkKey in the Network type
  network: string; 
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
