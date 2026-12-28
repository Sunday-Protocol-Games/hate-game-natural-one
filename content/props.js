// Copyright 2027 Sunday Protocol Games

// What more than one scene needs: who walks where, at what size. A scene that uses one of these looks like the others.

export const eight = [0, 1, 2, 3, 4, 5, 6, 7];
export const pen = { sheet: 'pen', draw: 0, x: 1217, y: 535, s: 0.13, turn: 0.25, glow: 170 };
export const puff = (at, x, y, s = 0.8) => ({ sheet: 'dust', draw: [[at, 0], [at + 0.08, 1], [at + 0.17, 2], [at + 0.3, 3], [at + 0.42, 4], [at + 0.55, 5]], x, y, s, show: [at, at + 0.68] }); // prettier-ignore
export const human = (sheet, draw, more) => ({ sheet, draw, floor: 893, y: 900, s: 0.92, ...more });
export const lamp = (turn = 0) => ({
  sheet: 'lamp',
  draw: 0,
  hang: { x: 830, y: -330, length: 850 },
  turn,
  s: 0.42,
  bright: 300,
});
export const armchair = { x: 1160, y: 832, s: 0.7 };
/** The armchair is in the painting. Whoever sits in it is drawn with it, a little larger, right on top. */
export const sitting = (sheet, draw, more = {}) => ({ sheet, draw, ...armchair, ...more });
/** What the armchair in the painting doesn't hide of the table behind it. One foot of the table comes out in front of it. */
const PAST_THE_ARMCHAIR = [[1172, 200], [1700, 200], [1700, 900], [1311, 900], [1311, 798], [1331, 781], [1320, 750], [1315, 732], [1328, 716], [1326, 686], [1301, 670], [1277, 676], [1292, 655], [1287, 639], [1268, 625], [1245, 620], [1187, 634], [1172, 520]]; // prettier-ignore
/** Three friends at their table, down to their shoes. 0 and 1: they talk. 2: they look at who's coming. 3: they laugh. */
export const friends = (draw) => ({
  sheet: 'company',
  draw,
  x: 1394,
  y: 601,
  s: 0.5,
  within: PAST_THE_ARMCHAIR,
});
/** Nobody sits perfectly still, not even in a drawing. */
export const breath = [
  [0, 1],
  [1.4, 1.008, 'both'],
  [2.8, 1, 'both'],
  [4.2, 1.008, 'both'],
  [5.6, 1, 'both'],
];
