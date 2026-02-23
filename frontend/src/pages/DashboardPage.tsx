import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import SkillHeader from '@/components/SkillHeader';
import { api } from '@/lib/api';

type Skill = {
  id: number;
  name: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  totalHours: number;
};

type Analytics = {
  hoursPerSkill: Array<{ skillId: number; skillName: string; totalHours: number }>;
  weeklySkillHours: Record<string, number>;
  topSkillByTime: { skillId: number; skillName: string; totalHours: number } | null;
  streakCounter: number;
  weeklyLearningConsistency: number;
  monthlyImprovementRate: number;
  deepWorkVsShallowWorkRatio: number;
  weeklyGrowthLine: Array<{ week: string; hours: number }>;
  dailyConsistencyHeatmap: Array<{ date: string; hours: number }>;
};

type CareerScore = {
  score: number;
  breakdown: {
    skillMastery: number;
    marketRelevance: number;
    learningConsistency: number;
    incomeGrowth: number;
  };
};

type MarketRow = {
  skillName: string;
  demandScore: number;
  avgSalary: number;
  growthRate: number;
  marketScore: number;
  competitionRatio: number;
  undervaluedBadge: boolean;
};

function levelTag(level: number) {
  if (level < 35) return 'Beginner';
  if (level < 70) return 'Intermediate';
  return 'Advanced';
}

function RadarChart({ skills }: { skills: Skill[] }) {
  const max = Math.max(skills.length, 3);
  const radius = 70;
  const center = 90;

  const points = skills.slice(0, 6).map((skill, index) => {
    const angle = (Math.PI * 2 * index) / max - Math.PI / 2;
    const valueRadius = (skill.currentLevel / 100) * radius;
    const x = center + Math.cos(angle) * valueRadius;
    const y = center + Math.sin(angle) * valueRadius;
    const labelX = center + Math.cos(angle) * (radius + 18);
    const labelY = center + Math.sin(angle) * (radius + 18);
    return { x, y, labelX, labelY, label: skill.name.slice(0, 10) };
  });

  const polygon = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg viewBox="0 0 180 180" className="h-52 w-full">
      <circle cx="90" cy="90" r="70" fill="none" stroke="#cbd5e1" strokeWidth="1" />
      <circle cx="90" cy="90" r="52" fill="none" stroke="#e2e8f0" strokeWidth="1" />
      <circle cx="90" cy="90" r="35" fill="none" stroke="#e2e8f0" strokeWidth="1" />
      <polygon points={polygon} fill="rgba(3,105,161,0.25)" stroke="#0369a1" strokeWidth="2" />
      {points.map((point, index) => (
        <g key={`${point.label}-${index}`}>
          <circle cx={point.x} cy={point.y} r="2.5" fill="#0369a1" />
          <text x={point.labelX} y={point.labelY} fontSize="8" textAnchor="middle" fill="#334155">
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const firstName = useMemo(() => user?.name?.split(' ')[0] ?? 'Learner', [user?.name]);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [careerScore, setCareerScore] = useState<CareerScore | null>(null);
  const [marketRows, setMarketRows] = useState<MarketRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      try {
        const [skillsRes, analyticsRes, scoreRes] = await Promise.all([
          api.get<{ skills: Skill[] }>('/api/skills'),
          api.get<Analytics>('/api/skills/analytics'),
          api.get<CareerScore>('/api/career/score'),
        ]);

        if (!mounted) return;
        setSkills(skillsRes.data.skills);
        setAnalytics(analyticsRes.data);
        setCareerScore(scoreRes.data);

        const market = await Promise.all(
          skillsRes.data.skills.slice(0, 4).map(async (skill) => {
            try {
              const row = await api.get<{ market: MarketRow }>(`/api/market/${encodeURIComponent(skill.name)}`);
              return row.data.market;
            } catch {
              return null;
            }
          })
        );
        if (!mounted) return;
        setMarketRows(market.filter((m): m is MarketRow => Boolean(m)));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="bookings"
        rightSlot={
          <>
            <span className="max-w-36 truncate text-xs text-sky-100 sm:max-w-none sm:text-sm">
              {firstName}
              {user?.email ? ` • ${user.email}` : ''}
            </span>
            <button
              onClick={logout}
              className="rounded-lg border border-sky-300 px-3 py-1.5 text-white transition hover:bg-sky-600"
            >
              Log out
            </button>
          </>
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">Skill Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Career Growth Overview</h1>
            <p className="mt-2 text-sm text-slate-600">
              Multi-skill tracking with level progress, time analytics, and market alignment.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-slate-500">Career Growth Score</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{careerScore?.score ?? 0}</p>
            <p className="mt-1 text-xs text-slate-500">0-100 weighted momentum score</p>
            <Link
              to="/career/projection"
              className="mt-4 inline-block rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800"
            >
              View 5-Year Projection
            </Link>
          </article>
        </div>
      </section>

      {loading ? (
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-8">
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="mt-4 h-40 rounded bg-slate-200" />
          </div>
        </section>
      ) : null}

      {!loading ? (
        <section className="mx-auto max-w-6xl space-y-6 px-4 pb-10 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Multi-Skill Radar Chart</h2>
              {skills.length ? (
                <RadarChart skills={skills} />
              ) : (
                <p className="mt-4 text-sm text-slate-600">No skills found. Add skills from Skill Paths page.</p>
              )}
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Time Investment Chart</h2>
              <div className="mt-4 space-y-3">
                {(analytics?.hoursPerSkill ?? []).slice(0, 6).map((item) => {
                  const max = Math.max(...(analytics?.hoursPerSkill.map((s) => s.totalHours) ?? [1]));
                  return (
                    <div key={item.skillId}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-600">{item.skillName}</span>
                        <span className="font-semibold text-slate-900">{item.totalHours.toFixed(1)}h</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-sky-700"
                          style={{ width: `${(item.totalHours / max) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
                  Streak: <span className="font-semibold">{analytics?.streakCounter ?? 0} days</span>
                </p>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
                  Weekly: <span className="font-semibold">{analytics?.weeklyLearningConsistency ?? 0}%</span>
                </p>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
                  Deep/Shallow: <span className="font-semibold">{analytics?.deepWorkVsShallowWorkRatio ?? 0}</span>
                </p>
              </div>
            </article>
          </div>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Skill Level Progress Bars</h2>
            <div className="mt-4 space-y-4">
              {skills.map((skill) => (
                <div key={skill.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {skill.name} <span className="text-xs text-slate-500">({levelTag(skill.currentLevel)})</span>
                    </span>
                    <span className="font-semibold text-slate-900">
                      {skill.currentLevel}% / {skill.targetLevel}%
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-cyan-600 transition-all duration-500"
                      style={{ width: `${Math.min(skill.currentLevel, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Hours invested: {skill.totalHours.toFixed(1)}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Market Comparison Chart</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {marketRows.map((row) => (
                <div key={row.skillName} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">{row.skillName}</p>
                    {row.undervaluedBadge ? (
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                        Undervalued Skill
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Demand {row.demandScore} • Growth {row.growthRate}%</p>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${row.marketScore}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : null}
    </main>
  );
}
