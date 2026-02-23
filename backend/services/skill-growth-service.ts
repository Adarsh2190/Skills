import { getPrisma } from '@/lib/prisma';
import { getRedis } from '@/lib/redis';
import { ApiError } from '@/services/api-error';
import type { SessionType } from '@prisma/client';

type ProjectionYear = {
  year: number;
  predictedSkillMastery: number;
  predictedSalary: number;
  predictedRole: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function normalizeSessionType(raw: string): SessionType {
  const value = raw.trim().toLowerCase();
  if (value === 'course' || value === 'project' || value === 'practice') {
    return value;
  }
  return 'practice';
}

function requiredHoursForTarget(targetLevel: number) {
  if (targetLevel <= 40) return 120;
  if (targetLevel <= 70) return 260;
  return 420;
}

export async function createSkill(userId: number, input: {
  name: string;
  category: string;
  targetLevel?: number;
  currentLevel?: number;
}) {
  const prisma = getPrisma();
  if (!prisma?.skill) throw new ApiError(503, 'Database unavailable');

  const name = input.name?.trim();
  const category = input.category?.trim();
  if (!name || !category) throw new ApiError(400, 'name and category are required');

  return prisma.skill.create({
    data: {
      userId,
      name,
      category,
      targetLevel: clamp(input.targetLevel ?? 100, 1, 100),
      currentLevel: clamp(input.currentLevel ?? 0, 0, 100),
    },
  });
}

export async function getSkills(userId: number) {
  const prisma = getPrisma();
  if (!prisma?.skill) throw new ApiError(503, 'Database unavailable');
  return prisma.skill.findMany({
    where: { userId },
    include: { certifications: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getSkillById(userId: number, skillId: number) {
  const prisma = getPrisma();
  if (!prisma?.skill) throw new ApiError(503, 'Database unavailable');

  const skill = await prisma.skill.findFirst({
    where: { id: skillId, userId },
    include: {
      logs: { orderBy: { date: 'desc' }, take: 90 },
      certifications: { orderBy: { issueDate: 'desc' } },
    },
  });
  if (!skill) throw new ApiError(404, 'Skill not found');

  const market = await prisma.marketData.findUnique({
    where: { skillName: skill.name },
  });

  return { skill, market };
}

async function computeCurrentLevel(skillId: number, targetLevel: number, totalHours: number) {
  const prisma = getPrisma();
  if (!prisma?.skillLog || !prisma?.certification) throw new ApiError(503, 'Database unavailable');

  const manualLevel = clamp((totalHours / requiredHoursForTarget(targetLevel)) * 100, 0, 100);

  const logs = await prisma.skillLog.findMany({ where: { skillId } });
  const certCount = await prisma.certification.count({ where: { skillId } });

  const practiceHours = logs
    .filter((l) => l.sessionType === 'practice')
    .reduce((sum, item) => sum + item.hours, 0);
  const projectCount = logs.filter((l) => l.sessionType === 'project').length;
  const courseHours = logs
    .filter((l) => l.sessionType === 'course')
    .reduce((sum, item) => sum + item.hours, 0);

  const practiceScore = clamp((practiceHours / 140) * 100, 0, 100);
  const projectScore = clamp((projectCount / 8) * 100, 0, 100);
  const certScore = clamp((certCount / 5) * 100, 0, 100);
  const courseScore = clamp((courseHours / 80) * 100, 0, 100);

  const weightedLevel = clamp(
    practiceScore * 0.4 + projectScore * 0.3 + certScore * 0.2 + courseScore * 0.1,
    0,
    100
  );

  return Math.round((manualLevel + weightedLevel) / 2);
}

export async function logSkillHours(
  userId: number,
  input: { skillId: number; hours: number; sessionType: string; date?: string }
) {
  const prisma = getPrisma();
  if (!prisma?.skill || !prisma?.skillLog) throw new ApiError(503, 'Database unavailable');

  const skill = await prisma.skill.findFirst({ where: { id: input.skillId, userId } });
  if (!skill) throw new ApiError(404, 'Skill not found');

  if (!Number.isFinite(input.hours) || input.hours <= 0) {
    throw new ApiError(400, 'hours must be a positive number');
  }

  const date = input.date ? new Date(input.date) : new Date();
  if (Number.isNaN(date.getTime())) throw new ApiError(400, 'Invalid date');

  await prisma.skillLog.create({
    data: {
      skillId: skill.id,
      hours: input.hours,
      sessionType: normalizeSessionType(input.sessionType),
      date,
    },
  });

  const aggregate = await prisma.skillLog.aggregate({
    where: { skillId: skill.id },
    _sum: { hours: true },
  });
  const totalHours = aggregate._sum.hours ?? 0;
  const currentLevel = await computeCurrentLevel(skill.id, skill.targetLevel, totalHours);

  const updated = await prisma.skill.update({
    where: { id: skill.id },
    data: {
      totalHours,
      currentLevel,
    },
  });

  return updated;
}

function startOfDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

async function calculateStreak(userId: number) {
  const prisma = getPrisma();
  if (!prisma?.skillLog || !prisma?.skill) return 0;

  const logs = await prisma.skillLog.findMany({
    where: { skill: { userId } },
    select: { date: true },
    orderBy: { date: 'desc' },
    take: 365,
  });

  const days = new Set(logs.map((l) => l.date.toISOString().slice(0, 10)));
  let cursor = startOfDay(new Date());
  let streak = 0;

  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
  }

  return streak;
}

export async function getSkillsAnalytics(userId: number) {
  const prisma = getPrisma();
  if (!prisma?.skill || !prisma?.skillLog) throw new ApiError(503, 'Database unavailable');

  const cache = getRedis();
  const cacheKey = `analytics:user:${userId}:weekly`;
  if (cache) {
    try {
      const cached = await cache.get(cacheKey);
      if (cached) return JSON.parse(cached) as unknown;
    } catch {
      // ignore cache errors
    }
  }

  const skills = await prisma.skill.findMany({ where: { userId }, orderBy: { totalHours: 'desc' } });

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const logs = await prisma.skillLog.findMany({
    where: { skill: { userId } },
    include: { skill: true },
    orderBy: { date: 'asc' },
    take: 1000,
  });

  const hoursPerSkill = skills.map((skill) => ({
    skillId: skill.id,
    skillName: skill.name,
    totalHours: skill.totalHours,
  }));

  const weeklyHours = logs
    .filter((l) => l.date >= sevenDaysAgo)
    .reduce<Record<string, number>>((acc, item) => {
      acc[item.skill.name] = (acc[item.skill.name] ?? 0) + item.hours;
      return acc;
    }, {});

  const topSkillByTime = [...hoursPerSkill].sort((a, b) => b.totalHours - a.totalHours)[0] ?? null;
  const streakCounter = await calculateStreak(userId);

  const weeklyConsistencyDays = new Set(
    logs.filter((l) => l.date >= sevenDaysAgo).map((l) => l.date.toISOString().slice(0, 10))
  ).size;
  const weeklyLearningConsistency = Math.round((weeklyConsistencyDays / 7) * 100);

  const last30 = logs
    .filter((l) => l.date >= thirtyDaysAgo)
    .reduce((sum, item) => sum + item.hours, 0);
  const prev30 = logs
    .filter((l) => l.date >= sixtyDaysAgo && l.date < thirtyDaysAgo)
    .reduce((sum, item) => sum + item.hours, 0);
  const monthlyImprovementRate = prev30 === 0 ? 100 : ((last30 - prev30) / prev30) * 100;

  const deepHours = logs
    .filter((l) => l.sessionType === 'project' || l.sessionType === 'practice')
    .reduce((sum, item) => sum + item.hours, 0);
  const shallowHours = logs
    .filter((l) => l.sessionType === 'course')
    .reduce((sum, item) => sum + item.hours, 0);
  const deepWorkVsShallowWorkRatio = shallowHours === 0 ? deepHours : deepHours / shallowHours;

  const byWeek = logs.reduce<Record<string, number>>((acc, item) => {
    const d = new Date(item.date);
    const weekKey = `${d.getUTCFullYear()}-W${Math.ceil((d.getUTCDate() + 6 - d.getUTCDay()) / 7)}`;
    acc[weekKey] = (acc[weekKey] ?? 0) + item.hours;
    return acc;
  }, {});

  const dailyHeatmap = logs.reduce<Record<string, number>>((acc, item) => {
    const key = item.date.toISOString().slice(0, 10);
    acc[key] = (acc[key] ?? 0) + item.hours;
    return acc;
  }, {});

  const analytics = {
    hoursPerSkill,
    weeklySkillHours: weeklyHours,
    topSkillByTime,
    streakCounter,
    weeklyLearningConsistency,
    monthlyImprovementRate: Number(monthlyImprovementRate.toFixed(2)),
    deepWorkVsShallowWorkRatio: Number(deepWorkVsShallowWorkRatio.toFixed(2)),
    weeklyGrowthLine: Object.entries(byWeek).map(([week, hours]) => ({ week, hours })),
    dailyConsistencyHeatmap: Object.entries(dailyHeatmap).map(([date, hours]) => ({ date, hours })),
  };

  if (cache) {
    try {
      await cache.setex(cacheKey, 300, JSON.stringify(analytics));
    } catch {
      // ignore cache errors
    }
  }

  return analytics;
}

export async function getCareerScore(userId: number) {
  const prisma = getPrisma();
  if (!prisma?.skill || !prisma?.marketData) throw new ApiError(503, 'Database unavailable');

  const skills = await prisma.skill.findMany({ where: { userId } });
  if (skills.length === 0) {
    return {
      score: 0,
      breakdown: {
        skillMastery: 0,
        marketRelevance: 0,
        learningConsistency: 0,
        incomeGrowth: 0,
      },
      trend: [],
    };
  }

  const analytics = (await getSkillsAnalytics(userId)) as {
    weeklyLearningConsistency: number;
  };

  const skillMastery =
    skills.reduce((sum, skill) => sum + skill.currentLevel, 0) / skills.length;

  const marketRows = await prisma.marketData.findMany({
    where: { skillName: { in: skills.map((s) => s.name) } },
  });

  const marketRelevance =
    marketRows.length === 0
      ? 40
      : marketRows.reduce((sum, row) => sum + row.demandScore, 0) / marketRows.length;

  const learningConsistency = analytics.weeklyLearningConsistency;
  const incomeGrowth =
    marketRows.length === 0
      ? 30
      : clamp(marketRows.reduce((sum, row) => sum + row.growthRate, 0) / marketRows.length, 0, 100);

  const score = clamp(
    skillMastery * 0.35 + marketRelevance * 0.3 + learningConsistency * 0.2 + incomeGrowth * 0.15,
    0,
    100
  );

  return {
    score: Number(score.toFixed(2)),
    breakdown: {
      skillMastery: Number(skillMastery.toFixed(2)),
      marketRelevance: Number(marketRelevance.toFixed(2)),
      learningConsistency: Number(learningConsistency.toFixed(2)),
      incomeGrowth: Number(incomeGrowth.toFixed(2)),
    },
  };
}

function predictRole(score: number) {
  if (score >= 85) return 'Architect / Principal';
  if (score >= 70) return 'Senior Specialist';
  if (score >= 55) return 'Mid-Level Professional';
  return 'Junior / Associate';
}

export async function getCareerProjection(userId: number) {
  const redis = getRedis();
  const cacheKey = `career:projection:${userId}`;
  if (redis) {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached) as unknown;
    } catch {
      // ignore
    }
  }

  const prisma = getPrisma();
  if (!prisma?.skill || !prisma?.skillLog || !prisma?.marketData) {
    throw new ApiError(503, 'Database unavailable');
  }

  const skills = await prisma.skill.findMany({ where: { userId } });
  if (skills.length === 0) {
    throw new ApiError(404, 'No skills found for projection');
  }

  const logs = await prisma.skillLog.findMany({
    where: { skill: { userId } },
    orderBy: { date: 'asc' },
    take: 365,
  });

  const market = await prisma.marketData.findMany({
    where: { skillName: { in: skills.map((s) => s.name) } },
  });

  const weeklyHours = logs.reduce<Record<string, number>>((acc, log) => {
    const week = log.date.toISOString().slice(0, 10);
    acc[week] = (acc[week] ?? 0) + log.hours;
    return acc;
  }, {});
  const velocity =
    Object.values(weeklyHours).length === 0
      ? 4
      : Object.values(weeklyHours).reduce((sum, h) => sum + h, 0) / Object.values(weeklyHours).length;

  const currentMastery =
    skills.reduce((sum, s) => sum + s.currentLevel, 0) / skills.length;
  const currentSalary =
    market.length === 0 ? 700000 : market.reduce((sum, row) => sum + row.avgSalary, 0) / market.length;
  const marketGrowth =
    market.length === 0 ? 8 : market.reduce((sum, row) => sum + row.growthRate, 0) / market.length;

  const years: ProjectionYear[] = [];
  for (let i = 1; i <= 5; i += 1) {
    const masteryGain = clamp((velocity * 2.4 * i), 0, 100);
    const predictedSkillMastery = clamp(currentMastery + masteryGain, 0, 100);
    const predictedSalary = currentSalary * Math.pow(1 + marketGrowth / 100, i);
    years.push({
      year: new Date().getFullYear() + i,
      predictedSkillMastery: Number(predictedSkillMastery.toFixed(2)),
      predictedSalary: Math.round(predictedSalary),
      predictedRole: predictRole(predictedSkillMastery),
    });
  }

  const result = {
    currentVelocityHoursPerWeek: Number(velocity.toFixed(2)),
    marketGrowthRate: Number(marketGrowth.toFixed(2)),
    projection: years,
    riskAnalysis: {
      burnoutRisk: velocity > 18 ? 'High' : velocity > 12 ? 'Medium' : 'Low',
      marketRisk: marketGrowth < 5 ? 'High' : marketGrowth < 10 ? 'Medium' : 'Low',
    },
    recommendedSkills: skills
      .filter((s) => s.currentLevel < s.targetLevel)
      .sort((a, b) => a.currentLevel - b.currentLevel)
      .slice(0, 3)
      .map((s) => s.name),
  };

  if (redis) {
    try {
      await redis.setex(cacheKey, 900, JSON.stringify(result));
    } catch {
      // ignore
    }
  }

  return result;
}

export async function createCertification(
  userId: number,
  input: {
    skillId: number;
    title: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
    fileUrl?: string;
  }
) {
  const prisma = getPrisma();
  if (!prisma?.skill || !prisma?.certification) throw new ApiError(503, 'Database unavailable');

  const skill = await prisma.skill.findFirst({ where: { id: input.skillId, userId } });
  if (!skill) throw new ApiError(404, 'Skill not found');

  const issueDate = new Date(input.issueDate);
  if (Number.isNaN(issueDate.getTime())) throw new ApiError(400, 'Invalid issueDate');

  const expiryDate = input.expiryDate ? new Date(input.expiryDate) : null;
  if (input.expiryDate && Number.isNaN(expiryDate?.getTime())) {
    throw new ApiError(400, 'Invalid expiryDate');
  }

  return prisma.certification.create({
    data: {
      skillId: input.skillId,
      title: input.title.trim(),
      issuer: input.issuer.trim(),
      issueDate,
      expiryDate,
      fileUrl: input.fileUrl?.trim() || null,
    },
  });
}

export async function getCertifications(userId: number) {
  const prisma = getPrisma();
  if (!prisma?.certification) throw new ApiError(503, 'Database unavailable');

  return prisma.certification.findMany({
    where: { skill: { userId } },
    include: { skill: true },
    orderBy: { issueDate: 'desc' },
  });
}

export async function deleteCertification(userId: number, certificationId: number) {
  const prisma = getPrisma();
  if (!prisma?.certification) throw new ApiError(503, 'Database unavailable');

  const cert = await prisma.certification.findFirst({
    where: { id: certificationId, skill: { userId } },
  });
  if (!cert) throw new ApiError(404, 'Certification not found');

  await prisma.certification.delete({ where: { id: certificationId } });
  return { deleted: true };
}

export function calculateSkillMarketScore(input: {
  demandScore: number;
  avgSalary: number;
  growthRate: number;
}) {
  const salaryScore = clamp((input.avgSalary / 3000000) * 100, 0, 100);
  const score =
    input.demandScore * 0.4 +
    salaryScore * 0.3 +
    clamp(input.growthRate, 0, 100) * 0.3;
  return Number(clamp(score, 0, 100).toFixed(2));
}

export async function getMarketSkillData(skillName: string) {
  const prisma = getPrisma();
  if (!prisma?.marketData) throw new ApiError(503, 'Database unavailable');

  const key = skillName.trim();
  if (!key) throw new ApiError(400, 'skill is required');

  let row = await prisma.marketData.findUnique({ where: { skillName: key } });
  if (!row) {
    row = await prisma.marketData.create({
      data: {
        skillName: key,
        demandScore: 45,
        avgSalary: 800000,
        growthRate: 8,
      },
    });
  }

  const marketScore = calculateSkillMarketScore(row);
  const undervaluedBadge = row.demandScore >= 70 && row.avgSalary < 1200000;

  return {
    ...row,
    marketScore,
    competitionRatio: Number((100 - row.demandScore).toFixed(2)),
    undervaluedBadge,
  };
}

export async function syncMarketData() {
  const prisma = getPrisma();
  if (!prisma?.marketData || !prisma?.skill) throw new ApiError(503, 'Database unavailable');

  const skillNames = await prisma.skill.findMany({
    select: { name: true },
    distinct: ['name'],
  });

  for (const skill of skillNames) {
    const base = skill.name.length;
    const demandScore = clamp(40 + (base * 7) % 55, 20, 95);
    const avgSalary = 500000 + ((base * 113000) % 1500000);
    const growthRate = clamp(6 + (base % 14), 4, 24);

    await prisma.marketData.upsert({
      where: { skillName: skill.name },
      update: {
        demandScore,
        avgSalary,
        growthRate,
        lastUpdated: new Date(),
      },
      create: {
        skillName: skill.name,
        demandScore,
        avgSalary,
        growthRate,
      },
    });
  }

  return { synced: skillNames.length };
}
