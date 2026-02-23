import { create } from 'zustand';
import { api } from '@/lib/api';

export type BusSearchResult = {
  id: number;
  bus: {
    id: number;
    busNumber: string;
    operatorName: string;
    totalSeats: number;
    busType: string;
  };
  route: {
    source: string;
    destination: string;
    distanceKm: number;
  };
  departureTime: string;
  arrivalTime: string;
  travelDate: string;
  price: number;
};

export type BusSearchResponse = {
  source: string;
  destination: string;
  date: string;
  count: number;
  buses: BusSearchResult[];
  cached?: boolean;
};

type BusSearchState = {
  loading: boolean;
  data: BusSearchResponse | null;
  error: string | null;
  fetchBuses: (source: string, destination: string, date: string) => Promise<void>;
  reset: () => void;
};

export const useBusSearchStore = create<BusSearchState>((set) => ({
  loading: false,
  data: null,
  error: null,

  fetchBuses: async (source, destination, date) => {
    set({ loading: true, error: null, data: null });
    try {
      const res = await api.get<BusSearchResponse>('/api/bus/search', {
        params: { source, destination, date },
      });
      set({ data: res.data, loading: false });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Search failed');
      set({ error: message, loading: false });
    }
  },

  reset: () => set({ data: null, error: null }),
}));
