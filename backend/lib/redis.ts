import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as {
  redis?: Redis;
};

function createRedisClient(url: string) {
  return new Redis(url, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
  });
}

export function getRedis() {
  const url = process.env.REDIS_URL;
  if (!url) {
    return null;
  }
  const client = globalForRedis.redis ?? createRedisClient(url);
  if (process.env.NODE_ENV !== 'production') {
    globalForRedis.redis = client;
  }
  return client;
}

export type RedisClient = Redis;

