import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  return new PrismaClient({
    log: ['error'],
  });
}

export function getPrisma() {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  const client = globalForPrisma.prisma ?? createPrismaClient();
  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = client;
  }
  return client;
}

export type PrismaDb = PrismaClient;

