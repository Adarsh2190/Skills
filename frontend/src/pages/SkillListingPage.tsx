import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SkillHeader from '@/components/SkillHeader';
import { api } from '@/lib/api';
import { CAREER_TRACKS } from '@/data/careerTracks';

type Skill = {
  id: number;
  name: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  totalHours: number;
};

function levelTag(level: number) {
  if (level < 35) return 'Beginner';
  if (level < 70) return 'Intermediate';
  return 'Advanced';
}

export default function SkillListingPage() {
  const [searchParams] = useSearchParams();
  const domain = searchParams.get('domain') ?? '';
  const level = searchParams.get('level') ?? '';

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get<{ skills: Skill[] }>('/api/skills')
      .then((res) => {
        if (mounted) setSkills(res.data.skills);
      })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.error ?? 'Failed to load skills');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function seedRecommendedSkills() {
    const templates = CAREER_TRACKS.slice(0, 6);
    await Promise.all(
      templates.map((track) =>
        api.post('/api/skills', {
          name: track.title,
          category: track.domain,
          targetLevel: track.level === 'Beginner' ? 45 : track.level === 'Intermediate' ? 70 : 90,
        })
      )
    );
    const res = await api.get<{ skills: Skill[] }>('/api/skills');
    setSkills(res.data.skills);
  }

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      if (domain && skill.category !== domain) return false;
      if (level && levelTag(skill.currentLevel) !== level) return false;
      if (skillFilter && !skill.name.toLowerCase().includes(skillFilter.toLowerCase())) return false;
      return true;
    });
  }, [skills, domain, level, skillFilter]);

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <SkillHeader
        active="tickets"
        rightSlot={
          <Link
            to="/search"
            className="rounded-lg border border-sky-300 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            Modify Search
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Skill Paths</h1>
          <p className="mt-1 text-sm text-slate-600">
            {domain || 'All Domains'} • {level || 'All Levels'}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <div className="sticky top-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h3 className="font-semibold text-slate-900">Filters</h3>
                <p className="mt-1 text-sm text-slate-600">{filteredSkills.length} skills found</p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h4 className="font-semibold text-slate-900">Skill Name</h4>
                <input
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="search skill"
                  className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>
          </aside>

          <section className="space-y-4 lg:col-span-3">
            {loading ? (
              <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-8">
                <div className="h-6 w-40 rounded bg-slate-200" />
                <div className="mt-4 h-24 rounded bg-slate-200" />
              </div>
            ) : null}

            {!loading && error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">{error}</div>
            ) : null}

            {!loading && !error && filteredSkills.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-slate-600">No skills match your filters.</p>
                <p className="mt-2 text-sm text-slate-500">Create skills using API `POST /skills` then refresh.</p>
                <button
                  onClick={seedRecommendedSkills}
                  className="mt-4 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  Add Recommended Skills
                </button>
              </div>
            ) : null}

            {!loading && !error
              ? filteredSkills.map((skill) => (
                  <article
                    key={skill.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-200 hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{skill.category}</p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900">{skill.name}</h2>
                        <p className="mt-2 text-sm text-slate-600">
                          Current Level {skill.currentLevel}% • Target {skill.targetLevel}%
                        </p>
                      </div>
                      <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                        {levelTag(skill.currentLevel)}
                      </span>
                    </div>

                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-cyan-600"
                        style={{ width: `${Math.min(skill.currentLevel, 100)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Hours invested: {skill.totalHours.toFixed(1)}h</p>

                    <div className="mt-5 flex justify-end">
                      <Link
                        to={`/skills/${skill.id}`}
                        className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800"
                      >
                        View Skill Detail
                      </Link>
                    </div>
                  </article>
                ))
              : null}
          </section>
        </div>
      </div>
    </main>
  );
}
