// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Photographs every beat at a few moments and lays them side by side: node tools/storyboard.mjs OUT-FOLDER [scene ...]
// Only the makers need this. It borrows playwright-core from another project (PLAYWRIGHT_AT), and wants the game served on port 4700.

import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// PLAYWRIGHT_AT is the package.json of any project on this computer that has playwright-core.
const { chromium } = createRequire(process.env.PLAYWRIGHT_AT ?? import.meta.url)('playwright-core');
const [, , out, ...wanted] = process.argv;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
page.on('pageerror', (error) => console.log('ERROR', error.message));
page.on(
  'console',
  (message) => message.type() === 'error' && console.log('console:', message.text()),
);
await page.goto('http://localhost:4700/');
await page.waitForFunction(() => globalThis.game && document.querySelector('#loading').hidden);
const sheets = await page.evaluate(async (wanted) => {
  const { SCENES } = await import('/content/scenes.js');
  const { FIRST, NEEDS } = await import('/src/pictures.js');
  const { view, glass, story } = globalThis.game;
  document.querySelector('#about').click(); // a box is open, so the clock stands still and we can turn the crank ourselves
  const done = {};
  for (const scene of SCENES) {
    if (wanted.length && !wanted.includes(scene.id)) continue;
    const names = [...FIRST, ...NEEDS[SCENES.indexOf(scene)]];
    await view.want(names);
    await Promise.all(names.map((name) => view.load(name)));
    const beats = Object.entries(scene.beats);
    const [across, w, h] = [8, 300, 200];
    const sheet = new OffscreenCanvas(across * w, beats.length * (h + 18));
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    beats.forEach(([id, beat], row) => {
      for (let i = 0; i < across; i++) {
        const t = ((i + 0.3) / across) * beat.for;
        for (let s = 0; s < t; s += 0.05)
          if (beat.cast.some((one) => one.die)) view.draw(beat, s, 1);
        view.draw(beat, t, 1);
        ctx.drawImage(view.canvas, i * w, row * (h + 18) + 18, w - 4, h - 3);
        ctx.fillStyle = '#fff';
        ctx.font = '13px sans-serif';
        const cue = beat.cue && t >= beat.cue.from && t <= beat.cue.to ? ` [${beat.cue.move}]` : '';
        ctx.fillText(`${id} ${t.toFixed(2)}${cue}`, i * w + 4, row * (h + 18) + 13);
      }
    });
    const blob = await sheet.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
    done[scene.id] = btoa(
      Array.from(new Uint8Array(await blob.arrayBuffer()), (b) => String.fromCharCode(b)).join(''),
    );
  }
  return done;
}, wanted);
for (const [id, data] of Object.entries(sheets))
  writeFileSync(`${out}/board-${id}.jpg`, Buffer.from(data, 'base64'));
await browser.close();
