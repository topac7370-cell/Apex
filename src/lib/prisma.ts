import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pool?: Pool;
};

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL تنظیم نشده است (رشته اتصال PostgreSQL)");
  }

  // در محیط سرور، هر نمونه فقط یک Pool می‌سازد تا اتصال‌ها هدر نروند
  const pool = globalForPrisma.pool ?? new Pool({
    connectionString,
    max: Number(process.env.PG_POOL_MAX || 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    // Render/Neon به TLS معتبر نیاز دارند
    ssl: /sslmode=require|neon\.tech|render\.com/.test(connectionString) || process.env.PGSSL === "true"
      ? { rejectUnauthorized: false }
      : undefined
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"]
  });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
