// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Copies the game into dist/, ready to be served from any folder. Nothing is compiled or bundled.
//
// The one thing it adds is a preload for each module. A browser finds out about an import only after
// it has fetched the file that asks for it, and here some imports are six files deep.

import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const MARKER = '<!-- tools/build.js adds a preload for every module here. -->';

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const name of ['index.html', 'style.css', 'src', 'content']) {
  cpSync(join(root, name), join(dist, name), { recursive: true });
}

const preloads = ['src', 'content']
  .flatMap((folder) =>
    readdirSync(join(dist, folder), { recursive: true }).map((file) => `${folder}/${file}`),
  )
  .filter(
    (file) => file.endsWith('.js') && !['content/noises.js', 'content/music.js'].includes(file),
  ) // not needed at once, or not at all
  .sort()
  .map((file) => `<link rel="modulepreload" href="${file}">`);

const page = readFileSync(join(dist, 'index.html'), 'utf8');
if (!page.includes(MARKER)) throw new Error(`index.html has lost its marker: ${MARKER}`);
writeFileSync(join(dist, 'index.html'), page.replace(MARKER, preloads.join('\n')));

console.log(`dist/ is ready: ${preloads.length} modules`);
