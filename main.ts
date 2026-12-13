// Sora Ledger hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes the
// dossier the judge reads, using the kit's vendored library unchanged.
// Two runs over the same repository write byte-identical output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty's gate caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const shots = join(repoRoot, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeDossier(): boolean {
  try {
    const dossier = buildDossier(outputDir, gateCaps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    return true;
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      return false;
    }
    throw err;
  }
}

copyEntryTree();
if (!writeDossier()) process.exitCode = 1;
