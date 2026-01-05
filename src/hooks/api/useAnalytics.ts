import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  analyticsService,
  OverviewResponse,
  FinancialResponse,
  PerformanceResponse,
  GeographicResponse,
  PredictiveResponse,
  ExportRequest,
  ExportResponse,
} from '../../lib/api/analytics';

// Overview Hook
export const useAnalyticsOverview = (autoFetch: boolean = true) => {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getOverview();
      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch analytics overview.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchOverview();
    }
  }, [autoFetch, fetchOverview]);

  return { data, isLoading, error, refetch: fetchOverview };
};

// Financial Hook
export const useAnalyticsFinancial = (autoFetch: boolean = true) => {
  const [data, setData] = useState<FinancialResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFinancial = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getFinancial();
      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch financial analytics.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchFinancial();
    }
  }, [autoFetch, fetchFinancial]);

  return { data, isLoading, error, refetch: fetchFinancial };
};

// Performance Hook
export const useAnalyticsPerformance = (autoFetch: boolean = true) => {
  const [data, setData] = useState<PerformanceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPerformance = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getPerformance();
      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch performance analytics.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchPerformance();
    }
  }, [autoFetch, fetchPerformance]);

  return { data, isLoading, error, refetch: fetchPerformance };
};

// Geographic Hook
export const useAnalyticsGeographic = (autoFetch: boolean = true) => {
  const [data, setData] = useState<GeographicResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGeographic = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getGeographic();
      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch geographic analytics.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchGeographic();
    }
  }, [autoFetch, fetchGeographic]);

  return { data, isLoading, error, refetch: fetchGeographic };
};

// Predictive Hook
export const useAnalyticsPredictive = (autoFetch: boolean = true) => {
  const [data, setData] = useState<PredictiveResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPredictive = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getPredictive();
      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch predictive analytics.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchPredictive();
    }
  }, [autoFetch, fetchPredictive]);

  return { data, isLoading, error, refetch: fetchPredictive };
};

// Export Hook
export const useExportReport = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportReport = useCallback(async (request: ExportRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyticsService.exportReport(request);
      if (response.url) {
        toast.success('Report exported successfully!');
        // Optionally open the download URL
        window.open(response.url, '_blank');
      } else {
        toast.info('Export request submitted. You will be notified when ready.');
      }
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to export report.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { exportReport, isLoading, error };
};

