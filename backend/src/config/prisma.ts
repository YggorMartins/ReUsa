import { PrismaClient } from "@prisma/client";
import path from "path";

const configuredDatabaseUrl = process.env.DATABASE_URL || "file:./reusa.db";
const sqlitePath = configuredDatabaseUrl.startsWith("file:")
  ? configuredDatabaseUrl.slice("file:".length)
  : undefined;
const databaseUrl =
  sqlitePath && !path.isAbsolute(sqlitePath)
    ? `file:${path.resolve(process.cwd(), sqlitePath)}`
    : configuredDatabaseUrl;

process.env.DATABASE_URL = databaseUrl;

export const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

