// Gobble Dash hand-in: stage the entry into the grader's output folder.
//
// The game itself lives in game/ beside this file — plain static files a
// desktop browser serves offline, no build step and no network request. This
// script only assembles the hand-in: it copies the game and its screenshots
// into the output directory, then asks the vendored make.fun library to
// summarise everything into dossier.json, the document the judge reads.
// Inside the grader the output directory is /output; anywhere else, point
// MAKEFUN_OUTPUT_DIR at a scratch folder instead:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The folder holding this file, and the folder the staged entry lands in.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const stagingDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one of the entry's folders (game/ or screenshots/) into the output.
function stageFolder(folderName: string): void {
  const sourcePath = join(repoRoot, folderName);
  if (!existsSync(sourcePath)) return;
  cpSync(sourcePath, join(stagingDir, folderName), { recursive: true });
}

mkdirSync(stagingDir, { recursive: true });
stageFolder('game');
mkdirSync(join(stagingDir, 'screenshots'), { recursive: true });
stageFolder('screenshots');

// The caps the gate enforces on a hand-in, mirrored here so the dossier this
// script writes is the one the gate rebuilds and compares byte for byte: at
// most four screenshots of 256 KiB each, a game tree of at most 993 entries
// and 48 MiB in total, no path under game/ longer than 1000 bytes, and the
// dossier's source text capped at 160 KiB.
writeFileSync(
  join(stagingDir, 'dossier.json'),
  buildDossier(stagingDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
