// Copyright 2027 Sunday Protocol Games

// Nobody at the table dares to roll the last die, so somebody does it who should have been in bed two hours ago.

const FLOOR = 940;
const lord = (draw, x, more = {}) => ({ sheet: 'trip', draw, x, y: FLOOR, s: 0.88, floor: FLOOR - 4, ...more }); // prettier-ignore
const everybody = (sheet, more = {}) => ({ sheet, draw: 0, x: 768, y: 1024, ...more });
/** The die on the kitchen table, over the one in the drawing: it has to be the same die that has just rolled. */
const onTheTable = (lies, more = {}) => ({ die: true, lies, x: 744, y: 866, r: 140, ...more });
const HOVER = 800;
/** Everything that she has borrowed since the beginning. `sheet, draw, size, x, moment`. */
const LOOT = [
  ['lent', 0, 0.45, 900, 0.1], ['lid', 0, 0.3, 1120, 0.25], ['lent', 1, 0.4, 1010, 0.5], ['lent', 3, 0.45, 820, 0.7], ['dinosaur', 0, 0.2, 1230, 0.9],
  ['lent', 5, 0.45, 960, 1.15], ['arrow', 0, 0.14, 1080, 1.35], ['lent', 2, 0.42, 860, 1.6], ['pencil', 0, 0.2, 1180, 1.8], ['lent', 6, 0.45, 1030, 2.05],
  ['lent', 7, 0.5, 780, 2.3], ['sprinkler', 0, 0.6, 1240, 2.5], ['lent', 8, 0.45, 920, 2.75], ['lent', 4, 0.45, 1100, 2.95],
]; // prettier-ignore
const raining = (from) =>
  LOOT.map(([sheet, draw, s, x, at], i) => ({
    sheet, draw, s, x: [[from + at, 960 + (x - 960) * 0.4], [from + at + 0.8, x + (x - 960) * 0.4, 'out']],
    y: [[from + at, 560], [from + at + 0.8, 1180, 'in']], turn: [[from + at, 0], [from + at + 0.8, i % 2 ? 2.4 : -2.4]], show: [from + at, from + at + 0.8],
  })); // prettier-ignore
const flyingPen = (more) => ({ sheet: 'pen', draw: 0, s: 0.14, glow: 180, ...more });

export const ROLL = {
  id: 'roll',
  card: 'roll',
  written: 'ketchup',
  music: 'hushed',
  first: 'dares',
  beats: {
    dares: {
      place: 'kitchen',
      for: 5.2,
      then: 'thrown',
      lose: 'catdie',
      camera: { x: [[0, 768], [2, 768], [3, 780, 'both']], y: [[0, 512], [2, 512], [3, 380, 'both']], zoom: [[0, 1], [2, 1], [3, 1.3, 'both']] },
      cast: [
        everybody('party', { show: [0, 1.6] }),
        everybody('dare', { show: [1.6, 99], sy: [[1.6, 0.97], [1.8, 1.01, 'out'], [2, 1], [3, 1.008, 'both'], [4, 1, 'both'], [5, 1.008, 'both']] }),
      ],
      fade: [[0, 1], [0.4, 0]],
      sounds: [[0.4, 'murmur'], [1.6, 'step'], [1.7, 'gasp'], [2.2, 'giggle']],
      faces: [[0.6, 'lean', 1.2], [1.8, 'impressed', 1.4], [3.4, 'lean', 1.8]],
      tells: [[0.1, 'dares'], [1.6, 'itshim']],
      cue: { move: 'act', sign: 'throw', from: 3.2, to: 5 },
    },
    // It comes up 1, whatever anybody does. That's what the game is called.
    thrown: {
      place: 'kitchen',
      for: 4.6,
      then: 'silence',
      held: true,
      roll: [[0, 0.001], [2.9, 1]],
      camera: { x: 768, y: 330, zoom: 1.55 }, // the die on the table would give it away
      cast: [everybody('dread'), onTheTable(1)],
      sounds: [[0, 'hup'], [0.4, 'dice'], [1.1, 'dice'], [1.9, 'dice'], [3, 'ting']],
      faces: [[0.2, 'lean', 2.6], [3, 'mortified', 1.6]],
      tells: [[0.1, 'thrown'], [2.9, 'itsaone']],
    },
    silence: {
      place: 'kitchen',
      for: 4.4,
      then: 'stride',
      music: null,
      camera: { x: 768, y: [[0, 512], [4, 560, 'both']], zoom: [[0, 1], [4, 1.18, 'both']] },
      cast: [everybody('dread'), onTheTable(1)],
      sounds: [[0.6, 'hold'], [3.4, 'mrr']],
      faces: [[0, 'mortified', 2], [2.2, 'blink', 0.2], [2.5, 'mortified', 1.8]],
      tells: [[0.1, 'silence']],
    },
    stride: {
      place: 'chapel',
      for: 5.8,
      then: 'trip',
      cast: [
        { sheet: 'rival', draw: 5, x: 1080, y: [[0, HOVER], [1.6, HOVER + 20, 'both'], [3.2, HOVER, 'both'], [4.8, HOVER + 20, 'both']], s: 1.35 },
        lord(0, [[0, 60], [2.6, 420, 'both']], { show: [0, 3.4], sy: [[0, 1], [0.4, 1.03, 'both'], [0.8, 1, 'both'], [1.2, 1.03, 'both'], [1.6, 1, 'both'], [2, 1.03, 'both'], [2.4, 1, 'both']] }),
        lord(1, 440, { show: [3.4, 99], sy: [[3.4, 1.06], [3.55, 1]] }),
      ],
      sounds: [[0.4, 'step'], [1.2, 'step'], [2, 'step'], [2.6, 'ahem'], [3.4, 'squeak'], [4.4, 'gulp']],
      faces: [[0.6, 'lean', 2], [3.5, 'wince', 2.2]],
      tells: [[0.1, 'stride'], [3.3, 'hem']],
    },
    trip: {
      place: 'chapel',
      for: 1.7,
      then: 'loot',
      cast: [
        { sheet: 'rival', draw: 5, x: 1080, y: HOVER, s: 1.35, show: [0, 1.2] },
        { sheet: 'upset', draw: 0, sx: -1, x: [[1.2, 1080], [1.7, 1150]], y: HOVER + 60, s: 1.1, show: [1.2, 99] },
        lord([[0, 2], [0.5, 3], [1.05, 4]], [[0, 460], [0.5, 560], [1.1, 960, 'in'], [1.7, 1020]], { y: [[0, FLOOR], [0.5, 760, 'out'], [1.1, 740], [1.7, 860]], turn: [[1.1, 0], [1.7, 0.9]] }),
        flyingPen({ x: [[1.2, 1080], [1.7, 860, 'out']], y: [[1.2, 420], [1.7, 160, 'out']], turn: [[1.2, 0], [1.7, 4]], show: [1.2, 99] }),
      ],
      shake: [[1.1, 0], [1.2, 14], [1.7, 4]],
      sounds: [[0, 'waah'], [0.5, 'swish'], [1.15, 'bonk'], [1.3, 'clang']],
      faces: [[0.2, 'wince', 1.4]],
      tells: [[0.1, 'trip']],
    },
    loot: {
      place: 'chapel',
      for: 6.4,
      then: 'pen',
      music: 'fizzy',
      cast: [
        { sheet: 'upset', draw: [[0, 1], [0.6, 2]], x: 960, y: [[0, 760], [1.5, 720, 'both'], [3, 760, 'both'], [4.5, 720, 'both'], [6, 760, 'both']], s: 1.2, turn: [[0, 0.4], [0.5, 0, 'out'], [1.5, 0.06, 'both'], [2.5, -0.06, 'both'], [3.5, 0.06, 'both'], [4.5, -0.06, 'both']] },
        ...raining(0.5),
        ...raining(2.7),
        lord(5, 420, { y: FLOOR + 10 }),
      ],
      shake: [[0.6, 0], [1.2, 5], [5.6, 0]],
      sounds: [[0, 'fwoomp'], [0.6, 'avalanche'], [3, 'avalanche'], [1.6, 'gasp'], [4.8, 'mrr'], [5.8, 'crash']],
      faces: [[0.6, 'impressed', 2.4], [3.2, 'laugh', 3]],
      tells: [[0.1, 'loot'], [2.8, 'umbrellas']],
    },
    pen: {
      place: 'chapel',
      for: 3.4,
      then: 'natural',
      lose: 'nearly',
      camera: { x: [[0, 768], [0.8, 560, 'both']], y: [[0, 512], [0.8, 600, 'both']], zoom: [[0, 1], [0.8, 1.25, 'both']] },
      cast: [
        { sheet: 'upset', draw: 3, x: 1060, y: FLOOR + 20, s: 1.05 },
        lord(5, 420, { y: FLOOR + 10 }),
        flyingPen({ x: [[0, 780], [3.4, 684]], y: [[0, 60], [0.8, 260], [3.4, 580]], turn: [[0, 0], [3.4, 9]] }),
      ],
      sounds: [[0.1, 'slide'], [0.8, 'gasp']],
      faces: [[0.4, 'up', 0.8], [1.4, 'lean', 2]],
      tells: [[0.1, 'penfalls']],
      cue: { move: 'act', from: 1, to: 3.2 },
    },
    natural: {
      place: 'chapel',
      for: 9,
      then: 'cheer',
      music: 'march',
      camera: { x: [[0, 560], [3, 560], [4, 1040, 'both'], [6.4, 1040], [7.2, 768, 'both']], y: [[0, 600], [3, 640], [4, 660, 'both'], [6.4, 660], [7.2, 512, 'both']], zoom: [[0, 1.25], [0.8, 1.5, 'both'], [6.4, 1.4], [7.2, 1, 'both']] },
      cast: [
        { sheet: 'upset', draw: [[0, 3], [4.4, 4]], x: 1060, y: FLOOR + 20, s: 1.05, sy: [[4.4, 1.04], [4.55, 1]], show: [0, 6.8] },
        { sheet: 'upset', draw: 5, x: [[6.8, 1100], [9, 1420]], y: FLOOR, s: 0.95, show: [6.8, 99] },
        lord(5, 420, { y: FLOOR + 10, show: [0, 1.4] }),
        flyingPen({ x: 676, y: 715, turn: 0.4, show: [0, 1.4] }),
        { sheet: 'triumph', draw: [[1.4, 1], [2.4, 2], [6.8, 4]], x: 430, y: FLOOR, s: 0.88, floor: FLOOR - 4, show: [1.4, 99], sy: [[1.4, 1.1], [1.55, 1], [6.8, 0.92], [6.95, 1.06], [7.1, 1]], glow: 200 },
      ],
      sounds: [[0, 'pop'], [0.2, 'fanfare'], [2.5, 'aww'], [4.5, 'tinkle'], [5.2, 'innocent'], [6.9, 'haha'], [7.6, 'tiptoe']],
      faces: [[0.2, 'cheer', 2.4], [4.4, 'laugh', 1.8], [6.9, 'cheer', 2]],
      tells: [[0.1, 'natural'], [4.2, 'notmine'], [6.8, 'oneumbrella']],
    },
    cheer: {
      place: 'kitchen',
      for: 5,
      camera: { x: 768, y: [[0, 420], [4, 512, 'both']], zoom: [[0, 1.3], [4, 1, 'both']] },
      cast: [everybody('triumphant', { sy: [[0, 0.97], [0.2, 1.02, 'out'], [0.5, 1, 'both'], [0.8, 1.02, 'both'], [1.1, 1, 'both'], [1.4, 1.02, 'both'], [1.7, 1, 'both'], [2.2, 1.015, 'both'], [2.7, 1, 'both'], [3.4, 1.01, 'both'], [4, 1, 'both']] }), onTheTable(1, { y: 850, r: 118 })],
      fade: [[4.5, 0], [5, 1]],
      sounds: [[0, 'cheers'], [1, 'cheers'], [1.6, 'laughter'], [2.4, 'ROAR'], [3, 'laughter']],
      faces: [[0.2, 'cheer', 2.6], [3, 'touched', 2]],
      tells: [[0.1, 'cheer']],
    },
    catdie: {
      place: 'kitchen',
      for: 4.6,
      fails: 'catdie',
      again: 'dares',
      cast: [
        everybody('dare', { show: [0, 0.7] }),
        everybody('dread', { show: [0.7, 1.5] }),
        onTheTable(20, { show: [0.7, 1.5] }), // nobody will ever know: the cat is on its way
        everybody('party', { show: [1.5, 99], sy: [[1.5, 0.985], [1.7, 1]] }),
      ],
      sounds: [[0.6, 'gasp'], [0.7, 'dice'], [1.5, 'mrr'], [1.8, 'fwoomp'], [2.3, 'purr'], [3.4, 'laughter']],
      faces: [[0.6, 'wince', 1], [1.8, 'laugh', 2.6]],
      tells: [[0.6, 'catdie']],
    },
    nearly: {
      place: 'chapel',
      for: 4.4,
      fails: 'nearly',
      again: 'pen',
      camera: { x: 560, y: [[0, 600], [1, 640, 'both']], zoom: [[0, 1.25], [1, 1.5, 'both']] },
      cast: [
        { sheet: 'upset', draw: 4, x: 1060, y: FLOOR + 20, s: 1.05 },
        lord(5, 420, { y: FLOOR + 10 }),
        flyingPen({ x: [[0, 684], [0.4, 740], [0.7, 780, 'out'], [1, 810]], y: [[0, 580], [0.4, 930, 'in'], [0.7, 850, 'out'], [1, 945, 'in']], turn: [[0, 9], [1, 13.9]], glow: 0 }),
      ],
      sounds: [[0.4, 'bonk'], [1, 'click'], [1.8, 'silent'], [2.6, 'dismay']],
      faces: [[0.3, 'wince', 1.2], [1.8, 'laugh', 2.4]],
      tells: [[0.4, 'nearly']],
    },
  },
}; // prettier-ignore
