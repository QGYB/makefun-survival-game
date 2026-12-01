import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(source, folder), join(destination, folder), { recursive: true });
}

const dossier = buildDossier(destination, {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log('Emberfall Vale output written to %s', destination);
