import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useBusSearchStore } from '@/stores/busSearchStore';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function calculateDuration(departure: string, arrival: string) {
  const dept = new Date(departure);
  const arrv = new Date(arrival);
  const diffMs = arrv.getTime() - dept.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

function BusCard({
  id,
  bus,
  route,
  departureTime,
  arrivalTime,
  price,
}: {
  id: number;
  bus: { id: number; busNumber: string; operatorName: string; busType: string; totalSeats: number };
  route: { source: string; destination: string; distanceKm: number };
  departureTime: string;
  arrivalTime: string;
  price: number;
}) {
  const duration = calculateDuration(departureTime, arrivalTime);
  
  return (
    <article className="rounded-2xl border border-gray-200 bg-white shadow-md transition-all hover:shadow-xl">
      <div className="p-4 sm:p-6">
        {/* Operator & Type */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">{bus.operatorName}</h3>
            <p className="text-sm text-gray-500">{bus.busNumber}</p>
          </div>
          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            {bus.busType}
          </span>
        </div>

        {/* Journey Details */}
        <div className="mb-5 grid grid-cols-3 gap-4 border-b border-gray-200 pb-5">
          <div>
            <p className="text-2xl font-bold text-gray-900">{formatTime(departureTime)}</p>
            <p className="text-xs text-gray-500">Departure</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-gray-500">{duration}</p>
            <div className="my-1 h-0.5 w-8 bg-gray-300" />
            <p className="text-xs text-gray-500">{route.distanceKm} km</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{formatTime(arrivalTime)}</p>
            <p className="text-xs text-gray-500">Arrival</p>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-orange-500">₹{price}</p>
            <p className="text-xs text-gray-500">per seat</p>
          </div>
          <Link
            to={`/seats/${id}`}
            className="rounded-lg bg-orange-500 px-6 py-3 font-medium text-white transition-all hover:bg-orange-600 active:scale-95"
          >
            View Seats
          </Link>
        </div>
      </div>
    </article>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
        >
          <div className="mb-4 flex justify-between">
            <div className="h-5 w-32 rounded bg-gray-200" />
            <div className="h-6 w-20 rounded-full bg-gray-200" />
          </div>
          <div className="mb-5 flex gap-6 border-b border-gray-200 pb-5">
            <div className="h-8 w-20 rounded bg-gray-200" />
            <div className="h-8 w-20 rounded bg-gray-200" />
            <div className="h-8 w-20 rounded bg-gray-200" />
          </div>
          <div className="flex justify-between">
            <div className="h-6 w-16 rounded bg-gray-200" />
            <div className="h-10 w-24 rounded-lg bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BusListingPage() {
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source') ?? '';
  const destination = searchParams.get('destination') ?? '';
  const date = searchParams.get('date') ?? '';

  const { loading, data, error, fetchBuses, reset } = useBusSearchStore();

  const [priceFilter, setPriceFilter] = useState<number>(10000);
  const [busTypeFilter, setBusTypeFilter] = useState<string>('');
  const [departureFilter, setDepartureFilter] = useState<string>('');

  const hasParams = source && destination && date;

  useEffect(() => {
    if (hasParams) {
      fetchBuses(source, destination, date);
    }
    return () => reset();
  }, [source, destination, date]);

  if (!hasParams) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <h2 className="text-lg font-semibold text-amber-900">
              Enter search criteria
            </h2>
            <p className="mt-2 text-sm text-amber-700">
              Use the search form to find buses by route and date.
            </p>
            <Link
              to="/search"
              className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600"
            >
              Go to Search
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Filter buses
  const filteredBuses = data?.buses.filter((b) => {
    if (b.price > priceFilter) return false;
    if (busTypeFilter && b.bus.busType !== busTypeFilter) return false;
    if (departureFilter) {
      const hour = parseInt(formatTime(b.departureTime).split(':')[0]);
      switch (departureFilter) {
        case 'early':
          if (hour >= 6) return false;
          break;
        case 'morning':
          if (hour < 6 || hour >= 12) return false;
          break;
        case 'afternoon':
          if (hour < 12 || hour >= 18) return false;
          break;
        case 'evening':
          if (hour < 18) return false;
          break;
      }
    }
    return true;
  }) ?? [];

  const busTypes = Array.from(
    new Set(data?.buses.map((b) => b.bus.busType) ?? [])
  );
  const maxPrice = Math.max(...(data?.buses.map((b) => b.price) ?? [0]));

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {source} → {destination}
            </h1>
            <p className="mt-1 text-sm text-gray-600">{date}</p>
          </div>
          <Link
            to="/search"
            className="w-fit rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            ← Modify Search
          </Link>
        </div>

        {loading && (
          <div className="space-y-4">
            <LoadingSkeleton />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-red-800">{error}</p>
            <button
              onClick={() => fetchBuses(source, destination, date)}
              className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && data && data.buses.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
            <p className="text-gray-600">No buses found for this route and date.</p>
            <Link
              to="/search"
              className="mt-4 inline-block font-medium text-orange-500 hover:text-orange-600"
            >
              Try a different search
            </Link>
          </div>
        )}

        {!loading && !error && data && data.buses.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Sidebar Filters */}
            <aside className="lg:col-span-1">
              <div className="sticky top-6 space-y-6 rounded-2xl border border-gray-200 bg-white p-6">
                <div>
                  <h3 className="font-semibold text-gray-900">Search Results</h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {filteredBuses.length} of {data.count} buses
                  </p>
                </div>

                {/* Price Filter */}
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900">Price</h4>
                  <div className="mt-4">
                    <input
                      type="range"
                      min="0"
                      max={maxPrice}
                      value={priceFilter}
                      onChange={(e) => setPriceFilter(Number(e.target.value))}
                      className="w-full accent-orange-500"
                    />
                    <p className="mt-2 text-sm text-gray-700">
                      Up to ₹<span className="font-semibold">{priceFilter}</span>
                    </p>
                  </div>
                </div>

                {/* Bus Type Filter */}
                {busTypes.length > 0 && (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-semibold text-gray-900">Bus Type</h4>
                    <div className="mt-3 space-y-2">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          checked={busTypeFilter === ''}
                          onChange={() => setBusTypeFilter('')}
                          className="accent-orange-500"
                        />
                        <span className="text-sm text-gray-700">All Types</span>
                      </label>
                      {busTypes.map((type) => (
                        <label key={type} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            checked={busTypeFilter === type}
                            onChange={() => setBusTypeFilter(type)}
                            className="accent-orange-500"
                          />
                          <span className="text-sm text-gray-700">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Departure Time Filter */}
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900">Departure Time</h4>
                  <div className="mt-3 space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={departureFilter === ''}
                        onChange={() => setDepartureFilter('')}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">Any Time</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={departureFilter === 'early'}
                        onChange={() => setDepartureFilter('early')}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">00:00 - 06:00</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={departureFilter === 'morning'}
                        onChange={() => setDepartureFilter('morning')}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">06:00 - 12:00</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={departureFilter === 'afternoon'}
                        onChange={() => setDepartureFilter('afternoon')}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">12:00 - 18:00</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={departureFilter === 'evening'}
                        onChange={() => setDepartureFilter('evening')}
                        className="accent-orange-500"
                      />
                      <span className="text-sm text-gray-700">18:00+</span>
                    </label>
                  </div>
                </div>

                {/* Reset Filters */}
                <button
                  onClick={() => {
                    setPriceFilter(maxPrice);
                    setBusTypeFilter('');
                    setDepartureFilter('');
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset Filters
                </button>
              </div>
            </aside>

            {/* Bus Cards */}
            <div className="lg:col-span-3">
              <div className="space-y-4">
                {filteredBuses.length > 0 ? (
                  filteredBuses.map((b) => (
                    <BusCard
                      key={b.id}
                      id={b.id}
                      bus={b.bus}
                      route={b.route}
                      departureTime={b.departureTime}
                      arrivalTime={b.arrivalTime}
                      price={b.price}
                    />
                  ))
                ) : (
                  <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
                    <p className="text-gray-600">No buses match your filters.</p>
                    <button
                      onClick={() => {
                        setPriceFilter(maxPrice);
                        setBusTypeFilter('');
                        setDepartureFilter('');
                      }}
                      className="mt-4 inline-block font-medium text-orange-500 hover:text-orange-600"
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
