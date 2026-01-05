import apiClient from './axios';

export interface PayoutSummaryResponse {
  pending: {
    totalAmount: number;
    iconCount: number;
  };
  processing: {
    totalAmount: number;
    count: number;
  };
  completedToday: {
    totalAmount: number;
    count: number;
  };
  failed: {
    count: number;
  };
}

export interface PayoutIcon {
  id: string;
  name: string;
  tier: string;
}

export interface PayoutBankAccount {
  id: string;
  masked: string;
}

export interface Payout {
  id: string;
  code: string;
  icon: PayoutIcon;
  grossAmount: number;
  processingFee: number;
  netAmount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestDate: string;
  completedDate: string | null;
  bankAccount: PayoutBankAccount;
  relatedBookings: string[];
}

export interface PayoutsListResponse {
  data: Payout[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface GetPayoutsParams {
  page?: number;
  pageSize?: number;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  search?: string;
}

export interface ProcessPayoutRequest {
  dryRun?: boolean;
  reason?: string;
  payoutIds?: string[];
}

export interface RetryPayoutRequest {
  dryRun?: boolean;
  reason?: string;
  payoutIds?: string[];
}

export const payoutsService = {
  getSummary: async (): Promise<PayoutSummaryResponse> => {
    const response = await apiClient.get<PayoutSummaryResponse>('payouts/summary');
    return response.data;
  },

  getPayouts: async (params?: GetPayoutsParams): Promise<PayoutsListResponse> => {
    const response = await apiClient.get<PayoutsListResponse>('payouts', {
      params,
    });
    return response.data;
  },

  processPayout: async (payoutCode: string, data?: ProcessPayoutRequest): Promise<any> => {
    const requestData = {
      dryRun: false,
      reason: 'requested_by_customer',
      ...data,
    };
    const response = await apiClient.post(`payouts/${payoutCode}/process`, requestData);
    return response.data;
  },

  retryPayout: async (payoutCode: string, data?: RetryPayoutRequest): Promise<any> => {
    const requestData = {
      dryRun: false,
      reason: 'requested_by_customer',
      ...data,
    };
    const response = await apiClient.post(`payouts/${payoutCode}/retry`, requestData);
    return response.data;
  },
};

