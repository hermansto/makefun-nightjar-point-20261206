// Package the entry: put game/ and screenshots/ where the site looks for them, then
// write dossier.json from the kit's vendored buildDossier. Point MAKEFUN_OUTPUT_DIR at
// any directory to keep runs apart (/output is only the default).
//
// Two runs into two empty directories must produce the same dossier byte for byte --
// that is the determinism gate, so nothing here may depend on the clock or on file order.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// What the competition intake accepts; the vendor library refuses anything larger.
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(dest, { recursive: true });

// The playable build, always.
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });

// The contact sheet, when this entry has one.
const shots = join(root, 'screenshots');
if (existsSync(shots)) {
  cpSync(shots, join(dest, 'screenshots'), { recursive: true });
}

// A caps failure is a bad entry, not a broken machine: say which limit, exit 1,
// and hand the reviewer a directory it can inspect.
try {
  const bytes = buildDossier(dest, limits);
  const file = join(dest, 'dossier.json');
  writeFileSync(file, bytes);
  console.log(`entry packed: ${file}, ${bytes.length} bytes, ${shots ? 'with' : 'no'} screenshots`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`entry refused by the intake caps: ${err.message}`);
  process.exitCode = 1;
}
