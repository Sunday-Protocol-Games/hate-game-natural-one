// Copyright 2027 Sunday Protocol Games

// Somebody has finished the ice, so the adventure stops, and you are a human again. The refrigerator is as dangerous as
// anything in the castle. And there is a window over the sink.

import { eight, human } from '../props.js';

const FLOOR = 932;
const shut = { sheet: 'fridge', draw: 0, x: 1290, y: 912, s: 0.54, floor: 908 };
const open = { ...shut, draw: 1, x: 1360 }; // its peg is under the middle of it, and an open door is part of it
/** Everything over his windowsill. What's under it is behind it. */
const IN_THE_WINDOW = [[0, 0], [1536, 0], [1536, 776], [0, 776]]; // prettier-ignore
const fetch = (draw, more = {}) =>
  human('fetch', draw, { y: FLOOR, floor: FLOOR - 6, s: 1.05, ...more });

const iced = (first, from, again) => ({
  place: 'counter', for: 5, fails: 'iced', again,
  camera: { x: [[0.8, 768], [1.6, from, 'both']], y: [[0.8, 512], [1.6, 720, 'both']], zoom: [[0.8, 1], [1.6, 1.6, 'both']] },
  cast: [
    open,
    ...first,
    { sheet: 'cubes', draw: 0, x: from, y: 760, s: [[0.3, 0.3], [0.9, 1.2, 'out']], fade: [[0.6, 1], [1, 0]], show: [0.3, 1] },
    fetch(4, { x: from, show: [0.5, 99], sy: [[0.5, 0.8], [0.7, 1.05, 'out'], [0.9, 1]], turn: [[1, 0], [1.1, 0.015], [1.2, -0.015], [1.3, 0.015], [1.4, -0.015], [1.5, 0.015], [1.6, 0]] }),
  ],
  shake: [[0.45, 0], [0.5, 12], [1, 0]],
  sounds: [[0, 'waah'], [0.5, 'thud'], [0.5, 'cubes'], [1.5, 'brr'], [2.8, 'brr'], [3.9, 'dismay']],
  faces: [[0.3, 'wince', 1.2], [1.8, 'laugh', 3]], tells: [[0.5, 'iced']],
}); // prettier-ignore

export const ICE = {
  id: 'ice',
  card: 'ice',
  music: 'friday',
  first: 'trudge',
  beats: {
    trudge: {
      place: 'counter',
      for: 4.8,
      then: 'pull',
      cast: [
        { ...shut, show: [0, 3.6] },
        { ...open, show: [3.6, 99], sx: [[3.6, 0.94], [3.75, 1.02, 'out'], [3.9, 1]] },
        human('socks', { loop: eight, every: 0.11 }, { x: [[0, -80], [3.3, 960]], y: FLOOR + 22, floor: FLOOR - 6, s: 1.05, show: [0, 3.3] }),
        human('indoors', 0, { x: 960, y: FLOOR, floor: FLOOR - 6, s: 1.05, show: [3.3, 99], sy: [[3.6, 1], [3.75, 1.06], [3.95, 1]] }),
      ],
      fade: [[0, 1], [0.5, 0]],
      sounds: [[0.2, 'murmur'], [0.5, 'tiptoe'], [1.6, 'tiptoe'], [2.2, 'hum'], [3.5, 'creak'], [3.8, 'brr']],
      faces: [[0.8, 'touched', 1.6], [3.7, 'impressed', 1]],
      tells: [[0, 'trudge'], [3.5, 'frost']],
    },
    pull: {
      place: 'counter',
      for: 3.4,
      then: 'burst',
      lose: 'tugged',
      camera: { x: [[0, 768], [0.8, 1080, 'both']], y: [[0, 512], [0.8, 640, 'both']], zoom: [[0, 1], [0.8, 1.45, 'both']] },
      cast: [open, human('tug', [[0, 0], [1.4, 1], [1.7, 0], [2.2, 1], [2.5, 0], [3, 1]], { y: FLOOR, floor: FLOOR - 6, s: 1.12, x: 985, turn: [[0, -0.07], [1.4, -0.07], [1.6, -0.1, 'both'], [2.2, -0.07, 'both'], [2.4, -0.1, 'both'], [3, -0.07, 'both']] })],
      sounds: [[0.4, 'strain'], [1.9, 'strain']],
      faces: [[0.5, 'wince', 0.8], [1.4, 'lean', 1.8]],
      tells: [[0.1, 'tray']],
      cue: { move: 'act', sign: 'pull', from: 1.2, to: 3.2 },
    },
    burst: {
      place: 'counter',
      for: 1.2,
      then: 'slither',
      camera: { x: [[0, 1080], [0.6, 768, 'both']], y: [[0, 640], [0.6, 512, 'both']], zoom: [[0, 1.45], [0.6, 1, 'both']] },
      cast: [
        open,
        { sheet: 'cubes', draw: 0, x: [[0, 1150], [1, 700, 'out']], y: [[0, 560], [1, 330, 'out']], s: [[0, 0.3], [0.8, 1.3, 'out']] },
        fetch(1, { x: [[0, 1070], [0.8, 880, 'out']], y: [[0, FLOOR - 40], [0.4, FLOOR - 150, 'out'], [0.8, FLOOR, 'in']], turn: [[0, 0.1], [0.8, -0.12]] }),
      ],
      shake: [[0, 9], [0.4, 0]],
      sounds: [[0, 'pop'], [0.05, 'waah'], [0.1, 'cubes'], [0.8, 'thud'], [1, 'cubes']],
      faces: [[0.1, 'wince', 1]],
      tells: [[0.1, 'burst']],
    },
    slither: {
      place: 'counter',
      for: 3,
      then: 'caught',
      lose: 'missed',
      cast: [
        open,
        fetch(2, { sx: -1, x: [[0, 1010], [3, 760]], turn: [[0, 0], [0.5, 0.06, 'both'], [1, -0.05, 'both'], [1.5, 0.06, 'both'], [2, -0.05, 'both'], [2.5, 0.06, 'both']] }),
        { sheet: 'cubes', draw: 1, x: [[0, 560], [3, 470]], y: [[0, 420], [3, 640]], s: 0.8 },
      ],
      sounds: [[0, 'slide'], [0.4, 'wobble'], [1.2, 'yelp']],
      faces: [[0.6, 'left', 2.4]],
      tells: [[0.1, 'slither']],
      cue: { move: 'left', sign: 'catch', from: 0.8, to: 2.8 },
    },
    caught: {
      place: 'counter',
      for: 3.8,
      then: 'window',
      camera: { x: [[1.2, 768], [2, 560, 'both']], y: [[1.2, 512], [2, 660, 'both']], zoom: [[1.2, 1], [2, 1.4, 'both']] },
      cast: [
        open,
        { sheet: 'cubes', draw: 1, x: 500, y: [[0, 620], [0.5, 860, 'in']], s: 0.8, show: [0, 0.5] },
        fetch([[0, 3], [1.5, 5]], { sx: [[1.49, -1], [1.5, 1]], x: [[0, 760], [0.5, 560, 'out']], turn: [[0, 0], [0.6, -0.08, 'both'], [1.1, 0.06, 'both'], [1.5, 0, 'both']], sy: [[1.5, 0.92], [1.7, 1.05, 'out'], [1.9, 1]] }),
      ],
      sounds: [[0, 'swish'], [0.3, 'cubes'], [0.8, 'wobble'], [1.6, 'ting'], [1.9, 'haha']],
      faces: [[0.2, 'cheer', 2]],
      tells: [[0.2, 'icecaught']],
    },
    // There is a house next door, and somebody is at home. In the glass, somebody looks away.
    window: {
      place: 'counter',
      for: 3,
      then: 'neighbor',
      camera: { x: [[0, 560], [1.8, 632, 'both']], y: [[0, 660], [1.8, 385, 'both']], zoom: [[0, 1.4], [1.8, 5.4, 'both']] },
      cast: [open, fetch(5, { x: 560, show: [0, 1] })],
      fade: [[2.6, 0], [3, 1]],
      sounds: [[1.2, 'mm']],
      faces: [[1.4, 'lean', 1.6]],
      tells: [[0.5, 'window']],
    },
    // Whoever has seen this knows him again at the end. When he ducks, so does the face in the glass: it's the same one.
    neighbor: {
      place: 'nextwindow',
      for: 9,
      then: 'snoop',
      camera: { x: 768, y: [[0, 512], [3, 490, 'both']], zoom: [[0, 1], [3, 1.14, 'both']] },
      cast: [
        { sheet: 'neighbor', draw: [[0, 0], [3.4, 1], [4.1, 2], [6.4, 3]], x: [[0, 768], [6.4, 768], [6.7, 756, 'both'], [7, 780, 'both'], [7.3, 756, 'both'], [7.6, 780, 'both'], [7.9, 768, 'both']], y: [[0, 850], [3.4, 850], [3.5, 826, 'out'], [3.65, 850], [4, 850], [4.1, 796, 'jump']], s: 1.2, sy: [[4.1, 0.7], [4.3, 1.03, 'out'], [4.45, 1], [6.1, 1], [6.4, 0.6], [6.6, 1, 'out']], within: IN_THE_WINDOW },
        { sheet: 'wave', draw: { loop: [0, 1], every: 0.26 }, x: 1180, y: [[1.9, 1700], [2.3, 1090, 'out'], [5.2, 1090], [5.6, 1700, 'in']], s: 0.9, show: [1.9, 5.6] },
      ],
      fade: [[0, 1], [0.4, 0], [8.5, 0], [9, 1]],
      sounds: [[0.8, 'mm'], [2.2, 'swish'], [3.4, 'gulp'], [4.1, 'thud'], [6.5, 'shyly']],
      faces: [[0.2, 'touched', 3.1], [3.4, 'mortified', 0.7], [4.1, 'down', 2.2], [6.4, 'touched', 2.4]],
      tells: [[1, 'neighbor']],
    },
    snoop: {
      place: 'kitchen',
      for: 3.6,
      then: 'sheet',
      cast: [{ sheet: 'snoop', draw: 0, x: 768, y: 1282, s: 1.6, sy: [[0, 1], [0.5, 1.012, 'both'], [1, 1, 'both'], [1.5, 1.012, 'both'], [2, 1, 'both'], [2.5, 1.012, 'both'], [3, 1, 'both']] }],
      fade: [[0, 1], [0.4, 0]],
      sounds: [[0.3, 'rustle'], [0.8, 'aww'], [2, 'murmur']],
      faces: [[0.8, 'lean', 2.6]],
      tells: [[0.2, 'snoop']],
    },
    sheet: {
      place: 'sheet',
      for: 5,
      then: 'innocent',
      camera: { x: [[0, 768], [4.6, 700, 'both']], y: [[0, 620], [4.6, 400, 'both']], zoom: [[0, 1.05], [4.6, 1.5, 'both']] },
      cast: [],
      sounds: [[0.2, 'choir'], [2.6, 'aww']],
      faces: [[0.4, 'impressed', 1.8], [2.4, 'touched', 2.4]],
      tells: [[0.1, 'sheet']],
    },
    innocent: {
      place: 'kitchen',
      for: 4.2,
      cast: [
        { sheet: 'snoop', draw: [[0, 0], [0.5, 1]], x: 640, y: 1265, s: 1.5, sy: [[0.5, 1.05], [0.65, 1]] },
        fetch(5, { x: [[0, 1700], [0.7, 1320, 'out']], y: 1010, floor: undefined, s: 1.45, sx: -1 }),
      ],
      fade: [[3.7, 0], [4.2, 1]],
      sounds: [[0.3, 'step'], [0.5, 'gasp'], [1, 'innocent'], [2.6, 'cubes']],
      faces: [[0.7, 'laugh', 3]],
      tells: [[0.4, 'innocent']],
    },
    tugged: iced([fetch(1, { x: [[0, 1070], [0.5, 900]], y: [[0, FLOOR], [0.25, 700, 'out'], [0.5, FLOOR, 'in']], turn: [[0, 0], [0.5, -0.8]], show: [0, 0.5] })], 860, 'pull'),
    missed: iced([fetch(2, { sx: -1, x: [[0, 760], [0.5, 640]], turn: [[0, 0], [0.5, -0.9, 'in']], show: [0, 0.5] })], 620, 'slither'),
  },
}; // prettier-ignore
