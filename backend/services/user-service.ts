import { z } from 'zod';
import { getPrisma } from '@/lib/prisma';
import { hashPassword, signToken, verifyPassword } from '@/lib/auth';
import { ApiError } from '@/services/api-error';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().optional(),
});

function parseUserId(userId: string): number {
  const parsed = parseInt(userId, 10);
  if (Number.isNaN(parsed)) {
    throw new ApiError(401, 'Invalid token');
  }
  return parsed;
}

export async function loginUser(input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message ?? 'Invalid input');
  }

  const prisma = getPrisma();
  if (!prisma?.user) {
    throw new ApiError(503, 'Database unavailable');
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findFirst({
    where: { email: { equals: email.trim(), mode: 'insensitive' } },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = await signToken({
    sub: String(user.id),
    email: user.email,
  });

  return {
    message: 'Login successful',
    token,
    user: {
      id: String(user.id),
      email: user.email,
      name: user.name,
    },
  };
}

export async function registerUser(input: unknown) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message ?? 'Invalid input');
  }

  const prisma = getPrisma();
  if (!prisma?.user) {
    throw new ApiError(503, 'Database unavailable');
  }

  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'User with this email already exists');
  }

  const hashedPassword = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hashedPassword,
      name: name ?? null,
    },
  });

  const token = await signToken({
    sub: String(user.id),
    email: user.email,
  });

  return {
    message: 'User registered successfully',
    token,
    user: {
      id: String(user.id),
      email: user.email,
      name: user.name,
    },
  };
}

export async function getCurrentUserProfile(userSub: string) {
  const userId = parseUserId(userSub);
  const prisma = getPrisma();
  if (!prisma?.user) {
    throw new ApiError(503, 'Database unavailable');
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  if (!dbUser) {
    throw new ApiError(404, 'User not found');
  }

  return {
    user: {
      id: String(dbUser.id),
      email: dbUser.email,
      name: dbUser.name,
      createdAt: dbUser.createdAt,
    },
  };
}
