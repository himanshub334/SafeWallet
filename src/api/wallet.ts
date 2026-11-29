import { apiRequest } from './client';
import type { Account, LedgerTransaction, TransferPayload } from '@/types/api';

export const walletApi = {
  accounts: () => apiRequest<Account[]>('/api/accounts'),
  transactions: (accountId: number) =>
    apiRequest<LedgerTransaction[]>(`/api/accounts/${accountId}/transactions`),
  transfer: (payload: TransferPayload, idempotencyKey: string) =>
    apiRequest<{ status: string }>('/api/transfers', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload)
    })
};
