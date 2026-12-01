import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const project = import.meta.dirname;
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const caps = {
  text_max_bytes: 160 * 1024,
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
} satisfies DossierCaps;

function scanGame(directory: string, prefix = ''): { count: number; bytes: number } {
  let count = 0;
  let bytes = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    const path = join(directory, entry.name);
    count++;
    if (Buffer.byteLength(relative) > caps.game_path_max_bytes) throw Error('Game path too long: ' + relative);
    if (entry.isDirectory()) {
      const nested = scanGame(path, relative + '/');
      count += nested.count;
      bytes += nested.bytes;
    } else if (entry.isFile()) {
      bytes += lstatSync(path).size;
    } else {
      throw Error('Expected a plain file or directory: ' + relative);
    }
  }
  return { count, bytes };
}

function packageGame() {
  const game = join(project, 'game');
  const screenshots = join(project, 'screenshots');
  for (const folder of [game, screenshots]) {
    if (!lstatSync(folder).isDirectory()) throw Error('Expected a plain directory: ' + folder);
  }
  const page = lstatSync(join(game, 'index.html'));
  const { count, bytes } = scanGame(game);
  if (!page.isFile() || page.size > INDEX_HTML_MAX_BYTES) throw Error('Expected game/index.html within 1 MiB');
  if (count > caps.game_max_files || bytes > caps.game_max_bytes) throw Error('Game tree exceeds contest limits');

  const captures = readdirSync(screenshots).filter(name => !name.startsWith('.')).sort();
  if (captures.length < 3 || captures.length > caps.screenshots.max) throw Error('Expected three or four captures');
  for (const name of captures) {
    const info = lstatSync(join(screenshots, name));
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name) || !info.isFile() || info.size > caps.screenshots.max_bytes) {
      throw Error('Invalid capture: ' + name);
    }
    const signature = readFileSync(join(screenshots, name)).subarray(0, 8).toString('hex');
    if (signature !== '89504e470d0a1a0a' && !signature.startsWith('ffd8ff')) {
      throw Error('Expected PNG or JPEG data: ' + name);
    }
  }

  mkdirSync(join(destination, 'screenshots'), { recursive: true });
  cpSync(game, join(destination, 'game'), { recursive: true });
  for (const name of captures) cpSync(join(screenshots, name), join(destination, 'screenshots', name));

  const dossier = buildDossier(destination, caps);
  if (dossier.length > 1.5 * 1024 * 1024) throw Error('Dossier exceeds 1.5 MiB');
  writeFileSync(join(destination, 'dossier.json'), dossier);
}

try {
  packageGame();
} catch (error) {
  console.error('Emberfall Vale packaging failed:', (error as Error).message);
  process.exitCode = 1;
}
