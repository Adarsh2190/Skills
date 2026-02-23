import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const DEFAULT_PASSWORD = 'Thakur_@2190';

async function main() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  // Keep seed idempotent and avoid deleting all users (can conflict with legacy FK data).
  const user = await prisma.user.upsert({
    where: { email: 'kumaradarsh1743@gmail.com' },
    update: {
      name: 'Adarsh Kumar',
      passwordHash,
      role: 'ADMIN',
    },
    create: {
      name: 'Adarsh Kumar',
      email: 'kumaradarsh1743@gmail.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // Reset only skill-domain data scoped to this user.
  const existingSkills = await prisma.skill.findMany({
    where: { userId: user.id },
    select: { id: true },
  });
  const skillIds = existingSkills.map((s) => s.id);
  if (skillIds.length > 0) {
    await prisma.certification.deleteMany({ where: { skillId: { in: skillIds } } });
    await prisma.skillLog.deleteMany({ where: { skillId: { in: skillIds } } });
    await prisma.skill.deleteMany({ where: { id: { in: skillIds } } });
  }
  await prisma.marketData.deleteMany();

  const skills = await prisma.skill.createMany({
    data: [
      {
        userId: user.id,
        name: 'React',
        category: 'Web Development',
        targetLevel: 85,
        currentLevel: 42,
        totalHours: 68,
      },
      {
        userId: user.id,
        name: 'SQL',
        category: 'Data',
        targetLevel: 80,
        currentLevel: 55,
        totalHours: 74,
      },
      {
        userId: user.id,
        name: 'System Design',
        category: 'Web Development',
        targetLevel: 78,
        currentLevel: 36,
        totalHours: 52,
      },
    ],
  });

  const skillRows = await prisma.skill.findMany({ where: { userId: user.id } });

  for (const skill of skillRows) {
    for (let i = 0; i < 21; i += 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      await prisma.skillLog.create({
        data: {
          skillId: skill.id,
          hours: Number((Math.random() * 2 + 0.5).toFixed(1)),
          sessionType: i % 4 === 0 ? 'project' : i % 3 === 0 ? 'course' : 'practice',
          date,
        },
      });
    }
  }

  const react = skillRows.find((s) => s.name === 'React');
  if (react) {
    await prisma.certification.create({
      data: {
        skillId: react.id,
        title: 'Meta Front-End Developer Certificate',
        issuer: 'Meta',
        issueDate: new Date('2025-11-10'),
        expiryDate: new Date('2028-11-10'),
        fileUrl: 'https://example.com/certificates/react-meta.pdf',
      },
    });
  }

  await prisma.marketData.createMany({
    data: [
      {
        skillName: 'React',
        demandScore: 82,
        avgSalary: 1250000,
        growthRate: 14,
      },
      {
        skillName: 'SQL',
        demandScore: 76,
        avgSalary: 1050000,
        growthRate: 11,
      },
      {
        skillName: 'System Design',
        demandScore: 79,
        avgSalary: 1450000,
        growthRate: 13,
      },
    ],
  });

  console.log(`SkillTrackr seed complete. Created ${skills.count} skills for ${user.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
