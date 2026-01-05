import apiClient from './axios';

// Overview Response Types
export interface OverviewResponse {
  totalRevenue: {
    value: number;
    currency: string;
    deltaPct: number;
  };
  totalBookings: {
    value: number;
    deltaPct: number;
  };
  averageRating: {
    value: number;
    delta: number;
  };
  activeIcons: {
    value: number;
    delta: number;
  };
}

// Financial Response Types
export interface RevenueTrendItem {
  period: string;
  value: number;
}

export interface CommissionBreakdownItem {
  period: string;
  value: number;
}

export interface FinancialSummary {
  totalPlatformRevenue: number;
  averageBookingValue: number;
  totalCommissions: number;
  paymentProcessingFees: number;
  iconEarnings: number;
  netPlatformRevenue: number;
  refundsIssued: number;
  disputedTransactions: number;
  outstandingPayouts: number;
  currency: string;
}

export interface FinancialResponse {
  revenueTrend: RevenueTrendItem[];
  commissionBreakdown: CommissionBreakdownItem[];
  summary: FinancialSummary;
}

// Performance Response Types
export interface PerformanceTier {
  tier: string;
  averageRating: number;
  bookings: number;
  revenue: number;
  iconCount: number;
  currency: string;
}

export interface TopIcon {
  name: string;
  rating: number;
  bookings: number;
  revenue: number;
}

export interface PerformanceTrend {
  key: string;
  label: string;
  value: number;
  unit: string;
  trendDirection: 'up' | 'down';
}

export interface PerformanceResponse {
  tiers: PerformanceTier[];
  topIcons: TopIcon[];
  trends: PerformanceTrend[];
}

// Geographic Response Types
export interface GeographicRegion {
  regionId: string;
  name: string;
  bookings: number;
  revenue: number;
  averageBookingValue: number;
  currency: string;
}

export interface GeographicResponse {
  regions: GeographicRegion[];
}

// Predictive Response Types
export interface RevenueForecast {
  predicted: number;
  conservative: number;
  optimistic: number;
  confidencePct: number;
  currency: string;
}

export interface GrowthProjection {
  key: string;
  label: string;
  valuePct: number;
}

export interface Recommendation {
  title: string;
  description: string;
  category: 'growth' | 'risk';
}

export interface MarketExpansion {
  cityId: string;
  city: string;
  population: number;
  demandLevel: 'high' | 'medium' | 'low';
  demandPct: number;
}

export interface PredictiveResponse {
  revenueForecast: RevenueForecast;
  growthProjections: GrowthProjection[];
  recommendations: Recommendation[];
  marketExpansion: MarketExpansion[];
}

// Export Response Types
export interface ExportRequest {
  sections: string[];
  format: 'csv' | 'pdf' | 'xlsx';
}

export interface ExportResponse {
  sections: string[];
  format: string;
  url: string | null;
  expiresAt: string | null;
}

export const analyticsService = {
  getOverview: async (): Promise<OverviewResponse> => {
    const response = await apiClient.get<OverviewResponse>('analytics/overview');
    return response.data;
  },

  getFinancial: async (): Promise<FinancialResponse> => {
    const response = await apiClient.get<FinancialResponse>('analytics/financial');
    return response.data;
  },

  getPerformance: async (): Promise<PerformanceResponse> => {
    const response = await apiClient.get<PerformanceResponse>('analytics/performance');
    return response.data;
  },

  getGeographic: async (): Promise<GeographicResponse> => {
    const response = await apiClient.get<GeographicResponse>('analytics/geographic');
    return response.data;
  },

  getPredictive: async (): Promise<PredictiveResponse> => {
    const response = await apiClient.get<PredictiveResponse>('analytics/predictive');
    return response.data;
  },

  exportReport: async (data: ExportRequest): Promise<ExportResponse> => {
    const response = await apiClient.post<ExportResponse>('analytics/export', data);
    return response.data;
  },
};

