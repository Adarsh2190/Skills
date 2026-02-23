import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useHealthStore } from '@/stores/healthStore';
import { useAuthStore } from '@/stores/authStore';

function StatusBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div
      className={[
        'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
        ok
          ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
          : 'bg-red-50 text-red-700 ring-1 ring-red-200',
      ].join(' ')}
    >
      <span className={['h-2 w-2 rounded-full', ok ? 'bg-green-500' : 'bg-red-500'].join(' ')} />
      {label}
    </div>
  );
}

export default function LandingPage() {
  const { loading, data, error, fetchHealth } = useHealthStore();
  const { token } = useAuthStore();

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  // ✅ SAFE ACCESS (important fix)
  const dbOk = data?.checks?.database === 'ok';
  const redisOk = data?.checks?.redis === 'ok';
  const apiOk = data?.status === 'ok';

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Header Navigation */}
      <header className="border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-orange-600">BusHub</h1>
            <div className="flex items-center gap-3">
              <Link
                to="/search"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Search
              </Link>
              {token ? (
                <Link
                  to="/dashboard"
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col justify-center">
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl">
              Book Your Next Bus Ride
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Find the best deals on bus tickets across India. Fast, secure, and reliable booking with real-time seat selection.
            </p>
            <div className="mt-10 flex gap-4">
              <Link
                to="/search"
                className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-all hover:bg-orange-600 active:scale-95"
              >
                Start Searching
              </Link>
              <button
                onClick={fetchHealth}
                disabled={loading}
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-900 hover:bg-gray-50 disabled:opacity-60"
              >
                {loading ? 'Checking…' : 'Check System'}
              </button>
            </div>
          </div>

          {/* System Health Card */}
          <div className="flex flex-col justify-center">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
              <h3 className="text-lg font-bold text-gray-900">System Status</h3>
              <p className="mt-2 text-sm text-gray-600">
                {loading
                  ? 'Checking system health...'
                  : error
                  ? 'Unable to fetch status'
                  : 'All systems operational'}
              </p>

              <div className="mt-6 space-y-3">
                <StatusBadge ok={apiOk} label={`API: ${data?.status ?? 'checking'}`} />
                <StatusBadge ok={dbOk} label={`Database: ${data?.checks?.database ?? 'checking'}`} />
                <StatusBadge ok={redisOk} label={`Cache: ${data?.checks?.redis ?? 'checking'}`} />
              </div>

              {data?.message && (
                <p className="mt-4 text-sm text-gray-700">{data.message}</p>
              )}

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {data && !error && (
                <pre className="mt-4 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-green-400">
                  {JSON.stringify(
                    { status: data.status, checks: data.checks },
                    null,
                    2
                  )}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose Us?</h2>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: '🚌', title: 'Wide Selection', desc: '5000+ buses daily' },
              { icon: '💰', title: 'Best Prices', desc: 'Price match guarantee' },
              { icon: '📱', title: 'Easy Booking', desc: 'Book in seconds' },
              { icon: '🔒', title: 'Secure Payment', desc: 'Multiple payment options' },
            ].map((item, i) => (
              <div key={i} className="rounded-xl bg-white p-6 shadow-sm">
                <div className="text-3xl">{item.icon}</div>
                <h3 className="mt-4 font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900">Ready to Book?</h2>
          <p className="mt-4 text-lg text-gray-600">
            Search for buses and book your tickets now
          </p>
          <Link
            to="/search"
            className="mt-8 inline-block rounded-lg bg-orange-500 px-8 py-4 font-semibold text-white transition-all hover:bg-orange-600 active:scale-95"
          >
            Search Buses Now
          </Link>
        </div>
      </div>
    </main>
  );
}
