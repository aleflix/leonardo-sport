import { create } from 'zustand';

interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  sede?: string;
  isActive?: boolean;
  preferredCategories?: Category[];
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,
  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, error: null });
  },
  setUser: (user) => {
    set({ user });
  },
  setLoading: (loading) => {
    set({ loading });
  },
  setError: (error) => {
    set({ error });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, error: null });
    window.location.href = '/login';
  },
}));
