// Copyright 2027 Sunday Protocol Games

// The film. Each scene is a chain of beats, and a beat is a few seconds of cartoon.
//
// A beat says who is in it (`cast`), and everything that moves is a track: a list of [second, value] pairs, with
// everything between two pairs worked out by src/tracks.js. A pair may name how to get there: 'out' slows down at the
// end, 'in' starts slowly, 'both' does both, and 'jump' stays put until the moment comes.
//
//   sheet, draw   which drawings: draw is a list of [second, number], or { loop: [numbers], every: seconds }
//   x, y          where its peg goes: for most, the soles of its feet. The picture is 1536 by 1024
//   s, sx, sy     size, and size across and up and down on top of it, for squashing and stretching
//   turn          in radians, clockwise
//   floor         where its shadow falls
//   hang          hangs from a point, `length` below it, and turns around it by `turn`
//   bright        shines by itself, this far
//   within        a shape that it can only be seen inside, or a list of several
//   show          [from, to]: only then
//
//   pan           how far the place has gone by, for whoever is driving through it
//
// `cue` is the moment that the player must do something. While it's open, the film runs slowly.
// A cue may have a `sign` of its own (content/words.js); otherwise it's the move's.
// Some more: `stopped` takes the color out of everything that isn't `awake`; `blank` is where the page has been rubbed
// out; `roll` throws the die that decides; `says` puts a card at the end of a beat; `real` takes the glass away; `held`
// can't be skipped; `clear` is how plainly the glass shows who is in front of it; `music` changes the tune.
// `then` is the next beat when that goes well, `lose` when it doesn't, and `again` is where one starts over.

import { breath, eight, friends, human, lamp, pen, puff, sitting } from './props.js';
import { DARK, GUEST } from './scenes/end.js';
import { ERASER } from './scenes/eraser.js';
import { ICE } from './scenes/ice.js';
import { RIVAL } from './scenes/rival.js';
import { ROLL } from './scenes/roll.js';
import { ROPE_SCENE } from './scenes/rope.js';
import { RULES } from './scenes/rules.js';

const beat12 = 1 / 12; // most cartoons show each drawing for two frames of film, so twelve drawings a second
const wave = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];

/** The inside of the castle's gate, for the door to stand in. */
const ARCH = [
  [611, 1024], [611, 600], [625, 520], [665, 445], [730, 400], [805, 386], [880, 400], [945, 445], [985, 520], [998, 600], [998, 1024],
]; // prettier-ignore

/** The dark above the treasure chamber's broken wall, for a cat to look over. */
const OVER_THE_WALL = [
  [0, 0], [1536, 0], [1536, 110], [1480, 165], [1190, 275], [960, 335], [830, 345], [810, 372], [620, 383], [500, 380], [480, 345],
  [290, 250], [165, 245], [140, 262], [0, 181],
]; // prettier-ignore

const door = (draw, more = {}) => ({
  sheet: 'door',
  draw,
  x: 805,
  y: 834,
  sx: 1.31,
  sy: 1.08,
  within: ARCH,
  ...more,
});
const chandelier = (turn = 0, more = {}) => ({
  sheet: 'chandelier',
  draw: 0,
  hang: { x: 800, y: -290, length: 752 },
  turn,
  s: 0.6,
  ...more,
});
const cat = (draw, y, more = {}) => ({
  sheet: 'cat',
  draw,
  x: 640,
  y,
  s: 1.55,
  within: OVER_THE_WALL,
  ...more,
});

/** The wave of cheese is three waves, one behind the other, each a little out of step. */
const cheese = (x, y = 1015) =>
  [[-430, 1.25, 3], [-210, 1.15, 6], [0, 1.05, 0]].map(([back, s, late]) => ({
    sheet: 'cheese', draw: { loop: [...wave.slice(late), ...wave.slice(0, late)], every: 0.11 },
    x: x.map(([t, v, how]) => [t, v + back, how]), y, s,
  })); // prettier-ignore

/** The rock from which the far end of the corridor is seen: the die's size follows from how near it is. */
const die = (path, show) => ({ die: true, show,
  y: path,
  r: path.map(([t, y, how]) => [t, (y - 655) * 4, how]),
  x: 922,
});

/** What a die the size of a house does to a lord. It hurts nobody: he's a drawing. */
const flattened = (first, begin, near) => ({
  camera: { x: [[begin + 1, 768], [begin + 1.8, 900, 'both']], y: [[begin + 1, 512], [begin + 1.8, 750, 'both']], zoom: [[begin + 1, 1], [begin + 1.8, 1.6, 'both']] },
  fade: [[begin + 0.25, 0], [begin + 0.5, 1], [begin + 0.6, 1], [begin + 0.95, 0]],
  place: 'corridor', for: begin + 5.2, fails: 'flat',
  cast: [
    die([[0, near], [begin, 850, 'in'], [begin + 0.6, 1500, 'in']], [0, begin + 0.5]),
    ...first,
    { sheet: 'flat', x: 900, y: 960, s: 1.05, floor: 955, show: [begin + 0.5, 99],
      draw: [[0, 0], [begin + 1.5, 1], [begin + 2.1, 2], [begin + 2.8, 3], [begin + 3.4, 4], [begin + 4.1, 5]],
      turn: [[begin + 2.1, 0], [begin + 2.3, 0.05], [begin + 2.5, -0.05], [begin + 2.7, 0]] },
  ],
  shake: [[begin, 0], [begin + 0.3, 14], [begin + 0.9, 0]],
  sounds: [[begin - 0.1, 'rumble'], [begin + 0.45, 'splat'], [begin + 1.5, 'pop'], [begin + 2.1, 'wobble'], [begin + 2.8, 'dismay'], [begin + 3.4, 'aha'], [begin + 4.1, 'deflate']],
  faces: [[begin, 'wince', 1.2], [begin + 1.4, 'laugh', 4]],
  tells: [[begin + 0.4, 'flat']],
}); // prettier-ignore

const cheesed = (first, begin, from) => ({
  place: 'hall', for: begin + 5.4, fails: 'cheesed',
  camera: { x: [[begin + 1.1, 768], [begin + 1.9, 800, 'both']], y: [[begin + 1.1, 512], [begin + 1.9, 750, 'both']], zoom: [[begin + 1.1, 1], [begin + 1.9, 1.75, 'both']] },
  cast: [
    chandelier([[0, -0.1], [0.8, 0.08, 'both'], [1.6, -0.04, 'both'], [2.4, 0, 'both']]),
    ...first,
    { sheet: 'cheesed', x: 800, y: 965, s: 0.85, floor: 960, show: [begin + 0.45, 99],
      draw: [[0, 0], [begin + 1.6, 1], [begin + 2.3, 2], [begin + 3, 3], [begin + 3.7, 4], [begin + 4.5, 5]],
      sy: [[begin + 0.8, 1.1], [begin + 1, 0.94], [begin + 1.2, 1]] },
    ...cheese([[0, from], [begin + 0.2, 640], [begin + 1.5, 2500, 'in']]),
  ],
  sounds: [[0, 'slurp'], [begin + 0.2, 'splat'], [begin + 1.6, 'blink'], [begin + 2.3, 'pop'], [begin + 3, 'slide'], [begin + 3.7, 'munch'], [begin + 4.5, 'mm']],
  faces: [[begin, 'wince', 1.4], [begin + 1.6, 'laugh', 2], [begin + 3.7, 'chip', 3]],
  tells: [[begin + 0.4, 'cheesed']],
}); // prettier-ignore

/** The bridge is five chips in a row, and nobody knows what holds them up. */
const CHIPS = [388, 582, 776, 970, 1164];
const [LEDGE, WALK] = [650, 652];
/**
 * All five of them. `broken` says when each one goes, `cracked` when it only looks like it, `taken` when the hand has it.
 * Every chip gives a little when somebody steps on it, which is what `steps` is for: [moment, chip].
 */
const chips = ({ broken = {}, cracked = {}, taken = {}, steps = [] } = {}) =>
  CHIPS.flatMap((x, i) => {
    if (taken[i] < 0 || broken[i] < -1) return [];
    const bends = steps.filter(([, n]) => n === i).flatMap(([t]) => [[t, 712], [t + 0.07, 722, 'out'], [t + 0.25, 712, 'both']]);
    const whole = [0, 1, 2, 0, 1][i];
    const end = Math.min(broken[i] ?? 99, taken[i] ?? 99);
    const parts = [{ sheet: 'chip', draw: cracked[i] === undefined ? whole : [[0, whole], [cracked[i], 3]], x, y: bends.length ? bends : 712, s: 0.53, show: [-9, end] }];
    if (broken[i] !== undefined) {
      const t = broken[i];
      parts.push({ sheet: 'chip', draw: [[t, 4], [t + 0.22, 5]], x, y: [[t, 716], [t + 1.1, 1300, 'in']], turn: [[t, 0], [t + 1.1, i % 2 ? 0.5 : -0.5]], s: 0.53, show: [t, t + 1.1] });
    }
    return parts;
  }); // prettier-ignore

/** A friend helps himself. The hand's own drawing holds a chip; HELD is how far that chip is from the hand's peg. */
const HELD = [70, -250];
const reach = (draw, x, y, more = {}) => ({ sheet: 'hand', draw, x, y, s: 0.9, ...more });
/** His other hand is the same drawing, turned over. It holds a chip on the side where somebody can get at it. */
const other = (draw, x, y, more = {}) => reach(draw, x, y, { sx: -1, ...more });
/** What falls down when somebody up there eats. */
const crumbs = (t, x) => [0, 1, 2].map((i) => ({ sheet: 'chip', draw: 5, x: x - 90 + i * 80, y: [[t + i * 0.22, -20], [t + 1 + i * 0.22, 1150, 'in']], turn: [[t, 0], [t + 1.4, i % 2 ? 2 : -2]], s: 0.16 + (i % 2) * 0.07, show: [t + i * 0.22, t + 1 + i * 0.22] })); // prettier-ignore

/** Down into the dip, and up again. */
const dipped = (first, begin, x, left) => ({
  place: 'chasm', for: begin + 6, fails: 'dipped',
  fade: [[begin + 0.75, 0], [begin + 1, 1], [begin + 1.3, 1], [begin + 1.7, 0]],
  camera: { x: [[begin + 1.1, 768], [begin + 1.2, 768], [begin + 3.4, 768]], y: [[begin + 1.1, 512], [begin + 1.2, 560], [begin + 3.4, 600, 'both']], zoom: [[begin + 1.1, 1], [begin + 1.2, 1.12], [begin + 3.4, 1.22, 'both']] },
  cast: [
    ...left,
    ...first,
    { sheet: 'dodge', draw: 4, x: [[begin, x], [begin + 0.8, x + 30]], y: [[begin, 640], [begin + 0.15, 590, 'out'], [begin + 0.8, 1500, 'in']], turn: [[begin, 0], [begin + 0.8, 5]], s: 0.8, show: [begin, begin + 0.8] },
    { sheet: 'dipped', draw: [[0, 0], [begin + 3.4, 1], [begin + 4.8, 2]], x: 740, y: [[begin + 1.1, 1130], [begin + 2.4, 1040, 'out'], [begin + 6, 1030]], s: 1.12, show: [begin + 1.1, 99],
      turn: [[begin + 1.1, 0.02], [begin + 2.2, -0.02, 'both'], [begin + 3.3, 0.01, 'both'], [begin + 4.6, -0.01, 'both']] },
  ],
  sounds: [[begin, 'crunch'], [begin + 0.1, 'waah'], [begin + 1, 'splat'], [begin + 2, 'drip'], [begin + 3.4, 'munch'], [begin + 4.8, 'aha']],
  faces: [[begin, 'wince', 1.4], [begin + 1.8, 'laugh', 1.8], [begin + 3.8, 'chip', 2]],
  tells: [[begin + 0.2, 'fell'], [begin + 2, 'dipped']],
}); // prettier-ignore

const batted = (x) => ({
  place: 'vault', for: 5, fails: 'batted',
  camera: { x: [[1.6, 768], [2.6, 690, 'both']], y: [[1.6, 512], [2.6, 640, 'both']], zoom: [[1.6, 1], [2.6, 1.35, 'both']] },
  cast: [
    cat([[0, 2], [2.6, 0]], [[0, 700], [2.6, 700], [3.2, 730]], { turn: [[1.4, 0], [1.9, 0.08, 'both'], [2.6, 0, 'both']] }),
    pen,
    { sheet: 'dodge', draw: 4, show: [0.12, 1.3], x: [[0.12, x], [0.55, 200, 'out'], [0.9, 1000], [1.3, 700, 'out']], y: [[0.12, 900], [0.35, 560, 'out'], [0.55, 700], [0.9, 480], [1.3, 960, 'in']], turn: [[0.12, 0], [1.3, -12.57]], s: 0.8 },
    { sheet: 'dodge', draw: [[0, 0]], x, y: 950, s: 0.82, floor: 948, show: [0, 0.12] },
    { sheet: 'dodge', draw: 5, x: 700, y: 965, s: 0.9, floor: 955, show: [1.3, 99] },
    { sheet: 'cat', draw: 5, x: [[0, x + 420], [0.14, x + 60, 'in'], [0.24, x - 60, 'out'], [0.6, 2100, 'both']], y: 720, turn: 1.32, s: 1.25, show: [0, 0.6] },
    puff(1.3, 700, 975),
  ],
  shake: [[0.1, 0], [0.16, 10], [0.5, 0]],
  sounds: [[0, 'swish'], [0.12, 'boing'], [0.2, 'yelp'], [0.55, 'boing'], [0.9, 'boing'], [1.3, 'thud'], [1.9, 'purr'], [3.2, 'aha']],
  faces: [[0, 'wince', 1.2], [1.5, 'laugh', 4]],
  tells: [[0.2, 'batted']],
}); // prettier-ignore

/** What can be seen of something that comes up out of a hole: all of it, down to the front of the rim. */
const outOf = (x, y, wide, deep) => [
  [-900, -900],
  [-900, y],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => {
    const turn = Math.PI * (1 - n / 12);
    return [x + Math.cos(turn) * wide, y + Math.sin(turn) * deep];
  }),
  [2400, y],
  [2400, -900],
];
const WELL = outOf(764, 683, 169, 17);
const HOLE = outOf(758, 873, 551, 101);
/** What he rides on. In the tower it's three crowns of foam, one behind the other; out of the well comes only one. */
const fountain = (y, { within, sides = [-150, 150], s = 1.5 } = {}) => {
  const lower = (by) => (Array.isArray(y) ? y.map(([t, v, how]) => [t, v + by, how]) : y + by);
  const loop = [0, 1, 2, 3, 4, 5];
  const part = (sheet, side, late) => ({
    sheet, draw: { loop: [...loop.slice(late), ...loop.slice(0, late)], every: 0.09 },
    x: 768 + side, y: lower(Math.abs(side) / 4), s, within,
  }); // prettier-ignore
  return [...sides.map((side, i) => part('fizz', side, i * 3)), part('stem', 0, 1), part('fizz', 0, 1)];
};
const lid = (draw, more = {}) => ({ sheet: 'lid', draw, x: 768, y: 775, s: 0.62, ...more });
const SWAYING = [[0.1, 0], [0.9, 0.2, 'both'], [2, -0.2, 'both'], [3.1, 0.16, 'both'], [4.2, -0.13, 'both'], [5, 0, 'both']]; // prettier-ignore
const HIGH_UP = 700; // where his feet are while the tower goes by
/** He sways, as one does on a bottle cap. */
const riding = (draw, more = {}) => ({ sheet: 'surf', draw, x: 768, y: [[0, HIGH_UP], [0.5, HIGH_UP - 16, 'both'], [1, HIGH_UP, 'both'], [1.5, HIGH_UP - 16, 'both'], [2, HIGH_UP, 'both'], [2.5, HIGH_UP - 16, 'both'], [3, HIGH_UP, 'both']], turn: [[0, -0.04], [0.6, 0.05, 'both'], [1.2, -0.04, 'both'], [1.8, 0.05, 'both'], [2.4, -0.04, 'both'], [3, 0.05, 'both']], s: 0.95, ...more }); // prettier-ignore
const hung = {
  place: 'shaft', for: 5.4, fails: 'hung',
  climb: [[0, 0], [0.25, 160], [0.4, 170, 'out']],
  camera: { x: 768, y: [[1, 512], [2, 480, 'both']], zoom: [[1, 1], [2, 1.12, 'both']] },
  cast: [
    ...fountain([[0, 1240], [1.4, 1900, 'in']]),
    { sheet: 'surf', draw: 0, x: 768, y: [[0, HIGH_UP], [0.16, 640]], s: 0.95, show: [0, 0.16] },
    { sheet: 'laundry', draw: [[0, 0], [2.2, 1], [3.6, 2]], x: 768, y: 1050, s: 1, show: [0.16, 99], sy: [[0.16, 1.25], [0.32, 0.92], [0.48, 1]] },
  ],
  shake: [[0.1, 0], [0.18, 12], [0.7, 0]],
  sounds: [[0.14, 'bonk'], [0.3, 'yelp'], [1, 'drip'], [2.2, 'dismay'], [3.6, 'hic']],
  faces: [[0.1, 'wince', 1.2], [2, 'laugh', 3]],
  tells: [[0.4, 'hung']],
}; // prettier-ignore

/** The sky above the tower that lost its roof, down to what's left of the wall. */
const OVER_THE_TOWER = [
  [0, -200], [1536, -200], [1536, 285], [1465, 320], [1440, 340], [1400, 355], [1335, 370], [1310, 410], [1250, 408], [1230, 385], [1165, 390],
  [1150, 425], [1090, 435], [1050, 455], [990, 440], [970, 412], [890, 420], [875, 455], [830, 468], [770, 473], [710, 455], [690, 425],
  [645, 425], [610, 445], [540, 455], [510, 468], [470, 450], [425, 418], [415, 395], [370, 390], [335, 405], [300, 428], [250, 410],
  [235, 382], [190, 380], [150, 342], [95, 325], [85, 310], [40, 282], [0, 275],
]; // prettier-ignore
/** And through its five windows, for he has a body as well. */
const ROUND_THE_TOWER = [
  OVER_THE_TOWER,
  [[180, 683], [180, 575], [192, 540], [190, 517], [198, 500], [207, 487], [217, 479], [224, 475], [228, 475], [237, 479], [252, 487], [265, 500], [275, 517], [284, 540], [285, 575], [285, 683]],
  [[436, 687], [436, 611], [445, 576], [444, 553], [452, 536], [463, 523], [475, 515], [485, 511], [486, 511], [500, 515], [516, 523], [531, 536], [541, 553], [545, 576], [550, 611], [550, 687]],
  [[697, 687], [697, 615], [705, 580], [708, 557], [721, 540], [738, 527], [760, 519], [768, 515], [776, 515], [780, 519], [799, 527], [817, 540], [829, 557], [832, 580], [841, 615], [841, 687]],
  [[992, 686], [992, 610], [997, 575], [1003, 552], [1014, 535], [1029, 522], [1046, 514], [1060, 510], [1064, 510], [1073, 514], [1085, 522], [1097, 535], [1106, 552], [1104, 575], [1112, 610], [1112, 686]],
  [[1252, 682], [1252, 573], [1254, 538], [1263, 515], [1275, 498], [1289, 485], [1304, 477], [1314, 473], [1319, 473], [1327, 477], [1337, 485], [1346, 498], [1354, 515], [1352, 538], [1365, 573], [1365, 682]],
]; // prettier-ignore
/** A face as big as the moon. */
const boy = (draw, y, more = {}) => ({ sheet: 'brother', draw, x: 790, y, s: 1.3, within: ROUND_THE_TOWER, ...more }); // prettier-ignore
const EDGE = 985; // where one can stand on the tower's floor without falling into the hole
/** He's as stiff as paint. */
const figure = (draw, more = {}) => ({ sheet: 'toy', draw, x: 385, y: EDGE, s: 0.8, floor: EDGE - 4, ...more }); // prettier-ignore
/** Whoever flies a toy walks up and down as he does it. */
const bobbing = (y, by = 26) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => [n * 0.45, y + (n % 2 ? -by : by), 'both']); // prettier-ignore
const flown = (draw, more = {}) => ({ sheet: 'flown', draw, x: 620, y: bobbing(960), s: 0.95, ...more }); // prettier-ignore
const engine = (draw, more = {}) => ({ sheet: 'brother', draw, x: 250, y: bobbing(1130, 14), s: 0.95, ...more }); // prettier-ignore

/** Where the bricks lie, for bare feet. */
const BED = 905;
const STEP = 866;
const barefoot = (draw, x, more = {}) => ({ sheet: 'firewalk', draw, x, y: BED, s: 0.8, ...more }); // prettier-ignore
/** It can be heard in the next castle. Somebody who had just fallen asleep has heard it too. */
const screamed = (x, again) => ({
  place: 'bricks', for: 5.4, fails: 'bricked', again,
  camera: { x: 768, y: [[0, 512], [0.5, 560, 'both'], [2, 560], [2.8, 512, 'both']], zoom: [[0, 1], [0.5, 1.15, 'both'], [2, 1.15], [2.8, 1, 'both']] },
  cast: [
    { sheet: 'brother', draw: [[0, 0], [3, 1]], x: x < 768 ? 1000 : 470, y: [[1.7, 1500], [2.6, 965, 'out']], s: 1.3, within: [[0, -200], [1536, -200], [1536, 868], [0, 868]], show: [1.7, 99], sy: [[3, 1], [3.15, 1.04, 'both'], [3.35, 1, 'both'], [3.5, 1.04, 'both'], [3.7, 1, 'both']] },
    { sheet: 'bricked', draw: [[0, 0], [2.4, 1]], x, y: 945, s: 0.62, sy: [[0, 0.7], [0.12, 1.08], [0.25, 1], [2.4, 1.1], [2.55, 1]] },
  ],
  shake: [[0, 14], [1.4, 0]],
  sounds: [[0, 'SCREAM'], [1.9, 'rumble'], [3, 'giggle'], [4, 'dismay']],
  faces: [[0, 'wince', 1.4], [2.6, 'laugh', 2.6]],
  tells: [[0.1, 'screamed'], [2.4, 'awake']],
}); // prettier-ignore

// ---- Before the table ----

const mine = { sheet: 'four', draw: 0, x: 500, y: 912, s: 0.09, floor: 910, glow: 80 }; // what lies in wait for socks

const soaked = {
  place: 'yard', for: 5, fails: 'soaked', again: 'spray',
  camera: { x: [[0.6, 640], [1.4, 520, 'both']], y: [[0.6, 512], [1.4, 690, 'both']], zoom: [[0.6, 1.1], [1.4, 1.7, 'both']] },
  cast: [
    { sheet: 'sprinkler', draw: [[0, 2], [1.4, 3], [1.7, 5], [2, 0]], x: 800, y: 925, s: 1.15 },
    human('load', 0, { x: 430, show: [0, 0.25] }),
    human('spill', [[0, 0], [2, 1], [2.5, 2], [3, 1], [3.5, 2]], { x: 430, show: [0.25, 99], sy: [[0.25, 0.9], [0.45, 1.05, 'out'], [0.7, 1]] }),
  ],
  sounds: [[0, 'sprinkle'], [0.2, 'splash'], [0.3, 'yelp'], [1.7, 'drip'], [2, 'squirt'], [3, 'squirt'], [3.6, 'dismay']],
  faces: [[0.2, 'wince', 1.2], [1.8, 'laugh', 3]], tells: [[0.3, 'soaked']],
}; // prettier-ignore

const spilled = (x, y, draw, again) => ({
  place: 'yard', for: 5, fails: 'dropped', again,
  camera: { x: [[0.6, 800], [1.5, x, 'both']], y: [[0.6, 512], [1.5, 690, 'both']], zoom: [[0.6, 1.1], [1.5, 1.6, 'both']] },
  cast: [
    human('load', draw, { x, y, floor: y - 6, show: [0, 0.4], turn: [[0, 0], [0.4, 0.5, 'in']] }),
    human('spill', [[0, 3], [2.2, 4], [3.2, 5]], { x, y: y + 12, floor: y, show: [0.4, 99], sy: [[0.4, 0.85], [0.6, 1.04, 'out'], [0.8, 1]] }),
    puff(0.4, x, y + 15),
  ],
  shake: [[0.38, 0], [0.45, 10], [0.9, 0]],
  sounds: [[0, 'waah'], [0.4, 'thud'], [0.5, 'crash'], [1.1, 'rustle'], [2.2, 'pop'], [3.2, 'munch']],
  faces: [[0.2, 'wince', 1.4], [2, 'laugh', 3]], tells: [[0.5, 'spilled']],
}); // prettier-ignore

/** How a human gets to a table. Everything on the way will be in the castle later. */
const BEFORE = [
  {
    id: 'drive',
    card: 'drive',
    music: 'friday',
    first: 'cruise',
    beats: {
      cruise: {
        place: 'street',
        for: 4.2,
        then: 'can',
        pan: [[0, 0], [4.2, 2400]],
        cast: [{ sheet: 'car', draw: [[0, 0], [1.9, 1], [2.1, 0], [3.2, 1], [3.4, 0]], x: [[0, -300], [2.4, 520, 'out']], y: [[1.8, 1035], [1.95, 1010, 'out'], [2.1, 1035, 'in'], [3.1, 1035], [3.25, 1010, 'out'], [3.4, 1035, 'in']], floor: 962 }],
        sounds: [[0, 'engine'], [1, 'hum'], [1.9, 'boing'], [2.1, 'engine'], [3.2, 'boing']],
        faces: [[0.8, 'lean', 1.8], [3.2, 'impressed', 1]],
        tells: [[0, 'cruise']],
      },
      can: {
        place: 'street',
        for: 2.6,
        then: 'leapt',
        lose: 'binned',
        pan: [[0, 2400], [1, 2950], [2.6, 3150]],
        cast: [
          { sheet: 'car', draw: [[0, 0], [0.7, 2]], x: [[0, 520], [2.6, 500]], y: 1035, floor: 962 },
          { sheet: 'raccoon', draw: { loop: [0, 1, 2, 3, 4, 5], every: 0.09 }, x: [[0, 1800], [1, 1230, 'out'], [2.6, 1010]], y: 978, s: 0.92, floor: 958 },
        ],
        sounds: [[0.1, 'chatter'], [0.7, 'skid'], [0.9, 'gasp']],
        faces: [[0.5, 'up', 2.2]],
        tells: [[0.2, 'can']],
        cue: { move: 'up', from: 1, to: 2.4 },
      },
      leapt: {
        place: 'street',
        for: 2.6,
        then: 'gap',
        pan: [[0, 3100], [2.6, 4600]],
        cast: [
          { sheet: 'raccoon', draw: { loop: [0, 1, 2, 3, 4, 5], every: 0.07 }, x: [[0, 1120], [1.3, -400]], y: 978, s: 0.92, floor: 958 },
          { sheet: 'car', draw: [[0, 3], [0.95, 4], [1.35, 0]], x: [[0, 500], [0.95, 620]], y: [[0, 1035], [0.45, 580, 'out'], [0.95, 1035, 'in']], turn: [[0, -0.2], [0.45, 0, 'both'], [0.95, 0.2, 'both'], [0.96, 0]], sy: [[0.95, 0.9], [1.15, 1.08, 'out'], [1.35, 1]], floor: 962 },
          puff(0.95, 480, 975),
        ],
        shake: [[0.93, 0], [1, 10], [1.3, 0]],
        sounds: [[0, 'boing'], [0.05, 'wheee'], [0.5, 'chatter'], [0.95, 'thud'], [1.4, 'engine'], [1.6, 'haha']],
        faces: [[0.3, 'cheer', 1.6]],
        tells: [[0.3, 'leapt']],
      },
      gap: {
        place: 'street',
        for: 3.4,
        then: 'parked',
        lose: 'hedged',
        pan: [[0, 4600], [1.4, 5376, 'out']],
        cast: [
          { sheet: 'parked', draw: 0, x: [[0, 1156], [1.4, 380, 'out']], y: 900, s: 0.72, floor: 895 },
          { sheet: 'parked', draw: 1, x: [[0, 1986], [1.4, 1210, 'out']], y: 900, s: 0.72, floor: 895 },
          { sheet: 'car', draw: [[0, 0], [1.4, 2], [1.75, 5]], x: [[0, 620], [1.4, 1160, 'both']], y: 1085, s: 1.05, floor: 1006 },
        ],
        sounds: [[0, 'engine'], [1.3, 'skid'], [1.7, 'aha']],
        faces: [[1.4, 'left', 2]],
        tells: [[0.4, 'gap']],
        cue: { move: 'left', sign: 'park', from: 1.9, to: 3.2 },
      },
      parked: {
        place: 'street',
        for: 3.8,
        pan: 5376,
        camera: { x: [[0.8, 768], [2, 790, 'both']], y: [[0.8, 512], [2, 700, 'both']], zoom: [[0.8, 1], [2, 1.35, 'both']] },
        cast: [
          { sheet: 'parked', draw: 0, x: [[0.6, 380], [0.68, 345, 'out'], [1.1, 360, 'both']], y: 900, s: 0.72, floor: 895, turn: [[0.6, 0], [0.68, -0.05, 'out'], [0.95, 0, 'both']] },
          { sheet: 'parked', draw: 1, x: [[0.6, 1210], [0.68, 1262, 'out'], [1.1, 1240, 'both']], y: 900, s: 0.72, floor: 895, turn: [[0.6, 0], [0.68, 0.04, 'out'], [0.95, 0, 'both']] },
          { sheet: 'car', draw: [[0, 3], [0.6, 4], [0.9, 5]], x: [[0, 1160], [0.6, 742]], y: [[0, 1085], [0.28, 640, 'out'], [0.6, 975, 'in']], s: [[0, 1.05], [0.6, 0.95]], sx: [[0.3, 1], [0.6, 0.5], [0.72, 0.8, 'out'], [0.85, 0.62], [1, 0.76], [1.15, 0.7]], sy: [[0.3, 1], [0.6, 1.25], [0.75, 0.95, 'out'], [0.95, 1.05], [1.15, 1]], floor: 902 },
        ],
        fade: [[3.4, 0], [3.8, 1]],
        shake: [[0.58, 0], [0.64, 8], [0.95, 0]],
        sounds: [[0, 'boing'], [0.6, 'squeeze'], [0.7, 'thud'], [1.5, 'haha'], [2.4, 'honk']],
        faces: [[0.6, 'impressed', 1], [1.8, 'cheer', 1.6]],
        tells: [[0.7, 'parked']],
      },
      binned: {
        place: 'street',
        for: 4.8,
        fails: 'binned',
        again: 'can',
        pan: [[0, 3150], [0.8, 3300, 'out']],
        camera: { x: [[1, 768], [1.9, 560, 'both']], y: [[1, 512], [1.9, 760, 'both']], zoom: [[1, 1], [1.9, 1.6, 'both']] },
        cast: [
          { sheet: 'car', draw: 2, x: 500, y: 1035, floor: 962, show: [0, 0.2] },
          { sheet: 'raccoon', draw: 2, x: [[0, 1010], [0.2, 780]], y: 978, s: 0.92, floor: 958, show: [0, 0.2] },
          { sheet: 'oops', draw: [[0, 0], [1.7, 1]], x: 545, y: 968, floor: 962, show: [0.2, 99], sx: [[0.2, 0.75], [0.4, 1.08, 'out'], [0.6, 1]], sy: [[1.7, 1.08], [1.9, 1]] },
          puff(0.2, 760, 975),
        ],
        shake: [[0.18, 0], [0.24, 14], [0.7, 0]],
        sounds: [[0.2, 'clang'], [0.3, 'yelp'], [1.7, 'pop'], [1.8, 'chatter'], [2.6, 'haha'], [3.4, 'chatter']],
        faces: [[0.2, 'wince', 1.2], [1.8, 'laugh', 3]],
        tells: [[0.4, 'binned']],
      },
      hedged: {
        place: 'street',
        for: 5,
        fails: 'hedged',
        again: 'gap',
        pan: 5376,
        cast: [
          { sheet: 'parked', draw: 0, x: 380, y: 900, s: 0.72, floor: 895 },
          { sheet: 'parked', draw: 1, x: 1210, y: 900, s: 0.72, floor: 895 },
          { sheet: 'car', draw: 5, x: [[0, 1160], [0.8, 2000, 'in']], y: 1085, s: 1.05, floor: 1006, show: [0, 0.8] },
          { sheet: 'oops', draw: 2, x: [[2, 1900], [3.2, 980, 'out']], y: 1012, s: 1.05, floor: 1006, show: [2, 99], sx: [[3.2, 1], [3.35, 0.94, 'out'], [3.6, 1]] },
        ],
        shake: [[0.95, 0], [1, 12], [1.5, 0]],
        sounds: [[0, 'engine'], [0.7, 'skid'], [1, 'crash'], [1.3, 'rustle'], [2, 'engine'], [3.4, 'rustle'], [3.8, 'dismay']],
        faces: [[0.9, 'wince', 1.3], [2.6, 'laugh', 2.2]],
        tells: [[0.4, 'hedged']],
      },
    },
  },
  {
    id: 'yard',
    card: 'yard',
    music: 'friday',
    first: 'carry',
    beats: {
      carry: {
        place: 'yard',
        for: 3.6,
        then: 'spray',
        cast: [{ sheet: 'sprinkler', draw: 0, x: 800, y: [[2.6, 1100], [2.9, 925, 'out']], s: 1.15, show: [2.6, 99] }, human('carry', { loop: eight, every: 0.1 }, { x: [[0, -60], [3.6, 430]], y: 928 })],
        sounds: [[0.3, 'step'], [0.7, 'step'], [1.1, 'step'], [1.5, 'step'], [1.9, 'step'], [2.3, 'step'], [2.8, 'pop'], [3.1, 'step']],
        faces: [[0.8, 'chip', 1.6]],
        tells: [[0, 'carry']],
      },
      spray: {
        place: 'yard',
        for: 2.8,
        then: 'dash',
        lose: 'soaked',
        camera: { x: [[0, 768], [0.8, 640, 'both']], y: [[0, 512], [0.8, 620, 'both']], zoom: [[0, 1], [0.8, 1.1, 'both']] },
        cast: [
          { sheet: 'sprinkler', draw: [[0, 0], [0.3, 1], [0.7, 3], [1.1, 4], [2, 3], [2.5, 2]], x: 800, y: 925, s: 1.15 },
          human('load', 0, { x: 430, sy: [[0, 1.06], [0.2, 1]] }),
        ],
        sounds: [[0.1, 'gasp'], [0.3, 'squirt'], [0.7, 'sprinkle'], [1.4, 'sprinkle']],
        faces: [[0.6, 'right', 2.2]],
        tells: [[0.3, 'spray']],
        cue: { move: 'right', from: 1.1, to: 2.5 },
      },
      dash: {
        place: 'yard',
        for: 2.4,
        then: 'lean',
        camera: { x: [[0, 640], [0.9, 900, 'both']], y: 620, zoom: 1.1 },
        cast: [
          { sheet: 'sprinkler', draw: [[0, 3], [0.2, 2], [1.4, 3], [1.8, 5], [2.1, 0]], x: 800, y: 925, s: 1.15 },
          human('load', [[0, 1], [0.7, 5]], { x: [[0, 430], [0.7, 1010, 'out']], y: [[0, 900], [0.35, 790, 'out'], [0.7, 900, 'in']], sy: [[0.7, 0.9], [0.9, 1.04, 'out'], [1.1, 1]] }),
          puff(0.7, 980, 912, 0.6),
        ],
        sounds: [[0, 'hup'], [0.2, 'sprinkle'], [0.7, 'thud'], [1.1, 'haha']],
        faces: [[0.6, 'cheer', 1.4]],
        tells: [[0.3, 'dash']],
      },
      lean: {
        place: 'yard',
        for: 2.6,
        then: 'balance',
        lose: 'spilled',
        camera: { x: 900, y: 620, zoom: 1.1 },
        cast: [human('load', 2, { x: 1010, turn: [[0, 0], [0.5, 0.1, 'out'], [0.9, 0.05, 'both'], [2.6, 0.24, 'both']] })],
        sounds: [[0, 'wobble'], [0.5, 'gasp'], [0.8, 'wobble']],
        faces: [[0.4, 'left', 2.2]],
        tells: [[0.1, 'lean']],
        cue: { move: 'left', sign: 'lean', from: 0.9, to: 2.4 },
      },
      balance: {
        place: 'yard',
        for: 2.8,
        then: 'bell',
        camera: { x: 900, y: 620, zoom: 1.1 },
        cast: [human('load', [[0, 3], [1.7, 5]], { x: [[0, 1010], [0.25, 960, 'out']], turn: [[0, 0.1], [0.3, -0.2, 'out'], [0.7, 0.1, 'both'], [1.1, -0.06, 'both'], [1.5, 0, 'both']] })],
        sounds: [[0, 'hup'], [0.2, 'wobble'], [0.8, 'wobble'], [1.7, 'sigh']],
        faces: [[0.2, 'wince', 1], [1.6, 'cheer', 1]],
        tells: [[0.2, 'balance']],
      },
      bell: {
        place: 'yard',
        for: 4.4,
        then: 'ring',
        lose: 'toppled',
        camera: { x: [[0, 900], [1.6, 1150, 'both']], y: [[0, 620], [1.6, 600, 'both']], zoom: [[0, 1.1], [1.6, 1.3, 'both']] },
        cast: [
          human('carry', { loop: eight, every: 0.1 }, { x: [[0, 960], [1.8, 1290]], y: [[0, 928], [1.1, 925], [1.8, 818]], s: [[0, 0.92], [1.8, 0.84]], floor: [[0, 893], [1.1, 890], [1.8, 786]], show: [0, 1.8] }),
          human('load', [[0, 5], [2.4, 0]], { x: 1290, y: 790, s: 0.84, floor: 786, show: [1.8, 99] }),
        ],
        sounds: [[0.2, 'step'], [0.6, 'step'], [1, 'step'], [1.4, 'step'], [2.4, 'gulp']],
        faces: [[2.2, 'lean', 2]],
        tells: [[1.6, 'bell']],
        cue: { move: 'act', sign: 'ring', from: 2.7, to: 4.2 },
      },
      ring: {
        place: 'yard',
        for: 4,
        camera: { x: [[0, 1150], [1, 1290, 'both']], y: [[0, 600], [1, 540, 'both']], zoom: [[0, 1.3], [1, 2, 'both']] },
        cast: [human('load', [[0, 4], [1.9, 5]], { x: [[0, 1290], [0.3, 1318, 'out'], [0.4, 1300], [0.5, 1318]], y: 790, s: 0.84, floor: 786, glow: [[1.9, 0], [2.6, 420, 'both']] })],
        fade: [[3.5, 0], [4, 1]],
        sounds: [[0.45, 'doorbell'], [1.7, 'murmur'], [2.2, 'creak'], [2.6, 'haha']],
        faces: [[0.4, 'impressed', 1], [2.2, 'touched', 1.8]],
        tells: [[0.2, 'ring']],
      },
      soaked,
      spilled: spilled(1010, 900, 2, 'lean'),
      toppled: spilled(1240, 800, 2, 'bell'),
    },
  },
  {
    id: 'home',
    card: 'home',
    music: 'friday',
    first: 'socks',
    beats: {
      socks: {
        place: 'home',
        for: 3.6,
        then: 'four',
        cast: [friends({ loop: [0, 1], every: 1.2 }), mine, lamp(), human('socks', { loop: eight, every: 0.1 }, { x: [[0, 40], [3.4, 320]], y: 922, fade: [[0, 0], [0.2, 1]] })],
        fade: [[0, 1], [0.5, 0]],
        sounds: [[0.2, 'murmur'], [0.8, 'tiptoe'], [1.9, 'tiptoe'], [2.6, 'murmur']],
        faces: [[1, 'touched', 1.6]],
        tells: [[0, 'socks']],
      },
      four: {
        place: 'home',
        for: 2.6,
        then: 'hop',
        lose: 'stepped',
        camera: { x: [[0, 768], [0.7, 550, 'both']], y: [[0, 512], [0.7, 690, 'both']], zoom: [[0, 1], [0.7, 1.4, 'both']] },
        cast: [friends(1), mine, lamp(), human('indoors', 0, { x: 320, sy: [[0, 1.08], [0.2, 1]] })],
        sounds: [[0.1, 'gasp'], [0.5, 'ting']],
        faces: [[0.5, 'up', 2.2]],
        tells: [[0.2, 'mine']],
        cue: { move: 'up', from: 1, to: 2.4 },
      },
      hop: {
        place: 'home',
        for: 1.9,
        then: 'low',
        camera: { x: [[0, 550], [0.9, 640, 'both']], y: [[0, 690], [0.9, 600, 'both']], zoom: [[0, 1.4], [0.9, 1.2, 'both']] },
        cast: [friends(0), mine, lamp(), human('indoors', [[0, 1], [0.6, 2]], { x: [[0, 320], [0.6, 625]], y: [[0, 900], [0.3, 760, 'out'], [0.6, 900, 'in']], sy: [[0.6, 0.88], [0.8, 1.05, 'out'], [1, 1]] })],
        sounds: [[0, 'hup'], [0.6, 'step'], [1, 'sigh']],
        faces: [[0.4, 'cheer', 1.2]],
        tells: [[0.3, 'hop']],
      },
      low: {
        place: 'home',
        for: 2.4,
        then: 'slid',
        lose: 'bonk',
        camera: { x: [[0, 640], [0.7, 740, 'both']], y: 600, zoom: 1.2 },
        cast: [friends({ loop: [1, 0], every: 1.2 }), lamp([[0, 0], [1.2, 0.05, 'both'], [2.4, -0.03, 'both']]), human('socks', { loop: eight, every: 0.11 }, { x: [[0, 625], [2.4, 655]], y: 922 })],
        sounds: [[0.2, 'tiptoe'], [0.7, 'creak']],
        faces: [[0.4, 'down', 2.2]],
        tells: [[0.1, 'low']],
        cue: { move: 'down', from: 0.8, to: 2.2 },
      },
      slid: {
        place: 'home',
        for: 2.4,
        then: 'race',
        camera: { x: [[0, 740], [1.2, 768, 'both']], y: [[0, 600], [1.2, 512, 'both']], zoom: [[0, 1.2], [1.2, 1, 'both']] },
        cast: [friends([[0, 0], [1.3, 2]]), 
          lamp([[0, 0], [0.4, 0.09, 'out'], [0.9, -0.06, 'both'], [1.4, 0.03, 'both'], [1.9, 0, 'both']]),
          { sheet: 'tabby', draw: { loop: [0, 1], every: 0.13 }, x: [[1, -200], [2.4, 330]], y: 960, s: 0.62, floor: 955, show: [1, 99] },
          human('indoors', [[0, 3], [0.9, 2]], { x: [[0, 680], [0.8, 1030, 'out']], sy: [[0, 1.4], [0.12, 0.92, 'out'], [0.25, 1], [0.9, 0.7], [1.05, 1.05, 'out'], [1.2, 1]] }),
        ],
        sounds: [[0, 'swish'], [0.1, 'thud'], [1.1, 'trot'], [1.5, 'mrr']],
        faces: [[0.3, 'impressed', 1], [1.4, 'lean', 1]],
        tells: [[0.2, 'slid']],
      },
      race: {
        place: 'home',
        for: 2.4,
        then: 'sat',
        lose: 'beaten',
        cast: [friends(2), 
          lamp(),
          { sheet: 'tabby', draw: { loop: [2, 3], every: 0.12 }, x: [[0, 330], [0.8, 520], [2.4, 700]], y: 960, s: 0.62, floor: 955 },
          human('indoors', [[0, 0], [0.6, 4]], { x: [[0, 1030], [0.6, 1030], [2.4, 1050]], s: 0.9, y: 895 }),
        ],
        sounds: [[0.1, 'gasp'], [0.5, 'trot'], [1, 'trot']],
        faces: [[0.4, 'right', 2]],
        tells: [[0.1, 'race']],
        cue: { move: 'right', sign: 'sit', from: 0.8, to: 2.2 },
      },
      sat: {
        place: 'home',
        for: 6.4,
        then: 'gather',
        camera: { x: [[0.4, 768], [1.4, 1160, 'both']], y: [[0.4, 512], [1.4, 620, 'both']], zoom: [[0.4, 1], [1.4, 1.75, 'both']] },
        cast: [friends([[0, 2], [0.5, 3], [2.6, 0], [4, 1]]), 
          human('indoors', 5, { x: [[0, 1040], [0.4, 1150]], y: [[0, 860], [0.2, 720, 'out'], [0.4, 740, 'in']], s: [[0, 0.88], [0.4, 0.72]], show: [0, 0.4], floor: 820 }),
          sitting('seated', [[0, 0], [1.6, 1], [4, 2]], { show: [0.4, 99], sy: [[0.4, 0.8], [0.6, 1.06, 'out'], [0.85, 1]], sx: [[0.4, 1.15], [0.6, 0.97, 'out'], [0.85, 1]] }),
          { sheet: 'tabby', draw: [[0, 2], [0.12, 3], [0.24, 2], [0.36, 3], [0.48, 0]], x: [[0, 640], [0.6, 860, 'out']], y: 945, s: 0.6, floor: 940, show: [0, 2.4] },
          { sheet: 'tabby', draw: 4, x: [[2.4, 880], [3, 1455]], y: [[2.4, 940], [2.75, 500, 'out'], [3, 600, 'in']], s: [[2.4, 0.6], [3, 0.3]], show: [2.4, 3] },
          { sheet: 'tabby', draw: 5, x: 1465, y: 592, s: 0.3, show: [3, 99], sy: [[3, 0.85], [3.2, 1]] },
        ],
        shake: [[0.38, 0], [0.45, 8], [0.8, 0]],
        fade: [[5.9, 0], [6.4, 1]],
        sounds: [[0, 'wheee'], [0.4, 'thud'], [0.5, 'rustle'], [1.6, 'mm'], [2.4, 'mrr'], [3, 'step'], [3.4, 'purr'], [4.2, 'dice'], [4.8, 'murmur']],
        faces: [[0.5, 'cheer', 1.6], [4.2, 'lean', 2]],
        tells: [[0.5, 'sat']],
      },
      gather: {
        place: 'kitchen',
        for: 6.6,
        camera: { x: [[0, 768], [2.6, 768], [5.8, 640, 'both']], y: [[0, 512], [2.6, 520], [5.8, 440, 'both']], zoom: [[0, 1.06], [2.6, 1, 'both'], [5.8, 1.45, 'both']] },
        cast: [
          { sheet: 'party', draw: 0, x: 768, y: 1024, show: [0, 2.8], sy: breath },
          { sheet: 'party-hush', draw: 0, x: 768, y: 1024, show: [2.8, 99], sy: [[2.8, 0.97], [3, 1.01, 'out'], [3.2, 1], [4.6, 1.008, 'both'], [6, 1, 'both']] },
        ],
        fade: [[0, 1], [0.5, 0], [2.8, 0], [3.6, 0.22], [6, 0.3], [6.6, 1]],
        sounds: [[0.2, 'murmur'], [1, 'laughter'], [2.8, 'hush'], [3.4, 'whisper'], [4.7, 'whisper']],
        faces: [[0.6, 'touched', 1.8], [3, 'lean', 3]],
        tells: [[0.2, 'gather'], [2.9, 'hush']],
      },
      stepped: {
        place: 'home',
        for: 4.8,
        fails: 'mine',
        again: 'four',
        camera: { x: [[0, 550], [0.8, 520, 'both']], y: 690, zoom: [[0, 1.4], [2, 1.7, 'both']] },
        cast: [friends([[0, 1], [1.5, 2], [3.4, 0]]), 
          mine,
          lamp(),
          human('indoors', 0, { x: [[0, 320], [0.3, 450]], show: [0, 0.3] }),
          human('ow', [[0, 0], [1.6, 1], [3.4, 0]], { x: [[0.3, 490], [3, 590]], y: [[0.3, 900], [0.5, 840, 'out'], [0.7, 900, 'in'], [0.9, 850, 'out'], [1.1, 900, 'in'], [1.3, 850, 'out'], [1.5, 900, 'in'], [1.8, 850, 'out'], [2.1, 900, 'in'], [2.4, 860, 'out'], [2.7, 900, 'in']], show: [0.3, 99] }),
        ],
        sounds: [[0.3, 'ting'], [0.35, 'mmph'], [1.6, 'silent'], [2.9, 'mmph'], [3.6, 'murmur']],
        faces: [[0.3, 'wince', 2], [2.6, 'laugh', 2]],
        tells: [[0.4, 'ow']],
      },
      bonk: {
        place: 'home',
        for: 4.4,
        fails: 'bonk',
        again: 'low',
        camera: { x: 740, y: 600, zoom: [[0, 1.2], [1.6, 1.5, 'both']] },
        cast: [friends([[0, 0], [0.3, 2], [1.8, 3]]), 
          human('ow', [[0, 2], [1.3, 3]], { x: [[0, 655], [0.15, 690, 'out'], [0.4, 645]], turn: [[1.3, 0], [1.8, 0.09, 'both'], [2.4, -0.09, 'both'], [3, 0.06, 'both'], [3.6, 0, 'both']] }),
          lamp([[0, 0], [0.14, 0], [0.6, -0.2, 'out'], [1.2, 0.12, 'both'], [1.8, -0.08, 'both'], [2.4, 0.05, 'both'], [3, 0, 'both']]),
        ],
        shake: [[0.12, 0], [0.18, 7], [0.5, 0]],
        sounds: [[0.14, 'bonk'], [0.5, 'creak'], [1.3, 'wobble'], [2.4, 'dismay'], [3.2, 'murmur']],
        faces: [[0.1, 'wince', 1.3], [1.8, 'laugh', 2]],
        tells: [[0.3, 'bonk']],
      },
      beaten: {
        place: 'home',
        for: 5.4,
        fails: 'beaten',
        again: 'race',
        camera: { x: [[0.8, 768], [1.8, 1010, 'both']], y: [[0.8, 512], [1.8, 660, 'both']], zoom: [[0.8, 1], [1.8, 1.5, 'both']] },
        cast: [friends([[0, 2], [0.8, 3]]), 
          { sheet: 'tabby', draw: [[0, 2], [0.25, 4]], x: [[0, 700], [0.25, 880], [0.65, 1180]], y: [[0, 960], [0.25, 940], [0.45, 600, 'out'], [0.65, 728, 'in']], s: [[0, 0.62], [0.65, 0.52]], show: [0, 0.65] },
          { sheet: 'tabby', draw: 5, x: 1185, y: 735, s: 0.52, show: [0.65, 99], sy: [[0.65, 0.8], [0.85, 1.05, 'out'], [1.1, 1]] },
          human('indoors', [[0, 4], [0.5, 0]], { x: [[0, 1040], [0.4, 960, 'out']], show: [0, 1.6] }),
          human('ow', [[0, 4], [3.2, 5]], { x: 840, y: 905, show: [1.6, 99], turn: [[1.6, 0.05], [1.9, -0.04, 'both'], [2.2, 0.03, 'both'], [2.5, 0, 'both']] }),
        ],
        sounds: [[0, 'trot'], [0.2, 'mrr'], [0.65, 'thud'], [0.9, 'dismay'], [1.7, 'creak'], [2, 'purr'], [3.6, 'sigh']],
        faces: [[0.6, 'laugh', 2.4], [3.4, 'touched', 1.8]],
        tells: [[0.5, 'beaten']],
      },
    },
  },
]; // prettier-ignore

/** The table, before and after. Nobody presses anything here. */
export const OPENING = {
  place: 'table', for: 6,
  camera: { x: [[0, 768], [6, 700, 'both']], y: [[0, 512], [6, 540, 'both']], zoom: [[0, 1], [6, 3.4, 'in']] },
  cast: [], fade: [[0, 1], [0.6, 0], [5.5, 0], [6, 1]],
  sounds: [[0.4, 'dice'], [3.6, 'shimmer']], faces: [[1, 'chip', 1.4], [3, 'lean', 3]], tells: [[0.2, 'opening']],
}; // prettier-ignore

/** The hall, without what the left side of its doorway hides. */
const BEHIND_THE_FRAME = [[95, 0], [95, 235], [73, 480], [73, 648], [92, 664], [94, 1024], [1536, 1024], [1536, 0]]; // prettier-ignore

export const SCENES = [
  ...BEFORE,
  {
    id: 'gate',
    before: OPENING,
    card: 'gate',
    music: 'march',
    first: 'walk',
    beats: {
      walk: {
        place: 'gate',
        for: 3.6,
        then: 'knock',
        camera: { x: [[0, 700], [3.6, 740, 'both']], y: [[0, 512], [3.6, 600, 'both']], zoom: [[0, 1], [3.6, 1.15, 'both']] },
        cast: [door(0), { sheet: 'arrive', draw: { loop: eight, every: 0.1 }, x: [[0, 40], [3.6, 500]], y: [[0, 1010], [3.6, 940]], s: [[0, 0.95], [3.6, 0.82]], floor: [[0, 1006], [3.6, 936]]}],
        sounds: [[0.4, 'step'], [0.8, 'step'], [1.2, 'step'], [1.6, 'step'], [2, 'step'], [2.4, 'step'], [2.8, 'step'], [3.2, 'step'], [1.4, 'haha']],
        faces: [[1.5, 'mortified', 1.6]],
        tells: [[0, 'walk']],
      },
      knock: {
        place: 'gate',
        for: 3.6,
        then: 'leap',
        lose: 'eaten',
        camera: { x: [[0, 740], [0.8, 660, 'both'], [1.5, 660], [2, 700, 'both']], y: [[0, 600], [0.8, 690, 'both']], zoom: [[0, 1.15], [0.8, 1.5, 'both'], [1.5, 1.5], [2, 1.38, 'both']] },
        cast: [
          door([[0, 0], [1.2, 1], [2, 2], [2.5, 3]], { sy: [[2.4, 1.08], [2.55, 1.14, 'out'], [3.6, 1.18]]}),
          {
            sheet: 'recoil',
            draw: [[0, 0], [1.55, 1]],
            x: [[0, 500], [0.3, 500], [0.36, 512], [0.42, 500], [0.56, 500], [0.62, 512], [0.68, 500], [0.82, 500], [0.88, 512], [0.94, 500]],
            y: 940,
            s: 0.82,
            floor: 936,
            sy: [[1.55, 1], [1.62, 1.08], [1.75, 1]],
          },
        ],
        sounds: [[0.34, 'knock'], [0.6, 'knock'], [0.86, 'knock'], [1.2, 'creak'], [1.6, 'gulp'], [2.1, 'doorlaugh']],
        faces: [[1.2, 'lean', 1], [2.1, 'left', 2]],
        tells: [[0, 'knock'], [1.3, 'eyes']],
        cue: { move: 'left', from: 2.5, to: 3.5 },
      },
      leap: {
        place: 'gate',
        for: 3.4,
        then: 'yawn',
        camera: { x: [[0, 700], [0.6, 580, 'out']], y: 690, zoom: 1.4 },
        cast: [
          door([[0, 3], [0.3, 4], [1.5, 5]], { sx: [[0.25, 1.31], [0.33, 1.4, 'out'], [0.6, 1.31], [0.8, 1.35], [1, 1.31], [1.2, 1.35], [1.4, 1.31]]}),
          {
            sheet: 'recoil',
            draw: [[0, 2], [0.12, 3], [0.7, 4], [1.2, 5]],
            x: [[0, 500], [0.12, 500], [0.7, 330, 'out']],
            y: [[0, 940], [0.12, 940], [0.4, 800, 'out'], [0.7, 955, 'in']],
            s: 0.82,
            floor: 945,
          },
          puff(0.7, 330, 965),
        ],
        shake: [[0.28, 0], [0.32, 10], [0.6, 0]],
        sounds: [[0.1, 'hup'], [0.3, 'snap'], [0.7, 'thud'], [0.9, 'chew'], [1.3, 'pant'], [2.2, 'mm']],
        faces: [[0.3, 'wince', 0.8], [1.6, 'laugh', 1.5]],
        tells: [[0.3, 'bitten']],
      },
      yawn: {
        place: 'gate',
        for: 3.2,
        then: 'inside',
        lose: 'eaten',
        camera: { x: [[0, 580], [3, 610, 'both']], y: 690, zoom: 1.4 },
        cast: [door([[0, 5], [1, 3]], { sy: [[0.9, 1.08], [1.3, 1.16, 'both'], [3.2, 1.2]]}), { sheet: 'recoil', draw: [[0, 5], [0.5, 1]], x: 330, y: 955, s: 0.82, floor: 945}],
        sounds: [[0.9, 'yawn']],
        faces: [[0.8, 'lean', 0.6], [1.3, 'right', 2]],
        tells: [[0.6, 'yawn']],
        cue: { move: 'right', from: 1.7, to: 2.9 },
      },
      inside: {
        place: 'gate',
        for: 3,
        camera: { x: [[0, 610], [1, 805, 'both']], y: [[0, 690], [1, 650]], zoom: [[0, 1.4], [3, 1.6, 'both']] },
        cast: [
          door([[0, 3], [0.95, 4], [2, 1]], { sx: [[0.9, 1.31], [1, 1.4, 'out'], [1.3, 1.31]]}),
          { sheet: 'dash', draw: { loop: eight, every: beat12 / 1.3 }, x: [[0, 330], [0.85, 805]], y: [[0, 1005], [0.6, 930], [0.85, 800]], s: [[0, 0.95], [0.6, 0.62], [0.85, 0.3]], show: [0, 0.85] },
          puff(0.05, 330, 965, 0.6),
        ],
        fade: [[2.4, 0], [3, 1]],
        sounds: [[0, 'waah'], [0.95, 'snap'], [1.4, 'gulp'], [2, 'creak']],
        faces: [[0.9, 'impressed', 2]],
        tells: [[0.3, 'inside']],
      },
      eaten: {
        place: 'gate',
        for: 4.2,
        fails: 'eaten',
        again: 'knock',
        camera: { x: [[0, 700], [0.6, 790, 'both']], y: [[0, 690], [0.6, 620, 'both']], zoom: [[0, 1.38], [4, 1.7, 'both']] },
        cast: [
          door([[0, 3], [0.14, 4], [2.4, 5]], { sx: [[0.1, 1.31], [0.18, 1.45, 'out'], [0.5, 1.31], [0.7, 1.38], [0.9, 1.31], [1.1, 1.38], [1.3, 1.31], [1.5, 1.38], [1.7, 1.31]]}),
          { sheet: 'recoil', draw: 1, x: [[0, 480], [0.14, 700, 'in']], y: 930, s: [[0, 0.82], [0.14, 0.5]], show: [0, 0.14] },
        ],
        shake: [[0.12, 0], [0.18, 12], [0.6, 0]],
        sounds: [[0, 'waah'], [0.14, 'snap'], [0.6, 'chew'], [1, 'chew'], [1.4, 'chew'], [2.2, 'gulp'], [3, 'burp']],
        faces: [[0.1, 'wince', 1.4], [2.4, 'laugh', 3]],
        tells: [[0.2, 'eaten']],
      },
    },
  },
  {
    id: 'corridor',
    card: 'corridor',
    music: 'chase',
    first: 'come',
    beats: {
      come: {
        place: 'corridor',
        for: 3.4,
        then: 'point',
        cast: [
          die([[0, 662], [3.4, 692]]),
          { sheet: 'run', draw: { loop: eight, every: beat12 }, x: [[0, 922], [3.4, 905]], y: [[0, 690], [3.4, 900, 'in']], s: [[0, 0.14], [3.4, 0.85, 'in']], floor: [[0, 688], [3.4, 893, 'in']] },
        ],
        shake: [[0, 0], [3.4, 3]],
        sounds: [[0, 'rumble'], [0.8, 'waah'], [1.9, 'rumble']],
        faces: [[0.8, 'lean', 2]],
        tells: [[0, 'come']],
      },
      point: {
        place: 'corridor',
        for: 2.4,
        then: 'over',
        lose: 'stepped',
        cast: [
          die([[0, 692], [2.4, 718]]),
          { sheet: 'run', draw: { loop: eight, every: beat12 }, x: 905, y: 900, s: 0.85, floor: 893 },
          { sheet: 'four', draw: 0, x: 900, y: [[0, 1200], [0.6, 1000, 'out']], s: 0.17, floor: 995, glow: 110 },
        ],
        shake: 3,
        sounds: [[0.3, 'ting'], [0.6, 'rumble']],
        faces: [[0.4, 'up', 2]],
        tells: [[0.3, 'point']],
        cue: { move: 'up', from: 0.9, to: 2.1 },
      },
      over: {
        place: 'corridor',
        for: 1.7,
        then: 'alcove',
        cast: [
          die([[0, 718], [1.7, 745]]),
          { sheet: 'four', draw: 0, x: 900, y: 1000, s: 0.17, floor: 995, show: [0, 0.7] },
          {
            sheet: 'run',
            draw: [[0, 2], [0.1, 3], [0.62, 1], [0.72, 2], [0.8, 3], [0.88, 4], [0.96, 5], [1.04, 6], [1.12, 7], [1.2, 0], [1.28, 1], [1.36, 2], [1.44, 3], [1.52, 4], [1.6, 5]],
            x: 905,
            y: [[0, 900], [0.1, 910], [0.36, 740, 'out'], [0.62, 1005, 'in']],
            s: [[0, 0.85], [0.62, 1.08]],
            floor: [[0, 893], [0.62, 995]],
          },
        ],
        shake: 4,
        sounds: [[0.05, 'hup'], [0.62, 'step'], [0.8, 'rumble']],
        faces: [[0.4, 'cheer', 1.2]],
        tells: [[0.5, 'over']],
      },
      alcove: {
        place: 'corridor',
        for: 2.5,
        then: 'dive',
        lose: 'flat',
        cast: [
          die([[0, 745], [2.5, 795]]),
          { sheet: 'run', draw: { loop: eight, every: beat12 }, x: 905, y: 1005, s: 1.08, floor: 995, show: [0, 0.75] },
          { sheet: 'dive', draw: 0, x: 905, y: 1010, s: 1, floor: 995, show: [0.75, 99], sy: [[0.75, 1.1], [0.95, 1]] },
        ],
        shake: [[0, 4], [2.5, 9]],
        sounds: [[0, 'rumble'], [0.75, 'gasp'], [1.2, 'rumble']],
        faces: [[0.6, 'left', 2]],
        tells: [[0.4, 'alcove']],
        cue: { move: 'left', from: 1, to: 2.3 },
      },
      dive: {
        place: 'corridor',
        for: 2.6,
        then: 'peek',
        cast: [
          die([[0, 795], [0.6, 850], [1.35, 1500, 'in']], [0, 1.2]),
          {
            sheet: 'dive',
            draw: [[0, 1], [0.14, 2], [0.36, 3]],
            x: [[0, 905], [0.14, 930, 'out'], [0.8, 190, 'both']],
            y: [[0, 1005], [0.14, 1005], [0.45, 800, 'out'], [0.8, 700, 'in']],
            s: [[0, 1], [0.14, 1], [0.8, 0.42]],
            fade: [[0.66, 1], [0.8, 0]],
            show: [0, 0.8],
          },
        ],
        fade: [[0.95, 0], [1.2, 1], [1.4, 1], [1.8, 0]],
        shake: [[0, 9], [1.1, 18], [1.8, 0]],
        sounds: [[0.12, 'hup'], [0.2, 'swish'], [0.84, 'crash'], [0.7, 'rumble']],
        faces: [[0.2, 'wince', 1.2]],
        tells: [[0.4, 'dive']],
      },
      // He looks out of the doorway that he went into. The camera comes near, and the door's frame hides the rest of him.
      peek: {
        place: 'corridor',
        for: 5,
        camera: {
          x: [[0, 768], [0.8, 439, 'both']],
          y: [[0, 512], [0.8, 430, 'both'], [5, 424]],
          zoom: [[0, 1], [0.8, 1.75, 'both'], [5, 1.82]],
        },
        cast: [
          { sheet: 'peek', draw: 1, x: [[0.5, -140], [0.7, 26, 'out'], [0.95, 16]], y: 742, s: 0.95, show: [0.5, 0.97], within: BEHIND_THE_FRAME },
          { sheet: 'peek', draw: 1, x: [[0.97, 60], [1.1, 318, 'out'], [1.22, 300]], y: 742, s: 0.95, show: [0.97, 1.6] }, // his hands are on the frame
          {
            sheet: 'peek',
            draw: [[0, 2], [2.3, 3], [3.3, 4], [4, 5]],
            x: [[1.6, 292], [3.3, 314, 'jump']],
            y: 742,
            s: 0.95,
            show: [1.6, 99],
            sy: [[2.3, 1], [2.5, 1.04, 'out'], [3.1, 0.96, 'both'], [3.3, 1]],
            within: BEHIND_THE_FRAME,
          },
        ],
        fade: [[4.7, 0], [5, 1]],
        sounds: [[0.3, 'blink'], [1, 'pop'], [2.3, 'sigh'], [3.4, 'mm'], [4, 'haha']],
        faces: [[2.4, 'calm', 1], [4, 'laugh', 2]],
        tells: [[1, 'peek']],
      },
      stepped: {
        ...flattened(
          [
            {
              sheet: 'dodge',
              draw: 2,
              x: 905,
              s: 0.85,
              floor: 940,
              y: [[0, 940], [0.15, 860, 'out'], [0.3, 940, 'in'], [0.45, 870, 'out'], [0.6, 940, 'in'], [0.75, 880, 'out'], [0.9, 940, 'in']],
              show: [0, 1.2],
            },
          ],
          0.9, 718),
        again: 'point',
        tells: [[0, 'stepped'], [1.3, 'flat']],
      },
      flat: { ...flattened([{ sheet: 'dive', draw: 0, x: 905, y: 1010, s: 1, floor: 995, show: [0, 0.6] }], 0.15, 795), again: 'alcove' },
    },
  },
  {
    id: 'hall',
    card: 'hall',
    music: 'chase',
    first: 'flood',
    beats: {
      flood: {
        place: 'hall',
        for: 3.2,
        then: 'jump',
        cast: [
          chandelier([[0, -0.03], [1.6, 0.03, 'both'], [3.2, -0.03, 'both']]),
          { sheet: 'dash', draw: { loop: eight, every: beat12 }, x: [[0, -160], [3.2, 640]], y: 985, s: 0.85, floor: 938 },
          ...cheese([[0, -900], [1, -800], [3.2, 90]]),
        ],
        sounds: [[0, 'slurp'], [0.7, 'waah'], [1.8, 'slurp']],
        faces: [[1, 'impressed', 1.6]],
        tells: [[0, 'flood']],
      },
      jump: {
        place: 'hall',
        for: 2.2,
        then: 'grab',
        lose: 'under',
        cast: [
          chandelier([[0, -0.03], [1.1, 0.03, 'both'], [2.2, -0.03, 'both']], { glow: 330 }),
          { sheet: 'dash', draw: { loop: eight, every: beat12 }, x: [[0, 640], [2.2, 790]], y: 985, s: 0.85, floor: 938 },
          ...cheese([[0, 90], [2.2, 330]]),
        ],
        sounds: [[0.4, 'slurp']],
        faces: [[0.3, 'up', 2]],
        tells: [[0.2, 'jump']],
        cue: { move: 'up', from: 0.7, to: 2 },
      },
      grab: {
        place: 'hall',
        for: 1,
        then: 'swing',
        cast: [
          chandelier([[0, 0], [0.5, 0], [0.65, 0.03, 'out'], [1, 0.2, 'both']]),
          { sheet: 'swing', draw: [[0, 0], [0.12, 1]], x: [[0, 780], [0.5, 800]], y: [[0, 945], [0.12, 945], [0.5, 640, 'out']], s: 0.78, floor: 938, show: [0, 0.5] },
          { sheet: 'swing', draw: [[0, 2], [0.75, 3]], hang: { x: 800, y: -290, length: 905 }, turn: [[0.5, 0], [0.65, 0.03, 'out'], [1, 0.2, 'both']], s: 0.78, show: [0.5, 99] },
          ...cheese([[0, 330], [1, 560]]),
        ],
        sounds: [[0.1, 'hup'], [0.5, 'chain']],
        tells: [[0.5, 'grab']],
      },
      swing: {
        place: 'hall',
        for: 2.8,
        then: 'fly',
        lose: 'dropped',
        camera: { x: [[0, 768], [2, 850, 'both']], y: [[0, 512], [2, 470, 'both']], zoom: [[0, 1], [2, 1.1, 'both']] },
        cast: [
          chandelier([[0, 0.2], [0.9, -0.24, 'both'], [2.8, 0.1, 'both']]),
          { sheet: 'swing', draw: [[0, 3], [0.45, 4], [2.2, 3]], hang: { x: 800, y: -290, length: 905 }, turn: [[0, 0.2], [0.9, -0.24, 'both'], [2.8, 0.1, 'both']], s: 0.78 },
          ...cheese([[0, 560], [2.8, 1000]]),
        ],
        sounds: [[0, 'chain'], [0.3, 'wheee'], [1, 'slurp']],
        faces: [[0.3, 'right', 2.4]],
        tells: [[0.1, 'swing']],
        cue: { move: 'right', from: 0.7, to: 2.1 },
      },
      fly: {
        place: 'hall',
        for: 4.2,
        camera: { x: [[0, 850], [0.7, 960, 'both'], [1.4, 960], [2.1, 1300, 'both']], y: [[0, 470], [0.7, 420, 'both'], [1.4, 420], [2.1, 260, 'both']], zoom: [[0, 1.1], [1.3, 1.24, 'both'], [2.1, 2.3, 'both']] },
        cast: [
          chandelier([[0, -0.24], [0.8, 0.2, 'both'], [1.7, -0.14, 'both'], [2.6, 0.08, 'both'], [3.4, 0, 'both']]),
          ...cheese([[0, 800], [1, 1250, 'out'], [4.2, 1290]], [[0, 1015], [1, 1015], [3.6, 1400, 'both']]),
          { sheet: 'swing', draw: 5, x: [[0, 1000], [0.7, 1395]], y: [[0, 620], [0.3, 400, 'out'], [0.7, 385, 'in']], s: [[0, 0.78], [0.7, 0.56]], turn: [[0, -0.2], [0.7, 0.1]], show: [0, 0.7] },
          { sheet: 'dodge', draw: 2, x: 1395, y: 385, s: 0.56, turn: [[0.7, 0.16], [1, -0.14, 'both'], [1.3, 0.1, 'both'], [1.6, 0, 'both']], show: [0.7, 2] },
          { sheet: 'recoil', draw: 0, x: 1395, y: 385, s: 0.56, show: [2, 99], sy: [[2, 1.1], [2.15, 1]] },
        ],
        fade: [[3.8, 0], [4.2, 1]],
        sounds: [[0, 'wheee'], [0.7, 'step'], [0.8, 'wobble'], [1, 'splat'], [2.1, 'haha']],
        faces: [[0.8, 'cheer', 1.5], [2.2, 'mortified', 1.8]],
        tells: [[0.7, 'fly']],
      },
      under: { ...cheesed([{ sheet: 'dash', draw: { loop: eight, every: beat12 }, x: 795, y: 985, s: 0.85, floor: 938, show: [0, 0.35]}], 0.1, 330), again: 'jump' },
      dropped: { ...cheesed([{ sheet: 'swing', draw: 5, x: [[0, 760], [0.5, 800]], y: [[0, 600], [0.5, 930, 'in']], s: 0.78, show: [0, 0.6]}], 0.4, 500), again: 'swing' },
    },
  },
  {
    id: 'bridge',
    card: 'bridge',
    music: 'eggshells',
    first: 'toe',
    beats: {
      toe: {
        place: 'chasm',
        for: 6,
        then: 'creep',
        camera: { x: [[1.6, 768], [2.4, 420, 'both'], [5.2, 420], [6, 600, 'both']], y: [[1.6, 512], [2.4, 560, 'both'], [5.2, 560], [6, 540, 'both']], zoom: [[1.6, 1], [2.4, 1.5, 'both'], [5.2, 1.5], [6, 1.15, 'both']] },
        cast: [
          ...chips({ steps: [[3, 0]], cracked: { 0: 3 } }),
          { sheet: 'sneak', draw: { loop: eight, every: 0.12 }, x: [[0, -140], [1.8, 200]], y: LEDGE, s: 0.8, floor: LEDGE, show: [0, 1.8] },
          { sheet: 'crunch', draw: 0, x: 215, y: LEDGE, s: 0.8, floor: LEDGE, show: [1.8, 3], turn: [[1.8, -0.03], [2.7, -0.06, 'both'], [3, 0.03, 'in']] },
          { sheet: 'crunch', draw: 1, x: 300, y: WALK, s: 0.8, show: [3, 4.3], sy: [[3, 1.14], [3.12, 0.97], [3.24, 1]] },
          { sheet: 'crunch', draw: 2, x: 305, y: WALK, s: 0.8, show: [4.3, 99], sx: [[4.3, 1.06], [4.42, 1]] },
        ],
        shake: [[3, 0], [3.03, 11], [3.7, 0]],
        sounds: [[0.2, 'tiptoe'], [2.1, 'mm'], [3, 'crunch'], [3.55, 'echo'], [4.4, 'hush'], [5.3, 'tiptoe']],
        faces: [[1.9, 'lean', 1], [3, 'mortified', 1.4], [4.6, 'laugh', 1.2]],
        tells: [[0, 'toe'], [3.1, 'crunch'], [4.4, 'shush']],
      },
      creep: {
        place: 'chasm',
        for: 4.2,
        then: 'dash',
        lose: 'broke',
        camera: { x: [[0, 600], [2, 768, 'both']], y: [[0, 540], [2, 512, 'both']], zoom: [[0, 1.15], [2, 1, 'both']] },
        cast: [
          ...chips({ steps: [[0.2, 0], [0.75, 0], [1.3, 1], [1.85, 1], [2.7, 1]], cracked: { 0: 0, 1: 2.1 }, broken: { 0: 1.75 } }),
          { sheet: 'sneak', draw: { loop: eight, every: 0.13 }, x: [[0, 330], [1.9, 585]], y: WALK, s: 0.8, show: [0, 1.9] },
          { sheet: 'crunch', draw: 1, x: [[1.9, 585], [4.2, 592]], y: WALK, s: 0.8, show: [1.9, 99], sy: [[1.9, 1.08], [2.05, 1]] },
        ],
        shake: [[0, 0], [0.2, 3], [0.4, 0], [0.75, 3], [0.95, 0], [1.3, 3], [1.5, 0], [1.75, 6], [2.2, 0]],
        sounds: [[0.2, 'nibble'], [0.75, 'nibble'], [1.3, 'nibble'], [1.75, 'crunch'], [2.05, 'gulp']],
        faces: [[0.3, 'chip', 1.2], [1.8, 'right', 2.4]],
        tells: [[0, 'creep'], [1.8, 'behind']],
        cue: { move: 'right', sign: 'run', from: 2.2, to: 4 },
      },
      dash: {
        place: 'chasm',
        for: 2.2,
        then: 'claw',
        camera: { x: [[0.4, 768], [0.9, 776, 'both']], y: [[0.4, 512], [0.9, 540, 'both'], [1.6, 540], [2.2, 512, 'both']], zoom: [[0.4, 1], [0.9, 1.45, 'both'], [1.6, 1.45], [2.2, 1, 'both']] },
        cast: [
          ...chips({ broken: { 0: -9, 1: 0.12 }, steps: [[0.45, 2]] }),
          { sheet: 'dash', draw: { loop: eight, every: 0.06 }, x: [[0, 592], [0.45, 776, 'in']], y: 696, s: 0.8, show: [0, 0.45] },
          { sheet: 'crunch', draw: 5, x: 776, y: WALK, s: 0.8, show: [0.45, 99], sy: [[0.45, 0.8], [0.6, 1.06], [0.75, 1]] },
        ],
        shake: [[0, 0], [0.12, 6], [0.5, 3], [0.9, 0]],
        sounds: [[0, 'waah'], [0.12, 'crunch'], [0.45, 'nibble'], [1.3, 'sigh']],
        faces: [[0, 'cheer', 1.4]],
        tells: [[0.2, 'ran']],
      },
      claw: {
        place: 'chasm',
        for: 3.4,
        then: 'hop',
        lose: 'taken',
        cast: [
          ...chips({ broken: { 0: -9, 1: -9 } }),
          reach(0, 750, [[0.2, -80], [1.3, 300, 'out'], [3.4, 385]], { turn: [[1.3, 0], [2, 0.03, 'both'], [2.7, -0.03, 'both'], [3.4, 0, 'both']] }),
          { sheet: 'crunch', draw: 5, x: 776, y: WALK, s: 0.8, show: [0, 0.7] },
          { sheet: 'dodge', draw: 0, x: 776, y: WALK, s: 0.8, show: [0.7, 99], sy: [[0.7, 1.1], [0.85, 1]] },
        ],
        sounds: [[0.2, 'rustle'], [0.75, 'gulp']],
        faces: [[0.4, 'up', 2.6]],
        tells: [[0.2, 'claw']],
        cue: { move: 'up', sign: 'leap', from: 1.3, to: 3 },
      },
      hop: {
        place: 'chasm',
        for: 3.6,
        then: 'last',
        camera: { x: [[1.1, 768], [1.9, 900, 'both'], [3, 900], [3.6, 768, 'both']], y: [[1.1, 512], [1.9, 520, 'both'], [3, 520], [3.6, 512, 'both']], zoom: [[1.1, 1], [1.9, 1.4, 'both'], [3, 1.4], [3.6, 1, 'both']] },
        cast: [
          ...chips({ broken: { 0: -9, 1: -9 }, taken: { 2: 0.5 }, steps: [[0.7, 3]] }),
          reach([[0, 0], [0.5, 1]], 776 - HELD[0], [[0, 385], [0.45, 915, 'in'], [0.75, 915], [1.5, -80, 'both']]),
          { sheet: 'crunch', draw: 3, x: 776, y: WALK, s: 0.8, show: [0, 0.14], sy: 0.9 },
          { sheet: 'crunch', draw: 4, x: [[0.14, 790], [0.7, 965]], y: [[0.14, 650], [0.42, 480, 'out'], [0.7, 640, 'in']], turn: [[0.14, -0.3], [0.7, 0.3]], s: 0.8, show: [0.14, 0.7] },
          { sheet: 'crunch', draw: 5, x: 970, y: WALK, s: 0.8, show: [0.7, 1.9], sy: [[0.7, 0.78], [0.86, 1.07], [1, 1]] },
          { sheet: 'dodge', draw: 0, x: 970, y: WALK, s: 0.8, show: [1.9, 99], sy: [[1.9, 1.08], [2.05, 1]] },
          ...crumbs(2, 970),
        ],
        shake: [[0.4, 0], [0.5, 5], [0.8, 0], [1.9, 0], [2, 7], [2.7, 0]],
        sounds: [[0, 'hup'], [0.45, 'crunch'], [0.7, 'nibble'], [1.95, 'feast']],
        faces: [[0.3, 'impressed', 1.3], [1.9, 'chip', 1.1]],
        tells: [[0.2, 'hopped'], [1.7, 'feast']],
      },
      last: {
        place: 'chasm',
        for: 3.6,
        then: 'lifted',
        lose: 'left',
        cast: [
          ...chips({ broken: { 0: -9, 1: -9 }, taken: { 2: -9, 4: 0.9 }, cracked: { 3: 1.2 } }),
          other([[0, 0], [0.9, 1]], 1164 + HELD[0], [[0.1, -80], [0.85, 915, 'both'], [1.1, 915], [1.9, 830, 'both'], [3.6, 740]]),
          { sheet: 'crunch', draw: 5, x: 970, y: WALK, s: 0.8, show: [0, 0.5] },
          { sheet: 'crunch', draw: 1, x: 970, y: WALK, s: 0.8, show: [0.5, 1.7], sy: [[0.5, 1.08], [0.65, 1]] },
          { sheet: 'crunch', draw: 3, x: 960, y: WALK, s: 0.8, show: [1.7, 99], sy: [[1.7, 1], [2.3, 0.94, 'both'], [2.9, 1, 'both'], [3.5, 0.94, 'both']] },
        ],
        sounds: [[0.1, 'rustle'], [0.9, 'nibble'], [1.2, 'crunch']],
        faces: [[0.2, 'right', 1.2], [1.5, 'lean', 2]],
        tells: [[0.1, 'last']],
        cue: { move: 'act', from: 1.7, to: 3.4 },
      },
      lifted: {
        place: 'chasm',
        for: 2.7,
        then: 'over',
        cast: [
          ...chips({ broken: { 0: -9, 1: -9, 3: 0.1 }, taken: { 2: -9, 4: -9 } }),
          other(1, [[0.3, 1234], [1.1, 1395, 'both'], [1.3, 1365, 'both'], [1.45, 1420, 'both'], [1.6, 1395, 'both']], [[0, 740], [1.1, 520, 'both'], [1.7, 520], [2.5, -80, 'in']]),
          { sheet: 'crunch', draw: 4, x: [[0, 980], [0.3, 1060]], y: [[0, 640], [0.3, 690, 'both']], turn: -0.5, s: 0.8, show: [0, 0.3] },
          { sheet: 'swing', draw: [[0, 2], [0.7, 3], [1.1, 4], [1.3, 3], [1.45, 4]], x: [[0.3, 1130], [1.1, 1291, 'both'], [1.3, 1261, 'both'], [1.45, 1316, 'both'], [1.6, 1291, 'both']], y: [[0.3, 850], [1.1, 630, 'both']], s: 0.8, show: [0.3, 1.6] },
          { sheet: 'swing', draw: 5, x: [[1.6, 1300], [1.8, 1335]], y: [[1.6, 630], [1.8, 652, 'in']], s: 0.8, show: [1.6, 1.8] },
          { sheet: 'crunch', draw: 5, x: 1340, y: LEDGE, s: 0.8, floor: LEDGE, show: [1.8, 99], sy: [[1.8, 0.75], [1.95, 1.06], [2.1, 1]] },
        ],
        sounds: [[0, 'hup'], [0.1, 'crunch'], [0.35, 'wheee'], [1.25, 'swish'], [1.8, 'thud']],
        faces: [[0.2, 'up', 1.2], [1.7, 'cheer', 1]],
        tells: [[0.2, 'lifted']],
      },
      over: {
        place: 'chasm',
        for: 5,
        camera: { x: [[0, 768], [1, 1230, 'both']], y: [[0, 512], [1, 500, 'both']], zoom: [[0, 1], [1, 1.7, 'both']] },
        cast: [
          { sheet: 'crunch', draw: 5, x: 1340, y: LEDGE, s: 0.8, floor: LEDGE, show: [0, 0.9] },
          { sheet: 'recoil', draw: 0, x: 1335, y: LEDGE, s: 0.8, floor: LEDGE, show: [0.9, 2.6], sy: [[0.9, 1.1], [1.05, 1]] },
          { sheet: 'chip', draw: 5, x: 1322, y: [[2.5, 690], [2.6, 676, 'out'], [2.8, 672, 'in']], s: 0.1, show: [2.6, 99] },
          { sheet: 'crunch', draw: 1, x: 1335, y: LEDGE, s: 0.8, floor: LEDGE, show: [2.6, 3.7], sy: [[2.6, 1.14], [2.72, 0.97], [2.84, 1]] },
          { sheet: 'crunch', draw: 2, x: 1330, y: LEDGE, s: 0.8, floor: LEDGE, show: [3.7, 99], sx: [[3.7, 1.06], [3.82, 1]] },
        ],
        fade: [[4.6, 0], [5, 1]],
        sounds: [[0.3, 'feast'], [0.95, 'haha'], [2.6, 'nibble'], [3.8, 'hush']],
        faces: [[1, 'impressed', 1.4], [2.7, 'laugh', 2]],
        tells: [[0.2, 'overbridge'], [2.7, 'crumb']],
      },
      broke: { ...dipped([{ sheet: 'crunch', draw: 1, x: 592, y: WALK, s: 0.8, show: [0, 0.3] }], 0.3, 592, chips({ broken: { 0: -9, 1: 0.2 }, cracked: { 1: 0 } })), again: 'creep' },
      left: { ...dipped([{ sheet: 'crunch', draw: 1, x: 970, y: WALK, s: 0.8, show: [0, 0.4] }, other(1, 1234, [[0, 740], [0.7, -80, 'in']])], 0.4, 970, chips({ broken: { 0: -9, 1: -9, 3: 0.3 }, cracked: { 3: 0 }, taken: { 2: -9, 4: -9 } })), again: 'last' },
      taken: {
        place: 'chasm',
        for: 5.6,
        fails: 'taken',
        again: 'claw',
        camera: { x: [[2.8, 768], [3.6, 480, 'both']], y: [[2.8, 512], [3.6, 560, 'both']], zoom: [[2.8, 1], [3.6, 1.5, 'both']] },
        cast: [
          ...chips({ broken: { 0: -9, 1: -9 }, taken: { 2: 0.4 } }),
          { sheet: 'dodge', draw: 0, x: 790, y: [[0.5, WALK], [1.4, -60, 'in']], s: 0.8, show: [0, 1.4] },
          reach([[0, 0], [0.4, 1]], 776 - HELD[0], [[0, 385], [0.38, 905, 'in'], [0.5, 905], [1.4, 190, 'in']], { show: [0, 1.4] }),
          { sheet: 'dodge', draw: 4, x: [[2.7, 620], [3.4, 190]], y: [[2.7, -200], [3.4, 640, 'in']], turn: [[2.7, 0], [3.4, -6]], s: 0.8, show: [2.7, 3.4] },
          { sheet: 'dodge', draw: 5, x: 190, y: 660, s: 0.8, floor: LEDGE, show: [3.4, 99] },
          puff(3.4, 190, 665, 0.6),
        ],
        shake: [[0.3, 0], [0.4, 6], [0.8, 0], [1.8, 0], [1.9, 7], [2.5, 0], [3.35, 0], [3.42, 8], [3.8, 0]],
        sounds: [[0.4, 'nibble'], [0.7, 'waah'], [1.8, 'feast'], [2.55, 'spit'], [3.4, 'thud'], [4.3, 'aha']],
        faces: [[0.4, 'wince', 1.3], [1.9, 'mortified', 1.2], [3.4, 'laugh', 2]],
        tells: [[0.4, 'taken'], [2.7, 'spat']],
      },
    },
  },
  {
    id: 'soda',
    card: 'soda',
    music: 'fizzy',
    first: 'thirst',
    beats: {
      thirst: {
        place: 'well',
        for: 5.4,
        then: 'tremble',
        camera: { x: [[2, 768], [3, 640, 'both'], [4.8, 640], [5.4, 768, 'both']], y: [[2, 512], [3, 640, 'both'], [4.8, 640], [5.4, 512, 'both']], zoom: [[2, 1], [3, 1.5, 'both'], [4.8, 1.5], [5.4, 1, 'both']] },
        cast: [
          lid(0),
          { sheet: 'thirsty', draw: 0, x: [[0, -140], [2, 400]], y: 960, s: 0.85, floor: 956, turn: [[0, -0.08], [0.4, 0.08, 'both'], [0.8, -0.08, 'both'], [1.2, 0.08, 'both'], [1.6, -0.08, 'both'], [2, 0, 'both']], show: [0, 2] },
          { sheet: 'thirsty', draw: 1, x: 400, y: 960, s: 0.85, floor: 956, show: [2, 3.1], sy: [[2, 1.12], [2.15, 0.96], [2.3, 1]] },
          { sheet: 'thirsty', draw: 2, x: 470, y: 960, s: 0.85, floor: 956, show: [3.1, 99] },
        ],
        sounds: [[0.2, 'pant'], [1.2, 'pant'], [2.05, 'gasp'], [3.6, 'fizz'], [4.3, 'mm']],
        faces: [[0.6, 'sip', 2], [3.2, 'lean', 1.8]],
        tells: [[0, 'thirst'], [3.2, 'listen']],
      },
      tremble: {
        place: 'well',
        for: 3.4,
        then: 'launch',
        lose: 'missed',
        cast: [
          lid(1, { turn: [[0, -0.02], [0.3, 0.03, 'both'], [0.6, -0.03, 'both'], [0.9, 0.03, 'both'], [1.2, -0.04, 'both'], [1.5, 0.04, 'both'], [1.8, -0.05, 'both'], [2.1, 0.05, 'both'], [2.5, -0.05, 'both'], [2.9, 0.05, 'both'], [3.4, -0.05, 'both']], y: [[0, 775], [3, 755, 'in']] }),
          { sheet: 'thirsty', draw: 3, x: 455, y: 960, s: 0.85, floor: 956, sy: [[0, 1.12], [0.15, 0.96], [0.3, 1]] },
        ],
        shake: [[0, 0], [1, 2], [3.4, 6]],
        sounds: [[0, 'yelp'], [0.3, 'hissing'], [1.5, 'fizz']],
        faces: [[0.4, 'up', 2.6]],
        tells: [[0.2, 'tremble']],
        cue: { move: 'up', sign: 'hopon', from: 1.3, to: 3 },
      },
      launch: {
        place: 'well',
        for: 1.9,
        then: 'rise',
        cast: [
          ...fountain([[0.55, 1500], [1.5, 560, 'in']], { within: WELL, sides: [], s: 1.6 }),
          lid(1, { show: [0, 0.45] }),
          { sheet: 'thirsty', draw: 4, x: [[0, 480], [0.45, 768]], y: [[0, 940], [0.25, 600, 'out'], [0.45, 700, 'in']], s: 0.85, show: [0, 0.45] },
          riding([[0, 0], [1, 1]], { y: [[0.45, 790], [0.6, 800], [1.7, -260, 'in']], turn: 0, show: [0.45, 99], sy: [[0.45, 0.8], [0.6, 0.75], [0.8, 1.15], [1.4, 1.1]] }),
        ],
        shake: [[0.5, 0], [0.62, 14], [1.7, 5]],
        sounds: [[0, 'hup'], [0.45, 'clang'], [0.58, 'pop'], [0.6, 'whoosh'], [0.8, 'wheee']],
        faces: [[0.3, 'cheer', 1.4]],
        tells: [[0.2, 'launch']],
      },
      rise: {
        place: 'shaft',
        for: 3.6,
        then: 'ducked',
        lose: 'hung',
        climb: [[0, 0], [3.6, 3900]],
        cast: [
          { sheet: 'beam', draw: 0, x: 768, y: [[0.9, -40], [3.6, 330]], s: 0.98, show: [0.9, 99] },
          ...fountain(1240),
          riding({ loop: [0, 1], every: 0.6 }),
        ],
        shake: 3,
        sounds: [[0, 'fizz'], [0.4, 'wheee'], [1.1, 'gasp']],
        faces: [[0.2, 'cheer', 0.8], [1, 'down', 2.4]],
        tells: [[0, 'rise']],
        cue: { move: 'down', from: 1.4, to: 3.2 },
      },
      ducked: {
        place: 'shaft',
        for: 1.5,
        then: 'candles',
        climb: [[0, 3900], [1.5, 6000]],
        cast: [
          { sheet: 'beam', draw: 0, x: 768, y: [[0, 330], [0.75, 1500, 'in']], s: [[0, 0.98], [0.75, 1.1]] },
          ...fountain(1240),
          riding([[0, 2], [0.95, 0]], { sy: [[0, 0.85], [0.15, 1], [0.95, 1.1], [1.1, 1]] }),
        ],
        shake: 3,
        sounds: [[0.1, 'swish'], [1, 'sigh']],
        faces: [[0.1, 'wince', 0.7], [0.9, 'laugh', 0.6]],
        tells: [[0.1, 'ducked']],
      },
      candles: {
        place: 'shaft',
        for: 3.4,
        then: 'gulp',
        lose: 'swept',
        climb: [[0, 6000], [3.4, 9700]],
        cast: [
          { sheet: 'chandelier', draw: 0, x: 1010, y: [[0.5, -20], [3.4, 420]], s: 0.6, turn: [[0.5, 0.05], [1.5, -0.05, 'both'], [2.5, 0.05, 'both'], [3.4, -0.03, 'both']], show: [0.5, 99] },
          ...fountain(1240),
          riding({ loop: [0, 1], every: 0.6 }, { x: [[0, 768], [3.4, 850, 'both']] }),
        ],
        shake: 3,
        sounds: [[0, 'fizz'], [0.7, 'chain'], [1.1, 'gasp']],
        faces: [[0.6, 'left', 2.6]],
        tells: [[0.1, 'candles']],
        cue: { move: 'left', sign: 'lean', from: 1.2, to: 3 },
      },
      gulp: {
        place: 'shaft',
        for: 3.4,
        then: 'swelling',
        climb: [[0, 9700], [3.4, 13800]],
        camera: { x: 768, y: [[0.9, 512], [1.5, 470, 'both']], zoom: [[0.9, 1], [1.5, 1.4, 'both']] },
        cast: [
          { sheet: 'chandelier', draw: 0, x: 1010, y: [[0, 420], [0.7, 1700, 'in']], s: 0.6, show: [0, 0.7] },
          ...fountain(1240),
          riding(3, { x: [[0, 850], [0.3, 690, 'out'], [0.9, 768, 'both']], show: [0, 0.9] }),
          riding([[0, 0], [1.5, 1]], { sheet: 'guzzle', turn: 0, s: 0.705, show: [0.9, 2.3], sx: [[1.5, 1.08], [1.65, 1]] }),
          riding(5, { show: [2.3, 99], sx: [[2.3, 1.12], [2.45, 1]] }),
        ],
        fade: [[3.1, 0], [3.4, 1]],
        shake: 3,
        sounds: [[0.05, 'swish'], [0.2, 'waah'], [1, 'glug'], [1.6, 'glug'], [2.4, 'hic']],
        faces: [[0.1, 'wince', 0.8], [1.2, 'mortified', 1.6]],
        tells: [[0.2, 'gulp']],
      },
      swelling: {
        place: 'attic',
        for: 6,
        then: 'burp',
        lose: 'popped',
        camera: { x: 768, y: [[2, 512], [3.4, 430, 'both']], zoom: [[2, 1], [3.4, 1.2, 'both']] },
        cast: [
          ...fountain([[0, 1260], [1, 1240], [2.2, 1900, 'in']], { within: HOLE }),
          riding(5, { y: [[0, 760], [0.8, 720, 'both']], turn: 0, show: [0, 1] }),
          { sheet: 'swell', draw: [[1, 0], [1.9, 1], [2.8, 2], [3.6, 3]], x: 768, y: [[1, 700], [2.8, 760, 'both'], [6, 640, 'both']], s: [[1, 0.85], [1.9, 0.95], [2.8, 1.1], [6, 1.3]], sx: [[1.9, 1.15], [2.05, 0.95], [2.2, 1], [2.8, 1.15], [2.95, 0.95], [3.1, 1]], show: [1, 99] },
        ],
        fade: [[0, 1], [0.35, 0]],
        sounds: [[0.4, 'fizz'], [1, 'stretch'], [1.9, 'stretch'], [2.8, 'stretch'], [3.6, 'mmph']],
        faces: [[1, 'mortified', 1.6], [3, 'lean', 3]],
        tells: [[0.4, 'swelling']],
        cue: { move: 'act', sign: 'burp', from: 3.8, to: 5.6 },
      },
      burp: {
        place: 'attic',
        for: 0.9,
        then: 'roof',
        cast: [{ sheet: 'swell', draw: 4, x: 768, y: 700, s: [[0, 1.3], [0.12, 1.45, 'out'], [0.9, 1.3]] }],
        shake: [[0, 6], [0.3, 20], [0.9, 24]],
        sounds: [[0, 'BURP'], [0.7, 'crash']],
        faces: [[0, 'wince', 0.9]],
        tells: [[0.1, 'burp']],
      },
      roof: {
        place: 'open',
        for: 8.6,
        camera: { x: [[4.2, 768], [5, 860, 'both']], y: [[4.2, 512], [5, 640, 'both']], zoom: [[4.2, 1], [5, 1.15, 'both']] },
        cast: [
          { sheet: 'spire', draw: 0, x: [[0, 768], [2.6, 1240]], y: [[0, 640], [2.6, 210, 'out']], s: [[0, 1.05], [2.6, 0.06]], turn: [[0, 0], [2.6, 7]], show: [0, 2.6] },
          { sheet: 'swell', draw: 4, x: 768, y: [[0, 700], [1.6, 800]], s: [[0, 1.3], [1.6, 0.95]], show: [0, 1.6] },
          { sheet: 'swell', draw: 5, x: [[1.6, 768], [2.4, 385, 'both']], y: [[1.6, 800], [2, 620, 'out'], [2.4, 985, 'in']], s: 0.85, show: [1.6, 6.6], turn: [[2.4, 0], [3, 0.08, 'both'], [3.7, -0.08, 'both'], [4.4, 0.06, 'both'], [5.2, 0, 'both']] },
          { sheet: 'recoil', draw: 0, x: 385, y: 985, s: 0.8, show: [6.6, 99], sy: [[6.6, 1.1], [6.75, 1]] },
          lid(0, { x: 1205, y: [[1.9, -200], [2.7, 1000, 'in']], turn: [[1.9, -3], [2.7, 0]], s: 0.33, show: [1.9, 5.6] }),
          { sheet: 'borrow', draw: [[0, 0], [5.6, 1]], x: [[4.7, 2250], [5.5, 1440, 'out'], [5.6, 1390], [5.9, 1390], [6.6, 2300, 'in']], y: 1404, s: 0.8, show: [4.7, 6.6] },
        ],
        shake: [[0, 24], [1.5, 6], [1.8, 0], [2.65, 0], [2.72, 5], [3, 0]],
        fade: [[8.2, 0], [8.6, 1]],
        sounds: [[2.4, 'step'], [2.7, 'clang'], [3.4, 'hic'], [5, 'shimmer'], [6.8, 'haha']],
        faces: [[0.2, 'impressed', 2], [2.6, 'laugh', 1.8], [5, 'right', 1.6]],
        tells: [[0.1, 'roof'], [2.5, 'empty'], [4.9, 'borrow']],
      },
      missed: {
        place: 'well',
        for: 5.4,
        fails: 'missed',
        again: 'tremble',
        cast: [
          ...fountain([[0, 1500], [0.8, 600, 'in'], [1.6, 600], [2.6, 1700, 'in']], { within: WELL, sides: [], s: 1.6 }),
          lid(1, { y: [[0, 755], [0.6, -200, 'in']], show: [0, 0.6] }),
          { sheet: 'thirsty', draw: 3, x: 455, y: 960, s: 0.85, floor: 956, show: [0, 0.5] },
          { sheet: 'thirsty', draw: 5, x: [[0.5, 480], [1.3, 640]], y: [[0.5, 900], [1.3, -80, 'in']], s: 0.85, show: [0.5, 1.3] },
          { sheet: 'dodge', draw: 4, x: 400, y: [[2.4, -100], [3, 940, 'in']], turn: [[2.4, 0], [3, -5]], s: 0.8, show: [2.4, 3] },
          { sheet: 'dodge', draw: 5, x: 400, y: 965, s: 0.85, floor: 956, show: [3, 99], sy: [[3.7, 1], [3.76, 0.8], [3.9, 1]] },
          lid(0, { x: [[3.2, 400], [3.75, 400], [4.4, 900, 'out']], y: [[3.2, -200], [3.72, 760, 'in'], [4, 600, 'out'], [4.4, 985, 'in']], turn: [[3.72, 0], [4.05, 0.6], [4.4, 0]], s: 0.4, show: [3.2, 99] }),
        ],
        shake: [[0, 6], [0.2, 14], [1.4, 0]],
        sounds: [[0, 'pop'], [0.05, 'whoosh'], [0.6, 'waah'], [3, 'splat'], [3.72, 'bonk'], [4.4, 'clang']],
        faces: [[0.2, 'wince', 1.2], [3, 'laugh', 2.2]],
        tells: [[0.2, 'missed'], [2.6, 'returned']],
      },
      hung: { ...hung, again: 'rise' },
      swept: {
        place: 'shaft',
        for: 5,
        fails: 'swept',
        again: 'candles',
        climb: [[0, 9700], [0.2, 9850], [0.4, 9860, 'out']],
        cast: [
          ...fountain([[0, 1240], [1.4, 1900, 'in']]),
          riding(0, { y: [[0, HIGH_UP], [0.12, 670]], show: [0, 0.12] }),
          chandelier(SWAYING),
          { sheet: 'swing', draw: { loop: [3, 4], every: 0.95 }, hang: { x: 800, y: -290, length: 905 }, turn: SWAYING, s: 0.78, show: [0.12, 99] },
        ],
        shake: [[0.1, 0], [0.16, 10], [0.6, 0]],
        sounds: [[0.12, 'clang'], [0.3, 'waah'], [1, 'chain'], [2.4, 'dismay'], [3.4, 'hic']],
        faces: [[0.1, 'wince', 1.2], [2, 'laugh', 2.6]],
        tells: [[0.4, 'swept']],
      },
      // Good manners. He pops, and it rains clothes. Nobody is hurt who wasn't a drawing to begin with.
      popped: {
        place: 'attic',
        for: 6.4,
        fails: 'popped',
        again: 'swelling',
        camera: { x: [[2.6, 768], [4.4, 470, 'both']], y: [[2.6, 512], [4.4, 690, 'both']], zoom: [[2.6, 1], [4.4, 1.75, 'both']] },
        cast: [
          { sheet: 'swell', draw: 3, x: [[0, 768], [0.1, 756], [0.2, 780], [0.3, 756], [0.4, 780], [0.5, 768]], y: [[0, 640], [0.5, 760, 'in']], s: [[0, 1.3], [0.5, 1.4, 'both']], show: [0, 0.5] },
          { sheet: 'bang', draw: 0, x: [[0.5, 750], [0.58, 786], [0.66, 750], [0.74, 786], [0.82, 750], [0.9, 786], [0.98, 768]], y: [[0.5, 760], [1.3, 990]], s: [[0.5, 1.6], [0.98, 1.85, 'both'], [1.12, 1.45, 'out'], [1.3, 2.05, 'in']], show: [0.5, 1.3] },
          ...[
            [0, -40, 420, 1.1, -7],
            [1, 1500, 300, 0.8, 9],
            [2, 300, -200, 1, 6],
            [3, 1330, -160, 0.8, -11],
            [3, 90, 60, 0.8, 10],
            [4, 1560, 760, 0.9, 7],
            [1, 60, 800, 0.8, -9],
            [5, 1010, -260, 0.9, 8],
          ].map(([draw, x, y, s, turn]) => ({ sheet: 'bits', draw, x: [[1.3, 768], [2.1, x, 'out']], y: [[1.3, 420], [2.1, y, 'out'], [3.1, 1500, 'in']], s: [[1.3, s * 0.4], [1.6, s, 'out']], turn: [[1.3, 0], [3.1, turn]], show: [1.34, 3.1] })),
          { sheet: 'bang', draw: [[1.3, 1], [1.62, 2]], x: 768, y: 900, s: [[1.3, 0.9], [1.42, 2.1, 'out'], [2.3, 2.5, 'out']], fade: [[1.7, 1], [2.3, 0]], show: [1.3, 2.3] },
          { sheet: 'bang', draw: [[2.1, 3], [5.2, 4]], x: 385, y: [[2.1, -200], [2.7, EDGE, 'in']], s: 0.8, floor: EDGE - 4, sy: [[2.7, 1], [2.76, 0.8], [2.9, 1.05], [3, 1], [5.2, 1.12], [5.35, 1]], show: [2.1, 99] },
          // It settles where it would be on a face.
          { sheet: 'bang', draw: 5, x: [[3, 280], [3.5, 500, 'both'], [4, 300, 'both'], [4.5, 440, 'both'], [4.9, 385, 'both']], y: [[3, 60], [4.9, EDGE - 62]], turn: [[3, 0.3], [3.5, -0.3, 'both'], [4, 0.3, 'both'], [4.5, -0.2, 'both'], [4.9, 0, 'both']], s: 0.55, sy: [[5.6, 1], [5.7, 0.8, 'out'], [5.85, 1]], show: [3, 99] },
        ],
        shake: [[0, 3], [1.2, 12], [1.3, 30], [2, 6], [2.4, 0], [2.7, 0], [2.74, 6], [3, 0]],
        sounds: [[0, 'mmph'], [0.5, 'stretch'], [0.95, 'squeak'], [1.3, 'kaboom'], [1.5, 'crash'], [2.7, 'thud'], [5, 'blink'], [5.5, 'hic']],
        faces: [[0.4, 'lean', 0.8], [1.3, 'wince', 1.2], [2.8, 'laugh', 3.4]],
        tells: [[2.9, 'popped']],
      },
    },
  },
  ICE,
  {
    id: 'brother',
    card: 'brother',
    written: 'pencil',
    music: 'toybox',
    first: 'moonrise',
    beats: {
      moonrise: {
        place: 'open',
        for: 5.4,
        then: 'freeze',
        cast: [
          boy(0, [[1.2, 1200], [3.4, 610, 'both']], { show: [1.2, 99] }),
          { sheet: 'recoil', draw: 0, x: 385, y: EDGE, s: 0.8, floor: EDGE - 4, show: [0, 3.6] },
          { sheet: 'dodge', draw: 0, x: 385, y: EDGE, s: 0.8, floor: EDGE - 4, show: [3.6, 99], sy: [[3.6, 1.1], [3.75, 0.97], [3.9, 1]] },
        ],
        sounds: [[0.3, 'haha'], [1.4, 'rumble'], [3.6, 'gasp']],
        faces: [[1.6, 'up', 2], [3.8, 'impressed', 1.6]],
        tells: [[0, 'moonrise'], [3.4, 'looked']],
      },
      freeze: {
        place: 'open',
        for: 3,
        then: 'stiff',
        lose: 'caught',
        cast: [
          boy(1, [[0, 610], [0.3, 590, 'both'], [0.6, 610, 'both'], [0.9, 590, 'both'], [1.2, 610, 'both'], [2.8, 640, 'both']], { s: [[0, 1.3], [2.8, 1.42, 'both']] }),
          { sheet: 'dodge', draw: 0, x: 385, y: EDGE, s: 0.8, floor: EDGE - 4 },
        ],
        sounds: [[0, 'giggle'], [0.8, 'gulp']],
        faces: [[0.8, 'lean', 2.2]],
        tells: [[0, 'delighted']],
        cue: { move: 'act', sign: 'toy', from: 1, to: 2.8 },
      },
      stiff: {
        place: 'open',
        for: 6,
        then: 'fly',
        camera: { x: [[1, 768], [1.8, 560, 'both'], [3.3, 560], [3.9, 768, 'both']], y: [[1, 512], [1.8, 600, 'both'], [3.3, 600], [3.9, 512, 'both']], zoom: [[1, 1], [1.8, 1.35, 'both'], [3.3, 1.35], [3.9, 1, 'both']] },
        cast: [
          boy([[0, 1], [0.5, 2], [3.4, 1]], [[0, 640], [1, 700, 'both'], [3.4, 700], [3.8, 630, 'both']], { s: [[0, 1.42], [1, 1.6, 'both'], [3.4, 1.6], [3.8, 1.35, 'both']], x: [[0, 790], [1, 660, 'both'], [3.4, 660], [3.8, 790, 'both']] }),
          figure([[0, 0], [2, 1], [2.9, 0]], { show: [0, 4.7], sy: [[0, 1.08], [0.12, 0.98], [0.22, 1]] }),
          { sheet: 'fingers', draw: 0, x: 369, y: [[4.1, 500], [4.7, 998, 'both']], s: 0.61, show: [4.1, 4.7] },
          { sheet: 'pinch', draw: 0, x: 369, y: [[4.7, 998], [5, 998], [5.9, 260, 'in']], s: 0.61, show: [4.7, 99], turn: [[5, 0], [5.4, 0.05, 'both'], [5.8, -0.05, 'both']] },
        ],
        sounds: [[0.02, 'ting'], [0.7, 'mm'], [2.1, 'drip'], [3.4, 'giggle'], [4.7, 'squeak'], [5.1, 'swish']],
        faces: [[0.8, 'lean', 2.4], [3.6, 'wince', 1], [5, 'up', 1]],
        tells: [[0.1, 'stiff'], [3.4, 'convinced']],
      },
      fly: {
        place: 'sky',
        for: 5.2,
        then: 'duel',
        pan: [[0, 0], [5.2, 2300]],
        cast: [
          engine(3),
          flown([[0, 0], [2.4, 1]], { turn: [[0, -0.12], [1.1, 0.1, 'both'], [2.2, -0.14, 'both'], [3.4, 0.08, 'both'], [4.6, -0.1, 'both'], [5.2, 0, 'both']] }),
        ],
        sounds: [[0, 'brrm'], [0.3, 'waah'], [1.7, 'brrm'], [2.5, 'wheee'], [3.4, 'brrm']],
        faces: [[0.4, 'wince', 1.2], [2.6, 'cheer', 2.4]],
        tells: [[0, 'flyingtoy'], [2.4, 'hero']],
      },
      duel: {
        place: 'sky',
        for: 3.2,
        then: 'swoop',
        lose: 'chomped',
        pan: [[0, 2300], [3.2, 3400]],
        cast: [
          engine([[0, 1], [0.9, 3]]),
          flown([[0, 1], [0.8, 0]]),
          { sheet: 'dino', draw: 0, x: [[0.2, 2000], [1, 1390, 'out'], [3, 1220]], y: bobbing(1040, 20), s: 0.95, show: [0.2, 99] },
        ],
        sounds: [[0, 'brrm'], [0.5, 'ROAR'], [0.9, 'yelp'], [1.8, 'brrm']],
        faces: [[0.4, 'impressed', 0.6], [1, 'down', 2.2]],
        tells: [[0.2, 'duel']],
        cue: { move: 'down', from: 1.1, to: 3 },
      },
      swoop: {
        place: 'sky',
        for: 2.8,
        then: 'shoo',
        pan: [[0, 3400], [2.8, 4600]],
        cast: [
          engine([[0, 3], [1.2, 1]]),
          { sheet: 'dino', draw: 0, x: [[0, 1220], [0.9, 300, 'both'], [1.5, -700, 'in']], y: [[0, 1040], [0.5, 720, 'out'], [1.5, 640]], turn: [[0, 0], [0.6, 0.2, 'both']], s: 0.95, show: [0, 1.5] },
          flown([[0, 2], [1.1, 1]], { sy: [[0, 1.06], [0.15, 1]] }),
        ],
        sounds: [[0.1, 'swish'], [0.3, 'ROAR'], [1.2, 'haha'], [1.6, 'giggle']],
        faces: [[0.1, 'wince', 0.8], [1.1, 'cheer', 1.6]],
        tells: [[0.1, 'swoop']],
      },
      shoo: {
        place: 'sky',
        for: 4.2,
        then: 'fall',
        pan: [[0, 4600], [0.8, 4700, 'out']],
        cast: [
          engine([[0, 1], [0.9, 4]], { y: [[0, 1130], [3.2, 1130], [4.1, 1700, 'in']], x: [[0, 250], [4, 250]] }),
          { sheet: 'flown', draw: 1, x: 620, y: 960, s: 0.95, show: [0, 1.4] },
          { sheet: 'flown', draw: 0, x: 620, y: 960, s: 0.95, show: [1.4, 3.1] },
          figure(2, { x: 640, y: [[3.1, 620], [3.4, 600, 'out'], [4.2, 1500, 'in']], floor: undefined, turn: [[3.1, 0], [4.2, 0.6]], show: [3.1, 99] }),
          { sheet: 'sleeve', draw: 0, x: [[0.6, 2300], [1.3, 1300, 'out'], [1.7, 1300], [1.9, 1345, 'both'], [2.1, 1300, 'both'], [2.3, 1345, 'both'], [2.5, 1300, 'both']], y: 960, s: 0.72, show: [0.6, 99] },
        ],
        shake: [[0.8, 0], [0.9, 7], [1.3, 0]],
        sounds: [[0.8, 'ahem'], [1.8, 'tsk'], [2.8, 'aww'], [3.15, 'waah']],
        faces: [[0.8, 'right', 2.2], [3.2, 'wince', 1]],
        tells: [[0.6, 'shoo'], [3, 'letgo']],
      },
      fall: {
        place: 'sky',
        for: 3,
        then: 'glide',
        lose: 'slippered',
        camera: { x: 768, y: [[0, 420], [3, 620]], zoom: 1.12 },
        cast: [figure(2, { x: 768, y: [[0, 360], [0.5, 660, 'out'], [3, 760]], floor: undefined, turn: [[0, -0.6], [1, 0.3, 'both'], [2, -0.3, 'both'], [3, 0.4, 'both']] })],
        sounds: [[0, 'waah'], [1.4, 'waah']],
        faces: [[0.2, 'up', 2.6]],
        tells: [[0, 'fall']],
        cue: { move: 'up', sign: 'cloak', from: 0.6, to: 2.7 },
      },
      glide: {
        place: 'sky',
        for: 3.4,
        then: 'goodnight',
        cast: [figure([[0, 3], [1.1, 4], [2.2, 3]], { x: [[0, 768], [1.1, 900, 'both'], [2.2, 640, 'both'], [3.4, 768, 'both']], y: [[0, 760], [0.25, 560, 'out'], [3.4, 900]], floor: undefined, turn: [[0, 0], [1.1, 0.16, 'both'], [2.2, -0.16, 'both'], [3.4, 0, 'both']], sx: [[0, 0.5], [0.15, 1.15], [0.3, 1]] })],
        sounds: [[0, 'fwoomp'], [0.6, 'sigh'], [1.6, 'hum']],
        faces: [[0.1, 'impressed', 1], [1.2, 'touched', 2]],
        fade: [[3.1, 0], [3.4, 1]],
        tells: [[0.1, 'glide']],
      },
      goodnight: {
        place: 'open',
        for: 9,
        camera: { x: [[4.8, 768], [5.6, 860, 'both']], y: [[4.8, 512], [5.6, 640, 'both']], zoom: [[4.8, 1], [5.6, 1.15, 'both']] },
        cast: [
          boy([[0, 1], [1.8, 5], [3.4, 1]], [[0, 610], [3.8, 610], [5.4, 1250, 'both']], { show: [0, 5.4] }),
          { sheet: 'dinosaur', draw: 0, x: [[0, 1200], [6.7, 1200], [7.4, 2300, 'in']], y: [[0, 1000], [6.7, 1000], [7.4, 940]], s: 0.27, show: [0, 7.4] },
          figure([[0, 3], [0.7, 4]], { y: [[0, 420], [1.4, EDGE]], floor: EDGE - 4, show: [0, 1.4], turn: [[0, 0.1], [0.7, -0.1, 'both'], [1.4, 0, 'both']] }),
          { sheet: 'crunch', draw: 5, x: 385, y: EDGE, s: 0.8, floor: EDGE - 4, show: [1.4, 2.6], sy: [[1.4, 0.8], [1.55, 1.05], [1.7, 1]] },
          figure(5, { show: [2.6, 99], sy: [[2.6, 1.06], [2.75, 1]] }),
          { sheet: 'borrow', draw: 0, x: [[5.8, 2300], [6.5, 1500, 'out'], [6.7, 1500], [7.4, 2600, 'in']], y: 1290, s: 0.8, show: [5.8, 7.4] },
        ],
        fade: [[0, 1], [0.35, 0], [8.6, 0], [9, 1]],
        sounds: [[1.4, 'thud'], [1.8, 'smallyawn'], [2.9, 'mm'], [4, 'aww'], [6.4, 'shimmer']],
        faces: [[1.8, 'touched', 3.4], [6.2, 'right', 1.4]],
        tells: [[0.4, 'goodnight'], [2.6, 'waved'], [6, 'plastic']],
      },
      caught: {
        place: 'open',
        for: 2,
        then: 'pocketed',
        cast: [
          boy(1, 630, { s: 1.35 }),
          { sheet: 'pinch', draw: 1, x: 369, y: [[0, 998], [0.4, 998], [1.9, 200, 'in']], s: 0.61, turn: [[0, 0], [0.3, 0.12, 'both'], [0.6, -0.12, 'both'], [0.9, 0.12, 'both'], [1.2, -0.12, 'both'], [1.5, 0.12, 'both']] },
        ],
        sounds: [[0, 'waah'], [0.8, 'giggle']],
        faces: [[0.1, 'wince', 1.6]],
        tells: [[0.1, 'caught']],
      },
      pocketed: {
        place: 'pocket',
        for: 4.2,
        fails: 'pocketed',
        again: 'freeze',
        camera: { x: 768, y: [[0, 512], [4, 440, 'both']], zoom: [[0, 1], [4, 1.18, 'both']] },
        cast: [],
        shake: [[0, 5], [0.6, 0]],
        sounds: [[0, 'rustle'], [1, 'dismay'], [2.6, 'nibble']],
        faces: [[0.4, 'laugh', 3]],
        tells: [[0.1, 'pocketed']],
      },
      chomped: {
        place: 'sky',
        for: 4.6,
        fails: 'chomped',
        again: 'duel',
        pan: 3400,
        cast: [
          engine([[0, 1]]),
          { sheet: 'dino', draw: 1, x: [[0, 900], [4.6, 1000]], y: bobbing(1020, 20), s: 1, turn: [[0.6, 0], [0.8, 0.1, 'both'], [1, -0.1, 'both'], [1.2, 0.1, 'both'], [1.4, -0.1, 'both'], [1.6, 0, 'both']] },
        ],
        shake: [[0, 10], [0.4, 0]],
        sounds: [[0, 'snap'], [0.4, 'mmph'], [1, 'ROAR'], [2, 'giggle'], [3.2, 'burp']],
        faces: [[0, 'wince', 1], [1.4, 'laugh', 2.6]],
        tells: [[0.1, 'chomped']],
      },
      slippered: {
        place: 'open',
        for: 5.4,
        fails: 'slippered',
        again: 'fall',
        camera: { x: 768, y: [[2.4, 512], [3, 600, 'both']], zoom: [[2.4, 1], [3, 1.15, 'both']] },
        cast: [
          figure(2, { x: 860, y: [[0, -100], [0.5, 760, 'in']], floor: undefined, show: [0, 0.5] }),
          { sheet: 'slipper', draw: 0, x: 768, y: 1005, s: 0.85, floor: 1000, show: [0.5, 2.4], sy: [[0.5, 0.8], [0.65, 1.06], [0.8, 1]], turn: [[1, 0], [1.2, 0.03, 'both'], [1.4, -0.03, 'both'], [1.6, 0.03, 'both'], [1.8, 0, 'both']] },
          { sheet: 'slipper', draw: 1, x: 768, y: 1005, s: 0.85, floor: 1000, show: [2.4, 99], sy: [[2.4, 1.08], [2.55, 1]] },
        ],
        sounds: [[0, 'waah'], [0.5, 'fwoomp'], [1.1, 'mmph'], [2.4, 'pop'], [3, 'dismay']],
        faces: [[0.5, 'wince', 1], [2.4, 'laugh', 2.6]],
        tells: [[0.4, 'slippered']],
      },
    },
  },
  {
    id: 'bricks',
    card: 'bricks',
    written: 'pencil',
    music: 'solemn',
    first: 'vow',
    beats: {
      vow: {
        place: 'bricks',
        for: 6,
        then: 'one',
        camera: { x: [[1, 768], [2, 330, 'both'], [4.6, 330], [5.8, 768, 'both']], y: [[1, 512], [2, 690, 'both'], [4.6, 690], [5.8, 512, 'both']], zoom: [[1, 1], [2, 1.7, 'both'], [4.6, 1.7], [5.8, 1, 'both']] },
        cast: [barefoot(0, 150, { y: STEP, floor: STEP - 2, sy: [[2.4, 1], [3.2, 1.03, 'both'], [4.2, 0.98, 'both'], [4.8, 1, 'both']] })],
        sounds: [[0.2, 'gong'], [1.6, 'snore'], [3.2, 'mm'], [4.6, 'gong']],
        faces: [[1.2, 'impressed', 2], [3.6, 'lean', 2]],
        tells: [[0, 'vow'], [2.2, 'peace']],
      },
      one: {
        place: 'bricks',
        for: 3.2,
        then: 'two',
        lose: 'scream1',
        camera: { x: [[0, 768], [0.6, 480, 'both']], y: [[0, 512], [0.6, 660, 'both']], zoom: [[0, 1], [0.6, 1.4, 'both']] },
        cast: [barefoot(1, [[0, 230], [0.35, 370, 'both']], { y: [[0, STEP], [0.35, BED, 'in']], turn: [[0.4, 0], [0.5, 0.02], [0.6, -0.02], [0.7, 0.02], [0.8, -0.02], [0.9, 0.02], [1, 0]], sy: [[0.35, 1], [0.45, 1.1, 'out'], [0.7, 1]] })],
        sounds: [[0.35, 'crick'], [0.5, 'silentscream'], [1.8, 'snore']],
        faces: [[0.35, 'wince', 0.65], [1, 'right', 2.2]],
        tells: [[0.2, 'one']],
        cue: { move: 'right', sign: 'rightfoot', from: 1.1, to: 3 },
      },
      two: {
        place: 'bricks',
        for: 3.2,
        then: 'three',
        lose: 'scream2',
        camera: { x: [[0, 480], [0.6, 700, 'both']], y: 660, zoom: 1.4 },
        cast: [barefoot(2, [[0, 430], [0.35, 640, 'both']], { turn: [[0.4, 0], [0.5, 0.02], [0.6, -0.02], [0.7, 0.02], [0.8, -0.02], [0.9, 0]], sy: [[0.35, 1], [0.45, 1.1, 'out'], [0.7, 1]] })],
        sounds: [[0.35, 'crick'], [0.5, 'kettle'], [1.9, 'snore']],
        faces: [[0.35, 'wince', 0.65], [1, 'left', 2.2]],
        tells: [[0.2, 'two']],
        cue: { move: 'left', sign: 'leftfoot', from: 1.1, to: 3 },
      },
      three: {
        place: 'bricks',
        for: 3.4,
        then: 'leap',
        lose: 'scream3',
        camera: { x: [[0, 700], [0.6, 960, 'both']], y: [[0, 660], [0.6, 620, 'both']], zoom: [[0, 1.4], [0.6, 1.2, 'both']] },
        cast: [barefoot(3, [[0, 700], [0.35, 930, 'both']], { turn: [[0.4, 0], [0.9, 0.09, 'both'], [1.5, -0.09, 'both'], [2.1, 0.09, 'both'], [2.7, -0.09, 'both'], [3.3, 0.05, 'both']] })],
        sounds: [[0.35, 'crick'], [0.6, 'squeak'], [1.6, 'wobble'], [2, 'snore']],
        faces: [[0.35, 'mortified', 0.7], [1.05, 'up', 2.3]],
        tells: [[0.2, 'three']],
        cue: { move: 'up', sign: 'leap', from: 1.2, to: 3.2 },
      },
      leap: {
        place: 'bricks',
        for: 9.4,
        camera: { x: [[0, 960], [0.8, 1120, 'both'], [4.8, 1120], [5.6, 520, 'both']], y: [[0, 620], [0.8, 660, 'both'], [4.8, 660], [5.6, 660, 'both']], zoom: [[0, 1.2], [0.8, 1.5, 'both']] },
        cast: [
          barefoot(4, [[0, 960], [0.7, 1330]], { y: [[0, BED], [0.35, 640, 'out'], [0.7, STEP, 'in']], show: [0, 0.7] }),
          barefoot(0, 1340, { y: STEP, floor: STEP - 2, show: [0.7, 2], sy: [[0.7, 0.8], [0.85, 1.05], [1, 1]] }),
          barefoot(5, 1340, { y: STEP, floor: STEP - 2, show: [2, 99], sy: [[2, 1.06], [2.15, 1]] }),
          { sheet: 'borrow', draw: 0, sx: -1, x: [[5.4, -700], [6.2, 130, 'out'], [6.5, 130], [6.6, 95], [6.7, 130], [6.8, 95], [6.9, 130], [7, 95], [7.1, 130], [7.9, -800, 'in']], y: [[5.4, 1270], [6.2, 1330, 'both'], [6.45, 1330], [6.6, 1230, 'out'], [7.9, 1230]], s: 0.8, show: [5.4, 7.9] },
        ],
        fade: [[8.9, 0], [9.4, 1]],
        sounds: [[0, 'hup'], [0.7, 'step'], [1.1, 'sigh'], [2.1, 'mm'], [2.6, 'pop'], [3.1, 'pop'], [3.6, 'pop'], [6.45, 'crick'], [6.6, 'silentscream'], [8, 'snore']],
        faces: [[0.2, 'cheer', 1.6], [2.2, 'laugh', 2], [6.4, 'wince', 1.6]],
        tells: [[0.1, 'across'], [2, 'stuckon'], [5.6, 'pricked']],
      },
      scream1: screamed(480, 'one'),
      scream2: screamed(700, 'two'),
      scream3: screamed(960, 'three'),
    },
  },
  RULES,
  ERASER,
  ROPE_SCENE,
  {
    id: 'vault',
    card: 'vault',
    written: 'crayon',
    music: 'tiptoe',
    first: 'sneak',
    beats: {
      sneak: {
        place: 'vault',
        for: 4.6,
        then: 'paw',
        cast: [cat(0, [[2.4, 1120], [4.4, 720, 'both']]), pen, { sheet: 'sneak', draw: { loop: eight, every: 0.14 }, x: [[0, -120], [4.6, 600]], y: 950, s: 0.85, floor: 946}],
        sounds: [[0.3, 'tiptoe'], [1.4, 'tiptoe'], [2.5, 'tiptoe'], [3.2, 'purr']],
        faces: [[1, 'lean', 1.4], [3.4, 'up', 1.2]],
        tells: [[0, 'sneak'], [3, 'cat']],
      },
      paw: {
        place: 'vault',
        for: 2.8,
        then: 'aside',
        lose: 'batted',
        cast: [
          cat([[0, 0], [0.4, 1]], 700, { sy: [[0.4, 1], [0.5, 1.05, 'out'], [0.7, 1]]}),
          pen,
          { sheet: 'sneak', draw: 7, x: 600, y: 950, s: 0.85, floor: 946, show: [0, 0.7] },
          { sheet: 'dodge', draw: 0, x: 600, y: 950, s: 0.85, floor: 946, show: [0.7, 99], sy: [[0.7, 1.08], [0.85, 1]] },
          { sheet: 'cat', draw: 3, x: 640, y: [[0.6, 100], [1.2, 470, 'out'], [2.8, 520]], s: 1.1 },
        ],
        sounds: [[0.4, 'mrr'], [0.75, 'gulp']],
        faces: [[0.9, 'right', 2]],
        tells: [[0.4, 'paw']],
        cue: { move: 'right', from: 1.2, to: 2.6 },
      },
      aside: {
        place: 'vault',
        for: 1.8,
        then: 'swipe',
        cast: [
          cat(1, 700),
          pen,
          {
            sheet: 'dodge',
            draw: [[0, 1], [0.45, 2]],
            x: [[0, 600], [0.45, 900, 'out']],
            y: [[0, 950], [0.22, 830, 'out'], [0.45, 950, 'in']],
            s: 0.85,
            floor: 946,
            turn: [[0.45, 0.08], [0.7, -0.08, 'both'], [0.95, 0.05, 'both'], [1.2, 0]],
          },
          { sheet: 'cat', draw: [[0, 3], [0.18, 5]], x: 610, y: [[0, 520], [0.24, 1010, 'in'], [1.1, 1010], [1.7, 100, 'both']], s: 1.1 },
          puff(0.25, 470, 990),
          puff(0.25, 760, 990),
        ],
        shake: [[0.22, 0], [0.26, 14], [0.7, 0]],
        sounds: [[0.02, 'hup'], [0.24, 'thud'], [0.6, 'wobble']],
        faces: [[0.25, 'wince', 0.9]],
        tells: [[0.3, 'aside']],
      },
      swipe: {
        place: 'vault',
        for: 2.4,
        then: 'under',
        lose: 'swiped',
        cast: [
          cat(2, 700, { x: [[0, 640], [0.3, 625], [0.6, 655], [0.9, 640], [1.6, 700]]}),
          pen,
          { sheet: 'dodge', draw: 2, x: 900, y: 950, s: 0.85, floor: 946 },
          { sheet: 'cat', draw: 5, x: [[0.3, 1900], [0.9, 1290, 'out'], [2.4, 1210]], y: 700, turn: 1.32, s: 1.25 },
        ],
        sounds: [[0.1, 'mrr'], [0.8, 'gasp']],
        faces: [[0.6, 'down', 2]],
        tells: [[0.2, 'swipe']],
        cue: { move: 'down', from: 0.9, to: 2.2 },
      },
      under: {
        place: 'vault',
        for: 2.6,
        then: 'reach',
        cast: [
          cat([[0, 2], [0.9, 1]], 700),
          pen,
          { sheet: 'dodge', draw: 3, x: 900, y: 965, s: 0.85, floor: 955, show: [0, 1.1], sy: [[0, 1.5], [0.12, 0.85, 'out'], [0.25, 1]] },
          { sheet: 'sneak', draw: { loop: eight, every: 0.12 }, x: [[1.1, 900], [2.6, 985]], y: 950, s: 0.85, floor: 946, show: [1.1, 99] },
          { sheet: 'cat', draw: 5, x: [[0, 1210], [0.28, 640, 'in'], [0.9, 2100, 'both']], y: 700, turn: 1.32, s: 1.25, show: [0, 0.9] },
        ],
        sounds: [[0, 'thud'], [0.15, 'swish'], [1.1, 'tiptoe']],
        faces: [[0.6, 'impressed', 1.5]],
        tells: [[0.2, 'under']],
      },
      reach: {
        place: 'vault',
        for: 2.6,
        then: 'won',
        lose: 'pounced',
        camera: { x: [[0, 768], [1.4, 900, 'both']], y: [[0, 512], [1.4, 560, 'both']], zoom: [[0, 1], [1.4, 1.2, 'both']] },
        cast: [cat(2, 700, { x: [[0, 640], [0.3, 660], [0.6, 640], [0.9, 660], [1.2, 640], [1.5, 660], [1.8, 640], [2.1, 660]]}), pen, { sheet: 'recoil', draw: 0, x: 985, y: 950, s: 0.85, floor: 946 }],
        sounds: [[0.1, 'gasp'], [0.6, 'mrr']],
        faces: [[0.4, 'lean', 2.5]],
        tells: [[0, 'reach']],
        cue: { move: 'act', from: 0.9, to: 2.4 },
      },
      won: {
        place: 'vault',
        for: 7.4,
        camera: { x: [[0, 900], [0.8, 890, 'both']], y: [[0, 560], [0.8, 700, 'both'], [3.3, 700], [4.3, 500, 'both']], zoom: [[0, 1.2], [0.8, 1.85, 'both'], [3.3, 1.85], [4.3, 1.02, 'both']] },
        cast: [
          cat([[0, 1], [4.6, 0]], [[0, 700], [4.6, 700], [6.6, 900, 'both']], { turn: [[2.2, 0], [2.6, 0.12, 'both'], [3, -0.1, 'both'], [3.4, 0, 'both']]}),
          {
            sheet: 'triumph',
            draw: [[0, 1], [1.1, 2], [2.1, 3], [3.4, 4], [5.4, 5]],
            x: 880,
            y: 955,
            s: 0.92,
            floor: 948,
            sy: [[0, 1.12], [0.15, 1], [3.38, 0.9], [3.5, 1.08, 'out'], [3.7, 1]],
            glow: [[0, 330], [5.4, 330], [6, 0]],
          },
        ],
        fade: [[6.8, 0], [7.4, 1]],
        sounds: [[0, 'fanfare'], [1.1, 'aww'], [2.3, 'click'], [2.6, 'click'], [2.9, 'click'], [3.4, 'haha'], [5.4, 'mm'], [5, 'purr']],
        faces: [[0.8, 'touched', 3], [4, 'cheer', 2]],
        tells: [[0, 'won']],
      },
      batted: { ...batted(620), again: 'paw' },
      swiped: { ...batted(900), again: 'swipe' },
      pounced: { ...batted(985), again: 'reach' },
    },
  },
  RIVAL,
  ROLL,
  DARK,
  GUEST,
];
