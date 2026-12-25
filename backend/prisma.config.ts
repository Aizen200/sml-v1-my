import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

/**
 * Prisma 7 keeps the connection string here rather than in schema.prisma. The
 * running server connects through the pg driver adapter in src/db.ts instead.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
})
