import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  reviewsService, 
  Review, 
  ReviewsListResponse, 
  ReviewSummary,
  GetReviewsParams,
  ReviewActionRequest
} from '../../lib/api/reviews';
import { toast } from 'sonner';

// Get Reviews Summary Hook
export const useReviewSummary = (autoFetch: boolean = true) => {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.getSummary();
      setSummary(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch review summary. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchSummary();
    }
  }, [autoFetch, fetchSummary]);

  return { summary, isLoading, error, refetch: fetchSummary };
};

// Get Reviews List Hook
export const useReviews = (params?: GetReviewsParams, autoFetch: boolean = true) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  } | null>(null);

  // Use ref to store latest params to avoid stale closures
  const paramsRef = useRef(params);
  paramsRef.current = params;

  // Serialize params to detect actual changes
  const paramsKey = JSON.stringify(params || {});

  const fetchReviews = useCallback(async (overrideParams?: GetReviewsParams) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.getReviews({
        ...paramsRef.current,
        ...overrideParams,
      });
      setReviews(response.data);
      setPagination({
        page: response.page,
        pageSize: response.pageSize,
        totalItems: response.totalItems,
        totalPages: response.totalPages,
      });
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch reviews. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []); // No dependencies - uses ref for params

  useEffect(() => {
    if (autoFetch) {
      fetchReviews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch, paramsKey]);

  return { reviews, pagination, isLoading, error, refetch: fetchReviews };
};

// Get Flagged Reviews Hook
export const useFlaggedReviews = (params?: GetReviewsParams, autoFetch: boolean = true) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  } | null>(null);

  // Use ref to store latest params to avoid stale closures
  const paramsRef = useRef(params);
  paramsRef.current = params;

  // Serialize params to detect actual changes
  const paramsKey = JSON.stringify(params || {});

  const fetchFlaggedReviews = useCallback(async (overrideParams?: GetReviewsParams) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.getFlaggedReviews({
        ...paramsRef.current,
        ...overrideParams,
      });
      setReviews(response.data);
      setPagination({
        page: response.page,
        pageSize: response.pageSize,
        totalItems: response.totalItems,
        totalPages: response.totalPages,
      });
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch flagged reviews. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []); // No dependencies - uses ref for params

  useEffect(() => {
    if (autoFetch) {
      fetchFlaggedReviews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch, paramsKey]);

  return { reviews, pagination, isLoading, error, refetch: fetchFlaggedReviews };
};

// Get Single Review Hook
export const useReview = (reviewId: string | null, autoFetch: boolean = true) => {
  const [review, setReview] = useState<Review | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReview = useCallback(async () => {
    if (!reviewId) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.getReviewById(reviewId);
      setReview(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch review. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [reviewId]);

  useEffect(() => {
    if (autoFetch && reviewId) {
      fetchReview();
    }
  }, [autoFetch, reviewId, fetchReview]);

  return { review, isLoading, error, refetch: fetchReview };
};

// Approve Review Hook
export const useApproveReview = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approveReview = async (reviewId: string, data?: ReviewActionRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.approveReview(reviewId, data);
      toast.success('Review approved successfully!');
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to approve review. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { approveReview, isLoading, error };
};

// Flag Review Hook
export const useFlagReview = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const flagReview = async (reviewId: string, data?: ReviewActionRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.flagReview(reviewId, data);
      toast.success('Review flagged successfully!');
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to flag review. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { flagReview, isLoading, error };
};

// Reject Review Hook
export const useRejectReview = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rejectReview = async (reviewId: string, data?: ReviewActionRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await reviewsService.rejectReview(reviewId, data);
      toast.success('Review rejected successfully!');
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to reject review. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { rejectReview, isLoading, error };
};

