import axios from 'axios';
import apiClient from './axios';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  // Add other response fields if available
  [key: string]: any;
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axios.post<LoginResponse>('https://panel.iconapp.co/api/v1/auth/signin', credentials);
    return response.data;
  },
};

