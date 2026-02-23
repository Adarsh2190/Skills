import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SkillHeader from '@/components/SkillHeader';
import { api } from '@/lib/api';

const DOMAINS = ['Web Development', 'Data', 'AI/ML', 'Product', 'Design'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const QUICK_OPTIONS = [
  { domain: 'Web Development', level: 'Beginner', target: '2026-05', title: 'Frontend Starter Path' },
  { domain: 'Data', level: 'Beginner', target: '2026-06', title: 'Data Analyst Launchpad' },
  { domain: 'AI/ML', level: 'Advanced', target: '2026-09', title: 'ML Engineer Pro Track' },
  { domain: 'Product', level: 'Intermediate', target: '2026-07', title: 'Product Management Track' },
  { domain: 'Design', level: 'Beginner', target: '2026-05', title: 'UI/UX Career Sprint' },
  { domain: 'Web Development', level: 'Intermediate', target: '2026-08', title: 'Backend System Design Track' },
];

export default function SearchPage() {
  const navigate = useNavigate();
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [target, setTarget] = useState('2026-06');
  const [skillName, setSkillName] = useState('');
  const [createStatus, setCreateStatus] = useState<string | null>(null);

  const goToResults = (selectedDomain: string, selectedLevel: string, selectedTarget: string) => {
    const params = new URLSearchParams({ domain: selectedDomain, level: selectedLevel, target: selectedTarget });
    navigate(`/skills?${params.toString()}`);
  };

  async function createSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!skillName.trim()) return;
    setCreateStatus(null);
    try {
      await api.post('/api/skills', {
        name: skillName.trim(),
        category: domain,
        targetLevel: level === 'Beginner' ? 45 : level === 'Intermediate' ? 70 : 90,
      });
      setCreateStatus('Skill added successfully.');
      setSkillName('');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setCreateStatus(axiosErr.response?.data?.error ?? 'Failed to create skill');
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="tickets"
        rightSlot={
          <Link
            to="/"
            className="rounded-lg border border-sky-300 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            Back to Home
          </Link>
        }
      />

      <section className="relative overflow-hidden bg-gradient-to-r from-sky-800 via-blue-700 to-cyan-700">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-2xl text-white">
            <h1 className="text-4xl font-bold sm:text-5xl">Find Your Next Career Path</h1>
            <p className="mt-3 text-sm text-cyan-100 sm:text-base">
              Choose your domain, level, and target month to generate focused growth paths.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              goToResults(domain, level, target);
            }}
            className="mt-8 grid gap-3 rounded-2xl bg-white p-4 shadow-2xl sm:grid-cols-[1fr_1fr_1fr_auto] sm:p-5"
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
                Level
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
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <button
              type="submit"
              className="mt-5 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800"
            >
              Search Paths
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-3xl font-bold text-slate-900">Quick Picks</h2>
        <p className="mt-2 text-sm text-slate-600">Start from recommended skill tracks</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_OPTIONS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => goToResults(item.domain, item.level, item.target)}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{item.domain}</span>
                <span className="font-semibold text-sky-700">{item.level}</span>
              </div>
              <p className="mt-3 text-lg font-semibold text-slate-900">{item.title}</p>
              <p className="mt-2 text-xs text-slate-500">Target: {item.target}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Build Skill CRUD</h2>
          <p className="mt-2 text-sm text-slate-600">
            Add a skill to start progress tracking, analytics, and career scoring.
          </p>
          <form onSubmit={createSkill} className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
            <input
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="e.g., React, SQL, System Design"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            >
              {DOMAINS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800">
              Add Skill
            </button>
          </form>
          {createStatus ? <p className="mt-3 text-sm text-slate-700">{createStatus}</p> : null}
        </div>
      </section>
    </main>
  );
}
