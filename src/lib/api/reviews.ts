import apiClient from './axios';

// Review types based on API response
export interface ReviewClient {
  id: string;
  name: string;
}

export interface ReviewIcon {
  id: string;
  name: string;
}

export interface ReviewIconResponse {
  text: string;
  respondedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  client: ReviewClient;
  icon: ReviewIcon;
  category: string;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'approved' | 'pending' | 'flagged' | 'rejected';
  reportsCount: number;
  hasPhotos: boolean;
  iconResponse: ReviewIconResponse | null;
  helpfulCount: number;
}

export interface ReviewsListResponse {
  data: Review[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ReviewSummary {
  averageRating: {
    value: number;
    delta: number;
  };
  totalReviews: {
    value: number;
    delta: number;
  };
  flaggedReviews: {
    value: number;
  };
  responseRate: {
    value: number;
    delta: number;
  };
}

export interface GetReviewsParams {
  page?: number;
  pageSize?: number;
  status?: 'approved' | 'pending' | 'flagged' | 'rejected';
  rating?: number;
  search?: string;
}

export interface ReviewActionRequest {
  note?: string;
  reason?: string;
}

export const reviewsService = {
  // Get Reviews Summary
  getSummary: async (): Promise<ReviewSummary> => {
    const response = await apiClient.get<ReviewSummary>('reviews/summary');
    return response.data;
  },

  // Get Reviews List
  getReviews: async (params?: GetReviewsParams): Promise<ReviewsListResponse> => {
    const response = await apiClient.get<ReviewsListResponse>('reviews', {
      params,
    });
    return response.data;
  },

  // Get Flagged Reviews
  getFlaggedReviews: async (params?: GetReviewsParams): Promise<ReviewsListResponse> => {
    const response = await apiClient.get<ReviewsListResponse>('reviews/flagged', {
      params,
    });
    return response.data;
  },

  // Get Single Review by ID
  getReviewById: async (reviewId: string): Promise<Review> => {
    const response = await apiClient.get<Review>(`reviews/${reviewId}`);
    return response.data;
  },

  // Approve Review
  approveReview: async (reviewId: string, data?: ReviewActionRequest): Promise<Review> => {
    const response = await apiClient.post<Review>(`reviews/${reviewId}/approve`, data || {
      note: 'Reviewed by moderator',
      reason: 'requested_by_customer'
    });
    return response.data;
  },

  // Flag Review
  flagReview: async (reviewId: string, data?: ReviewActionRequest): Promise<Review> => {
    const response = await apiClient.post<Review>(`reviews/${reviewId}/flag`, data || {
      note: 'Reviewed by moderator',
      reason: 'requested_by_customer'
    });
    return response.data;
  },

  // Reject Review
  rejectReview: async (reviewId: string, data?: ReviewActionRequest): Promise<Review> => {
    const response = await apiClient.post<Review>(`reviews/${reviewId}/reject`, data || {
      note: 'Reviewed by moderator',
      reason: 'requested_by_customer'
    });
    return response.data;
  },
};

