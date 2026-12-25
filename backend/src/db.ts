import { PrismaPg } from '@prisma/adapter-pg'

import { config } from './config.js'
import { PrismaClient } from './generated/prisma/client.js'

/** One client for the process — Prisma pools connections through the pg adapter. */
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: config.DATABASE_URL }),
})
