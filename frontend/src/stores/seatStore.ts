import { create } from 'zustand';
import { api } from '@/lib/api';
import { openPaythmCheckout } from '@/lib/paythm';

export type SeatStatus = {
  id: number;
  seatNumber: string;
  seatType: string;
  isBooked: boolean;
  isLocked: boolean;
  isLockedByMe: boolean;
  lockedBy: number | null;
};

export type SeatsResponse = {
  scheduleId: number;
  busId: number;
  seats: SeatStatus[];
};

export type BookingResult = {
  id: number;
  totalAmount: number;
  bookingStatus: string;
  seats: { seatNumber: string; seatType: string }[];
  schedule: { source: string; destination: string; travelDate: string };
};

type SeatState = {
  loading: boolean;
  data: SeatsResponse | null;
  error: string | null;
  selectedSeats: number[];
  paymentLoading: boolean;
  fetchSeats: (scheduleId: number) => Promise<void>;
  toggleSeat: (seatId: number) => void;
  clearSelection: () => void;
  lockSeat: (scheduleId: number, seatId: number) => Promise<void>;
  cancelLock: (scheduleId: number, seatId: number) => Promise<void>;
  confirmBooking: (scheduleId: number, seatIds: number[]) => Promise<void>;
  payWithPaythm: (scheduleId: number, seatIds: number[]) => Promise<{ booking: BookingResult }>;
};

export const useSeatStore = create<SeatState>((set, get) => ({
  loading: false,
  data: null,
  error: null,
  selectedSeats: [],
  paymentLoading: false,

  fetchSeats: async (scheduleId) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<SeatsResponse>('/api/booking/seats', {
        params: { scheduleId },
      });
      set({ data: res.data, loading: false });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Failed to fetch seats');
      set({ error: message, loading: false });
    }
  },

  toggleSeat: (seatId) => {
    const { selectedSeats } = get();
    if (selectedSeats.includes(seatId)) {
      set({ selectedSeats: selectedSeats.filter((id) => id !== seatId) });
    } else {
      set({ selectedSeats: [...selectedSeats, seatId] });
    }
  },

  clearSelection: () => set({ selectedSeats: [] }),

  lockSeat: async (scheduleId, seatId) => {
    try {
      await api.post('/api/booking/lock-seat', { scheduleId, seatId });
      await get().fetchSeats(scheduleId);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Failed to lock seat');
      throw new Error(message);
    }
  },

  cancelLock: async (scheduleId, seatId) => {
    try {
      await api.post('/api/booking/cancel', { scheduleId, seatId });
      await get().fetchSeats(scheduleId);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Failed to cancel lock');
      throw new Error(message);
    }
  },

  confirmBooking: async (scheduleId, seatIds) => {
    try {
      await api.post('/api/booking/confirm', { scheduleId, seatIds });
      set({ selectedSeats: [] });
      await get().fetchSeats(scheduleId);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Failed to confirm booking');
      throw new Error(message);
    }
  },

  payWithPaythm: async (scheduleId, seatIds) => {
    set({ paymentLoading: true });
    try {
      const orderRes = await api.post<{
        orderId: string;
        amountPaise: number;
        key: string;
        upiId?: string | null;
        upiQrUrl?: string | null;
      }>('/api/payment/create-order', { scheduleId, seatIds });
      const { orderId, amountPaise, key, upiId, upiQrUrl } = orderRes.data;

      // Open Paythm modal to let user scan or enter transaction id
      const result = await openPaythmCheckout({
        orderId,
        amount: amountPaise / 100,
        upiId,
        upiQrUrl,
      });

      // Verify with backend
      try {
        const verifyRes = await api.post<{
          message: string;
          booking: BookingResult;
        }>('/api/payment/verify', {
          paythm_order_id: result.paythm_order_id,
          paythm_transaction_id: result.paythm_transaction_id,
        });
        set({ selectedSeats: [], paymentLoading: false });
        await get().fetchSeats(scheduleId);
        return { booking: verifyRes.data.booking };
      } catch (err: unknown) {
        set({ paymentLoading: false });
        const axiosErr = err as {
          response?: { data?: { error?: string } };
          message?: string;
        };
        const message =
          axiosErr.response?.data?.error ??
          (err instanceof Error ? err.message : 'Payment verification failed');
        throw new Error(message);
      }
    } catch (err: unknown) {
      set({ paymentLoading: false });
      const axiosErr = err as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.error ??
        (err instanceof Error ? err.message : 'Payment failed');
      throw new Error(message);
    }
  },
}));
