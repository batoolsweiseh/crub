import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

// Determine database URL (use .env or fallback to local file)
const dbUrl = process.env.DATABASE_URL ?? 'file:./dev.db'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Create a client with the required adapter (Prisma 7+ mandates adapter or accelerateUrl)
const client = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: dbUrl }),
})

export const prisma = globalForPrisma.prisma ?? client

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
