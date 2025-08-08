import * as Redis from 'ioredis';

export const getRedisConfig = () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
});

export const createRedisClient = () => {
  return new Redis.Redis(getRedisConfig());
};