import apiClient from './axios';

export interface CreateJobRequest {
  category: string;
  location: string;
  notes: string;
  customer_id: string;
  icon_id: string;
  schedule_date: string; // yyyy-mm-dd
  schedule_time: string; // HH:mm (24h format)
  duration_hours: string;
  total_amount_cents: string;
  rake_percentage: string;
  currency: string; // 3-letter code
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  payment_status: string;
}

export interface UpdateJobStatusRequest {
  category?: string;
  location?: string;
  notes?: string;
  customer_id?: string;
  icon_id?: string;
  schedule_date?: string;
  schedule_time?: string;
  duration_hours?: string;
  total_amount_cents?: string;
  rake_percentage?: string;
  currency?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: string;
  payment_status?: string;
}

export interface UpdateJobPriorityRequest {
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface Job {
  id: string;
  category: string;
  location: string;
  notes?: string;
  customer_id: string;
  icon_id: string;
  schedule_date: string;
  schedule_time: string;
  duration_hours: number;
  total_amount_cents: number;
  rake_percentage: number;
  currency: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  payment_status: string;
  created_at?: string;
  updated_at?: string;
}

// API Response Types
export interface ApiJobResponse {
  job_id: string;
  category: string;
  location: string;
  notes?: string;
  customer: {
    name: string;
    email: string;
  };
  icon: {
    id?: string;
    name: string;
    badge: string;
  };
  schedule: {
    date: string;
    time: string;
    duration_hours: number;
  };
  financial: {
    total_amount: number;
    rake_percentage: number;
    rake_amount: number;
    icon_earnings: number;
    currency?: string;
  };
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  payment_status: string;
}

export interface JobsListResponse {
  meta: {
    total: number;
    page: number;
    limit: number;
  };
  jobs: ApiJobResponse[];
}

export const jobsService = {
  // Get Jobs List
  getJobs: async (params?: { page?: number; limit?: number }): Promise<JobsListResponse> => {
    const response = await apiClient.get<JobsListResponse>('jobs', { params });
    return response.data;
  },

  // Get Single Job by ID
  getJobById: async (jobId: string): Promise<ApiJobResponse> => {
    const response = await apiClient.get<ApiJobResponse>(`jobs/${jobId}`);
    return response.data;
  },

  // Create Job
  createJob: async (data: CreateJobRequest): Promise<Job> => {
    const response = await apiClient.post<Job>('jobs', data);
    return response.data;
  },

  // Update Job Status
  updateJobStatus: async (jobId: string, data: UpdateJobStatusRequest): Promise<ApiJobResponse> => {
    const response = await apiClient.patch<ApiJobResponse>(`jobs/${jobId}/status`, data);
    return response.data;
  },

  // Update Job Priority
  updateJobPriority: async (jobId: string, data: UpdateJobPriorityRequest): Promise<ApiJobResponse> => {
    const response = await apiClient.patch<ApiJobResponse>(`jobs/${jobId}/priority`, data);
    return response.data;
  },

  // Update Job Payment Status
  updateJobPaymentStatus: async (jobId: string, data: UpdateJobStatusRequest): Promise<ApiJobResponse> => {
    const response = await apiClient.patch<ApiJobResponse>(`jobs/${jobId}/payment`, data);
    return response.data;
  },
};

