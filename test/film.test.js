// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Is the film whole? Every drawing, noise, face and word that a beat asks for must be there, and every beat must lead on.

import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { TUNES } from '../content/music.js';
import { PEGS } from '../content/pegs.js';
import { SCENES } from '../content/scenes.js';
import { CARDS, MOVES, SCENE_NAMES, SIGNS, TELLS } from '../content/words.js';
import { FACES } from '../src/glass.js';
import { CAPTIONS } from '../content/captions.js';
import { FIRST, NEEDS, PAINTINGS, PICTURES } from '../src/pictures.js';
import { EFFECTS } from '../src/sound.js';
import { lines } from '../tools/lines.mjs';
import { castAt } from '../src/tracks.js';
import { PLACES, View } from '../src/view.js';

const beats = SCENES.flatMap((scene) => [...(scene.before ? [[`${scene.id}/before`, scene.before, scene]] : []), ...Object.entries(scene.beats).map(([id, beat]) => [`${scene.id}/${id}`, beat, scene])]); // prettier-ignore
const picture = (name) => existsSync(new URL(`../content/art/${name}.webp`, import.meta.url));

test('every drawing that a beat calls for exists, at every moment', () => {
  for (const [name, beat] of beats) {
    if (beat.place !== 'dark') assert.ok(picture(beat.place), `${name}: ${beat.place}`);
    for (let t = 0; t <= beat.for; t += 0.04)
      for (const one of castAt(beat, t)) {
        for (const value of [one.x, one.y, one.r ?? one.sx])
          assert.ok(Number.isFinite(value), `${name} at ${t}`);
        if (!one.die && !one.rope)
          assert.ok(
            PEGS[one.sheet]?.[one.number] && picture(`${one.sheet}-${one.number}`),
            `${name}: ${one.sheet} ${one.number}`,
          );
      }
  }
});

test('every painting and drawing is fetched before the film begins, and every place has its light', () => {
  for (const name of PICTURES) assert.ok(picture(name), name);
  for (const place of PAINTINGS) assert.ok(PLACES[place], place);
  for (const [name, beat] of beats)
    if (beat.place !== 'dark') assert.ok(PICTURES.includes(beat.place), `${name}: ${beat.place}`);
});

test('every noise, face and word exists, and comes before the beat is over', () => {
  for (const [name, beat] of beats) {
    for (const [t, noise] of beat.sounds ?? [])
      assert.ok(EFFECTS[noise] && t < beat.for, `${name}: ${noise}`);
    for (const [t, face] of beat.faces ?? [])
      assert.ok(FACES[face] && t < beat.for, `${name}: ${face}`);
    for (const [t, words] of beat.tells ?? [])
      assert.ok(TELLS[words] && t < beat.for, `${name}: ${words}`);
    assert.ok(beat.tells?.length, `${name} is told to nobody who can't see it`);
  }
  for (const face of Object.values(FACES)) assert.ok(picture(face), face);
  for (const scene of SCENES)
    assert.ok(
      (!scene.card || CARDS[scene.card]) &&
        TUNES[scene.music] &&
        SCENE_NAMES[scene.id] &&
        scene.beats[scene.first],
    );
});

test('each scene knows its pictures, so that the film can begin before all of them are there', () => {
  assert.equal(NEEDS.length, SCENES.length);
  assert.ok(FIRST.length + NEEDS[0].length < PICTURES.length / 4, `${FIRST.length} at once`);
  assert.ok(FIRST.includes('title-0'));
});

test('there is time to read what stands on the picture', () => {
  assert.deepEqual(Object.keys(CAPTIONS).sort(), Object.keys(TELLS).sort());
  for (const scene of SCENES) {
    const beats = { ...(scene.before && { before: scene.before }), ...scene.beats };
    const lines = (beat) => (beat.tells ?? []).filter(([, what]) => CAPTIONS[what]);
    for (const [id, beat] of Object.entries(beats))
      lines(beat).forEach(([from, what], i, all) => {
        let to = all[i + 1]?.[0] ?? beat.for;
        const next = !all[i + 1] && !beat.says && beats[beat.then];
        if (next) to += lines(next)[0]?.[0] ?? next.for;
        assert.ok(CAPTIONS[what].length / (to - from) <= 17, `${scene.id}/${id}: "${CAPTIONS[what]}" has ${(to - from).toFixed(1)} s`); // prettier-ignore
      });
  }
});

test('the narrator has a recording of every line on the picture, and is done before the next one', () => {
  for (const { name, room } of lines()) {
    const path = new URL(`../content/voice/${name}.mp3`, import.meta.url);
    assert.ok(existsSync(path), name);
    const seconds = statSync(path).size / 6000; // 48 kbit/s, always
    assert.ok(seconds <= room + 0.35, `${name}: ${seconds.toFixed(1)} s, and there are ${room}`);
  }
});

test('no two lines share a name, or one of them would never be read', () => {
  const words = ['words', 'captions'].map((name) => readFileSync(new URL(`../content/${name}.js`, import.meta.url), 'utf8')).join(''); // prettier-ignore
  for (const list of words.split('\nexport const ').slice(1)) {
    const names = [...list.matchAll(/^  (\w+): /gm)].map(([, name]) => name);
    assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), []); // prettier-ignore
  }
});

test('tracks run forward in time', () => {
  const walk = (value, name) => {
    if (!Array.isArray(value))
      return void (
        value &&
        typeof value === 'object' &&
        Object.entries(value).forEach(
          ([key, inner]) => key !== 'within' && walk(inner, `${name}.${key}`),
        )
      );
    const isTrack =
      value.length && value.every((pair) => Array.isArray(pair) && typeof pair[0] === 'number');
    if (!isTrack) return value.forEach((inner, i) => walk(inner, `${name}[${i}]`));
    if (/\.(sounds|faces|tells)$/.test(name)) return;
    for (let i = 1; i < value.length; i++)
      assert.ok(value[i][0] >= value[i - 1][0], `${name}: ${value[i - 1]} then ${value[i]}`);
  };
  for (const [name, beat] of beats) walk(beat, name);
});

test('every question can be answered, every mistake has an end, and every end leads back', () => {
  for (const [name, beat, scene] of beats) {
    if (beat.cue) {
      assert.ok(
        MOVES[beat.cue.move] && beat.cue.from < beat.cue.to && beat.cue.to <= beat.for,
        name,
      );
      assert.ok(!beat.cue.sign || SIGNS[beat.cue.sign], name);
      // A mistake may take more than one beat to play out, but there's a card at the end of it.
      let end = scene.beats[beat.lose];
      while (end && !end.fails) end = scene.beats[end.then];
      assert.ok(scene.beats[beat.then] && end, name);
      // Whoever plays by ear hears the question before its time, and not something else on top of it.
      assert.ok(
        beat.tells.every(([t]) => t < beat.cue.from),
        name,
      );
    }
    if (beat.fails) assert.ok(CARDS[beat.fails] && scene.beats[beat.again].cue, name);
  }
});

test('the face in the glass looks where to go, just before one has to', () => {
  for (const [name, beat] of beats) {
    if (!beat.cue || beat.cue.move === 'act' || beat.real) continue; // what is real has no glass
    const look = beat.faces.find(([, face]) => face === beat.cue.move);
    assert.ok(look && look[0] <= beat.cue.from, name);
  }
});

test('a click on the sign counts as doing what it says, wherever the sign stands', () => {
  // The page shows the picture at half its size, a little way in from the corner.
  const view = Object.create(View.prototype);
  view.canvas = { getBoundingClientRect: () => ({ left: 100, top: 40, width: 768, height: 512 }) };
  const middles = {
    left: [190, 512],
    right: [1346, 512],
    up: [768, 170],
    down: [400, 804],
    act: [768, 824],
  };
  for (const move of Object.keys(MOVES)) {
    const [x, y] = middles[move].map((at) => at / 2);
    assert.ok(view.onSign(move, 100 + x, 40 + y), move);
    assert.ok(view.onSign(move, 100 + x, 40 + y + 86), `the word under ${move}`);
    assert.ok(!view.onSign(move, 100 + x + 120, 40 + y), `beside ${move}`);
  }
});

test('nothing gets dark and light again more than three times in a second', () => {
  for (const [name, beat] of beats) {
    const fades = beat.fade ?? [];
    for (let i = 1; i < fades.length - 1; i++) {
      const turnsBack = (fades[i][1] - fades[i - 1][1]) * (fades[i + 1][1] - fades[i][1]) < 0;
      if (turnsBack) assert.ok(fades[i + 1][0] - fades[i - 1][0] > 0.34, name);
    }
  }
});
