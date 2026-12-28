// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Everything you hear but the narrators. Nobody in the film speaks, but everybody makes noises. Most are made on the
// spot. Some of the voices are acted instead (content/noises.js), with a few takes of each, so that he never yelps the
// same way twice in a row. Until those have arrived, the made ones stand in for them.
//
// A voice is a buzz (the vocal cords) sent through three narrow filters (the mouth). Where those filters sit is what
// makes a vowel: move them from A to OO while the buzz falls, and you have somebody falling off something.

import { Music } from './music.js';

const VOWELS = {
  a: [800, 1250, 2700],
  e: [480, 1900, 2600],
  i: [300, 2250, 3000],
  o: [450, 850, 2600],
  u: [320, 750, 2400],
  m: [260, 1000, 2200],
};
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name) => {
  const [, letter, bend, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  return 440 * 2 ** ((NOTES[letter] + (bend === '#') - (bend === 'b') - 9) / 12 + Number(octave) - 4);
}; // prettier-ignore

// Each effect gets the kit (k) and the moment to begin (t).
export const EFFECTS = {
  // --- Lord Somebody. His voice is high, wide and offended.
  waah: (k, t) => k.voice(t, 1.1, [[0, 330], [0.15, 620], [0.8, 520], [1.1, 300]], 'oaau', { shake: 26, loud: 0.36 }),
  yelp: (k, t) => k.voice(t, 0.35, [[0, 380], [0.1, 880], [0.35, 420]], 'eau', { loud: 0.38 }),
  hup: (k, t) => k.voice(t, 0.22, [[0, 210], [0.08, 420], [0.22, 330]], 'uam', { loud: 0.5 }),
  gulp: (k, t) => { k.voice(t, 0.16, [[0, 260], [0.16, 120]], 'om', { loud: 0.4 }); k.tone(t + 0.14, 0.12, 'sine', 160, 420, 0.4); },
  gasp: (k, t) => { k.hiss(t, 0.35, 900, 3200, 0.3, 2); k.voice(t + 0.05, 0.25, [[0, 420], [0.25, 700]], 'ai', { loud: 0.14 }); },
  pant: (k, t) => { for (let i = 0; i < 4; i++) k.hiss(t + i * 0.22, 0.14, i % 2 ? 1800 : 1100, i % 2 ? 1200 : 1700, 0.7, 2); },
  sigh: (k, t) => { k.voice(t, 1, [[0, 360], [0.3, 330], [1, 150]], 'aaou', { loud: 0.3 }); k.hiss(t, 1.1, 1500, 500, 0.16, 1.5); },
  haha: (k, t) => { for (let i = 0; i < 4; i++) k.voice(t + i * 0.19, 0.14, [[0, 270 - i * 14], [0.14, 210 - i * 14]], 'a', { loud: 0.42, breath: 0.2 }); },
  mm: (k, t) => k.voice(t, 0.7, [[0, 190], [0.25, 300], [0.7, 230]], 'mmm', { loud: 0.28 }),
  aha: (k, t) => { k.voice(t, 0.14, [[0, 230], [0.14, 250]], 'a', { loud: 0.4 }); k.voice(t + 0.2, 0.35, [[0, 420], [0.35, 340]], 'aa', { loud: 0.4 }); },
  aww: (k, t) => k.voice(t, 1, [[0, 300], [0.3, 460], [1, 280]], 'aoou', { loud: 0.35, shake: 10 }),
  dismay: (k, t) => k.voice(t, 0.8, [[0, 330], [0.4, 260], [0.8, 180]], 'uoa', { loud: 0.4, shake: 14 }),
  wheee: (k, t) => k.voice(t, 0.9, [[0, 380], [0.5, 780], [0.9, 640]], 'uii', { loud: 0.4, shake: 18 }),
  munch: (k, t) => { for (let i = 0; i < 3; i++) k.hiss(t + i * 0.2, 0.09, 1400, 700, 0.3, 1.2); k.voice(t + 0.6, 0.4, [[0, 200], [0.4, 270]], 'mm', { loud: 0.4 }); },
  // --- The door, the cat, the cheese.
  doorlaugh: (k, t) => { for (let i = 0; i < 5; i++) k.voice(t + i * 0.2, 0.17, [[0, 92 - i * 5], [0.17, 70 - i * 4]], 'uo', { loud: 0.7 }); },
  yawn: (k, t) => { k.voice(t, 2, [[0, 90], [0.8, 150], [2, 62]], 'oaaou', { loud: 0.7 }); k.creak(t + 0.2, 1.6, 0.2); },
  creak: (k, t) => k.creak(t, 0.7, 0.4),
  knock: (k, t) => { k.tone(t, 0.12, 'triangle', 210, 120, 0.7); k.hiss(t, 0.04, 900, 500, 0.5, 1); },
  snap: (k, t) => { k.hiss(t, 0.09, 2600, 400, 0.9, 0.8); k.tone(t, 0.25, 'triangle', 170, 55, 0.9); },
  chew: (k, t) => { for (let i = 0; i < 3; i++) { k.hiss(t + i * 0.17, 0.1, 700, 300, 0.45, 1.5); k.tone(t + i * 0.17, 0.08, 'triangle', 130, 90, 0.35); } },
  burp: (k, t) => k.voice(t, 0.6, [[0, 85], [0.2, 110], [0.6, 55]], 'oau', { loud: 0.8, shake: 30 }),
  mrr: (k, t) => k.voice(t, 0.5, [[0, 210], [0.35, 420], [0.5, 480]], 'mei', { loud: 0.4, shake: 40, fast: 24 }),
  purr: (k, t) => { for (let i = 0; i < 44; i++) k.hiss(t + i * 0.045, 0.04, 210, 130, 1.3 * Math.sin((i / 44) * Math.PI), 2); },
  slurp: (k, t) => { k.hiss(t, 1.3, 300, 900, 0.4, 3); for (let i = 0; i < 7; i++) k.tone(t + i * 0.18, 0.13, 'sine', 120 + ((i * 53) % 90), 330 + ((i * 71) % 160), 0.18); },
  // --- The bridge. A crunch is many small breaks, close together and all different.
  crunch: (k, t) => { for (let i = 0; i < 14; i++) k.hiss(t + i * 0.022 + (i % 3) * 0.006, 0.05, 1500 + ((i * 739) % 2600), 700, 1.5 - i * 0.09, 1.6); k.tone(t, 0.14, 'triangle', 240, 80, 0.7); },
  nibble: (k, t) => { for (let i = 0; i < 5; i++) k.hiss(t + i * 0.024, 0.035, 2200 + ((i * 911) % 2200), 1300, 0.7 - i * 0.1, 2); },
  echo: (k, t) => { for (const [i, at] of [0, 0.4, 0.8].entries()) for (let n = 0; n < 8; n++) k.hiss(t + at + n * 0.026, 0.06, 1100 + ((n * 739) % 1300), 600, (0.4 - n * 0.03) / (i + 1) ** 1.4, 1.6); },
  feast: (k, t) => { for (let bite = 0; bite < 4; bite++) { for (let i = 0; i < 8; i++) k.hiss(t + bite * 0.24 + i * 0.018, 0.06, 700 + ((i * 521) % 900), 300, 1 - bite * 0.15, 1.4); k.tone(t + bite * 0.24, 0.1, 'sine', 95, 60, 0.5); } k.voice(t + 0.98, 0.6, [[0, 95], [0.3, 125], [0.6, 90]], 'mm', { loud: 0.7 }); },
  spit: (k, t) => { k.hiss(t, 0.09, 1800, 3400, 1, 1); k.voice(t + 0.02, 0.2, [[0, 130], [0.2, 80]], 'ue', { loud: 0.7 }); },
  // --- The soda. Fizz is a great many very short, very high hisses.
  fizz: (k, t) => { for (let i = 0; i < 40; i++) k.hiss(t + i * 0.035 + (i % 4) * 0.007, 0.03, 4200 + ((i * 977) % 3800), 6000, 0.3, 2); k.hiss(t, 1.4, 5200, 6800, 0.12, 0.8); },
  hissing: (k, t) => { k.hiss(t, 1.3, 2600, 5400, 0.35, 1.2); k.tone(t, 1.3, 'sine', 60, 95, 0.4); },
  whoosh: (k, t) => { k.hiss(t, 1.5, 300, 3200, 1.1, 0.7); k.tone(t, 0.5, 'triangle', 140, 45, 0.9); for (let i = 0; i < 20; i++) k.hiss(t + 0.1 + i * 0.06, 0.04, 4000 + ((i * 977) % 3000), 5600, 0.35, 2); },
  glug: (k, t) => { for (let i = 0; i < 5; i++) k.tone(t + i * 0.13, 0.11, 'sine', 170 + i * 16, 420 + i * 40, 0.5); },
  stretch: (k, t) => { k.tone(t, 0.8, 'sine', 240, 560, 0.16); k.creak(t, 0.8, 0.35); },
  squeak: (k, t) => { for (let i = 0; i < 3; i++) k.tone(t + i * 0.16, 0.12, 'sine', 1150 + i * 120, 1500 + i * 120, 0.2); },
  hic: (k, t) => { k.voice(t, 0.12, [[0, 300], [0.05, 720], [0.12, 500]], 'ii', { loud: 0.4 }); k.tone(t + 0.25, 0.08, 'sine', 600, 1300, 0.2); },
  BURP: (k, t) => { k.voice(t, 2.4, [[0, 62], [0.4, 104], [1.2, 88], [1.9, 70], [2.4, 40]], 'aoaoau', { loud: 1.3, shake: 26, fast: 17 }); k.voice(t + 0.03, 2.2, [[0, 93], [0.5, 150], [1.4, 118], [2.2, 60]], 'oauoa', { loud: 0.7, shake: 34, fast: 23 }); k.hiss(t, 1.8, 160, 90, 1, 1); },
  // --- A small boy, and what he left on the floor.
  giggle: (k, t) => { for (let i = 0; i < 5; i++) k.voice(t + i * 0.13, 0.1, [[0, 620 + (i % 2) * 90], [0.1, 520]], 'ie', { loud: 0.26 }); },
  brrm: (k, t) => { k.voice(t, 1.5, [[0, 170], [0.5, 300], [1.1, 210], [1.5, 260]], 'umu', { loud: 0.5, shake: 60, fast: 24 }); for (let i = 0; i < 30; i++) k.hiss(t + i * 0.05, 0.025, 900, 500, 0.35, 1); },
  ROAR: (k, t) => { k.voice(t, 1, [[0, 260], [0.2, 480], [1, 220]], 'oaa', { loud: 0.7, shake: 50, fast: 28 }); k.hiss(t, 0.8, 700, 300, 0.35, 0.8); },
  ahem: (k, t) => { k.voice(t, 0.14, [[0, 200], [0.14, 170]], 'em', { loud: 0.7 }); k.voice(t + 0.24, 0.32, [[0, 230], [0.32, 160]], 'em', { loud: 0.8 }); },
  tsk: (k, t) => { for (let i = 0; i < 3; i++) k.hiss(t + i * 0.2, 0.03, 3200, 1800, 0.8, 2); },
  smallyawn: (k, t) => k.voice(t, 1.5, [[0, 330], [0.5, 560], [1.5, 260]], 'aaou', { loud: 0.36 }),
  fwoomp: (k, t) => { k.hiss(t, 0.35, 160, 700, 1.1, 0.7); k.tone(t, 0.25, 'sine', 90, 50, 0.8); },
  snore: (k, t) => { k.voice(t, 0.8, [[0, 95], [0.8, 125]], 'oa', { loud: 0.3, shake: 12, fast: 30 }); k.hiss(t + 0.95, 0.7, 1500, 700, 0.12, 2); },
  gong: (k, t) => { for (const [hz, loud] of [[98, 0.5], [147, 0.25], [233, 0.16], [311, 0.1]]) k.tone(t, 3, 'sine', hz, hz * 0.985, loud); k.hiss(t, 0.6, 700, 200, 0.2, 0.7); },
  crick: (k, t) => { for (let i = 0; i < 4; i++) k.hiss(t + i * 0.03, 0.02, 3800 + i * 400, 2200, 0.7, 3); k.tone(t, 0.06, 'triangle', 900, 500, 0.3); },
  silentscream: (k, t) => k.voice(t, 0.9, [[0, 700], [0.2, 980], [0.9, 860]], 'mmm', { loud: 0.16, shake: 40, fast: 14 }),
  kettle: (k, t) => { k.tone(t, 1.2, 'sine', 1300, 2300, 0.14); k.hiss(t, 1.2, 3500, 5200, 0.14, 2); },
  SCREAM: (k, t) => { k.voice(t, 1.8, [[0, 420], [0.2, 940], [1.3, 860], [1.8, 380]], 'aaaa', { loud: 0.7, shake: 34 }); for (const [i, at] of [0.9, 1.5, 2].entries()) k.voice(t + at, 0.7, [[0, 860], [0.7, 420]], 'aa', { loud: 0.2 / (i + 1) }); },
  // --- More ice, and an argument.
  brr: (k, t) => k.voice(t, 0.9, [[0, 230], [0.9, 200]], 'mum', { loud: 0.45, shake: 34, fast: 22 }),
  strain: (k, t) => { k.voice(t, 1.1, [[0, 150], [1.1, 330]], 'mee', { loud: 0.4, shake: 14, fast: 16 }); k.creak(t + 0.1, 1, 0.3); },
  cubes: (k, t) => { for (let i = 0; i < 14; i++) k.tone(t + i * 0.055 + (i % 3) * 0.02, 0.07, 'triangle', 1700 + ((i * 613) % 1500), 1500, 0.2 - i * 0.008); },
  innocent: (k, t) => { for (const [i, n] of ['G5', 'E5', 'F5', 'D5', 'E5'].entries()) k.tone(t + i * 0.2, 0.19, 'sine', pitch(n), pitch(n) * 1.02, 0.13); },
  quarrel: (k, t) => { for (let i = 0; i < 16; i++) { const low = i % 2; k.voice(t + i * 0.12, 0.13, [[0, (low ? 120 : 260) + ((i * 67) % 60)], [0.13, (low ? 100 : 210) + ((i * 41) % 50)]], ['ao', 'ea', 'ou', 'ia'][i % 4], { loud: 0.34, breath: 0.2 }); } k.tone(t + 1, 0.1, 'sine', 130, 60, 0.7); },
  timestop: (k, t) => { k.tone(t, 0.9, 'sawtooth', 620, 30, 0.12); k.tone(t, 0.9, 'sine', 300, 24, 0.5); },
  timestart: (k, t) => { k.tone(t, 0.45, 'sawtooth', 30, 620, 0.1); k.tone(t, 0.45, 'sine', 24, 300, 0.5); },
  ah: (k, t) => { for (let i = 0; i < 3; i++) k.voice(t + i * 0.36, 0.3, [[0, 250 + i * 50], [0.3, 340 + i * 70]], 'ea', { loud: 0.36, breath: 0.4 }); },
  CHOO: (k, t) => { k.hiss(t, 0.5, 2800, 600, 1.6, 0.7); k.voice(t, 0.45, [[0, 520], [0.45, 130]], 'iu', { loud: 0.7 }); k.tone(t, 0.3, 'sine', 110, 40, 0.8); },
  trumpet: (k, t) => { k.horn(t, 0.5, 196, 0.24, 14); k.horn(t + 0.55, 0.3, 233, 0.2, 18); },
  twang: (k, t) => { for (let i = 0; i < 9; i++) k.tone(t + i * 0.05, 0.06, 'triangle', 190 + (i % 2) * 40, 170, 0.42 - i * 0.04); k.hiss(t, 0.04, 2000, 900, 1, 1); },
  thunks: (k, t) => { for (let i = 0; i < 12; i++) { k.tone(t + i * 0.07, 0.08, 'triangle', 260 + (i % 3) * 40, 120, 0.4); k.hiss(t + i * 0.07, 0.02, 2600, 1200, 0.7, 1); } },
  // --- Paper, and what can happen to it.
  rubbing: (k, t) => { for (let i = 0; i < 8; i++) k.hiss(t + i * 0.15, 0.13, i % 2 ? 900 : 640, i % 2 ? 640 : 900, 0.7, 1.6); },
  scribble: (k, t) => { for (let i = 0; i < 13; i++) k.hiss(t + i * 0.09, 0.08, 2300 + ((i * 431) % 1300), 1900 + ((i * 719) % 1700), 0.42, 4); },
  tap: (k, t) => { k.tone(t, 0.09, 'sine', 1750, 1500, 0.42); k.tone(t, 0.05, 'triangle', 620, 400, 0.4); k.tone(t, 0.6, 'sine', 2630, 2620, 0.05); },
  nothing: (k, t) => { k.hiss(t, 1.6, 420, 380, 0.1, 1); k.tone(t + 0.1, 1.2, 'sine', 740, 735, 0.03); },
  // --- A rope with somebody at the other end.
  gleam: (k, t) => { k.tone(t, 0.7, 'sine', 2093, 2093, 0.14); k.tone(t + 0.08, 0.9, 'sine', 3136, 3136, 0.12); },
  heave: (k, t) => { k.voice(t, 0.4, [[0, 110], [0.2, 160], [0.4, 120]], 'uo', { loud: 0.7 }); k.creak(t, 0.4, 0.2); },
  bigyawn: (k, t) => { k.voice(t, 2, [[0, 120], [0.6, 210], [1.4, 170], [2, 90]], 'uaao', { loud: 0.7 }); k.hiss(t + 1.2, 0.9, 900, 400, 0.25, 1); },
  bigben: (k, t) => { for (let i = 0; i < 3; i++) for (const [hz, loud] of [[330, 0.16], [495, 0.1], [784, 0.06]]) k.tone(t + i * 0.55, 1.4, 'sine', hz, hz * 0.99, loud); },
  // --- An angel, with office things.
  choir: (k, t) => { for (const [i, n] of ['C4', 'E4', 'G4', 'C5'].entries()) k.voice(t + i * 0.12, 2, [[0, pitch(n)], [2, pitch(n)]], 'aaa', { loud: 0.1, shake: 5, fast: 5 }); },
  staples: (k, t) => { for (let i = 0; i < 7; i++) { k.hiss(t + i * 0.13, 0.025, 3800, 2400, 0.9, 1.4); k.tone(t + i * 0.13 + 0.03, 0.05, 'square', 420, 260, 0.13); } },
  STAMP: (k, t) => { k.tone(t, 0.55, 'sine', 88, 26, 1.3); k.hiss(t, 0.2, 500, 100, 1, 0.8); k.hiss(t + 0.5, 0.2, 900, 1500, 0.3, 2); },
  tape: (k, t) => { for (let i = 0; i < 40; i++) k.hiss(t + i * 0.022, 0.02, 2600 + i * 45, 2000 + i * 45, 0.6, 2); },
  tinkle: (k, t) => { for (const [i, n] of ['E6', 'D6', 'C6', 'G5', 'A5', 'C6'].entries()) k.tone(t + i * 0.09, 0.3, 'sine', pitch(n), undefined, 0.1); },
  blaze: (k, t) => { k.hiss(t, 2, 300, 900, 0.8, 0.7); for (const n of ['C3', 'G3', 'C4', 'Eb4']) k.tone(t, 2.2, 'sawtooth', pitch(n), undefined, 0.07); },
  avalanche: (k, t) => { for (let i = 0; i < 30; i++) { const at = t + i * 0.09 + (i % 4) * 0.02; if (i % 3) k.tone(at, 0.14, 'triangle', 350 + ((i * 397) % 1900), 250, 0.18); else k.hiss(at, 0.09, 2200, 500, 0.6, 1); if (i % 7 === 0) k.tone(at, 0.2, 'sine', 100, 45, 0.6); } },
  hold: (k, t) => { for (let i = 0; i < 3; i++) k.tone(t + i * 0.9, 0.12, 'sine', 62, 44, 0.8); },
  cheers: (k, t) => { for (let i = 0; i < 14; i++) k.voice(t + (i % 5) * 0.05 + Math.floor(i / 5) * 0.4, 0.6, [[0, [260, 120, 200, 330, 420][i % 5]], [0.25, [430, 200, 330, 540, 700][i % 5]], [0.6, [340, 150, 260, 420, 560][i % 5]]], ['ea', 'oa', 'ia', 'ei', 'ii'][i % 5], { loud: 0.2, breath: 0.25, shake: 12 }); },
  shyly: (k, t) => { k.voice(t, 0.3, [[0, 120], [0.3, 150]], 'um', { loud: 0.4 }); k.voice(t + 0.4, 0.5, [[0, 150], [0.5, 105]], 'mm', { loud: 0.4, shake: 6 }); },
  putter: (k, t) => { for (let i = 0; i < 9; i++) k.tone(t + i * 0.17, 0.09, 'triangle', 92 + (i % 3) * 8, 60, 0.4); },
  // --- Before the table: the human, whose voice is lower, and what a human meets.
  hum: (k, t) => { for (const [i, n] of ['G3', 'C4', 'E4', 'D4', 'C4'].entries()) k.voice(t + i * 0.22, 0.2, [[0, pitch(n)], [0.2, pitch(n)]], 'mm', { loud: 0.4 }); },
  mmph: (k, t) => { for (let i = 0; i < 3; i++) k.voice(t + i * 0.4, 0.3, [[0, 300 + i * 40], [0.12, 520 + i * 40], [0.3, 340]], 'mm', { loud: 0.45, shake: 20 }); },
  silent: (k, t) => k.tone(t, 1.1, 'sine', 3400, 3900, 0.05),
  murmur: (k, t) => { for (let i = 0; i < 9; i++) k.voice(t + i * 0.13 + (i % 3) * 0.04, 0.16, [[0, 110 + ((i * 67) % 130)], [0.16, 100 + ((i * 41) % 110)]], ['oa', 'ue', 'ao', 'mu'][i % 4], { loud: 0.12, breath: 0.2 }); },
  laughter: (k, t) => { for (let i = 0; i < 16; i++) { const who = i % 4; k.voice(t + Math.floor(i / 4) * (0.17 + who * 0.02) + who * 0.09, 0.13, [[0, [300, 105, 190, 240][who] - i * 3], [0.13, [240, 80, 150, 190][who]]], ['a', 'o', 'a', 'e'][who], { loud: 0.24, breath: 0.2 }); } },
  hush: (k, t) => { k.hiss(t, 0.6, 2600, 3800, 0.4, 1.5); k.hiss(t + 0.1, 0.3, 900, 2600, 0.2, 2); },
  whisper: (k, t) => { for (let i = 0; i < 7; i++) k.hiss(t + i * 0.13 + (i % 3) * 0.02, 0.1, 1500 + ((i * 617) % 1700), 1300 + ((i * 431) % 1900), 0.3, 3); },
  chatter: (k, t) => { for (let i = 0; i < 7; i++) k.voice(t + i * 0.09, 0.07, [[0, 620 + ((i * 131) % 260)], [0.07, 480]], 'ei', { loud: 0.3, shake: 60, fast: 30 }); },
  trot: (k, t) => { for (let i = 0; i < 6; i++) k.tone(t + i * 0.11, 0.05, 'sine', 240 + (i % 2) * 60, 140, 0.3); },
  engine: (k, t) => { for (let i = 0; i < 16; i++) k.tone(t + i * 0.085, 0.07, 'triangle', 78 + (i % 2) * 14, 60, 0.4); k.hiss(t, 1.3, 240, 200, 0.2, 1); },
  skid: (k, t) => { k.tone(t, 0.5, 'sawtooth', 1250, 860, 0.07); k.hiss(t, 0.5, 2100, 1300, 0.3, 4); },
  honk: (k, t) => { k.horn(t, 0.12, 349, 0.16); k.horn(t + 0.2, 0.22, 349, 0.16); },
  squeeze: (k, t) => { k.tone(t, 0.3, 'sine', 500, 1500, 0.14); k.creak(t, 0.4, 0.2); },
  clang: (k, t) => { for (const hz of [310, 487, 733, 1190]) k.tone(t, 0.8, 'triangle', hz, hz * 0.98, 0.2); k.hiss(t, 0.1, 2500, 700, 0.8, 1); },
  bonk: (k, t) => { k.tone(t, 0.18, 'sine', 420, 190, 0.7); for (const hz of [1320, 2090]) k.tone(t, 0.9, 'sine', hz, hz, 0.1); },
  sprinkle: (k, t) => { for (let i = 0; i < 9; i++) k.hiss(t + i * 0.085, 0.06, 4200, 2600, 0.35, 1.2); },
  squirt: (k, t) => k.hiss(t, 0.3, 1200, 3600, 0.4, 3),
  splash: (k, t) => { k.hiss(t, 0.7, 2600, 500, 0.8, 0.8); for (let i = 0; i < 5; i++) k.tone(t + 0.1 + i * 0.09, 0.08, 'sine', 500 + ((i * 317) % 500), 1000, 0.14); },
  drip: (k, t) => { for (const at of [0, 0.31, 0.52, 1]) k.tone(t + at, 0.07, 'sine', 700, 1500, 0.22); },
  rustle: (k, t) => { for (let i = 0; i < 9; i++) k.hiss(t + i * 0.07, 0.05, 3000 + ((i * 713) % 2400), 2400, 0.35, 1.3); },
  doorbell: (k, t) => { k.tone(t, 0.9, 'sine', pitch('E5'), undefined, 0.35); k.tone(t, 0.5, 'sine', pitch('E6'), undefined, 0.08); k.tone(t + 0.45, 1.2, 'sine', pitch('C5'), undefined, 0.35); },
  // --- Things.
  step: (k, t) => { k.tone(t, 0.07, 'triangle', 150, 80, 0.3); k.hiss(t, 0.03, 1800, 900, 0.14, 1); },
  tiptoe: (k, t) => { for (let i = 0; i < 4; i++) k.tone(t + i * 0.27, 0.05, 'sine', 900 + i * 60, 700, 0.22); },
  ting: (k, t) => { k.tone(t, 0.9, 'sine', 2400, 2390, 0.16); k.tone(t, 0.6, 'sine', 3610, 3600, 0.08); },
  rumble: (k, t) => { k.hiss(t, 1.7, 90, 130, 0.9, 1); for (let i = 0; i < 7; i++) k.tone(t + i * 0.23, 0.2, 'sine', 62, 38, 0.5); },
  crash: (k, t) => { k.hiss(t, 0.5, 3000, 500, 0.5, 0.7); for (let i = 0; i < 6; i++) k.tone(t + i * 0.09, 0.25, 'triangle', 500 + ((i * 397) % 900), 300, 0.16); },
  splat: (k, t) => { k.hiss(t, 0.3, 900, 160, 0.9, 1.2); k.tone(t, 0.2, 'sine', 190, 50, 0.8); },
  thud: (k, t) => { k.tone(t, 0.35, 'sine', 120, 34, 1); k.hiss(t, 0.12, 400, 120, 0.6, 1); },
  kaboom: (k, t) => { k.hiss(t, 1.3, 2200, 60, 1, 0.6); k.tone(t, 0.9, 'sine', 130, 28, 1); k.tone(t, 0.25, 'triangle', 420, 60, 0.6); k.hiss(t + 0.5, 1.4, 5200, 1800, 0.22, 0.8); },
  pop: (k, t) => k.tone(t, 0.09, 'sine', 300, 1100, 0.4),
  blink: (k, t) => { k.tone(t, 0.05, 'square', 1100, 900, 0.16); k.tone(t + 0.12, 0.05, 'square', 1300, 1000, 0.16); },
  boing: (k, t) => { for (let i = 0; i < 6; i++) k.tone(t + i * 0.055, 0.06, 'triangle', 190 + (i % 2) * 130 + i * 24, 300 + i * 24, 0.32); },
  wobble: (k, t) => { for (let i = 0; i < 6; i++) k.tone(t + i * 0.09, 0.1, 'sine', i % 2 ? 420 : 330, i % 2 ? 330 : 420, 0.22 - i * 0.03); },
  deflate: (k, t) => k.tone(t, 1, 'sawtooth', 420, 70, 0.14),
  slide: (k, t) => k.tone(t, 0.7, 'sine', 900, 260, 0.2),
  swish: (k, t) => k.hiss(t, 0.35, 500, 2600, 1.2, 1.4),
  chain: (k, t) => { for (let i = 0; i < 4; i++) k.tone(t + i * 0.07, 0.12, 'square', 1500 + ((i * 611) % 700), 1200, 0.1); k.creak(t, 0.4, 0.14); },
  click: (k, t) => { k.hiss(t, 0.015, 4200, 3000, 0.7, 1); k.hiss(t + 0.09, 0.02, 2600, 2000, 0.6, 1); },
  dice: (k, t) => { for (const [i, at] of [0, 0.1, 0.17, 0.29, 0.37, 0.52, 0.6].entries()) k.hiss(t + at, 0.025, 2400 + ((i * 531) % 1200), 1500, 1.2 - i * 0.12, 2); },
  shimmer: (k, t) => { for (let i = 0; i < 12; i++) k.tone(t + i * 0.11, 0.7, 'sine', pitch(['A4', 'C5', 'E5', 'G5', 'B5', 'E6'][i % 6]) * (i > 5 ? 2 : 1), undefined, 0.07); },
  switchoff: (k, t) => { k.tone(t, 0.5, 'sine', 2200, 50, 0.16); k.hiss(t, 0.05, 3000, 900, 0.4, 1); },
  cue: (k, t) => { k.tone(t, 0.12, 'triangle', pitch('E5'), undefined, 0.35); k.tone(t + 0.1, 0.25, 'triangle', pitch('B5'), undefined, 0.35); },
  right: (k, t) => { for (const [i, n] of ['C5', 'E5', 'G5'].entries()) k.tone(t + i * 0.05, 0.22, 'triangle', pitch(n), undefined, 0.25); },
  slip: (k, t) => k.tone(t, 0.1, 'triangle', 220, 180, 0.25),
  sad: (k, t) => { for (const [i, n] of ['D4', 'C#4', 'C4', 'B3'].entries()) k.horn(t + i * 0.34, i === 3 ? 1.1 : 0.3, pitch(n), 0.19, i === 3 ? 7 : 0); },
  fanfare: (k, t) => { for (const [i, [n, at, long]] of [['G3', 0, 0.14], ['C4', 0.16, 0.14], ['E4', 0.32, 0.14], ['G4', 0.48, 0.4], ['E4', 0.92, 0.14], ['G4', 1.08, 1.2]].entries()) { k.horn(t + at, long, pitch(n), 0.2); if (i > 2) k.horn(t + at, long, pitch(n) / 2, 0.15); } },
}; // prettier-ignore

/** What the effects are made with: a tone, a hiss, a creak, a horn, and a voice. */
export class Kit {
  constructor(context, out) {
    this.context = context;
    this.out = out;
    this.noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  #gain(t, long, loud, out = this.out, soft = 0.008) {
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, loud), t + Math.min(soft, long / 2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
    gain.connect(out);
    return gain;
  }

  tone(t, long, type, from, to = from, loud = 0.3, out) {
    const tone = this.context.createOscillator();
    tone.type = type;
    tone.frequency.setValueAtTime(from, t);
    tone.frequency.exponentialRampToValueAtTime(to, t + long);
    tone.connect(this.#gain(t, long, loud, out));
    tone.start(t);
    tone.stop(t + long + 0.02);
  }

  hiss(t, long, from, to, loud, sharp = 1, out) {
    const noise = this.context.createBufferSource();
    noise.buffer = this.noise;
    noise.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = sharp;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + long);
    noise.connect(filter).connect(this.#gain(t, long, loud, out, long / 4));
    noise.start(t, Math.random());
    noise.stop(t + long + 0.02);
  }

  /** Old wood: a buzz so low that you hear each stick and slip of it. */
  creak(t, long, loud) {
    const buzz = this.context.createOscillator();
    buzz.type = 'sawtooth';
    for (let i = 0; i <= 8; i++)
      buzz.frequency.linearRampToValueAtTime(28 + ((i * 37) % 40), t + (long * i) / 8);
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 5;
    buzz.connect(filter).connect(this.#gain(t, long, loud * 2.5, this.out, long / 3));
    buzz.start(t);
    buzz.stop(t + long + 0.02);
  }

  horn(t, long, hz, loud, shake = 0, out = this.out) {
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(hz * 1.5, t);
    filter.frequency.linearRampToValueAtTime(hz * 5, t + 0.06);
    filter.frequency.linearRampToValueAtTime(hz * 2.2, t + long);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(loud, t + 0.03);
    gain.gain.setValueAtTime(loud * 0.8, t + long * 0.8);
    gain.gain.linearRampToValueAtTime(0, t + long + 0.05);
    filter.connect(gain).connect(out);
    for (const out of [-4, 4]) {
      const reed = this.context.createOscillator();
      reed.type = 'sawtooth';
      reed.frequency.value = hz;
      reed.detune.value = out;
      if (shake) this.#shaken(reed.frequency, t, long, shake, 5.5);
      reed.connect(filter);
      reed.start(t);
      reed.stop(t + long + 0.06);
    }
  }

  #shaken(what, t, long, by, fast) {
    const shake = this.context.createOscillator();
    const depth = this.context.createGain();
    shake.frequency.value = fast;
    depth.gain.value = by;
    shake.connect(depth).connect(what);
    shake.start(t);
    shake.stop(t + long + 0.05);
  }

  /** `tune` is a list of [second, pitch]; `mouth` is the vowels it goes through, one letter each. */
  voice(t, long, tune, mouth, { loud = 0.4, breath = 0.06, shake = 0, fast = 6.5 } = {}) {
    const cords = this.context.createOscillator();
    cords.type = 'sawtooth';
    cords.frequency.setValueAtTime(tune[0][1], t);
    for (const [at, hz] of tune.slice(1)) cords.frequency.exponentialRampToValueAtTime(hz, t + at);
    if (shake) this.#shaken(cords.frequency, t, long, shake, fast);
    const air = this.context.createBufferSource();
    air.buffer = this.noise;
    air.loop = true;
    const airy = this.context.createGain();
    airy.gain.value = breath;
    air.connect(airy);
    const lips = this.context.createGain();
    lips.gain.setValueAtTime(0, t);
    lips.gain.linearRampToValueAtTime(loud, t + Math.min(0.04, long / 4));
    lips.gain.setValueAtTime(loud, t + long * 0.7);
    lips.gain.linearRampToValueAtTime(0, t + long);
    lips.connect(this.out);
    for (let i = 0; i < 3; i++) {
      const filter = this.context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = [6, 9, 11][i];
      filter.frequency.setValueAtTime(VOWELS[mouth[0]][i], t);
      for (let v = 1; v < mouth.length; v++) filter.frequency.linearRampToValueAtTime(VOWELS[mouth[v]][i], t + (long * v) / (mouth.length - 1));
      const share = this.context.createGain();
      share.gain.value = [3, 1.8, 0.8][i];
      cords.connect(filter);
      airy.connect(filter);
      filter.connect(share).connect(lips);
    } // prettier-ignore
    for (const source of [cords, air]) {
      source.start(t);
      source.stop(t + long + 0.05);
    }
  }
}

export class Sound {
  constructor(settings) {
    this.settings = settings; // { sound, music }, each from 0 to 1
    this.tune = null;
  }

  /** Browsers only let a page make a sound after somebody has touched it. */
  wake() {
    if (!this.context) {
      this.context = new AudioContext();
      const press = this.context.createDynamicsCompressor(); // so that a crash and a scream together don't distort
      press.connect(this.context.destination);
      this.effects = this.context.createGain();
      this.music = this.context.createGain();
      this.effects.connect(press);
      this.music.connect(press);
      this.voice = this.context.createGain();
      this.voice.connect(press);
      this.kit = new Kit(this.context, this.effects);
      this.levels();
      this.#learn();
      this.orchestra = new Music(this.context, this.music);
      this.orchestra.change(this.tune);
    }
    if (document.hidden) return;
    this.context.resume();
    this.orchestra.wake();
  }

  levels() {
    if (!this.context) return;
    // Under the narrator, everything else is quieter.
    this.effects.gain.value = this.settings.sound * (this.low ? 0.25 : 1);
    this.music.gain.value = this.settings.music * (this.low ? 0.2 : 0.5);
    this.voice.gain.value = this.settings.narrator;
  }

  /** Leads a player's sound through here, where it can be made louder and softer. */
  lead(player) {
    this.context.createMediaElementSource(player).connect(this.voice);
  }

  lower(low) {
    if (!this.context || this.low === low) return;
    this.low = low;
    const now = this.context.currentTime;
    const ease = low ? 0.05 : 0.25;
    this.effects.gain.setTargetAtTime(this.settings.sound * (low ? 0.25 : 1), now, ease);
    this.music.gain.setTargetAtTime(this.settings.music * (low ? 0.2 : 0.5), now, ease);
  }

  play(name) {
    if (this.context?.state !== 'running' || !this.settings.sound) return;
    if (this.isCat && this.acted?.[name]) name = 'mrr';
    const takes = this.acted?.[name];
    if (!takes) return EFFECTS[name](this.kit, this.context.currentTime + 0.01);
    const source = this.context.createBufferSource();
    source.buffer = takes[0];
    takes.push(takes.shift()); // the next one, next time
    source.connect(this.effects);
    source.start();
  }

  /** The acted noises are written out as text in a module, because the page isn't allowed to fetch anything. */
  async #learn() {
    const { NOISES } = await import('../content/noises.js');
    const acted = {};
    for (const [name, takes] of Object.entries(NOISES))
      acted[name] = await Promise.all(
        takes.map((take) =>
          this.context.decodeAudioData(Uint8Array.from(atob(take), (c) => c.charCodeAt(0)).buffer),
        ),
      );
    this.acted = acted;
  }

  /** Changes the tune; `null` stops it. */
  change(name) {
    if (name === this.tune) return;
    this.tune = name;
    this.orchestra?.change(name);
  }

  /** The die shows a 1: the orchestra falls on its face, and then nobody plays. */
  wrong() {
    this.tune = null;
    this.orchestra?.once('wrong');
  }

  hold() {
    this.context?.suspend();
    this.orchestra?.hold();
  }
}
