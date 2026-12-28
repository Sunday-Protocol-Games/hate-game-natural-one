// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Every picture that the film needs, read off the film itself. This was once a list that somebody kept by hand, and the
// first new scene was perfectly black.

import { PEGS } from '../content/pegs.js';
import { SCENES } from '../content/scenes.js';
import { FACES } from './glass.js';

const beats = SCENES.flatMap((scene) => [scene.before, ...Object.values(scene.beats)]);

/** The paintings. 'dark' is a screen that's switched off, and nobody had to paint that. */
export const PAINTINGS = [...new Set(['poster', ...beats.filter(Boolean).map((beat) => beat.place)])].filter((place) => place !== 'dark'); // prettier-ignore

const drawings = (sheet) => PEGS[sheet].map((_, i) => `${sheet}-${i}`);

/** What each scene needs, in the order of the film. */
export const NEEDS = SCENES.map((scene) => {
  const names = new Set();
  for (const beat of [scene.before, ...Object.values(scene.beats)].filter(Boolean)) {
    if (beat.place !== 'dark') names.add(beat.place);
    for (const { sheet } of beat.cast)
      if (sheet) drawings(sheet).forEach((name) => names.add(name));
    for (const [, face] of beat.faces ?? []) names.add(FACES[face]);
  }
  return [...names];
});

const used = new Set(NEEDS.flat());

/** What has to be there before anything else: the poster, and whatever no scene has asked for by name. */
export const FIRST = [
  ...new Set([
    'poster',
    'poster-wisps',
    'poster-clouds',
    'poster-front',
    ...Object.values(FACES),
    ...Object.keys(PEGS).flatMap(drawings),
  ]),
].filter(
  (name) => name.startsWith('poster') || !used.has(name) || /^watcher-(look-)?\d$/.test(name),
);

export const PICTURES = [...new Set([...FIRST, ...NEEDS.flat()])];
