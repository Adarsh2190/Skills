import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const POPULAR_ROUTES = [
  { source: 'Delhi', destination: 'Agra' },
  { source: 'Mumbai', destination: 'Pune' },
  { source: 'Bangalore', destination: 'Chennai' },
  { source: 'Bangalore', destination: 'Hyderabad' },
  { source: 'Delhi', destination: 'Jaipur' },
  { source: 'Chennai', destination: 'Bangalore' },
];

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(getDefaultDate());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source.trim() || !destination.trim() || !date) return;
    const params = new URLSearchParams({
      source: source.trim(),
      destination: destination.trim(),
      date,
    });
    navigate(`/buses?${params.toString()}`);
  };

  const pickRoute = (s: string, d: string) => {
    setSource(s);
    setDestination(d);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-xl font-bold text-orange-600">
              BusHub
            </Link>
            <Link
              to="/"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              ← Home
            </Link>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Find & Book Buses
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Search across thousands of buses and find the perfect ride for your journey.
          </p>

          {/* Search Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="source"
                  className="block text-sm font-semibold text-gray-900"
                >
                  From
                </label>
                <input
                  id="source"
                  type="text"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="Departure city"
                  className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="destination"
                  className="block text-sm font-semibold text-gray-900"
                >
                  To
                </label>
                <input
                  id="destination"
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Arrival city"
                  className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="date"
                  className="block text-sm font-semibold text-gray-900"
                >
                  Travel Date
                </label>
                <input
                  id="date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition-all hover:bg-orange-600 active:scale-95 sm:text-sm"
                >
                  Search
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Popular Routes Section */}
      <div className="bg-gray-50 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900">Popular Routes</h2>
          <p className="mt-2 text-gray-600">
            Quick access to our most traveled routes
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_ROUTES.map(({ source: s, destination: d }) => (
              <button
                key={`${s}-${d}`}
                type="button"
                onClick={() => {
                  pickRoute(s, d);
                  // Trigger form submission
                  const params = new URLSearchParams({
                    source: s,
                    destination: d,
                    date,
                  });
                  navigate(`/buses?${params.toString()}`);
                }}
                className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-all hover:border-orange-300 hover:shadow-md"
              >
                <p className="font-semibold text-gray-900">
                  {s} → {d}
                </p>
                <p className="mt-1 text-xs text-gray-500">Click to search</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900">Why Book With Us?</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                <span className="text-xl">🚌</span>
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Extensive Fleet</h3>
              <p className="mt-2 text-sm text-gray-600">
                Choose from thousands of buses across all major routes.
              </p>
            </div>
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                <span className="text-xl">💰</span>
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Best Prices</h3>
              <p className="mt-2 text-sm text-gray-600">
                Get the lowest fares with our price match guarantee.
              </p>
            </div>
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                <span className="text-xl">📲</span>
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">Easy Booking</h3>
              <p className="mt-2 text-sm text-gray-600">
                Book instantly and receive instant confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
