import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import SkillHeader from '@/components/SkillHeader';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
  const { login, loading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch {
      // handled in store
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-cyan-50">
      <SkillHeader
        active="tickets"
        rightSlot={
          <Link
            to="/signup"
            className="rounded-lg bg-white px-3 py-1.5 font-semibold text-sky-700 hover:bg-sky-50"
          >
            Sign up
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="mt-8 grid gap-8 overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-xl shadow-sky-100/60 lg:grid-cols-[1.1fr_1fr]">
          <section className="bg-sky-700 p-8 text-white sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-100">Welcome Back</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">Continue your growth journey</h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-sky-100 sm:text-base">
              Access your skill roadmap, weekly goals, and progress analytics from one dashboard.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Track learning streaks and milestones',
                'Save career paths by domain and level',
                'Get structured weekly action plans',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3 rounded-xl bg-white/15 px-4 py-3">
                  <span className="text-lg">✓</span>
                  <p className="text-sm font-medium">{feature}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 sm:p-10">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sign in</h2>
            <p className="mt-2 text-sm text-slate-600">
              New to SkillTrackr?{' '}
              <Link to="/signup" className="font-semibold text-sky-700 hover:text-sky-800">
                Create an account
              </Link>
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  placeholder="Enter password"
                />
              </div>

              {error ? (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
