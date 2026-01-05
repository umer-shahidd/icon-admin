import apiClient from './axios';

export interface CreateStaffRequest {
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  department: string;
  status?: 'pending' | 'active' | 'inactive' | 'invited';
}

export interface UpdateStaffStatusRequest {
  name?: string;
  email?: string;
  role?: 'admin' | 'manager' | 'employee';
  department?: string;
  status?: 'pending' | 'active' | 'inactive' | 'invited';
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  department: string;
  status: 'pending' | 'active' | 'inactive' | 'invited';
  last_active: string | null;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface StaffSummary {
  total_staff: number;
  admins: number;
  managers: number;
  inactive: number;
}

export interface StaffListResponse {
  meta: {
    page: number;
    limit: number;
    total: number;
  };
  staff: StaffMember[];
}

export const staffService = {
  // Get Staff Summary
  getStaffSummary: async (): Promise<StaffSummary> => {
    const response = await apiClient.get<StaffSummary>('staff/summary');
    return response.data;
  },

  // Get Staff List
  getStaff: async (params?: { page?: number; limit?: number }): Promise<StaffListResponse> => {
    const response = await apiClient.get<StaffListResponse>('staff', { params });
    return response.data;
  },

  // Get Staff by ID
  getStaffById: async (staffId: string): Promise<StaffMember> => {
    const response = await apiClient.get<StaffMember>(`staff/${staffId}`);
    return response.data;
  },

  // Create Staff Member
  createStaff: async (data: CreateStaffRequest): Promise<StaffMember> => {
    const response = await apiClient.post<StaffMember>('staff', {
      ...data,
      status: data.status || 'pending',
    });
    return response.data;
  },

  // Update Staff Status
  updateStaffStatus: async (staffId: string, data: UpdateStaffStatusRequest): Promise<StaffMember> => {
    const response = await apiClient.patch<StaffMember>(`staff/${staffId}/status`, data);
    return response.data;
  },

  // Delete Staff
  deleteStaff: async (staffId: string): Promise<void> => {
    await apiClient.delete(`staff/${staffId}`);
  },
};

