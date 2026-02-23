import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '@/lib/api';

type BusDetail = {
  id: number;
  busNumber: string;
  operatorName: string;
  totalSeats: number;
  busType: string;
  schedules: Array<{
    id: number;
    route: { source: string; destination: string; distanceKm: number };
    travelDate: string;
    departureTime: string;
    arrivalTime: string;
    price: number;
  }>;
};

export default function BusDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [bus, setBus] = useState<BusDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api
      .get<{ bus: BusDetail }>(`/api/bus/${id}`)
      .then((res) => setBus(res.data.bus))
      .catch((err) => setError(err.response?.data?.error ?? 'Failed to load bus'))
      .finally(() => setLoading(false));
  }, [id]);

  if (!id) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <p className="text-slate-400">Invalid bus ID</p>
        <Link to="/search" className="mt-4 text-emerald-400 hover:text-emerald-300">
          ← Search buses
        </Link>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <div className="mx-auto max-w-2xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-white/10" />
          <div className="h-32 rounded-xl bg-white/5" />
        </div>
      </main>
    );
  }

  if (error || !bus) {
    return (
      <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900 p-6">
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-6">
          <p className="text-rose-200">{error ?? 'Bus not found'}</p>
          <Link to="/search" className="mt-4 inline-block text-emerald-400 hover:text-emerald-300">
            ← Search buses
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link
          to="/search"
          className="mb-6 inline-block text-sm text-slate-400 hover:text-slate-300"
        >
          ← Back to search
        </Link>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-2xl font-semibold text-white">{bus.operatorName}</h1>
          <p className="mt-1 text-slate-400">{bus.busNumber} · {bus.busType}</p>
          <p className="mt-2 text-sm text-slate-300">{bus.totalSeats} seats</p>
          {bus.schedules.length > 0 && (
            <div className="mt-6 space-y-4">
              <h2 className="text-sm font-medium text-slate-400">Schedules</h2>
              {bus.schedules.map((s) => (
                <div
                  key={s.id}
                  className="rounded-lg border border-white/10 bg-black/20 p-4"
                >
                  <p className="text-white">
                    {s.route.source} → {s.route.destination}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {s.travelDate} · {s.route.distanceKm} km
                  </p>
                  <p className="mt-2 font-medium text-emerald-400">
                    ₹{s.price} per seat
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
