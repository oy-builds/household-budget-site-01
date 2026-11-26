// Rumah Tangga — the entry program (Node 22, standard library only).
// Hands the site in: copies this repository's app/ and screenshots/ into
// the output directory and writes dossier.json there with the vendored
// make.fun library, which summarises the site for the judge (first-load
// bytes, screenshots, and the source text). Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output directory so a stale file can never leak in.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(outputDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// Same caps the gate applies: 4 screenshots at most 256 KiB each, app/ at
// most 993 files and 16 MiB, dossier text at most 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
const shotCount = existsSync(shotsDir) ? readdirSync(shotsDir).length : 0;
console.log("wrote " + join(outputDir, "dossier.json") + " (" + dossier.length + " bytes) from "
  + readdirSync(join(outputDir, "app")).length + " app entries and " + shotCount + " screenshots");
