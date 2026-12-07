import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { type Config } from "@libsql/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isBundledBinary =
  __dirname.includes("~BUN") || __dirname.includes("$bunfs");

export const DEFAULT_LOCAL_DB_PATH = isBundledBinary
  ? path.join(os.homedir(), ".lumbreras-de-amor", "local.db")
  : path.resolve(__dirname, "../local.db");
export const DEFAULT_LOCAL_DB_URL = `file:${DEFAULT_LOCAL_DB_PATH}`;

export type DbConfig =
  | { mode: "local"; url?: string }
  | { mode: "turso"; url: string; authToken: string };

export function createDatabaseClient(config: DbConfig = { mode: "local" }): PrismaClient {
  const localUrl =
    config.mode === "local"
      ? config.url || process.env.DATABASE_URL || DEFAULT_LOCAL_DB_URL
      : "";
  if (localUrl.startsWith("file:")) {
    const filePath = localUrl.slice("file:".length);
    const dir = path.dirname(filePath);
    if (dir && !dir.includes("~BUN") && !dir.includes("$bunfs")) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const clientConfig: Config =
    config.mode === "turso"
      ? { url: config.url, authToken: config.authToken }
      : { url: localUrl };

  const adapter = new PrismaLibSql(clientConfig);
  return new PrismaClient({ adapter });
}

export * from "@prisma/client";
export * from "./repositories.js";
export * from "./diplomaConfig.js";
export * from "./diplomas.js";
export { SCHEMA_STATEMENTS, ensureDatabaseSchema } from "./schemaSql.js";
export {
  seedDatabaseIfNeeded,
  MUJERES_SEED,
  NINOS_SEED,
  VOLUNTARIOS_SEED,
  DONANTES_SEED,
  DONACIONES_SEED,
  EVENTOS_SEED,
  JORNADAS_SEED,
  DIPLOMAS_SEED,
  PLANTILLAS_DIPLOMA_SEED,
} from "./seed.js";
