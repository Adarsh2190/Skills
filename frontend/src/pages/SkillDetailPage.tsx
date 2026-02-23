import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SkillHeader from '@/components/SkillHeader';
import { api } from '@/lib/api';

type SkillLog = {
  id: number;
  hours: number;
  sessionType: string;
  date: string;
};

type Certification = {
  id: number;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  fileUrl: string | null;
};

type Skill = {
  id: number;
  name: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  totalHours: number;
  logs: SkillLog[];
  certifications: Certification[];
};

type Market = {
  demandScore: number;
  avgSalary: number;
  growthRate: number;
  marketScore: number;
  competitionRatio: number;
  undervaluedBadge: boolean;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const skillId = Number(id);

  const [skill, setSkill] = useState<Skill | null>(null);
  const [market, setMarket] = useState<Market | null>(null);
  const [hours, setHours] = useState('2');
  const [sessionType, setSessionType] = useState('practice');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!skillId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ skill: Skill; market: Market | null }>(`/api/skills/${skillId}`);
      setSkill(res.data.skill);
      const marketRes = await api.get<{ market: Market }>(`/api/market/${encodeURIComponent(res.data.skill.name)}`);
      setMarket(marketRes.data.market);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error ?? 'Failed to load skill detail');
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  useEffect(() => {
    load();
  }, [load]);

  const weeklyGraph = useMemo(() => {
    const points = new Array(7).fill(0);
    if (!skill) return points;
    const today = new Date();
    for (const log of skill.logs) {
      const d = new Date(log.date);
      const diff = Math.floor((today.getTime() - d.getTime()) / (24 * 60 * 60 * 1000));
      if (diff >= 0 && diff < 7) {
        points[6 - diff] += log.hours;
      }
    }
    return points;
  }, [skill]);

  async function addHours(e: React.FormEvent) {
    e.preventDefault();
    if (!skill) return;
    try {
      await api.post('/api/skills/log-hours', {
        skillId: skill.id,
        hours: Number(hours),
        sessionType,
      });
      await load();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error ?? 'Failed to add hours');
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f4f7fb]">
        <SkillHeader active="tickets" />
        <div className="mx-auto max-w-4xl animate-pulse px-4 py-10 sm:px-6">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="mt-4 h-56 rounded-xl bg-slate-200" />
        </div>
      </main>
    );
  }

  if (error || !skill) {
    return (
      <main className="min-h-screen bg-[#f4f7fb]">
        <SkillHeader active="tickets" />
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">{error ?? 'Skill not found'}</div>
        </div>
      </main>
    );
  }

  const progressPercent = Math.min(100, Math.round((skill.currentLevel / Math.max(skill.targetLevel, 1)) * 100));

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="tickets"
        rightSlot={
          <Link
            to="/skills"
            className="rounded-lg border border-sky-300 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            Back to Skills
          </Link>
        }
      />

      <section className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{skill.category}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{skill.name}</h1>
          <p className="mt-3 text-sm text-slate-600">Target level {skill.targetLevel}% • Current level {skill.currentLevel}%</p>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-cyan-600" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Progress toward target: {progressPercent}% • Total hours: {skill.totalHours.toFixed(1)}</p>

          <form onSubmit={addHours} className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="Hours invested"
            />
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            >
              <option value="course">Course</option>
              <option value="project">Project</option>
              <option value="practice">Practice</option>
              <option value="assessment">Assessment</option>
            </select>
            <button className="rounded-lg bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-800">
              Log Hours
            </button>
          </form>
        </article>

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Weekly Learning Graph</h2>
            <div className="mt-4 flex h-36 items-end gap-2">
              {weeklyGraph.map((value, index) => (
                <div key={index} className="flex-1">
                  <div className="h-32 rounded-t bg-slate-100">
                    <div
                      className="w-full rounded-t bg-sky-700"
                      style={{ height: `${Math.min(100, value * 20)}%`, marginTop: `${100 - Math.min(100, value * 20)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-center text-[10px] text-slate-500">D{index + 1}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Market Demand Indicator</h2>
            {market ? (
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <p>Demand Score: <span className="font-semibold">{market.demandScore}</span></p>
                <p>Avg Salary: <span className="font-semibold">{formatMoney(market.avgSalary)}</span></p>
                <p>Growth Rate: <span className="font-semibold">{market.growthRate}%</span></p>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${market.marketScore}%` }} />
                </div>
                {market.undervaluedBadge ? (
                  <span className="inline-block rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                    Undervalued Skill
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-600">Market data unavailable.</p>
            )}
          </article>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Certifications</h2>
          <div className="mt-4 space-y-3">
            {skill.certifications.length ? (
              skill.certifications.map((cert) => (
                <div key={cert.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{cert.title}</p>
                  <p className="text-sm text-slate-600">{cert.issuer}</p>
                  <p className="text-xs text-slate-500">Issue: {cert.issueDate.slice(0, 10)} {cert.expiryDate ? `• Expiry: ${cert.expiryDate.slice(0, 10)}` : ''}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-600">No certifications linked to this skill yet.</p>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
