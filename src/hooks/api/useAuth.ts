import { useState } from 'react';
import { authService, LoginRequest } from '../../lib/api/auth';
import { useAuthStore } from '../../store/auth';
import { toast } from 'sonner';

export const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setToken } = useAuthStore();

  const login = async (credentials: LoginRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(credentials);
      
      // Store token in localStorage and Zustand store
      localStorage.setItem('token', response.token);
      setToken(response.token);
      
      toast.success('Login successful!');
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      toast.error('Invalid username or password');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading, error };
};

