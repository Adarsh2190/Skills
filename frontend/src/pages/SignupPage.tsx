import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import SkillHeader from '@/components/SkillHeader';

export default function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';
  const { register, loading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await register(email, password, name || undefined);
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
            to="/login"
            className="rounded-lg bg-white px-3 py-1.5 font-semibold text-sky-700 hover:bg-sky-50"
          >
            Sign in
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="mt-8 grid gap-8 overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-xl shadow-sky-100/60 lg:grid-cols-[1.1fr_1fr]">
          <section className="bg-gradient-to-br from-sky-700 to-cyan-700 p-8 text-white sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-100">Join SkillTrackr</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">Create your growth account</h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-sky-100 sm:text-base">
              Build your personalized career roadmap, manage goals, and keep progress visible every week.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                'Role-based learning paths',
                'Weekly progress tracking',
                'Project milestone planning',
                'Skill portfolio growth',
              ].map((feature) => (
                <div key={feature} className="rounded-xl bg-white/15 px-4 py-3 text-sm font-medium">
                  {feature}
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 sm:p-10">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sign up</h2>
            <p className="mt-2 text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-800">
                Sign in
              </Link>
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                  Full name <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  placeholder="Your name"
                />
              </div>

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
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  placeholder="At least 6 characters"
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
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
