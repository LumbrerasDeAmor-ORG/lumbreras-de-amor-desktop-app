import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const monorepoRoot = path.resolve(rootDir, "../..");
const tauriBinariesDir = path.join(monorepoRoot, "apps/desktop/src-tauri/binaries");
fs.mkdirSync(tauriBinariesDir, { recursive: true });

function detectarTargetTriple(): string {
  const arg = process.argv.find((a) => a.startsWith("--target="));
  if (arg) return arg.slice("--target=".length).trim();
  if (process.env.TAURI_ENV_TARGET_TRIPLE) return process.env.TAURI_ENV_TARGET_TRIPLE.trim();

  try {
    const out = execSync("rustc -vV", { encoding: "utf8" });
    const match = /^host:\s*(\S+)/m.exec(out);
    if (match?.[1]) return match[1];
  } catch {
    // Fallback por plataforma si rustc no está disponible
  }

  if (process.platform === "win32") return "x86_64-pc-windows-msvc";
  if (process.platform === "darwin") {
    return process.arch === "arm64" ? "aarch64-apple-darwin" : "x86_64-apple-darwin";
  }
  return "x86_64-unknown-linux-gnu";
}

function bunTargetParaTriple(triple: string): string | null {
  if (triple.includes("windows")) return "bun-windows-x64";
  if (triple.includes("darwin") && triple.includes("aarch64")) return "bun-darwin-arm64";
  if (triple.includes("darwin")) return "bun-darwin-x64";
  if (triple.includes("linux") && triple.includes("aarch64")) return "bun-linux-arm64";
  if (triple.includes("linux")) return "bun-linux-x64";
  return null;
}

const triple = detectarTargetTriple();
const esWindows = triple.includes("windows");
const ext = esWindows ? ".exe" : "";
const tauriBinPath = path.join(tauriBinariesDir, `data-sidecar-${triple}${ext}`);
const bunTarget = bunTargetParaTriple(triple);
const targetFlag = bunTarget ? `--target=${bunTarget}` : "";

console.log(`[Sidecar Build] Compilando binario autónomo para ${triple}...`);
execSync(`bun build --compile ${targetFlag} src/index.ts --outfile "${tauriBinPath}"`, {
  cwd: rootDir,
  stdio: "inherit",
});

function libsqlAddonParaTriple(t: string): string | null {
  if (t.includes("windows")) return "win32-x64-msvc";
  if (t.includes("darwin") && t.includes("aarch64")) return "darwin-arm64";
  if (t.includes("darwin")) return "darwin-x64";
  if (t.includes("linux") && t.includes("aarch64")) return "linux-arm64-gnu";
  if (t.includes("linux")) return "linux-x64-gnu";
  return null;
}

const addonName = libsqlAddonParaTriple(triple);
if (addonName) {
  const pnpmDir = path.join(monorepoRoot, "node_modules/.pnpm");
  const destDir = path.join(tauriBinariesDir, "node_modules", "@libsql", addonName);
  fs.rmSync(path.join(tauriBinariesDir, "node_modules"), { recursive: true, force: true });

  const candidates = fs.existsSync(pnpmDir)
    ? fs
        .readdirSync(pnpmDir)
        .filter((d) => d.startsWith(`@libsql+${addonName}@`))
        .sort()
        .reverse()
    : [];

  let copied = false;
  for (const cand of candidates) {
    const srcAddon = path.join(pnpmDir, cand, "node_modules", "@libsql", addonName);
    if (fs.existsSync(srcAddon)) {
      fs.mkdirSync(path.dirname(destDir), { recursive: true });
      fs.cpSync(srcAddon, destDir, { recursive: true });
      console.log(`[Sidecar Build] Addon nativo @libsql/${addonName} copiado desde ${cand}`);
      copied = true;
      break;
    }
  }
  if (!copied) {
    console.warn(`[Sidecar Build] Aviso: no se encontró @libsql/${addonName} en ${pnpmDir}`);
  }
}

console.log(`[Sidecar Build] Binario Tauri generado en ${tauriBinPath}`);
