import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Same adapter works against a local SQLite file (DATABASE_URL="file:./dev.db")
// and a remote libSQL/Turso database (DATABASE_URL="libsql://...", TURSO_AUTH_TOKEN
// set) — swapping envs is enough to move from local dev to a Vercel deployment.
const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
