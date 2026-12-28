// Copyright 2027 Sunday Protocol Games

// A hero comes to help, and he is everything that a hero should be. Whoever is playing him has to be home by ten.

import { puff } from '../props.js';

const TOP = 335; // the upper edge of the beam, on which he kneels
const beam = { sheet: 'beam', draw: 0, x: 768, y: TOP + 118, s: 0.98, sx: 1.12, sy: 0.34 };
const hero = (draw, more = {}) => ({ sheet: 'hero', draw, x: 800, y: TOP, s: 0.68, ...more });
const ROPE = 853;
/** He holds on with both hands, so the rope is seen above him and a little below. */
const hanging = (y, more = {}) => ({ sheet: 'swing', draw: 2, x: ROPE - 12, y, s: 0.72, ...more });
const swaying = [[0, 0.03], [0.7, -0.03, 'both'], [1.4, 0.03, 'both'], [2.1, -0.03, 'both'], [2.8, 0.03, 'both'], [3.5, -0.03, 'both'], [4.2, 0.03, 'both']]; // prettier-ignore

const dropped = (y, again, more) => ({
  place: 'well', for: 6.2, fails: 'welled', again,
  fade: [[0, 1], [0.25, 0]],
  camera: { x: [[2.6, 768], [3.4, 600, 'both']], y: [[2.6, 512], [3.4, 680, 'both']], zoom: [[2.6, 1], [3.4, 1.4, 'both']] },
  cast: [
    { sheet: 'dodge', draw: 4, x: 764, y: [[0.1, -200], [0.7, 700, 'in']], turn: [[0.1, 0], [0.7, 5]], s: 0.5, show: [0.1, 0.62] },
    { sheet: 'dodge', draw: 4, x: [[1.8, 764], [2.6, 520]], y: [[1.8, 640], [2.2, 330, 'out'], [2.6, 905, 'in']], turn: [[1.8, 0], [2.6, -6.28]], s: [[1.8, 0.5], [2.6, 0.75]], show: [1.8, 2.6] },
    { sheet: 'dodge', draw: 5, x: 520, y: 915, s: 0.8, floor: 910, show: [2.6, 99] },
    puff(2.6, 520, 920),
    ...more,
  ],
  shake: [[2.58, 0], [2.65, 9], [3.1, 0]],
  sounds: [[0.05, 'waah'], [0.65, 'splash'], [1.8, 'spit'], [2.6, 'thud'], [3.6, 'drip'], [4.6, 'aha']],
  faces: [[0.4, 'wince', 1.2], [2, 'laugh', 3]], tells: [[0.4, 'dropped']],
}); // prettier-ignore

export const ROPE_SCENE = {
  id: 'rope',
  card: 'rope',
  written: 'crayon',
  music: 'hero',
  first: 'shining',
  beats: {
    shining: {
      place: 'shaft',
      for: 5.4,
      then: 'climb',
      climb: 200,
      camera: { x: 800, y: [[0, 230], [2.4, 230], [3.4, 512, 'both']], zoom: [[0, 2], [2.4, 2], [3.4, 1, 'both']] },
      cast: [
        beam,
        { rope: true, x: ROPE, top: TOP - 4, y: [[2.6, TOP], [3.4, 1100, 'in']], show: [2.6, 99] },
        hero([[0, 0], [2.4, 1]], { sy: [[0, 1], [1, 1.02, 'both'], [2, 1, 'both'], [2.4, 0.92], [2.6, 1]], glow: [[0.3, 0], [0.8, 260, 'out'], [2, 0]] }),
        hanging([[3.6, 1500], [4.4, 1020, 'out']], { show: [3.6, 99], turn: swaying }),
      ],
      fade: [[0, 1], [0.4, 0]],
      sounds: [[0.6, 'gleam'], [1.2, 'haha'], [2.7, 'swish'], [3.8, 'hup'], [4.5, 'aww']],
      faces: [[0.5, 'impressed', 1.8], [3.6, 'down', 1.4]],
      tells: [[0.1, 'shining'], [2.6, 'ropedown']],
    },
    climb: {
      place: 'shaft',
      for: 3,
      then: 'hauled',
      lose: 'dropped1',
      climb: 200,
      cast: [
        beam,
        { rope: true, x: ROPE, top: TOP - 4, y: 1100 },
        hero(1, { x: [[0, 800], [0.1, 803], [0.2, 800], [1.4, 800], [1.5, 803], [1.6, 800]] }),
        hanging(1020, { turn: swaying }),
      ],
      sounds: [[0.1, 'heave'], [1, 'haha']],
      faces: [[0.5, 'up', 2.4]],
      tells: [[0.1, 'climb']],
      cue: { move: 'up', sign: 'climb', from: 0.8, to: 2.8 },
    },
    hauled: {
      place: 'shaft',
      for: 5,
      then: 'saved',
      lose: 'dropped2',
      climb: 200,
      camera: { x: 800, y: [[0, 512], [0.8, 470, 'both']], zoom: [[0, 1], [0.8, 1.08, 'both']] },
      cast: [
        beam,
        { rope: true, x: ROPE, top: TOP - 4, y: 1100 },
        hero([[0, 1], [1.8, 2]], { sy: [[1.8, 1], [2.6, 1.06, 'both'], [5, 1, 'both']] }),
        hanging([[0, 1020], [0.4, 985, 'out'], [0.6, 995], [1, 940, 'out'], [1.2, 950], [1.6, 900, 'out'], [2.6, 900], [2.8, 1010, 'in'], [3, 995, 'out'], [4.8, 1020]], { turn: swaying }),
      ],
      sounds: [[0, 'heave'], [0.6, 'heave'], [1.2, 'heave'], [1.9, 'bigyawn'], [2.7, 'yelp'], [3.4, 'slide']],
      faces: [[0.2, 'cheer', 1.2], [2.2, 'mortified', 1], [3.2, 'lean', 1.8]],
      tells: [[0.1, 'hauled'], [1.9, 'heroyawn']],
      cue: { move: 'act', sign: 'holdon', from: 3, to: 4.8 },
    },
    saved: {
      place: 'shaft',
      for: 9,
      then: 'nobody',
      climb: 200,
      cast: [
        beam,
        { rope: true, x: ROPE, top: TOP - 4, y: 1100 },
        hero([[0, 2], [0.3, 1], [2.2, 3], [4.4, 4]], { fade: [[6.4, 1], [8, 0]], sy: [[2.2, 1.05], [2.35, 1], [4.4, 1.04], [4.55, 1]] }),
        hanging([[0, 1020], [0.4, 950, 'out'], [0.7, 970], [1.2, 900, 'out']], { turn: swaying }),
      ],
      sounds: [[0, 'hup'], [0.4, 'heave'], [1.7, 'bigben'], [2.4, 'gasp'], [4.5, 'mm'], [5.4, 'sigh'], [6.6, 'shimmer']],
      faces: [[0.2, 'cheer', 1.4], [2.4, 'away', 1.6], [4.6, 'touched', 2], [7, 'mortified', 1.8]],
      tells: [[0.1, 'saved'], [1.8, 'ten'], [4.4, 'goodbye'], [6.6, 'faded']],
    },
    nobody: {
      place: 'shaft',
      for: 5.2,
      then: 'swung',
      lose: 'dropped3',
      climb: 200,
      music: null,
      camera: { x: [[0, 768], [2, 620, 'both']], y: [[0, 512], [2, 520, 'both']], zoom: [[0, 1], [2, 1.1, 'both']] },
      cast: [
        beam,
        { rope: true, x: ROPE, top: [[0, TOP - 100], [1, TOP - 90, 'both'], [2, TOP - 104, 'both'], [3, TOP - 90, 'both'], [5, TOP - 40]], y: 1100 },
        hanging([[0, 900], [2, 896], [5, 950]], { turn: [[0, 0.02], [1, -0.02, 'both'], [2, 0, 'both'], [2.6, 0.14, 'both'], [3.3, -0.12, 'both'], [4, 0.14, 'both'], [4.8, -0.12, 'both']] }),
      ],
      sounds: [[0.3, 'nothing'], [1.4, 'blink'], [2.2, 'gulp'], [3, 'creak']],
      faces: [[1, 'wince', 1], [2.4, 'left', 2.6]],
      tells: [[0.2, 'nobody']],
      cue: { move: 'left', sign: 'swing', from: 2.9, to: 5 },
    },
    swung: {
      place: 'shaft',
      for: 5.6,
      climb: 200,
      music: 'hero',
      cast: [
        beam,
        { rope: true, x: ROPE, top: [[0, TOP - 40], [0.2, TOP], [1.1, 1400, 'in']], y: [[0, 1100], [0.2, 1100], [1.1, 2100, 'in']], show: [0, 1.1] },
        { sheet: 'swing', draw: 5, sx: -1, x: [[0, 760], [0.9, 262]], y: [[0, 900], [0.45, 640, 'out'], [0.9, 795, 'in']], s: [[0, 0.72], [0.9, 0.55]], show: [0, 0.9] },
        { sheet: 'swing', draw: 0, x: 250, y: 798, s: 0.55, show: [0.9, 1.8], sy: [[0.9, 0.8], [1.05, 1.06], [1.2, 1]] },
        { sheet: 'nofloor', draw: 5, x: 250, y: 798, s: 0.55, show: [1.8, 3.2] },
        { sheet: 'nofloor', draw: 4, x: [[3.2, 250], [4, 235]], y: 798, s: [[3.2, 0.55], [4, 0.45]], fade: [[3.7, 1], [4, 0]], show: [3.2, 4] },
        { sheet: 'borrow', draw: 0, x: [[3.4, 2300], [4.1, 1240, 'out'], [4.4, 1240], [5.2, 2500, 'in']], y: 760, s: 0.7, show: [3.4, 5.2] },
      ],
      fade: [[5, 0], [5.6, 1]],
      sounds: [[0, 'hup'], [0.1, 'wheee'], [0.9, 'thud'], [1.1, 'swish'], [1.8, 'aww'], [4.2, 'tsk']],
      faces: [[0.3, 'cheer', 1.4], [2, 'touched', 1.4], [3.8, 'right', 1.3]],
      tells: [[0.2, 'swung'], [1.8, 'windowsill'], [3.8, 'late']],
    },
    dropped1: dropped(1080, 'climb', []),
    dropped2: dropped(1070, 'hauled', []),
    dropped3: dropped(950, 'nobody', []),
  },
}; // prettier-ignore
