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
  employeeId?: string;
  role: string;
  sede?: string;
  isActive?: boolean;
  preferredCategories?: Category[];
  managedCategories?: Category[];
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  showAllSites: boolean;
  loading: boolean;
  error: string | null;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  setShowAllSites: (showAll: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  showAllSites: localStorage.getItem('showAllSites') === 'true',
  loading: false,
  error: null,
  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, error: null });
  },
  setUser: (user) => {
    set({ user });
  },
  setShowAllSites: (showAllSites) => {
    localStorage.setItem('showAllSites', showAllSites.toString());
    set({ showAllSites });
  },
  setLoading: (loading) => {
    set({ loading });
  },
  setError: (error) => {
    set({ error });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('showAllSites');
    set({ user: null, token: null, error: null, showAllSites: false });
  },
}));
