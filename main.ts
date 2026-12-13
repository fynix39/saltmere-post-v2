// Saltmere Post v2 — entry point for the make.fun roguelike-deckbuilder bounty.
//
// The game itself is the static site in game/ (index.html plus ES modules under
// game/src/, no build step, no network). This program is the courier: it copies
// game/ and screenshots/ into the output directory and writes dossier.json —
// the summary the judge reads — using the vendored make.fun library, with the
// caps this bounty scores against.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    serve game/ with any static server, e.g. `npx serve game`
//             then open /?seed=salt-418  (or ?auto=cover for the staged shot)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The bounty gate: at most 4 screenshots of 256 KiB, game/ within 993 entries
// and 48 MiB, dossier text capped so the judge's sheet stays readable.
const caps: DossierCaps = {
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

// Fail loudly here rather than at the gate if a screenshot went missing:
// the cover (first by name) is what the judge sees first.
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(shotsDir, '1-cover.jpg'))) {
  console.error('Saltmere Post: screenshots/1-cover.jpg is missing — restage it with ?auto=cover&seed=salt-418');
  process.exitCode = 1;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Saltmere Post: dossier written (${dossier.length} bytes) to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Saltmere Post: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
