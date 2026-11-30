import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  buildDossier, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const limits = {
  text_max_bytes: 160 * 1024,
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
} satisfies DossierCaps;

function gameRefusals(root: string) {
  const problems: string[] = [];
  let count = 0;
  let bytes = 0;
  function scan(folder: string, prefix: string) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = prefix + entry.name;
      const location = join(folder, entry.name);
      count += 1;
      if (Buffer.byteLength(path) > limits.game_path_max_bytes) problems.push('game/' + path + ' exceeds the 1000-byte path cap');
      if (entry.isDirectory()) scan(location, path + '/');
      else if (entry.isFile()) bytes += lstatSync(location).size;
      else problems.push('game/' + path + ' must be a plain file or directory');
    }
  }
  try {
    const directory = join(root, 'game');
    if (!lstatSync(directory).isDirectory()) throw Error('game/ must be a plain directory');
    scan(directory, '');
    if (count > limits.game_max_files) problems.push('game/ contains ' + count + ' entries (max 993)');
    if (bytes > limits.game_max_bytes) problems.push('game/ contains ' + bytes + ' bytes (max 48 MiB)');
    const page = lstatSync(join(directory, 'index.html'));
    if (!page.isFile() || page.size > INDEX_HTML_MAX_BYTES) problems.push('game/index.html must be a regular file of at most 1 MiB');
  } catch (error) {
    problems.push('Could not read the game tree or its entry page: ' + (error as Error).message);
  }
  return problems;
}

function screenshotRefusals(root: string) {
  const problems: string[] = [];
  const directory = join(root, 'screenshots');
  try {
    if (!lstatSync(directory).isDirectory()) throw Error('screenshots/ must be a plain directory');
    const names = readdirSync(directory).filter(name => !name.startsWith('.')).sort();
    if (names.length < 3 || names.length > limits.screenshots.max) problems.push('screenshots/ contains ' + names.length + ' entries (expected 3 or 4)');
    for (const name of names) {
      const path = join(directory, name);
      const info = lstatSync(path);
      if (!info.isFile() || !/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push('Invalid screenshot file: ' + name);
        continue;
      }
      if (info.size > limits.screenshots.max_bytes) {
        problems.push(name + ' is ' + info.size + ' bytes (max 256 KiB)');
        continue;
      }
      const magic = readFileSync(path).subarray(0, 8).toString('hex');
      if (magic !== '89504e470d0a1a0a' && !magic.startsWith('ffd8ff')) problems.push(name + ' must contain PNG or JPEG data');
    }
  } catch (error) {
    problems.push('Could not read screenshots/: ' + (error as Error).message);
  }
  return problems;
}

function refusalReport(problems: string[], error?: DossierError) {
  const reasons = [...problems];
  if (error) reasons.push(error.message);
  console.error(['main.ts: dossier creation refused', ...reasons.map(reason => '  ' + reason)].join('\n'));
  process.exitCode = 1;
}

function handIn() {
  const problems = [...gameRefusals(source), ...screenshotRefusals(source)];
  if (problems.length) return refusalReport(problems);
  mkdirSync(output, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const origin = join(source, folder);
    cpSync(origin, join(output, folder), {
      recursive: true,
      filter: path => folder === 'game' || path === origin || !path.slice(origin.length + 1).startsWith('.'),
    });
  }
  try {
    const dossier = buildDossier(output, limits);
    if (dossier.length > 1.5 * 1024 * 1024) return refusalReport(['dossier.json exceeds 1.5 MiB']);
    writeFileSync(join(output, 'dossier.json'), dossier);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    refusalReport([...gameRefusals(output), ...screenshotRefusals(output)], error);
  }
}

handIn();
