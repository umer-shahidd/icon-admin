import apiClient from './axios';

// User types based on API response
export interface Location {
  city?: string;
  state?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'simple' | 'photographer';
  user_role: string;
  first_name: string | null;
  last_name: string | null;
  display_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  location: Location | null;
  status: 'active' | 'suspended' | 'pending';
  verification_status: 'verified' | 'unverified' | 'pending' | 'rejected';
  risk_level: string | null;
  badges: string[];
  tags: string[];
  preferences: any;
  created_at: string;
  updated_at: string;
  last_active_at: string | null;
  member_since: string;
  total_bookings: number;
  last_booking_at: string | null;
  total_spent_cents: number;
  ltv_cents: number;
  avg_booking_value_cents: number;
  cancellation_rate_percent: number | null;
  rating_average: number | null;
  rating_count: number;
  balance_cents: number;
  risk_notes: string | null;
  photographer_id: string | null;
  tier: string | null;
  performance: any;
  jobs_total: number;
  jobs_disputes: number;
  cancel_rate_percent: number | null;
  monthly_earnings_cents: number;
  total_earnings_cents: number;
  repeat_customer_percent: number | null;
  account_status: string | null;
  specialties: string[];
  portfolio_urls: string[];
  response_rate_percent: number | null;
  completion_rate_percent: number | null;
  dispute_count: number;
  active_since: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UsersListResponse {
  users: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  role?: 'simple' | 'photographer';
  search?: string;
  status?: 'active' | 'suspended' | 'pending';
  tier?: string;
}

export interface PreferredPaymentMethod {
  type?: string;
  last4?: string;
  card_type?: string;
}

export interface UserPreferences {
  preferred_categories?: string[];
  booking_frequency_per_month?: number;
  preferred_payment_method?: PreferredPaymentMethod;
}

export interface CreateSimpleUserRequest {
  role: 'simple';
  user_role: 'user';
  first_name: string;
  last_name: string;
  name?: string;
  display_name?: string;
  email: string;
  password: string;
  phone?: string;
  avatar_url?: string;
  location?: {
    city?: string;
    state?: string;
    region?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  };
  status?: 'active' | 'suspended' | 'pending';
  verification_status?: 'verified' | 'unverified' | 'pending' | 'rejected';
  risk_level?: string;
  badges?: string[];
  tags?: string[];
  preferences?: UserPreferences;
  last_active_at?: string;
  member_since?: string;
  total_bookings?: number;
  last_booking_at?: string;
  total_spent_cents?: number;
  ltv_cents?: number;
  avg_booking_value_cents?: number;
  cancellation_rate_percent?: number;
  rating_average?: number;
  rating_count?: number;
  balance_cents?: number;
  risk_notes?: string;
}

export interface CreatePhotographerPerformance {
  rating_average?: number;
  rating_count?: number;
  completion_rate_percent?: number;
  response_rate_percent?: number;
  cancel_rate_percent?: number;
}

export interface CreatePhotographerRequest extends Omit<CreateSimpleUserRequest, 'role'> {
  role: 'photographer';
  photographer_id?: string;
  tier?: string;
  account_status?: string;
  specialties?: string[];
  portfolio_urls?: string[];
  performance?: CreatePhotographerPerformance;
  jobs_total?: number;
  jobs_disputes?: number;
  cancel_rate_percent?: number;
  monthly_earnings_cents?: number;
  total_earnings_cents?: number;
  repeat_customer_percent?: number;
  completion_rate_percent?: number;
  response_rate_percent?: number;
  dispute_count?: number;
  active_since?: string;
  avatar_url?: string;
}

export interface UpdateUserRequest {
  role?: 'simple' | 'photographer';
  user_role?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  display_name?: string;
  email?: string;
  password?: string;
  phone?: string;
  avatar_url?: string;
  location?: Location;
  status?: 'active' | 'suspended' | 'pending';
  verification_status?: 'verified' | 'unverified' | 'pending' | 'rejected';
  risk_level?: string;
  badges?: string[];
  tags?: string[];
  preferences?: UserPreferences;
  member_since?: string;
  total_bookings?: number;
  last_booking_at?: string;
  total_spent_cents?: number;
  ltv_cents?: number;
  avg_booking_value_cents?: number;
  cancellation_rate_percent?: number;
  balance_cents?: number;
  risk_notes?: string;
  // Photographer specific fields
  photographer_id?: string;
  tier?: string;
  performance?: CreatePhotographerPerformance;
  jobs_total?: number;
  jobs_disputes?: number;
  cancel_rate_percent?: number;
  monthly_earnings_cents?: number;
  total_earnings_cents?: number;
  repeat_customer_percent?: number;
  account_status?: string;
  specialties?: string[];
  portfolio_urls?: string[];
  response_rate_percent?: number;
  completion_rate_percent?: number;
  dispute_count?: number;
  active_since?: string;
  about?: string;
  equipment?: string[];
  price_per_hour_cents?: number;
  experience?: number;
  sessions?: number;
  last_active_at?: string;
  date_of_birth?: string;
  rating_average?: number;
  rating_count?: number;
  [key: string]: any;
}

export const usersService = {
  // Create Simple User
  createSimpleUser: async (data: CreateSimpleUserRequest): Promise<User> => {
    const response = await apiClient.post<User>('users', data);
    return response.data;
  },

  // Create Photographer User
  createPhotographer: async (data: CreatePhotographerRequest): Promise<User> => {
    const response = await apiClient.post<User>('users', data);
    return response.data;
  },

  // Get Users List
  getUsers: async (params?: GetUsersParams): Promise<UsersListResponse> => {
    const response = await apiClient.get<UsersListResponse>('users', {
      params,
    });
    return response.data;
  },

  // Get Single User by ID
  getUserById: async (userId: string): Promise<User> => {
    const response = await apiClient.get<User>(`users/${userId}`);
    return response.data;
  },

  // Update User
  updateUser: async (userId: string, data: UpdateUserRequest): Promise<User> => {
    const response = await apiClient.patch<User>(`users/${userId}`, data);
    return response.data;
  },

  // Delete User
  deleteUser: async (userId: string): Promise<void> => {
    await apiClient.delete(`users/${userId}`);
  },
};

