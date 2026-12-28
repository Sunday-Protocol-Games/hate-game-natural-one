// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The walkthrough in docs/ is right, sign for sign. A walkthrough that's wrong is worse than none.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SCENES } from '../content/scenes.js';
import { MOVES, SCENE_NAMES, SIGNS } from '../content/words.js';
import { CHEATS, Codes } from '../src/cheats.js';
import { PACES, Story } from '../src/story.js';

const text = readFileSync(new URL('../docs/WALKTHROUGH.txt', import.meta.url), 'utf8');
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const signOf = (cue) => SIGNS[cue.sign] ?? MOVES[cue.move].sign;
const KEYS = { left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN', act: 'SPACE' };

/** Every question in the film, in the order in which one gets to them. */
const asked = SCENES.flatMap((scene, number) => {
  const found = [];
  for (let id = scene.first; id; id = scene.beats[id].then)
    if (scene.beats[id].cue) found.push({ number: number + 1, beat: scene.beats[id], scene });
  return found;
});

test('it has every scene, with every sign and its key, in order', () => {
  const parts = text.split(/^SCENE \d+: /m).slice(1);
  assert.equal(parts.length, SCENES.length);
  for (const [number, { id }] of SCENES.entries()) {
    assert.ok(parts[number].startsWith(`${SCENE_NAMES[id].toUpperCase()}\n`), id);
    const said = [...parts[number].matchAll(/^ {3}> (\S.*?) {2,}([A-Z]+)$/gm)].map((m) => [m[1], m[2]]); // prettier-ignore
    const right = asked.filter((one) => one.number === number + 1).map(({ beat }) => [signOf(beat.cue), KEYS[beat.cue.move]]); // prettier-ignore
    assert.deepEqual(said, right, id);
  }
});

test('it has every way to lose, and counts them right', () => {
  const list = [...text.matchAll(/^ +(\d+) {2}(\S.*?) \.+ /gm)].map((m) => `${m[1]} ${m[2]}`);
  assert.deepEqual(list, asked.map(({ number, beat }) => `${number} ${signOf(beat.cue)}`)); // prettier-ignore
  const ways = new Set(asked.map(({ beat, scene }) => scene.beats[beat.lose]));
  assert.ok(text.includes(`all ${ways.size} of them`), `there are ${ways.size}`);
  assert.ok(text.includes(`${SCENES.length} scenes and ${asked.length} signs`), `${asked.length}`);
});

test('its codes are the codes, and there are no others', () => {
  const listed = [...text.matchAll(/^ {2}((?:(?:LEFT|RIGHT|UP|DOWN) ?)+)$/gm)].map((m) => m[1]);
  assert.deepEqual(listed, Object.values(CHEATS).map(({ code }) => code.map((move) => KEYS[move]).join(' '))); // prettier-ignore
  for (const [name, { code }] of Object.entries(CHEATS)) {
    const codes = new Codes();
    const found = ['left', 'up', ...code].map((move) => codes.take(move));
    assert.deepEqual(found.filter(Boolean), [name]);
    assert.equal(codes.on.has(name), name !== 'chapters');
    for (const move of code) codes.take(move);
    assert.equal(codes.on.size, 0, `${name}, turned off again`);
  }
});

test('its times and its version are right', () => {
  assert.ok(text.includes(`Plenty .................... ${PACES.plenty} seconds`));
  assert.ok(text.includes(`As it was in the arcade ... ${PACES.brisk} seconds`));
  assert.ok(text.includes(`for game version ${version}`));
});

test('with butterfingers, everything goes wrong exactly once', () => {
  const story = new Story({ pace: 'plenty', alone: true });
  story.isClumsy = true;
  story.begin();
  const lost = new Set();
  for (let i = 0; i < 60 * 3600 && story.state !== 'over'; i++) {
    for (const event of story.step(1 / 60)) if (event.is === 'lost') lost.add(story.beat);
    if (story.state === 'card') story.goOn();
  }
  assert.equal(story.state, 'over');
  assert.equal(story.deaths, asked.length);
  assert.ok(lost.size >= 50);
});

test('it stays within 79 columns, in plain letters', () => {
  for (const line of text.split('\n')) {
    assert.ok(line.length <= 79, line);
    assert.match(line, /^[ -~]*$/, line);
  }
});
