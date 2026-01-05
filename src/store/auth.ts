import { create } from 'zustand';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  setToken: (token: string | null) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Initialize from localStorage
  const token = localStorage.getItem('token');
  
  return {
    token: token,
    isAuthenticated: !!token,
    setToken: (token) => {
      set({ token, isAuthenticated: !!token });
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    },
    logout: () => {
      set({ token: null, isAuthenticated: false });
      localStorage.removeItem('token');
    },
    initialize: () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        set({ token: storedToken, isAuthenticated: true });
      }
    },
  };
});

