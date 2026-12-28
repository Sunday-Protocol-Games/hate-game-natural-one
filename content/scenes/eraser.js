// Copyright 2027 Sunday Protocol Games

// The game master has drawn this hall wrong. `blank` is where somebody has been with the eraser: from one x to another
// there is only graph paper. And when nothing at all is left, somebody taps on the glass, from the other side.

import { eight } from '../props.js';

const FLOOR = 878;
const running = (x, more = {}) => ({ sheet: 'dash', draw: { loop: eight, every: 1 / 13 }, x, y: FLOOR + 44, s: 0.8, floor: FLOOR, ...more }); // prettier-ignore
/** Up and down, as one rubs. */
const rubber = (x, more = {}) => ({ sheet: 'rubber', draw: 0, x, y: Array.from({ length: 60 }, (_, i) => [i * 0.12, i % 2 ? 1040 : 920, 'both']), s: 0.85, turn: 0.04, ...more }); // prettier-ignore
const nowhere = (draw, more = {}) => ({ sheet: 'nofloor', draw, x: 620, y: FLOOR, s: 0.82, ...more }); // prettier-ignore
const NOTHING = [{ from: -200, to: 1800 }];
const DOOR = { sheet: 'drawndoor', x: 1190, y: FLOOR + 6, s: 0.72 };
const pencil = (more = {}) => ({ sheet: 'pencil', draw: 0, x: 1060, y: 800, s: 0.42, ...more });

const rubbedout = (x, again, blank, more = []) => ({
  place: 'sketch', for: 5.4, fails: 'rubbed', again,
  camera: { x: [[1.2, 768], [2, x + 60, 'both']], y: [[1.2, 512], [2, 640, 'both']], zoom: [[1.2, 1], [2, 1.5, 'both']] },
  blank,
  cast: [
    ...more,
    { sheet: 'rubbed', draw: [[0, 0], [0.7, 1], [3.4, 2]], x, y: [[0, FLOOR], [0.7, 800], [1.6, 820, 'both'], [2.6, 840, 'both'], [3.4, 690], [4.6, 700, 'both']], s: 0.78, turn: [[3.4, 0], [3.8, 0.12, 'both'], [4.2, -0.12, 'both'], [4.6, 0, 'both']] },
    rubber([[0, x - 330], [0.6, x + 20], [1.1, x + 60], [1.8, x + 900, 'in']], { show: [0, 1.8] }),
  ],
  sounds: [[0, 'rubbing'], [0.3, 'waah'], [1.3, 'nothing'], [2, 'dismay'], [3.4, 'pop']],
  faces: [[0.2, 'wince', 1.4], [2, 'laugh', 3]], tells: [[0.3, 'rubbedout']],
}); // prettier-ignore

/** Under a map there is a table. */
const unfloored = (x, again, first) => ({
  place: 'table', for: 5, fails: 'unfloored', again,
  camera: { x: 700, y: [[0, 700], [1, 860, 'both']], zoom: [[0, 1.6], [1, 2.6, 'both']] },
  cast: [
    { sheet: 'dodge', draw: 4, x: [[0, x], [0.8, 700]], y: [[0, 200], [0.8, 960, 'in']], turn: [[0, 0], [0.8, 9]], s: 0.3, show: [0, 0.8] },
    { sheet: 'dodge', draw: 5, x: 700, y: 965, s: 0.32, floor: 962, show: [0.8, 99], sy: [[0.8, 0.8], [0.95, 1.06], [1.1, 1]] },
    ...first,
  ],
  shake: [[0.78, 0], [0.84, 8], [1.2, 0]],
  sounds: [[0, 'waah'], [0.8, 'thud'], [1.6, 'murmur'], [2.8, 'purr'], [3.6, 'aha']],
  faces: [[0.4, 'wince', 1.4], [2, 'laugh', 2.8]], tells: [[0.4, 'unfloored']],
}); // prettier-ignore

export const ERASER = {
  id: 'eraser',
  card: 'eraser',
  written: 'pencil',
  music: 'eggshells',
  first: 'sketch',
  beats: {
    sketch: {
      place: 'sketch',
      for: 5,
      then: 'behind',
      cast: [
        { sheet: 'arrive', draw: { loop: eight, every: 0.1 }, x: [[0, -100], [2.4, 640]], y: FLOOR + 4, s: 0.8, floor: FLOOR, show: [0, 2.4] },
        { sheet: 'nofloor', draw: 0, x: 640, y: FLOOR, s: 0.82, floor: FLOOR, show: [2.4, 4] },
        { sheet: 'recoil', draw: 0, sx: -1, x: 640, y: FLOOR, s: 0.8, floor: FLOOR, show: [4, 99], sy: [[4, 1.08], [4.15, 1]] },
        rubber(-120, { y: [[3.4, -300], [3.9, 960, 'in']], show: [3.4, 99] }),
      ],
      sounds: [[0.3, 'step'], [0.8, 'step'], [1.3, 'step'], [1.8, 'step'], [2.6, 'rustle'], [3.2, 'mm'], [3.9, 'fwoomp'], [4.1, 'gasp']],
      faces: [[0.6, 'impressed', 1.6], [3.6, 'left', 1.2]],
      tells: [[0, 'sketch'], [3.4, 'rubber']],
    },
    behind: {
      place: 'sketch',
      for: 3,
      then: 'fleeing',
      lose: 'rubbedhere',
      blank: [{ from: -200, to: [[0, -60], [3, 330]] }],
      cast: [
        { sheet: 'recoil', draw: 0, sx: -1, x: 640, y: FLOOR, s: 0.8, floor: FLOOR },
        rubber([[0, -120], [3, 230]]),
      ],
      sounds: [[0, 'rubbing'], [1.3, 'rubbing'], [0.9, 'gulp']],
      faces: [[0.7, 'right', 2.3]],
      tells: [[0.1, 'rubs']],
      cue: { move: 'right', sign: 'run', from: 1, to: 2.8 },
    },
    fleeing: {
      place: 'sketch',
      for: 4.6,
      then: 'overhole',
      lose: 'offthepage',
      music: 'chase',
      pan: [[0, 0], [4.6, 2800]],
      blank: [
        { from: -200, to: [[0, 330], [4.6, 300]] },
        { from: [[2, 2000], [3, 1150], [4.6, 960]], to: [[2, 2500], [3, 1650], [4.6, 1500]] },
      ],
      cast: [running([[0, 640], [4.6, 700]]), rubber([[0, 300], [2, 250, 'both'], [4.6, 280, 'both']])],
      sounds: [[0, 'rubbing'], [0.2, 'waah'], [1.3, 'rubbing'], [2.4, 'gasp'], [2.8, 'rubbing']],
      faces: [[0.2, 'wince', 1], [2.4, 'up', 2.2]],
      tells: [[0.1, 'fleeing'], [2.2, 'hole']],
      cue: { move: 'up', from: 2.9, to: 4.4 },
    },
    overhole: {
      place: 'sketch',
      for: 3.6,
      then: 'bare',
      pan: [[0, 2800], [0.8, 3500], [1.4, 3600, 'out']],
      blank: [
        { from: -200, to: [[0, 300], [0.9, 420], [2.9, 1800]] },
        { from: [[0, 960], [0.8, 260], [1.4, 160]], to: [[0, 1500], [0.8, 800], [1.4, 700]] },
      ],
      cast: [
        { sheet: 'swing', draw: 5, x: [[0, 700], [0.8, 900]], y: [[0, FLOOR], [0.4, 640, 'out'], [0.8, FLOOR, 'in']], s: 0.8, show: [0, 0.8] },
        { sheet: 'dodge', draw: 2, x: 900, y: FLOOR, s: 0.8, show: [0.8, 1.6] },
        { sheet: 'stroll', draw: 5, x: [[1.6, 900], [3.6, 760, 'both']], y: FLOOR, s: 0.8, show: [1.6, 99] },
        rubber([[0, 280], [0.9, 400], [2.9, 1900], [3.2, 2400]]),
      ],
      sounds: [[0, 'hup'], [0.1, 'waah'], [0.8, 'thud'], [1.2, 'rubbing'], [2.2, 'rubbing']],
      faces: [[0.2, 'cheer', 0.8], [1.4, 'mortified', 2]],
      tells: [[0.1, 'overhole'], [1.6, 'everything']],
    },
    // The one time that they meet.
    bare: {
      place: 'sketch',
      for: 13.6,
      then: 'armed',
      lose: 'remembered',
      music: null,
      held: true,
      blank: NOTHING,
      clear: [[2.6, 0.3], [4, 0.95, 'both'], [11.8, 0.95], [13, 0.4, 'both']],
      cast: [
        { sheet: 'stroll', draw: 5, x: [[0, 760], [0.8, 620, 'both']], y: FLOOR, s: 0.8, show: [0, 0.8] },
        nowhere([[0, 0], [6.6, 1]], { x: [[0.8, 620], [3, 420, 'both']], show: [0.8, 99], sy: [[6.6, 1.1], [6.8, 1]], turn: [[1, 0], [1.6, 0.03, 'both'], [2.2, -0.03, 'both'], [2.8, 0, 'both']] }),
        pencil({ x: [[9.2, 2000], [10.6, 1160, 'out']], turn: [[9.2, 0], [10.6, 0]], show: [9.2, 99] }),
      ],
      sounds: [[0.4, 'nothing'], [2.2, 'nothing'], [4.9, 'tap'], [5.3, 'tap'], [5.7, 'tap'], [6.6, 'gasp'], [8.4, 'tap'], [9.4, 'slide'], [10.8, 'aha']],
      faces: [[2.8, 'tap0', 1.7], [4.5, 'tap1', 0.4], [4.9, 'tap2', 0.2], [5.1, 'tap1', 0.2], [5.3, 'tap2', 0.2], [5.5, 'tap1', 0.2], [5.7, 'tap2', 1.1], [6.8, 'tap4', 1.5], [8.3, 'tap3', 5.2]],
      tells: [[0.4, 'bare'], [4.7, 'tapping'], [6.6, 'seen'], [8.3, 'pointed']],
      cue: { move: 'act', from: 11, to: 13.4 },
    },
    armed: {
      place: 'sketch',
      for: 3.4,
      then: 'drawing',
      music: 'fizzy',
      camera: { x: [[0, 768], [1, 940, 'both']], y: [[0, 512], [1, 640, 'both']], zoom: [[0, 1], [1, 1.35, 'both']] },
      blank: NOTHING,
      cast: [nowhere([[0, 2], [1.6, 3]], { x: [[0, 1000], [1.6, 1000], [2, 860, 'both']], sy: [[0, 1.08], [0.15, 1], [1.6, 0.94], [1.75, 1.03], [1.9, 1]], turn: [[1.9, 0], [2.2, -0.04, 'both'], [2.5, 0.04, 'both'], [2.8, -0.04, 'both'], [3.1, 0.04, 'both'], [3.4, 0, 'both']] })],
      sounds: [[0, 'hup'], [0.5, 'aww'], [1.6, 'aha'], [2, 'scribble'], [2.9, 'scribble']],
      faces: [[0.2, 'tap4', 2.6]],
      tells: [[0.1, 'armed']],
    },
    drawing: {
      place: 'sketch',
      for: 4.4,
      then: 'out',
      lose: 'rubbedthere',
      camera: { x: [[1.4, 940], [2.4, 768, 'both']], y: [[1.4, 640], [2.4, 512, 'both']], zoom: [[1.4, 1.35], [2.4, 1, 'both']] },
      blank: NOTHING,
      cast: [
        { ...DOOR, draw: 0, fade: [[0, 0], [1.4, 1]], turn: 0.01, sy: [[1.4, 1], [1.55, 1.04, 'out'], [1.7, 1]] },
        nowhere(3, { x: [[0, 860], [0.3, 890, 'both'], [0.6, 850, 'both'], [0.9, 890, 'both'], [1.2, 850, 'both'], [1.5, 860, 'both']], show: [0, 1.6] }),
        nowhere(5, { x: 860, show: [1.6, 2.4] }),
        { sheet: 'recoil', draw: 0, sx: -1, x: 860, y: FLOOR, s: 0.8, show: [2.4, 99], sy: [[2.4, 1.08], [2.55, 1]] },
        rubber([[2, -500], [2.5, -60, 'out'], [4.4, 420]], { show: [2, 99] }),
      ],
      sounds: [[0, 'scribble'], [1.45, 'ting'], [1.7, 'mm'], [2.3, 'fwoomp'], [2.5, 'gasp'], [3, 'rubbing']],
      faces: [[0.4, 'impressed', 1.4], [2.4, 'right', 2]],
      tells: [[0.1, 'drawing'], [2.3, 'back']],
      cue: { move: 'right', sign: 'out', from: 2.8, to: 4.2 },
    },
    out: {
      place: 'sketch',
      for: 7,
      blank: NOTHING,
      clear: [[0, 0.3], [1.4, 0.8, 'both'], [3.6, 0.8], [4.4, 0.3, 'both']],
      cast: [
        { ...DOOR, draw: [[0, 0], [3.4, 1], [4.8, 0]], sx: [[3.4, 0.96], [3.55, 1.02], [3.7, 1], [4.8, 1.04], [4.95, 1]] },
        { ...nowhere(0), sheet: 'dash', draw: { loop: eight, every: 1 / 13 }, x: [[0, 860], [0.4, 1000]], y: FLOOR + 44, show: [0, 0.4] },
        nowhere(5, { x: 1010, show: [0.4, 2.8], sy: [[0.4, 1.06], [0.6, 1]] }),
        nowhere(4, { x: 1080, show: [2.8, 4] }),
        nowhere(4, { x: [[4, 1080], [4.7, 1185]], s: [[4, 0.82], [4.7, 0.5]], fade: [[4.4, 1], [4.7, 0]], show: [4, 4.7] }),
        rubber([[0, 420], [2.4, 250, 'both'], [4.9, 300, 'both']], { y: [[0, 940], [1, 900, 'both'], [2, 940, 'both'], [4.9, 940], [5.5, -300, 'in']] }),
        pencil({ x: [[4.6, 760], [5.8, 760], [6.6, 2300, 'in']], y: [[5.8, FLOOR - 10], [6.6, 820]], turn: 0, show: [0, 99] }),
        { sheet: 'borrow', draw: 0, x: [[5, 2300], [5.6, 1230, 'out'], [5.8, 1230], [6.6, 2760, 'in']], y: 1230, s: 0.75, show: [5, 6.6] },
      ],
      fade: [[6.5, 0], [7, 1]],
      sounds: [[0, 'step'], [0.2, 'step'], [0.7, 'ahem'], [1.6, 'mm'], [3, 'knock'], [3.4, 'creak'], [4.8, 'thud'], [5.7, 'shimmer']],
      faces: [[0.6, 'tap4', 0.9], [1.5, 'tap5', 2.4], [5.6, 'right', 1.2]],
      tells: [[0.4, 'thanked'], [3, 'throughdoor'], [5.4, 'pencilgone']],
    },
    rubbedhere: rubbedout(640, 'behind', [{ from: -200, to: [[0, 330], [0.6, 640], [1.1, 700], [1.8, 1700, 'in']] }]),
    rubbedthere: rubbedout(860, 'drawing', NOTHING, [{ ...DOOR, draw: 0, show: [0, 1.3] }]),
    offthepage: unfloored(760, 'fleeing', []),
    remembered: unfloored(560, 'bare', []),
  },
}; // prettier-ignore
