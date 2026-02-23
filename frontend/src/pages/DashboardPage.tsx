import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();

  return (
    <main className="min-h-full bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-white">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-300">
              Welcome back{user?.name ? `, ${user.name}` : ''}!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">{user?.email}</span>
            <button
              onClick={logout}
              className="rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
            >
              Log out
            </button>
          </div>
        </header>

        <section className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-medium text-white">Protected content</h2>
          <p className="mt-2 text-slate-300">
            This page is only accessible after logging in. Your session is
            stored in localStorage and the JWT is sent with each API request.
          </p>
          <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
            <pre className="text-sm text-slate-200">
              {JSON.stringify({ user }, null, 2)}
            </pre>
          </div>
        </section>

        <p className="mt-8">
          <Link
            to="/"
            className="text-sm text-slate-400 hover:text-slate-300"
          >
            ← Back to home
          </Link>
        </p>
      </div>
    </main>
  );
}
