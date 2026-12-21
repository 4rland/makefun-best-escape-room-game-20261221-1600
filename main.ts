// Signal Station 7 — make.fun entry program (Node 22, standard library only).
//
// The game is the static folder beside this file: game/index.html plus the ES modules under
// game/src/, drawn on one canvas, offline, no build step. This program's only job is to hand the
// folder in: copy game/ and screenshots/ to /output, then write /output/dossier.json with the
// vendored make.fun library, under the caps the scorer refuses. It prints what it wrote and the
// dossier's sha256 so two runs can be compared byte for byte.
//
//   node main.ts                          writes to /output (the grader)
//   MAKEFUN_OUTPUT_DIR=out node main.ts   writes beside the repo, for the local gate
//   node serve.ts                         serves game/ at http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, copied from the kit's reference/gate.json. Only text_max_bytes shapes the
// dossier's bytes; the rest refuse here what the scorer would refuse.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, CAPS);

function walk(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(path));
    else found.push(path);
  }
  return found;
}

try {
  writeFileSync(join(out, 'dossier.json'), dossier);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused: ${err.message}`);
  process.exitCode = 1;
}

if (process.exitCode !== 1) {
  const gameFiles = walk(join(out, 'game')).map((p) => relative(out, p)).sort();
  const gameBytes = gameFiles.reduce((sum, p) => sum + statSync(join(out, p)).size, 0);
  const shots = existsSync(join(out, 'screenshots'))
    ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  const shotBytes = shots.reduce((sum, n) => sum + statSync(join(out, 'screenshots', n)).size, 0);
  const digest = createHash('sha256').update(dossier).digest('hex');
  console.log(`game/      ${gameFiles.length} files, ${gameBytes.toLocaleString('en-US')} bytes`);
  console.log(`screenshots/ ${shots.length} files, ${shotBytes.toLocaleString('en-US')} bytes: ${shots.join(', ')}`);
  console.log(`dossier.json ${dossier.length.toLocaleString('en-US')} bytes, sha256 ${digest}`);
  console.log(`output      ${out}`);
}
