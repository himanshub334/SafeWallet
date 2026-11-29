export type Account = {
  id: number;
  accountNumber: string;
  currency: string;
  balance: number;
};

export type LedgerTransaction = {
  id: number;
  type: 'CREDIT' | 'DEBIT' | string;
  amount: number;
  currency: string;
  description?: string;
  createdAt?: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer' | string;
  userId?: number;
  email?: string;
  role?: string;
};

export type TransferPayload = {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  currency: string;
  description: string;
};
