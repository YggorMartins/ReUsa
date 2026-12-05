import dotenv from "dotenv";
dotenv.config();

import { execFile } from "child_process";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { app } from "./app";
import { prisma } from "./config/prisma";
import { seedIfEmpty } from "../prisma/seed";

const PORT = Number(process.env.PORT) || 3333;
const execFileAsync = promisify(execFile);

function findPrismaSchema() {
  const candidates = [
    process.env.PRISMA_SCHEMA,
    path.resolve(__dirname, "../../prisma/schema.prisma"),
    path.resolve(__dirname, "../prisma/schema.prisma"),
    path.resolve(process.cwd(), "prisma/schema.prisma"),
  ].filter((candidate): candidate is string => Boolean(candidate));
  const schemaPath = candidates.find((candidate) => fs.existsSync(candidate));

  if (!schemaPath) {
    throw new Error("Não foi possível localizar backend/prisma/schema.prisma.");
  }

  return schemaPath;
}

async function initializeDatabase() {
  const schemaPath = findPrismaSchema();
  const prismaCliPath = require.resolve("prisma/build/index.js");

  await execFileAsync(
    process.execPath,
    [prismaCliPath, "db", "push", "--schema", schemaPath, "--skip-generate"],
    {
      env: {
        ...process.env,
        ...(process.versions.electron ? { ELECTRON_RUN_AS_NODE: "1" } : {}),
      },
    },
  );
  await seedIfEmpty(prisma);
  await prisma.$connect();
}

export async function startServer() {
  await initializeDatabase();

  return new Promise<import("http").Server>((resolve, reject) => {
    const server = app.listen(PORT, "127.0.0.1", () => {
      console.log(`Servidor ReUsa rodando em http://localhost:${PORT}`);
      resolve(server);
    });
    server.once("error", reject);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Falha ao iniciar o servidor ReUsa:", error);
    process.exitCode = 1;
  });
}
