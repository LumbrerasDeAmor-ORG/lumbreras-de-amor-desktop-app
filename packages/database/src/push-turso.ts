// Sincroniza el esquema Prisma (prisma/schema.prisma) hacia Turso y ejecuta el seed inicial si las tablas están vacías.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createClient } from "@libsql/client";
import { createDatabaseClient, seedDatabaseIfNeeded } from "./index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPackageDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(dbPackageDir, "../..");

dotenv.config({ path: path.join(repoRoot, ".env") });

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url || !authToken) {
  console.error("Faltan TURSO_DATABASE_URL y/o TURSO_AUTH_TOKEN en .env");
  process.exit(1);
}

console.log(`[Turso] Generando DDL desde prisma/schema.prisma...`);
const rawSql = execFileSync(
  "pnpm",
  ["exec", "prisma", "migrate", "diff", "--from-empty", "--to-schema", "prisma/schema.prisma", "--script"],
  { cwd: dbPackageDir, encoding: "utf8" }
);

const idempotentSql = rawSql
  .replace(/CREATE TABLE\s+(?!IF NOT EXISTS)/gi, "CREATE TABLE IF NOT EXISTS ")
  .replace(/CREATE UNIQUE INDEX\s+(?!IF NOT EXISTS)/gi, "CREATE UNIQUE INDEX IF NOT EXISTS ")
  .replace(/CREATE INDEX\s+(?!IF NOT EXISTS)/gi, "CREATE INDEX IF NOT EXISTS ");

const statements = idempotentSql
  .split(/;\s*(?:\r?\n|$)/)
  .map((s) =>
    s
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .trim()
  )
  .filter(Boolean);

console.log(`[Turso] Aplicando ${statements.length} sentencias SQL en ${url}...`);
const libsql = createClient({ url, authToken });

try {
  await libsql.executeMultiple(statements.join(";\n") + ";");
  console.log("[Turso] Esquema sincronizado correctamente.");
} finally {
  libsql.close();
}

const db = createDatabaseClient({ mode: "turso", url, authToken });
try {
  const seeded = await seedDatabaseIfNeeded(db);
  console.log(
    `[Turso] Base de datos lista (${seeded.mujeresCount} mujeres, ${seeded.ninosCount} niños, ${seeded.voluntariosCount} voluntarios, ${seeded.eventosCount} eventos, ${seeded.jornadasCount} jornadas, ${seeded.donacionesCount} donaciones, ${seeded.diplomasCount} diplomas).`
  );
} finally {
  await db.$disconnect();
}
