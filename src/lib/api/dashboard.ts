import apiClient from './axios';

export interface DashboardSummaryResponse {
  period: {
    month: string;
    label: string;
  };
  last_updated_at: string;
  total_users: {
    value: number;
    change_percentage_vs_last_month: number;
  };
  active_icons: {
    value: number;
    change_percentage_vs_last_month: number;
  };
  monthly_bookings: {
    value: number;
    change_percentage_vs_last_month: number;
  };
  revenue_this_month: {
    value: number;
    currency: string;
    change_percentage_vs_last_month: number;
  };
}

export const dashboardService = {
  getSummary: async (): Promise<DashboardSummaryResponse> => {
    const response = await apiClient.get<DashboardSummaryResponse>('dashboard/summary');
    return response.data;
  },
};

