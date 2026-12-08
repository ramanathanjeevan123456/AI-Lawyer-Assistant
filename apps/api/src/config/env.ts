import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/veritax_ai'),
  JWT_ACCESS_SECRET: z.string().min(16).default('dev-access-secret-change-in-production-64chars'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev-refresh-secret-change-in-production-64chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  INTERNAL_SERVICE_HMAC_SECRET: z.string().min(16).default('dev-hmac-secret-change-in-production-64chars'),
  AI_SERVICE_URL: z.string().default('http://localhost:8000'),
});

export const env = envSchema.parse(process.env);
