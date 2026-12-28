// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The twenty-sided die. It's the one thing in the film that isn't a drawing: it is worked out, corner by corner, so
// that it can truly roll. It's then inked and painted flat, with one shadow and one light, like the drawings around it.

const GOLD = (1 + Math.sqrt(5)) / 2;
const long = Math.hypot(1, GOLD);
const CORNERS = [
  [-1, GOLD, 0], [1, GOLD, 0], [-1, -GOLD, 0], [1, -GOLD, 0], [0, -1, GOLD], [0, 1, GOLD],
  [0, -1, -GOLD], [0, 1, -GOLD], [GOLD, 0, -1], [GOLD, 0, 1], [-GOLD, 0, -1], [-GOLD, 0, 1],
].map((corner) => corner.map((n) => n / long)); // prettier-ignore

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const scale = (a, n) => a.map((v) => v * n);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const plus = (...all) => [0, 1, 2].map((i) => all.reduce((sum, one) => sum + one[i], 0));
const unit = (a) => scale(a, 1 / Math.hypot(...a));

/** Every three corners that are neighbors make a side. The numbers on opposite sides add up to 21, as on a real die. */
export const SIDES = (() => {
  const near = (a, b) => Math.hypot(...minus(CORNERS[a], CORNERS[b])) < 1.06;
  const sides = [];
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++)
      for (let c = b + 1; c < 12; c++)
        if (near(a, b) && near(b, c) && near(a, c)) {
          const out = unit(plus(CORNERS[a], CORNERS[b], CORNERS[c]));
          sides.push({ corners: [a, b, c], out, number: 0 });
        }
  const order = [1, 7, 13, 19, 9, 3, 17, 5, 15, 11]; // no two neighbors in value side by side, more or less
  for (const side of sides) {
    if (side.number) continue;
    side.number = order.shift();
    sides.find((other) => dot(other.out, side.out) < -0.99).number = 21 - side.number;
  }
  return sides;
})();

/** A turn of the die: three rows of three. */
export function turned(axis, angle) {
  const [x, y, z] = unit(axis);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = 1 - c;
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ];
}
const apply = (m, v) => m.map((row) => dot(row, v));
export const both = (a, b) =>
  a.map((row) => [0, 1, 2].map((i) => row[0] * b[0][i] + row[1] * b[1][i] + row[2] * b[2][i]));

/** How the die lies when this number faces us, the right way up. */
export function showing(number) {
  const side = SIDES.find((one) => one.number === number);
  const up = unit(
    minus(CORNERS[side.corners[0]], scale(side.out, dot(CORNERS[side.corners[0]], side.out))),
  );
  const right = cross(up, side.out);
  return [right, scale(up, -1), side.out]; // on a screen, y goes down
}

/** Cracks: the same few for each side, from its number, so that they roll along with it. */
function cracks(ctx, seed) {
  let n = seed * 7919;
  const next = () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    let x = next() * 0.4;
    let y = next() * 0.3 + 0.1;
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) ctx.lineTo((x += next() * 0.13), (y += next() * 0.13));
  }
  ctx.stroke();
}

/** Draws the die around (x, y). `m` is how it lies, from the functions above. */
export function drawDie(ctx, x, y, r, m) {
  const light = unit([-0.45, -0.75, 0.6]);
  const corners = CORNERS.map((corner) => apply(m, corner));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.lineJoin = 'round';
  const seen = SIDES.map((side) => ({ ...side, now: apply(m, side.out) })).filter(
    (side) => side.now[2] > 0.02,
  );
  for (const side of seen) {
    const shine = dot(side.now, light);
    const [a, b, c] = side.corners.map((i) => corners[i]);
    ctx.fillStyle = shine > 0.72 ? '#4a6f5f' : shine > 0.25 ? '#2c4a40' : '#172b27';
    ctx.beginPath();
    for (const p of [a, b, c]) ctx.lineTo(p[0], p[1]);
    ctx.closePath();
    ctx.fill();
    // The side's own flat picture, laid onto it: its number and its cracks.
    const middle = scale(plus(a, b, c), 1 / 3);
    const up = unit(minus(a, middle));
    const right = cross(side.now, up); // y goes down here, so this is the other way around
    ctx.save();
    ctx.clip();
    ctx.transform(right[0], right[1], -up[0], -up[1], middle[0], middle[1]);
    ctx.strokeStyle = 'rgb(8 16 16 / 0.8)';
    ctx.lineWidth = 0.012;
    cracks(ctx, side.number);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 0.05;
    ctx.strokeStyle = '#0c1512';
    ctx.fillStyle = shine > 0.25 ? '#f2ae2e' : '#a8691b';
    const text = side.number === 6 || side.number === 9 ? `${side.number}.` : `${side.number}`;
    // A side is a triangle, so what is wider has to be smaller, or its ends go under the gold.
    ctx.font = `${text.length > 1 ? 0.32 : 0.44}px "Bowlby One"`;
    ctx.strokeText(text, 0, 0.06);
    ctx.fillText(text, 0, 0.06);
    ctx.restore();
  }
  // The gold edges are inked first, wide and dark, and then painted.
  for (const [width, color] of [[0.085, '#0c1512'], [0.05, '#d9952a'], [0.018, '#ffd873']]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (const side of seen) {
      const [a, b, c] = side.corners.map((i) => corners[i]);
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.closePath();
    }
    ctx.stroke();
  } // prettier-ignore
  ctx.restore();
}
