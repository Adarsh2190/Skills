import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import SkillHeader from '@/components/SkillHeader';
import { CAREER_TRACKS } from '@/data/careerTracks';

const DOMAINS = ['Web Development', 'Data', 'AI/ML', 'Product', 'Design'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function LandingPage() {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [targetMonth, setTargetMonth] = useState('2026-06');

  const goToTracks = (selectedDomain: string, selectedLevel: string, target: string) => {
    const params = new URLSearchParams({
      domain: selectedDomain,
      level: selectedLevel,
      target,
    });
    navigate(`/skills?${params.toString()}`);
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="tickets"
        rightSlot={
          token ? (
            <Link
              to="/dashboard"
              className="rounded-lg border border-sky-300 px-3 py-1.5 text-white transition hover:bg-sky-600"
            >
              My Growth Plan
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sky-50 hover:text-white">
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-white px-3 py-1.5 font-semibold text-sky-700 hover:bg-sky-50"
              >
                Sign up
              </Link>
            </>
          )
        }
      />

      <section className="relative overflow-hidden bg-gradient-to-r from-sky-800 via-blue-700 to-cyan-700">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-3xl text-center text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-100">
              Skill And Career Growth Tracker
            </p>
            <h1 className="mt-3 text-4xl font-bold sm:text-6xl">Plan. Learn. Grow.</h1>
            <p className="mt-4 text-sm text-cyan-100 sm:text-base">
              Track your skill development with guided career paths, milestones, and weekly progress.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              goToTracks(domain, level, targetMonth);
            }}
            className="mx-auto mt-10 grid max-w-5xl gap-3 rounded-2xl bg-white p-4 shadow-2xl sm:grid-cols-[1fr_1fr_1fr_auto] sm:p-5"
          >
            <div>
              <label htmlFor="domain" className="block text-xs font-semibold uppercase text-slate-500">
                Domain
              </label>
              <select
                id="domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              >
                {DOMAINS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="level" className="block text-xs font-semibold uppercase text-slate-500">
                Current Level
              </label>
              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              >
                {LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="target" className="block text-xs font-semibold uppercase text-slate-500">
                Target Month
              </label>
              <input
                id="target"
                type="month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <button
              type="submit"
              className="mt-5 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800"
            >
              Find Career Paths
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-8 text-white">
            <div className="text-center">
              <p className="text-3xl font-bold">120+</p>
              <p className="text-xs text-cyan-100">Skill Modules</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">40+</p>
              <p className="text-xs text-cyan-100">Career Tracks</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">10k+</p>
              <p className="text-xs text-cyan-100">Active Learners</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-3xl font-bold text-slate-900">Popular Career Paths</h2>
        <p className="mt-2 text-sm text-slate-600">Curated paths with project-first learning</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAREER_TRACKS.slice(0, 6).map((track) => (
            <button
              type="button"
              key={track.id}
              onClick={() => goToTracks(track.domain, track.level, targetMonth)}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{track.level}</span>
                <span className="font-semibold text-sky-700">{track.duration}</span>
              </div>
              <p className="mt-3 text-lg font-semibold text-slate-900">{track.title}</p>
              <p className="mt-1 text-sm text-slate-600">{track.domain}</p>
              <p className="mt-3 text-xs font-semibold text-emerald-700">{track.salaryRange}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">Architecture Positioning</h2>
          <p className="mt-3 text-sm text-slate-600">
            User → Frontend → API Gateway → Skill Service → Skill DB, with Redis for analytics cache.
            Optional integrations: AI Service (career prediction) and Market Data API (salary + demand insights).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Frontend', 'API Gateway', 'Skill Service', 'Skill DB', 'Redis Cache', 'AI Service', 'Market API'].map(
              (item) => (
                <span key={item} className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Premium Features</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Market demand integration</li>
              <li>5-year salary prediction</li>
              <li>Career roadmap planning</li>
              <li>AI skill gap analysis</li>
              <li>Certification ROI analysis</li>
            </ul>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Future Phase</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Skill clustering (AI grouping)</li>
              <li>Auto resume builder</li>
              <li>LinkedIn sync</li>
              <li>Job recommendation engine</li>
              <li>Peer benchmarking</li>
            </ul>
          </article>
        </div>
      </section>

      {!token ? (
        <section className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6">
          <p className="text-sm text-slate-600">
            Sign in to save your plan, track streaks, and monitor skill milestones.
          </p>
          <Link
            to="/login"
            className="mt-4 inline-block rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Start Tracking
          </Link>
        </section>
      ) : null}
    </main>
  );
}
