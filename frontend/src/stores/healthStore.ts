import { create } from 'zustand';
import { api } from '@/lib/api';

type HealthResponse = {
  status: 'ok' | 'degraded';
  message?: string;
  checks: {
    backend: 'ok';
    database: 'ok' | 'error' | 'unknown';
    redis: 'ok' | 'error' | 'unknown';
  };
};

type HealthState = {
  loading: boolean;
  data: HealthResponse | null;
  error: string | null;
  fetchHealth: () => Promise<void>;
};

export const useHealthStore = create<HealthState>((set) => ({
  loading: false,
  data: null,
  error: null,
  fetchHealth: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<HealthResponse>('/api/health');
      set({ data: res.data, loading: false });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; error?: string } }; message?: string };
      const message =
        axiosErr.response?.data?.message ??
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Failed to fetch /api/health');
      set({ error: message, loading: false });
    }
  },
}));

