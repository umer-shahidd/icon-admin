import apiClient from './axios';

export interface TransactionSummaryResponse {
  totalRevenue: number;
  pendingPayouts: number;
  disputedAmount: number;
  successRate: number;
}

export interface TransactionCustomer {
  id: string;
  name: string;
}

export interface TransactionIcon {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  type: 'booking' | 'refund' | 'payout' | 'fee';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'cancelled' | 'disputed';
  date: string;
  customer: TransactionCustomer | null;
  icon: TransactionIcon;
  bookingId: string;
}

export interface TransactionsListResponse {
  data: Transaction[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface GetTransactionsParams {
  page?: number;
  pageSize?: number;
  type?: 'booking' | 'refund' | 'payout' | 'fee';
  status?: 'completed' | 'pending' | 'failed' | 'cancelled' | 'disputed';
  search?: string;
}

export const transactionsService = {
  getSummary: async (): Promise<TransactionSummaryResponse> => {
    const response = await apiClient.get<TransactionSummaryResponse>('transactions/summary');
    return response.data;
  },

  getTransactions: async (params?: GetTransactionsParams): Promise<TransactionsListResponse> => {
    const response = await apiClient.get<TransactionsListResponse>('transactions', {
      params,
    });
    return response.data;
  },
};

