// Copyright 2027 Sunday Protocol Games

// Two friends disagree about a rule, and until somebody finds the page, nothing in the castle can go on. Only he
// noticed. In a beat with `stopped`, everything has lost its color but whoever is `awake`.

import { puff } from '../props.js';

const FLOOR = 940;
const lord = (draw, x, more = {}) => ({ sheet: 'stroll', draw, x, y: FLOOR, s: 0.82, floor: FLOOR - 4, awake: true, ...more }); // prettier-ignore
const guard = (draw, more = {}) => ({ sheet: 'guard', draw, x: 1330, y: FLOOR, s: 0.62, floor: FLOOR - 4, ...more }); // prettier-ignore
const HELD_AT = 700; // where the arrow was when somebody said: "It's a ramp."
const arrow = (x, more = {}) => ({ sheet: 'arrow', draw: 0, x, y: 790, s: 0.2, ...more });
const falling = (y, more = {}) => ({ sheet: 'chandelier', draw: 0, x: 1010, y, s: 0.42, turn: 0.12, ...more }); // prettier-ignore
const ABOVE = 430;

/** What comes of leaving things as they are. */
const RESUMED = { stopped: [[0, 1], [0.3, 0]] }; // prettier-ignore

export const RULES = {
  id: 'rules',
  card: 'rules',
  written: 'pencil',
  music: 'clockwork',
  first: 'ambush',
  beats: {
    ambush: {
      place: 'ramp',
      for: 4,
      then: 'quarrel',
      music: 'chase',
      stopped: [[2.5, 0], [2.7, 1]],
      cast: [
        falling([[1.9, -200], [2.5, ABOVE, 'in']]),
        { sheet: 'sneak', draw: { loop: [0, 1, 2, 3, 4, 5, 6, 7], every: 0.12 }, x: [[0, -100], [1.5, 400]], y: FLOOR, s: 0.82, floor: FLOOR - 4, show: [0, 1.5] },
        { sheet: 'recoil', draw: 0, x: 400, y: FLOOR, s: 0.82, floor: FLOOR - 4, show: [1.5, 2.1], awake: true, sy: [[1.5, 1.08], [1.65, 1]] },
        lord(0, 400, { show: [2.1, 99] }),
        guard(0, { x: [[0.5, 1700], [1.4, 1330, 'out']] }),
        arrow([[1.9, 1200], [2.5, HELD_AT]], { show: [1.9, 99] }),
      ],
      sounds: [[0.3, 'tiptoe'], [1.4, 'gasp'], [1.5, 'ah'], [1.9, 'twang'], [2, 'chain'], [2.5, 'timestop']],
      faces: [[1.4, 'impressed', 0.8], [2.1, 'wince', 1.6]],
      tells: [[0, 'ambush'], [2.5, 'stopped']],
    },
    quarrel: {
      place: 'kitchen',
      for: 4.2,
      then: 'narrators',
      music: 'clockwork',
      cast: [{ sheet: 'quarrel', draw: 0, x: 768, y: 1226, s: 1.42, sy: [[0, 1], [0.12, 1.014], [0.24, 1], [0.36, 1.014], [0.48, 1], [0.8, 1.014], [1, 1], [1.4, 1.014], [1.6, 1], [2, 1.014], [2.2, 1]] }],
      sounds: [[0.1, 'quarrel'], [2.2, 'quarrel'], [3.2, 'sigh']],
      faces: [[0.4, 'left', 1], [1.5, 'right', 1], [2.6, 'chip', 1.6]],
      tells: [[0.1, 'quarrel']],
    },
    // Nothing is asked here. The two who tell the film have a disagreement of their own, and he can hear them. He takes
    // cover, then pretends not to listen, and then he gets the chips out. The first one talks from the left.
    narrators: {
      place: 'ramp',
      for: 41,
      quick: true,
      then: 'stroll',
      stopped: 1,
      camera: { x: [[0, 768], [3, 640, 'both'], [24, 640], [33, 520, 'both'], [39, 520], [41, 768, 'both']], y: [[0, 512], [3, 600, 'both'], [24, 600], [33, 660, 'both'], [39, 660], [41, 512, 'both']], zoom: [[0, 1], [3, 1.2, 'both'], [24, 1.2], [33, 1.6, 'both'], [39, 1.6], [41, 1, 'both']] },
      cast: [
        falling(ABOVE),
        guard(0),
        arrow(HELD_AT),
        lord([[0, 0], [5.1, 1], [6.8, 0], [10.1, 1], [14.8, 4], [35.3, 1], [38.2, 0]], 400, {
          sx: [[0, 1], [5.05, 1], [5.15, -1], [6.75, -1], [6.85, 1], [10.05, 1], [10.15, -1], [11.85, -1], [11.95, 1], [17.85, 1], [17.95, -1], [20.35, -1], [20.45, 1], [22.25, 1], [22.35, -1], [26.2, -1], [26.3, 1]],
          sy: [[0, 1], [6.8, 0.9], [7, 1.03], [7.2, 1], [22.4, 1], [22.5, 0.94], [22.8, 1], [34.1, 1], [34.2, 0.95], [34.5, 1]],
        }),
      ],
      sounds: [[14.9, 'rustle'], [16.4, 'nibble'], [19.2, 'nibble'], [21.6, 'nibble'], [25.2, 'nibble'], [30.6, 'nibble'], [35.4, 'innocent']],
      faces: [[0.6, 'left', 2], [3.8, 'right', 1.1], [5.1, 'left', 1.4], [6.9, 'right', 2.6], [10.1, 'left', 1.4], [12, 'chip', 2.4], [15, 'left', 2], [18, 'right', 2], [20.5, 'left', 1.4], [22.4, 'wince', 2.4], [26.4, 'chip', 2], [29, 'laugh', 2.4], [32.5, 'lean', 2], [38, 'laugh', 2.4]],
      tells: [[0.3, 'moment'], [3.7, 'isaramp'], [5.1, 'notasked'], [6.8, 'forty'], [10.1, 'hassteps'], [11.9, 'ridges'], [14.8, 'wedding'], [17.9, 'wasright'], [20.4, 'vows'], [22.3, 'vowserror'], [26.3, 'dishes'], [28.9, 'considered'], [32.4, 'lookingup'], [34.1, 'whois'], [35.4, 'smallone'], [38, 'carryon']],
    },
    stroll: {
      place: 'ramp',
      for: 7.4,
      then: 'turned',
      lose: 'pinned',
      stopped: 1,
      camera: { x: [[0.6, 768], [1.4, 560, 'both']], y: [[0.6, 512], [1.4, 680, 'both']], zoom: [[0.6, 1], [1.4, 1.4, 'both']] },
      cast: [
        falling(ABOVE),
        guard(0),
        arrow(HELD_AT),
        lord([[0, 0], [1.6, 1], [4, 2]], [[1.9, 400], [2.3, 330, 'both'], [3.9, 520, 'both']], { sy: [[1.6, 1.08], [1.75, 1]] }),
      ],
      sounds: [[1.6, 'mm'], [2.4, 'tiptoe'], [3.2, 'innocent'], [4.1, 'aha']],
      faces: [[1.4, 'lean', 1.6], [4.6, 'impressed', 2.4]],
      tells: [[0.4, 'peeking'], [3.8, 'arrow']],
      cue: { move: 'act', sign: 'turn', from: 5, to: 7.2 },
    },
    turned: {
      place: 'ramp',
      for: 7.6,
      then: 'blessed',
      lose: 'sneezed',
      stopped: 1,
      camera: { x: [[1.2, 560], [2.2, 768, 'both'], [4.4, 1150, 'both']], y: [[1.2, 680], [2.2, 600, 'both'], [4.4, 660, 'both']], zoom: [[1.2, 1.4], [2.2, 1.15, 'both'], [4.4, 1.4, 'both']] },
      cast: [
        falling(ABOVE),
        guard(0),
        arrow(HELD_AT, { sx: [[0.1, 1], [0.7, -1, 'both']], awake: true }),
        lord([[0, 2], [1, 4], [2.8, 1], [4.6, 3]], [[0.9, 520], [1, 540], [2.8, 540], [4.4, 1050, 'both']], { sy: [[1, 0.94], [1.15, 1.03], [1.3, 1]] }),
      ],
      sounds: [[0.1, 'squeak'], [1.1, 'nibble'], [1.7, 'nibble'], [2.9, 'innocent'], [4.7, 'ahem']],
      faces: [[0.3, 'laugh', 1.6], [1.4, 'chip', 1.8], [4.6, 'lean', 2.8]],
      tells: [[0.2, 'turned'], [4.4, 'midsneeze']],
      cue: { move: 'act', sign: 'bless', from: 5.2, to: 7.4 },
    },
    blessed: {
      place: 'ramp',
      for: 2,
      then: 'page',
      stopped: 1,
      camera: { x: 1150, y: 660, zoom: 1.4 },
      cast: [falling(ABOVE), arrow(HELD_AT, { sx: -1 }), guard(2, { awake: true, sy: [[0, 1.05], [0.15, 1]] }), lord(1, 1050)],
      sounds: [[0, 'pop'], [0.4, 'mm']],
      faces: [[0.2, 'touched', 1.6]],
      tells: [[0.1, 'blessed']],
    },
    page: {
      place: 'kitchen',
      for: 3.2,
      then: 'resume',
      cast: [{ sheet: 'quarrel', draw: 1, x: 768, y: 1226, s: 1.42, sy: [[0, 0.98], [0.2, 1.01, 'out'], [0.4, 1]] }],
      sounds: [[0, 'rustle'], [0.6, 'aha'], [1.5, 'dismay'], [2.3, 'laughter']],
      faces: [[0.5, 'cheer', 1.4]],
      tells: [[0.1, 'page']],
    },
    resume: {
      place: 'ramp',
      for: 3.4,
      then: 'aside',
      lose: 'crowned',
      music: 'chase',
      ...RESUMED,
      cast: [
        guard(2, { sy: [[0.3, 1], [0.45, 0.94], [0.7, 1.04], [0.9, 1]] }),
        arrow([[0.2, HELD_AT], [0.7, 1700]], { sx: -1, show: [0, 0.7] }),
        lord([[0, 1], [0.6, 5]], 1030, { sy: [[0.6, 1.1], [0.75, 1]] }),
        falling([[0.2, ABOVE - 60], [3.4, ABOVE + 40]], { turn: [[0.2, 0.12], [1, -0.1, 'both'], [1.8, 0.1, 'both'], [2.6, -0.1, 'both'], [3.4, 0.06, 'both']] }),
      ],
      sounds: [[0, 'timestart'], [0.25, 'swish'], [0.4, 'trumpet'], [0.9, 'creak'], [1.2, 'gulp']],
      faces: [[0.3, 'impressed', 0.6], [1, 'left', 2.4]],
      tells: [[0.1, 'resume']],
      cue: { move: 'left', from: 1.2, to: 3.2 },
    },
    aside: {
      place: 'ramp',
      for: 6.4,
      camera: { x: [[2, 768], [2.8, 560, 'both'], [4, 560], [4.8, 1000, 'both']], y: [[2, 512], [2.8, 680, 'both']], zoom: [[2, 1], [2.8, 1.35, 'both']] },
      cast: [
        guard([[0, 2]], {}),
        falling([[0, ABOVE + 40], [0.35, FLOOR + 30, 'in']], { turn: [[0, 0.1], [0.35, 0]], floor: FLOOR + 10, show: [0, 0.35] }),
        // Nothing holds the chain up any more.
        { sheet: 'downed', draw: [[0.35, 0], [0.75, 1], [1.05, 2]], x: [[0.35, 1010], [0.75, 1028, 'jump']], y: FLOOR + 6, s: 1.21, floor: FLOOR, sy: [[0.35, 0.86], [0.45, 1.05, 'out'], [0.6, 1], [1.05, 0.97], [1.15, 1]], show: [0.35, 99] },
        puff(0.35, 1010, FLOOR + 30, 1.1),
        { sheet: 'dodge', draw: [[0, 1], [0.45, 2]], sx: -1, x: [[0, 1030], [0.45, 600, 'out']], y: [[0, FLOOR], [0.22, FLOOR - 130, 'out'], [0.45, FLOOR, 'in']], s: 0.82, floor: FLOOR - 4, turn: [[0.45, -0.08], [0.7, 0.08, 'both'], [0.95, -0.05, 'both'], [1.2, 0]], show: [0, 1.6] },
        lord(1, 600, { show: [1.6, 99], sy: [[1.6, 1.06], [1.75, 1]] }),
        { sheet: 'arrow', draw: 0, sx: -1, x: [[4.1, 1430], [5.2, 1430], [5.9, 2300, 'in']], y: [[0, 962], [5.2, 962], [5.9, 900]], s: 0.2 },
        { sheet: 'borrow', draw: 0, x: [[4.4, 2300], [5, 1590, 'out'], [5.2, 1590], [5.9, 2460, 'in']], y: 1300, s: 0.75, show: [4.4, 5.9] },
      ],
      shake: [[0.33, 0], [0.4, 16], [1, 0]],
      fade: [[5.9, 0], [6.4, 1]],
      sounds: [[0, 'hup'], [0.35, 'crash'], [0.4, 'thud'], [1, 'chain'], [1.7, 'innocent'], [3, 'trumpet'], [4.9, 'shimmer']],
      faces: [[0.35, 'wince', 1], [1.5, 'cheer', 1.6], [4.6, 'right', 1.4]],
      tells: [[0.4, 'missedhim'], [1.8, 'ramp'], [4.5, 'fletched']],
    },
    pinned: {
      place: 'ramp',
      for: 5,
      fails: 'pinned',
      again: 'stroll',
      ...RESUMED,
      camera: { x: [[1.6, 768], [2.4, 480, 'both']], y: [[1.6, 512], [2.4, 680, 'both']], zoom: [[1.6, 1], [2.4, 1.35, 'both']] },
      cast: [
        guard(0),
        arrow([[0.2, HELD_AT], [0.4, 540]], { show: [0, 0.4] }),
        lord(5, 480, { show: [0, 0.4] }),
        { sheet: 'pinned', draw: 0, x: 470, y: FLOOR, s: 0.6, floor: FLOOR - 4, show: [0.4, 99], sx: [[0.4, 1.08], [0.55, 1]] },
      ],
      shake: [[0.4, 0], [0.45, 8], [1.3, 0]],
      sounds: [[0, 'timestart'], [0.4, 'thunks'], [1.5, 'silent'], [2.6, 'gulp'], [3.6, 'dismay']],
      faces: [[0.3, 'wince', 1.4], [2, 'laugh', 2.8]],
      tells: [[0.4, 'pinned']],
    },
    sneezed: {
      place: 'ramp',
      for: 5.2,
      fails: 'sneezed',
      again: 'turned',
      ...RESUMED,
      cast: [
        guard([[0, 0], [0.8, 1], [3.2, 2]], { sy: [[0.8, 0.92], [0.95, 1.05, 'out'], [1.1, 1]] }),
        lord(3, 1050, { show: [0, 0.85] }),
        { sheet: 'dodge', draw: 4, x: [[0.85, 1050], [1.9, 180, 'out']], y: [[0.85, FLOOR], [1.3, 640, 'out'], [1.9, FLOOR, 'in']], turn: [[0.85, 0], [1.9, -12.57]], s: 0.8, show: [0.85, 1.9] },
        { sheet: 'dodge', draw: 5, x: 260, y: FLOOR + 6, s: 0.85, floor: FLOOR, show: [1.9, 99] },
        puff(1.9, 260, FLOOR + 10),
      ],
      shake: [[0.8, 0], [0.85, 12], [1.4, 0]],
      sounds: [[0, 'timestart'], [0.1, 'ah'], [0.8, 'CHOO'], [0.95, 'waah'], [1.9, 'thud'], [3.2, 'trumpet'], [4.2, 'dismay']],
      faces: [[0.7, 'wince', 1.4], [2.2, 'laugh', 2.8]],
      tells: [[0.8, 'sneezed']],
    },
    crowned: {
      place: 'ramp',
      for: 5,
      fails: 'crowned',
      again: 'resume',
      camera: { x: [[1, 768], [1.8, 1000, 'both']], y: [[1, 512], [1.8, 680, 'both']], zoom: [[1, 1], [1.8, 1.45, 'both']] },
      cast: [
        guard(2),
        lord(5, 1030, { show: [0, 0.3] }),
        falling([[0, ABOVE + 40], [0.3, FLOOR - 40, 'in']], { show: [0, 0.3] }),
        { sheet: 'pinned', draw: 1, x: 1000, y: FLOOR + 14, s: 0.62, floor: FLOOR + 4, show: [0.3, 99], sy: [[0.3, 0.8], [0.45, 1.06, 'out'], [0.6, 1]] },
        puff(0.3, 1000, FLOOR + 20, 1.1),
      ],
      shake: [[0.28, 0], [0.35, 16], [1, 0]],
      sounds: [[0, 'yelp'], [0.3, 'crash'], [0.35, 'thud'], [2, 'trumpet'], [3.2, 'dismay']],
      faces: [[0.2, 'wince', 1.4], [2, 'laugh', 2.8]],
      tells: [[0.4, 'crowned']],
    },
  },
}; // prettier-ignore
