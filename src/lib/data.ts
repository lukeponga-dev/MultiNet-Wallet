export type Asset = {
  id: string;
  name: string;
  symbol: string;
  balance: number;
  usdValue: number;
  icon: 'ethereum' | 'solana' | 'usdc';
};

export type Transaction = {
  id: string;
  type: 'send' | 'receive';
  asset: string;
  amount: number;
  usdValue: number;
  date: string;
  txHash: string;
  explorerUrl: string;
};

export type WalletData = {
  address: string;
  totalUsdValue: number;
  assets: Asset[];
  transactions: Transaction[];
};

export const walletData: WalletData = {
  address: '0x1A2b3c4D5e6F7g8H9i0Jk1L2m3N4o5P6q7R8s9T0',
  totalUsdValue: 12345.67,
  assets: [
    {
      id: '1',
      name: 'Ethereum',
      symbol: 'ETH',
      balance: 2.5,
      usdValue: 8750.00,
      icon: 'ethereum',
    },
    {
      id: '2',
      name: 'Solana',
      symbol: 'SOL',
      balance: 25,
      usdValue: 3500.00,
      icon: 'solana',
    },
    {
      id: '3',
      name: 'USD Coin',
      symbol: 'USDC',
      balance: 95.67,
      usdValue: 95.67,
      icon: 'usdc',
    },
  ],
  transactions: [
    {
      id: 'tx1',
      type: 'receive',
      asset: 'ETH',
      amount: 0.5,
      usdValue: 1750,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      txHash: '0xabc...123',
      explorerUrl: '#',
    },
    {
      id: 'tx2',
      type: 'send',
      asset: 'SOL',
      amount: 10,
      usdValue: 1400,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      txHash: '0xdef...456',
      explorerUrl: '#',
    },
    {
      id: 'tx3',
      type: 'receive',
      asset: 'USDC',
      amount: 50,
      usdValue: 50,
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      txHash: '0xghi...789',
      explorerUrl: '#',
    },
    {
      id: 'tx4',
      type: 'send',
      asset: 'ETH',
      amount: 0.1,
      usdValue: 350,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      txHash: '0xjkl...012',
      explorerUrl: '#',
    },
  ],
};
