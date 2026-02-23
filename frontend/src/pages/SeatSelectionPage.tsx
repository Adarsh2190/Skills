import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSeatStore } from '@/stores/seatStore';
import { useAuthStore } from '@/stores/authStore';

function SeatButton({
  seat,
  isSelected,
  onToggle,
  onLock,
  onCancelLock,
  scheduleId,
}: {
  seat: {
    id: number;
    seatNumber: string;
    seatType: string;
    isBooked: boolean;
    isLocked: boolean;
    isLockedByMe: boolean;
  };
  isSelected: boolean;
  onToggle: () => void;
  onLock: (scheduleId: number, seatId: number) => Promise<void>;
  onCancelLock: (scheduleId: number, seatId: number) => Promise<void>;
  scheduleId: number;
}) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (seat.isBooked) return;
    if (seat.isLocked && !seat.isLockedByMe) return;

    if (seat.isLockedByMe) {
      setLoading(true);
      try {
        await onCancelLock(scheduleId, seat.id);
        if (isSelected) {
          onToggle();
        }
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Failed to cancel lock');
      } finally {
        setLoading(false);
      }
    } else if (isSelected) {
      onToggle();
    } else {
      setLoading(true);
      try {
        await onLock(scheduleId, seat.id);
        onToggle();
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Failed to lock seat');
      } finally {
        setLoading(false);
      }
    }
  };

  let className =
    'w-12 h-12 rounded-lg border-2 text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed';
  let label = seat.seatNumber;

  if (seat.isBooked) {
    className += ' bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed';
    label = 'X';
  } else if (seat.isLocked && !seat.isLockedByMe) {
    className += ' bg-amber-500/20 border-amber-500/50 text-amber-300 cursor-not-allowed';
    label = '🔒';
  } else if (seat.isLockedByMe) {
    className += ' bg-emerald-500/30 border-emerald-500 text-emerald-200';
  } else if (isSelected) {
    className += ' bg-emerald-600 border-emerald-400 text-white';
  } else {
    className += ' bg-white/10 border-white/20 text-slate-300 hover:bg-white/20';
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={seat.isBooked || (seat.isLocked && !seat.isLockedByMe) || loading}
      className={className}
      title={
        seat.isBooked
          ? 'Booked'
          : seat.isLocked && !seat.isLockedByMe
          ? 'Locked by another user'
          : seat.isLockedByMe
          ? 'Locked by you (click to unlock)'
          : isSelected
          ? 'Selected (click to deselect)'
          : 'Available (click to select)'
      }
    >
      {loading ? '...' : label}
    </button>
  );
}

export default function SeatSelectionPage() {
  const { scheduleId: scheduleIdStr } = useParams<{ scheduleId: string }>();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const {
    loading,
    data,
    error,
    selectedSeats,
    paymentLoading,
    fetchSeats,
    toggleSeat,
    clearSelection,
    lockSeat,
    cancelLock,
    payWithPaythm,
  } = useSeatStore();

  const scheduleId = scheduleIdStr ? parseInt(scheduleIdStr, 10) : null;

  useEffect(() => {
    if (!token) {
      navigate('/login', { state: { from: { pathname: window.location.pathname } } });
      return;
    }

    if (scheduleId && !Number.isNaN(scheduleId)) {
      fetchSeats(scheduleId);
      const interval = setInterval(() => {
        fetchSeats(scheduleId);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [scheduleId, token, fetchSeats, navigate]);

  const handleProceedToPay = async () => {
    if (!scheduleId || selectedSeats.length === 0) return;
    try {
      const { booking } = await payWithPaythm(scheduleId, selectedSeats);
      alert(
        `Booking confirmed! ID: ${booking.id}. ${booking.schedule.source} → ${booking.schedule.destination} on ${booking.schedule.travelDate}.`
      );
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed';
      alert(msg);
      if (msg.includes('cancelled')) {
        // Seat stays locked; user can unlock from selection
      }
    }
  };

  if (!scheduleId || Number.isNaN(scheduleId)) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <p className="text-slate-400">Invalid schedule ID</p>
        <Link to="/search" className="mt-4 text-emerald-400 hover:text-emerald-300">
          ← Search buses
        </Link>
      </main>
    );
  }

  if (loading && !data) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <div className="mx-auto max-w-4xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-white/10" />
          <div className="h-96 rounded-xl bg-white/5" />
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <div className="mx-auto max-w-4xl rounded-xl border border-rose-500/20 bg-rose-500/10 p-6">
          <p className="text-rose-200">{error}</p>
          <button
            onClick={() => fetchSeats(scheduleId)}
            className="mt-4 rounded-lg bg-rose-500/20 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/30"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  const seats = data?.seats ?? [];
  const sleeperSeats = seats.filter((s) => s.seatType === 'Sleeper');
  const seaterSeats = seats.filter((s) => s.seatType !== 'Sleeper');

  return (
    <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-semibold text-white">Select Seats</h1>
          <Link
            to="/buses"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            ← Back
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h2 className="mb-6 text-lg font-medium text-white">Seat Layout</h2>

              {sleeperSeats.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-center text-sm text-slate-400 mb-4">
                    <div className="inline-block bg-white/10 px-3 py-1 rounded">Driver</div>
                  </div>
                  {Array.from({ length: Math.ceil(sleeperSeats.length / 2) }).map((_, rowIdx) => {
                    const leftSeat = sleeperSeats[rowIdx * 2];
                    const rightSeat = sleeperSeats[rowIdx * 2 + 1];
                    return (
                      <div key={rowIdx} className="flex gap-8 justify-center">
                        <div>
                          {leftSeat && (
                            <SeatButton
                              seat={leftSeat}
                              isSelected={selectedSeats.includes(leftSeat.id)}
                              onToggle={() => toggleSeat(leftSeat.id)}
                              onLock={lockSeat}
                              onCancelLock={cancelLock}
                              scheduleId={scheduleId}
                            />
                          )}
                        </div>
                        <div className="w-16 border-t border-white/10 my-6" />
                        <div>
                          {rightSeat && (
                            <SeatButton
                              seat={rightSeat}
                              isSelected={selectedSeats.includes(rightSeat.id)}
                              onToggle={() => toggleSeat(rightSeat.id)}
                              onLock={() => lockSeat(scheduleId, rightSeat.id)}
                              onCancelLock={() => cancelLock(scheduleId, rightSeat.id)}
                              scheduleId={scheduleId}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {seaterSeats.map((seat) => (
                    <SeatButton
                      key={seat.id}
                      seat={seat}
                      isSelected={selectedSeats.includes(seat.id)}
                      onToggle={() => toggleSeat(seat.id)}
                      onLock={lockSeat}
                      onCancelLock={cancelLock}
                      scheduleId={scheduleId}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
              <h3 className="mb-3 text-sm font-medium text-slate-300">Legend</h3>
              <div className="flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded border-2 border-white/20 bg-white/10" />
                  <span className="text-slate-400">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded border-2 border-emerald-500 bg-emerald-600" />
                  <span className="text-slate-400">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded border-2 border-amber-500/50 bg-amber-500/20" />
                  <span className="text-slate-400">Locked (other user)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded border-2 border-emerald-500 bg-emerald-500/30" />
                  <span className="text-slate-400">Locked (you)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded border-2 border-slate-600 bg-slate-700" />
                  <span className="text-slate-400">Booked</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-4 rounded-2xl border border-white/10 bg-white/5 p-6">
              <h2 className="mb-4 text-lg font-medium text-white">Booking Summary</h2>
              <div className="space-y-3">
                <div className="text-sm text-slate-400">
                  Selected: {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''}
                </div>
                {selectedSeats.length > 0 && (
                  <>
                    <div className="space-y-2">
                      {selectedSeats.map((seatId) => {
                        const seat = seats.find((s) => s.id === seatId);
                        return (
                          <div key={seatId} className="text-sm text-slate-300">
                            Seat {seat?.seatNumber ?? seatId}
                          </div>
                        );
                      })}
                    </div>
                    <button
                      onClick={handleProceedToPay}
                      disabled={paymentLoading}
                      className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {paymentLoading ? 'Opening payment…' : 'Proceed to Pay'}
                    </button>
                    <button
                      onClick={clearSelection}
                      className="w-full rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                    >
                      Clear Selection
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
