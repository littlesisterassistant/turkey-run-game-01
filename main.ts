// Gobble Dash — entrypoint.
// Hands the game in: copies game/ and screenshots/ from this repository
// to $MAKEFUN_OUTPUT_DIR (default /output) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Node 22, standard
// library only. It clears the output directory's CONTENTS, never the
// directory itself, and writes the same bytes on every run.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const gameDir = join(BOT_DIR, "game");
const shotsDir = join(BOT_DIR, "screenshots");
if (!existsSync(gameDir)) fail(`game/ not found next to main.ts (looked in ${BOT_DIR})`);
if (!existsSync(shotsDir)) fail(`screenshots/ not found next to main.ts (looked in ${BOT_DIR})`);

// Clear the output's contents only: the grader owns /output itself.
mkdirSync(OUT_DIR, { recursive: true });
for (const entry of readdirSync(OUT_DIR)) {
  rmSync(join(OUT_DIR, entry), { recursive: true, force: true });
}

cpSync(gameDir, join(OUT_DIR, "game"), { recursive: true });
cpSync(shotsDir, join(OUT_DIR, "screenshots"), { recursive: true });

// The dossier the gate expects, written from exactly what was copied.
const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(OUT_DIR, "dossier.json"), dossier);

// The hand-in is only real if the dossier landed: refuse a silent
// empty write instead of reporting success on a broken output.
const written = readFileSync(join(OUT_DIR, "dossier.json"));
if (written.length !== dossier.length) {
  fail(`dossier.json came back ${written.length} bytes, expected ${dossier.length}`);
}

console.log(
  `wrote ${OUT_DIR} (game/ + screenshots/ + dossier.json, ${dossier.length} dossier bytes)`,
);
