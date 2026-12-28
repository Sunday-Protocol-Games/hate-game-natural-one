// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Where everything is at one moment of a beat. Nothing here remembers anything: ask for second 1.5 and you get
// second 1.5, whatever came before. That is why the film can slow down, stop, and be tested without a screen.

const HOW = {
  in: (k) => k * k,
  out: (k) => 1 - (1 - k) * (1 - k),
  both: (k) => k * k * (3 - 2 * k),
  jump: () => 0,
};

/** The value of a track at second t. A plain number is a track that never moves. */
export function at(track, t, otherwise = 0) {
  if (track === undefined) return otherwise;
  if (typeof track === 'number') return track;
  if (t <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i++) {
    const [end, value, how] = track[i];
    if (t >= end) continue;
    const [start, before] = track[i - 1];
    const k = (t - start) / (end - start);
    return before + (value - before) * (HOW[how] ? HOW[how](k) : k);
  }
  return track.at(-1)[1];
}

/** Which drawing of its sheet is on top at second t. */
export function drawing(draw, t) {
  if (typeof draw === 'number') return draw;
  if (draw.loop) return draw.loop[Math.floor(t / draw.every + 1e-6) % draw.loop.length];
  let number = draw[0][1];
  for (const [from, next] of draw) if (t >= from) number = next;
  return number;
}

/** Everybody who can be seen at second t, from the back to the front. */
export function castAt(beat, t) {
  const seen = [];
  for (const one of beat.cast) {
    if (one.show && (t < one.show[0] || t >= one.show[1])) continue;
    if (one.lies) {
      seen.push({ die: true, lies: one.lies, x: one.x, y: one.y, r: one.r });
      continue;
    }
    if (one.die) {
      const r = at(one.r, t);
      seen.push({ die: true, x: one.x, y: at(one.y, t) - r, r, rolled: at(one.y, t) });
      continue;
    }
    if (one.rope) {
      const [x, top, y] = [one.x, one.top, one.y].map((track) => at(track, t));
      seen.push({ rope: true, x, top, y, sx: 1, awake: one.awake });
      continue;
    }
    const s = at(one.s, t, 1);
    const turn = at(one.turn, t);
    let x = at(one.x, t);
    let y = at(one.y, t);
    if (one.hang) {
      x = one.hang.x - Math.sin(turn) * one.hang.length;
      y = one.hang.y + Math.cos(turn) * one.hang.length;
    }
    seen.push({
      sheet: one.sheet,
      number: drawing(one.draw, t),
      x,
      y,
      turn,
      sx: s * at(one.sx, t, 1),
      sy: s * at(one.sy, t, 1),
      fade: at(one.fade, t, 1),
      floor: one.floor === undefined ? null : at(one.floor, t),
      glow: at(one.glow, t),
      within: one.within,
      bright: one.bright,
      awake: one.awake,
    });
  }
  return seen;
}

export function cameraAt(beat, t) {
  const camera = beat.camera ?? {};
  return { x: at(camera.x, t, 768), y: at(camera.y, t, 512), zoom: at(camera.zoom, t, 1) };
}
