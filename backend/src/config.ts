import 'dotenv/config'
import { z } from 'zod'

/**
 * Environment, validated once at start-up so a missing or malformed setting
 * fails loudly here instead of half-way through a request.
 */
const schema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  ADMIN_API_KEY: z.string().default(''),
  /** holds staff sessions; without it the portals are off in production */
  REDIS_URL: z.string().default(''),
  /** where marketing's images go; without a bucket, uploads are off */
  S3_BUCKET: z.string().default(''),
  AWS_REGION: z.string().default('ap-south-1'),
  TRUST_PROXY: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  NODE_ENV: z.string().default('development'),
})

const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment:', z.flattenError(parsed.error).fieldErrors)
  process.exit(1)
}

export const config = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
  isProduction: parsed.data.NODE_ENV === 'production',
}
