import { create } from 'zustand';
import { api } from '@/lib/api';

const TOKEN_KEY = 'auth-token';
const USER_KEY = 'auth-user';

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  init: () => void;
  register: (email: string, password: string, name?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
};

function loadStored(): { token: string | null; user: AuthUser | null } {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const userJson = localStorage.getItem(USER_KEY);
    const user = userJson ? (JSON.parse(userJson) as AuthUser) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

function persist(token: string | null, user: AuthUser | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  loading: false,
  error: null,

  init: () => {
    const { token, user } = loadStored();
    set({ token, user });
  },

  register: async (email, password, name) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{
        token: string;
        user: AuthUser;
      }>('/api/auth/register', { email, password, name });
      const { token, user } = res.data;
      persist(token, user);
      set({ token, user, loading: false, error: null });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Registration failed');
      set({ error: message, loading: false });
      throw err;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{
        token: string;
        user: AuthUser;
      }>('/api/auth/login', { email, password });
      const { token, user } = res.data;
      persist(token, user);
      set({ token, user, loading: false, error: null });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Login failed');
      set({ error: message, loading: false });
      throw err;
    }
  },

  logout: () => {
    persist(null, null);
    set({ token: null, user: null });
  },

  clearError: () => set({ error: null }),
}));
