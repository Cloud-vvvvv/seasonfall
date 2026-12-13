// SEASONFALL entrypoint: hand the game in.
// Copies game/ and screenshots/ to the output directory and writes
// dossier.json there, built by the kit's own library so the bytes match
// what the gate rebuilds. MAKEFUN_OUTPUT_DIR stands in for /output
// when running outside the grader.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(here, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`SEASONFALL dossier written: ${dossier.length} bytes -> ${join(out, 'dossier.json')}`);
