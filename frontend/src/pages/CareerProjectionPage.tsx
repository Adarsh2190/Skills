import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SkillHeader from '@/components/SkillHeader';
import { api } from '@/lib/api';

type ProjectionPoint = {
  year: number;
  predictedSkillMastery: number;
  predictedSalary: number;
  predictedRole: string;
};

type ProjectionResponse = {
  currentVelocityHoursPerWeek: number;
  marketGrowthRate: number;
  projection: ProjectionPoint[];
  riskAnalysis: {
    burnoutRisk: string;
    marketRisk: string;
  };
  recommendedSkills: string[];
};

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CareerProjectionPage() {
  const [data, setData] = useState<ProjectionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<ProjectionResponse>('/api/career/projection')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.error ?? 'Failed to load projection'))
      .finally(() => setLoading(false));
  }, []);

  const maxSalary = useMemo(() => {
    if (!data?.projection?.length) return 1;
    return Math.max(...data.projection.map((point) => point.predictedSalary));
  }, [data]);

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="bookings"
        rightSlot={
          <Link
            to="/dashboard"
            className="rounded-lg border border-sky-300 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            Back to Dashboard
          </Link>
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900">5-Year Career Projection</h1>
        <p className="mt-2 text-sm text-slate-600">
          Salary trajectory, role progression, and risk indicators based on your learning velocity and market growth.
        </p>
      </section>

      {loading ? (
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-8">
            <div className="h-6 w-44 rounded bg-slate-200" />
            <div className="mt-4 h-40 rounded bg-slate-200" />
          </div>
        </section>
      ) : null}

      {!loading && error ? (
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">{error}</div>
        </section>
      ) : null}

      {!loading && data ? (
        <section className="mx-auto max-w-6xl space-y-6 px-4 pb-10 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Current Skill Velocity</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{data.currentVelocityHoursPerWeek} hrs/week</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Market Growth</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{data.marketGrowthRate}%</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Year 5 Role Prediction</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {data.projection[data.projection.length - 1]?.predictedRole ?? 'N/A'}
              </p>
            </article>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Salary Projection</h2>
            <div className="mt-5 space-y-4">
              {data.projection.map((point) => (
                <div key={point.year}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{point.year}</span>
                    <span className="font-semibold text-slate-900">{formatMoney(point.predictedSalary)}</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-700"
                      style={{ width: `${(point.predictedSalary / maxSalary) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Risk Analysis</h3>
              <div className="mt-4 space-y-3 text-sm">
                <p className="text-slate-700">
                  Burnout Risk: <span className="font-semibold">{data.riskAnalysis.burnoutRisk}</span>
                </p>
                <p className="text-slate-700">
                  Market Risk: <span className="font-semibold">{data.riskAnalysis.marketRisk}</span>
                </p>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Recommended Skills</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {data.recommendedSkills.length ? (
                  data.recommendedSkills.map((skill) => (
                    <span key={skill} className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-600">No recommendation available yet.</p>
                )}
              </div>
            </article>
          </div>
        </section>
      ) : null}
    </main>
  );
}
