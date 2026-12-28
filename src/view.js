// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The camera stand. A cartoon used to be photographed one frame at a time: the painted background at the bottom, the
// drawings on clear sheets above it, a lamp from the side, and glass on top. This does the same, sixty times a second.

import { PEGS } from '../content/pegs.js';
import { at, cameraAt, castAt } from './tracks.js';
import { both, drawDie, showing, turned } from './die.js';

export const WIDE = 1536;
export const HIGH = 1024;

/** The light of each place: what falls on the drawings from one side, and what they lose on the other. */
export const PLACES = {
  gate: { light: '255 190 110', shade: '40 30 90', from: 1, lamps: [[508, 440, 210], [1136, 435, 210]], air: '190 190 255' },
  corridor: { light: '255 170 80', shade: '60 20 80', from: -1, lamps: [[588, 250, 230], [1463, 240, 260], [747, 485, 90], [1081, 510, 80], [922, 640, 130]], air: '255 200 140' },
  hall: { light: '255 185 110', shade: '45 35 100', from: 1, lamps: [[45, 590, 120], [428, 600, 130], [798, 610, 130], [1106, 635, 120], [1385, 330, 90], [1515, 300, 90]], air: '160 190 255' },
  chasm: { light: '255 185 110', shade: '30 45 90', from: 1, lamps: [[155, 425, 230], [1402, 425, 230]], air: '190 235 235' },
  well: { light: '255 185 110', shade: '25 55 90', from: -1, lamps: [], air: '180 240 245' },
  shaft: { light: '255 185 110', shade: '25 45 90', from: 1, lamps: [], air: '180 240 245' },
  attic: { light: '255 190 120', shade: '30 45 90', from: 1, lamps: [], air: '180 240 245' },
  sky: { light: '210 220 255', shade: '40 30 100', from: 1, lamps: [], air: '200 215 255' },
  pocket: { light: '255 255 255', shade: '40 20 80', from: -1, lamps: [], air: '220 230 255' },
  bricks: { light: '255 170 90', shade: '50 25 80', from: 1, lamps: [[117, 590, 260], [1427, 590, 260]], air: '255 170 90' },
  open: { light: '200 215 255', shade: '40 30 90', from: 1, lamps: [], air: '200 215 255' },
  vault: { light: '255 215 120', shade: '30 30 80', from: 1, lamps: [[1217, 470, 360], [150, 880, 260]], air: '255 220 140' },
  street: { light: '255 200 120', shade: '35 30 100', from: 1, lamps: [[397, 406, 190], [1261, 410, 190]], air: '200 200 255' },
  yard: { light: '255 200 120', shade: '40 25 90', from: 1, lamps: [[1300, 220, 260], [930, 470, 200]], air: '255 190 120' },
  home: { light: '255 210 130', shade: '70 30 30', from: 1, lamps: [[1390, 270, 300]], air: '255 220 170' },
  kitchen: { light: '255 210 130', shade: '70 30 40', from: 1, lamps: [[763, 180, 380]], air: '255 220 170' },
  table: { light: '255 200 120', shade: '60 30 20', from: -1, lamps: [[760, 90, 460]], air: '255 210 150' },
  nextwindow: { light: '150 190 255', shade: '20 30 70', from: 0, lamps: [], air: '190 210 255' },
  counter: { light: '255 210 130', shade: '70 30 40', from: -1, lamps: [[535, 190, 330]], air: '255 220 170' },
  sheet: { light: '255 200 120', shade: '60 30 20', from: -1, lamps: [], air: '255 210 150' },
  ramp: { light: '255 180 90', shade: '45 25 90', from: 1, lamps: [[180, 280, 200], [870, 325, 150], [1215, 370, 90]], air: '255 200 150' },
  sketch: { light: '255 240 210', shade: '90 80 120', from: 1, lamps: [], air: '170 160 160' },
  chapel: { light: '255 235 200', shade: '170 110 170', from: 1, lamps: [], air: '255 225 150' },
  room: { light: '255 205 120', shade: '20 30 80', from: 1, lamps: [], air: '190 205 255' },
  poster: { light: '255 255 255', shade: '40 20 80', from: -1, lamps: [[190, 540, 260]], air: '200 190 255' },
}; // prettier-ignore

/** Where each sign stands, and which way its arrow points. */
const SIGN_AT = { left: [190, 512, Math.PI], right: [WIDE - 190, 512, 0], up: [WIDE / 2, 170, -Math.PI / 2], down: [400, HIGH - 220, Math.PI / 2], act: [WIDE / 2, HIGH - 200, 0] }; // prettier-ignore

/** What the game master's maps are drawn on. */
const PAPER = '#f5ead7';
const SQUARE = 32.1;

const MOTES = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 397) % WIDE,
  y: (i * 211) % HIGH,
  r: 1.2 + ((i * 7) % 5) * 0.6,
  way: i * 1.7,
}));

function canvasOf(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.width = WIDE;
    canvas.height = HIGH;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.pictures = new Map();
    this.files = new Map(); // as they came
    this.wanted = new Set();
    this.line = Promise.resolve(); // the pictures that wait to be unpacked, one behind the other
    this.hurry = true; // nobody is watching a film yet, so it doesn't matter if it stutters
    this.lit = new Map(); // drawings as they look in the light of a place
    this.roll = turned([1, 0, 0], 0.4);
    this.rolledTo = 0;
    this.stoppedAt = 0;
    this.still = false; // for less motion: the camera doesn't shake, and the air stands still
  }

  /** Fetches a picture. It's kept as the small file that it came in, and unpacked if it's wanted now. */
  async load(name) {
    if (!this.files.has(name)) {
      const file = new Image(); // not fetch(): this page isn't allowed to connect to anything, and that's how we want it
      await new Promise((resolve, reject) => {
        file.onload = resolve;
        file.onerror = () => reject(new Error(`No picture: ${name}`));
        file.src = `content/art/${name}.webp`;
      });
      this.files.set(name, file);
    }
    await this.#soon(name);
  }

  /**
   * These pictures are needed now or soon, and no others. The whole film is 20 MB of files, but unpacked, ready to be
   * drawn without a stutter, it's more than 600 MB, and a phone would close the page.
   */
  want(names) {
    this.wanted = new Set(names);
    for (const [name, picture] of this.pictures)
      if (!this.wanted.has(name)) {
        picture.close();
        this.pictures.delete(name);
      }
    return Promise.all(names.map((name) => this.#soon(name)));
  }

  /**
   * Unpacking twenty pictures at once stops the film for a fifth of a second, and everybody sees it. So they stand in
   * line, and while the film runs there's one for each frame.
   */
  #soon(name) {
    this.line = this.line.then(async () => {
      if ((await this.#unpack(name)) && !this.hurry)
        await new Promise((resolve) => setTimeout(resolve, 16));
    });
    return this.line;
  }

  /** Says whether there was anything to do. */
  async #unpack(name) {
    if (!this.wanted.has(name) || !this.files.has(name) || this.pictures.has(name)) return false;
    const file = this.files.get(name);
    await file.decode().catch(() => {}); // the browser does this part on the side
    const picture = await createImageBitmap(file);
    if (this.wanted.has(name) && !this.pictures.has(name)) this.pictures.set(name, picture);
    else picture.close(); // the film has moved on
    return true;
  }

  /** A drawing under a place's lamp: warm on the side it comes from, and in shadow on the other. */
  #litDrawing(name, place) {
    const key = `${place}/${name}`;
    if (this.lit.has(key)) return this.lit.get(key);
    const picture = this.pictures.get(name);
    const light = PLACES[place];
    if (!picture || !light) return picture;
    const [canvas, ctx] = canvasOf(picture.width, picture.height);
    ctx.drawImage(picture, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    const across = light.from > 0 ? [picture.width, 0] : [0, picture.width];
    const wash = ctx.createLinearGradient(across[0], 0, across[1], picture.height * 0.4);
    wash.addColorStop(0, `rgb(${light.light} / 0.26)`);
    wash.addColorStop(0.45, `rgb(${light.shade} / 0.06)`);
    wash.addColorStop(1, `rgb(${light.shade} / 0.42)`);
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, picture.width, picture.height);
    this.lit.set(key, canvas);
    return canvas;
  }

  /** A new scene: what was lit for the last one is let go. */
  forget() {
    this.lit.clear();
  }

  /** One frame. `now` is the clock on the wall, for what moves by itself: flames, dust. */
  draw(beat, t, now) {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#050308';
    ctx.fillRect(0, 0, WIDE, HIGH);
    const place = PLACES[beat.place];
    if (!place) return;

    const camera = cameraAt(beat, t);
    const shake = this.still ? 0 : at(beat.shake, t);
    // The camera never looks past the edge of the painting.
    const half = [WIDE / 2 / camera.zoom, HIGH / 2 / camera.zoom];
    const x = Math.min(WIDE - half[0], Math.max(half[0], camera.x)) + Math.sin(now * 41) * shake;
    const y = Math.min(HIGH - half[1], Math.max(half[1], camera.y)) + Math.cos(now * 37) * shake;
    const zoom = camera.zoom * (1 + shake / 400);
    ctx.setTransform(zoom, 0, 0, zoom, WIDE / 2 - x * zoom, HIGH / 2 - y * zoom);
    const lamps = this.#painting(beat, place, t);

    if (beat.sky) this.#sky(this.still ? 0 : now);
    for (const patch of beat.blank ?? [])
      this.#blank(at(patch.from, t), at(patch.to, t), at(beat.pan, t));
    const cast = castAt(beat, t);
    const stopped = at(beat.stopped, t);
    // When time has stopped, only whoever is `awake` still has his colors.
    for (const one of cast) if (!stopped || !one.awake) this.#put(one, beat.place);
    if (stopped) {
      this.#gray(stopped);
      for (const one of cast) if (one.awake) this.#put(one, beat.place);
    }
    this.#lamps(place, lamps, stopped ? this.stoppedAt : (this.stoppedAt = now));
    this.#air(place, stopped ? this.stoppedAt : now);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (beat.roll && at(beat.roll, t) > 0) this.verdict(1, at(beat.roll, t), now);
    const fade = at(beat.fade, t);
    if (fade > 0) {
      ctx.fillStyle = `rgb(5 3 8 / ${fade})`;
      ctx.fillRect(0, 0, WIDE, HIGH);
    }
  }

  /**
   * The place, and where its lamps are. A street that goes by is one painting, then the same one turned over, and so
   * on: at each seam a house meets its own mirror image, so the edges always fit.
   */
  #painting(beat, place, t) {
    const { ctx } = this;
    const picture = this.pictures.get(beat.place);
    if (beat.climb !== undefined) {
      // A tower goes by from top to bottom, and its painting follows itself without a seam.
      const gone = at(beat.climb, t) % picture.height;
      const tops = [gone - picture.height, gone].map(Math.round);
      for (const top of tops) ctx.drawImage(picture, 0, top);
      return tops.flatMap((top) => place.lamps.map(([x, y, r]) => [x, y + top, r]));
    }
    if (beat.pan === undefined) {
      ctx.drawImage(picture, 0, 0);
      return place.lamps;
    }
    const gone = at(beat.pan, t);
    const first = Math.floor(gone / WIDE);
    const lamps = [];
    for (const nth of [first, first + 1]) {
      const left = Math.round(nth * WIDE - gone);
      ctx.save();
      ctx.translate(nth % 2 ? left + WIDE : left, 0);
      ctx.scale(nth % 2 ? -1 : 1, 1);
      ctx.drawImage(picture, 0, 0);
      ctx.restore();
      for (const [x, y, r] of place.lamps) lamps.push([left + (nth % 2 ? WIDE - x : x), y, r]);
    }
    return lamps;
  }

  #put(one, place) {
    if (one.lies) this.#lying(one);
    else if (one.die) this.#die(one);
    else if (one.rope) this.#rope(one);
    else this.#actor(one, place);
  }

  /** Takes the color out of everything drawn so far, and leaves its light and dark as they were. */
  #gray(strength) {
    const { ctx } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = `rgb(128 128 128 / ${strength * 0.9})`;
    ctx.fillRect(0, 0, WIDE, HIGH);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgb(120 140 200 / ${strength * 0.12})`;
    ctx.fillRect(0, 0, WIDE, HIGH);
    ctx.restore();
  }

  /** Where somebody has been with an eraser: bare graph paper, from one x to another, with a smudge along the edges. */
  #blank(from, to, gone) {
    if (to <= from) return;
    const { ctx } = this;
    const edge = (x, side) =>
      Array.from({ length: 18 }, (_, i) => [
        x + side * (Math.sin(i * 2.4) * 16 + Math.sin(i * 5.1) * 8),
        (HIGH * i) / 17,
      ]);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of [...edge(from, 1), ...edge(to, 1).reverse()]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.lineJoin = 'round';
    for (const [width, strength] of [[70, 0.05], [44, 0.06], [20, 0.07]]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = `rgb(90 88 96 / ${strength})`;
      ctx.stroke();
    } // prettier-ignore
    ctx.clip();
    ctx.fillStyle = PAPER;
    ctx.fillRect(from - 40, 0, to - from + 80, HIGH);
    ctx.fillStyle = 'rgb(120 165 205 / 0.34)';
    for (let x = 28 - (gone % SQUARE); x < WIDE + 80; x += SQUARE) ctx.fillRect(x, 0, 1.6, HIGH);
    for (let y = 0; y < HIGH; y += SQUARE) ctx.fillRect(from - 40, y, to - from + 80, 1.6);
    ctx.restore();
  }

  #rope({ x, top, y }) {
    const { ctx } = this;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [width, color] of [[24, '#2a1512'], [16, '#d9a860']]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, y);
      ctx.stroke();
    } // prettier-ignore
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#8a5a2c';
    ctx.beginPath();
    for (let at = top + 8; at < y - 8; at += 22) {
      ctx.moveTo(x - 7, at + 9);
      ctx.lineTo(x + 7, at - 5);
    }
    ctx.stroke();
    ctx.restore();
  }

  #shadow(x, y, width, strength = 0.42) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, width * 0.17);
    const dark = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    dark.addColorStop(0, `rgb(12 5 25 / ${strength})`);
    dark.addColorStop(0.6, `rgb(12 5 25 / ${strength * 0.6})`);
    dark.addColorStop(1, 'rgb(12 5 25 / 0)');
    ctx.fillStyle = dark;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  #actor(one, place) {
    const { ctx } = this;
    const name = `${one.sheet}-${one.number}`;
    // What shines by itself has no dark side.
    const picture = one.bright ? this.pictures.get(name) : this.#litDrawing(name, place);
    if (!picture) return;
    const [left, top, width, height] = PEGS[one.sheet][one.number];
    if (one.floor !== null) {
      const above = Math.max(0, one.floor - one.y) / 300; // the higher up, the smaller and the fainter
      this.#shadow(
        one.x,
        one.floor,
        width * one.sx * 0.46 * Math.max(0.4, 1 - above),
        0.45 * Math.max(0.3, 1 - above),
      );
    }
    ctx.save();
    if (one.within) {
      ctx.beginPath();
      const shapes = Array.isArray(one.within[0][0]) ? one.within : [one.within];
      for (const [first, ...rest] of shapes) {
        ctx.moveTo(...first);
        for (const point of rest) ctx.lineTo(...point);
        ctx.closePath();
      }
      ctx.clip();
    }
    if (one.glow > 0) {
      const y = one.y + (top + height / 2) * one.sy;
      this.#shine(one.x, y, one.glow, '255 225 140', 0.55);
    }
    if (one.bright) this.#shine(one.x, one.y - 40, one.bright, '255 215 120', 0.6);
    ctx.globalAlpha = one.fade;
    ctx.translate(one.x, one.y);
    ctx.rotate(one.turn);
    ctx.scale(one.sx, one.sy);
    ctx.drawImage(picture, left, top);
    ctx.restore();
  }

  /** The die rolls as far as it has come: it turns once for every three widths and a bit, like anything round. */
  #die({ x, y, r, rolled }) {
    const { ctx } = this;
    const gone = rolled - this.rolledTo;
    if (gone < 0 || gone > 200) this.roll = turned([1, 0.2, 0], 0.4);
    // In perspective, near means fast; and it must be seen to roll even while it's far away.
    else
      this.roll = both(
        turned([-1, 0.12, 0.05], gone * 0.085 * Math.min(1, 240 / r + 0.25)),
        this.roll,
      );
    this.rolledTo = rolled;
    if (y - r > HIGH) return;
    this.#shadow(x, y + r * 0.97, r * 1.15, 0.7);
    drawDie(ctx, x, y, r, this.roll);
    // The torches down the hall are behind it, so our side of it is the dark side.
    const dark = ctx.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.2, x, y, r * 1.05);
    dark.addColorStop(0, 'rgb(255 170 80 / 0.10)');
    dark.addColorStop(0.55, 'rgb(40 10 60 / 0.12)');
    dark.addColorStop(1, 'rgb(30 5 50 / 0.5)');
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.02, 0, 7);
    ctx.fill();
  }

  #shine(x, y, r, color, strength) {
    const { ctx } = this;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgb(${color} / ${strength})`);
    glow.addColorStop(0.35, `rgb(${color} / ${strength * 0.35})`);
    glow.addColorStop(1, `rgb(${color} / 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }

  /** Flames breathe: a slow sum of waves, a tenth brighter or darker, which is far from a flash. */
  #lamps(place, lamps, now) {
    lamps.forEach(([x, y, r], i) => {
      const breath = this.still
        ? 1
        : 1 + 0.1 * Math.sin(now * 2.3 + i * 2) + 0.05 * Math.sin(now * 5.1 + i);
      this.#shine(x, y, r * breath, place.light, 0.2 * breath);
    });
  }

  #air(place, now) {
    const { ctx } = this;
    const time = this.still ? 0 : now;
    ctx.fillStyle = `rgb(${place.air} / 0.35)`;
    for (const mote of MOTES) {
      const x = (mote.x + time * 9 + Math.sin(time * 0.4 + mote.way) * 30) % WIDE;
      const y =
        (mote.y + HIGH * 4 - ((time * 6) % (HIGH * 3)) + Math.cos(time * 0.3 + mote.way) * 20) %
        HIGH;
      ctx.beginPath();
      ctx.arc(x, y, mote.r, 0, 7);
      ctx.fill();
    }
  }

  /** The die on a table, after it has rolled. We look down on it, so the side that counts is on top, and leans back. */
  #lying({ x, y, r, lies }) {
    this.#shadow(x, y + r * 0.8, r * 1.1, 0.5);
    drawDie(this.ctx, x, y, r, both(turned([1, 0, 0], 0.76), showing(lies)));
  }

  /** The die that decides, large, in front of everything. `k` goes from 0 to 1 while it tumbles. */
  verdict(number, k, now) {
    const { ctx } = this;
    ctx.fillStyle = `rgb(5 3 8 / ${0.55 * Math.min(1, k * 3)})`;
    ctx.fillRect(0, 0, WIDE, HIGH);
    const left = (1 - k) ** 2;
    const lies = both(turned([1, 0.6, 0.2], this.still ? 0 : left * 14), showing(number));
    const y = 400 - (this.still ? 0 : Math.abs(Math.sin(left * 9)) * 260 * left);
    this.#shadow(WIDE / 2, 400 + 230, 230, 0.6);
    drawDie(ctx, WIDE / 2 + (this.still ? 0 : left * 700), y, 215, lies);
    if (k >= 1)
      this.#shine(
        WIDE / 2,
        400,
        330 + (this.still ? 0 : Math.sin(now * 2) * 12),
        number === 1 ? '255 80 40' : '255 220 120',
        0.25,
      );
  }

  /** The sign that says what to do: a gold arrow (or a hand's work) on the side to go to, with the time left around it. */
  sign(move, word, left, now) {
    const { ctx } = this;
    const [x, y, turn] = SIGN_AT[move];
    const beat = this.still ? 1 : 1 + 0.05 * Math.sin(now * 6);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(beat, beat);
    this.#shine(0, 0, 230, '255 200 90', 0.35);
    ctx.fillStyle = 'rgb(20 8 30 / 0.86)';
    ctx.beginPath();
    ctx.arc(0, 0, 104, 0, 7);
    ctx.fill();
    ctx.lineWidth = 16;
    ctx.strokeStyle = 'rgb(255 255 255 / 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = '#ffd45c';
    ctx.beginPath();
    ctx.arc(0, 0, 112, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
    ctx.stroke();
    ctx.save();
    ctx.rotate(turn);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#6d0f12';
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath();
    if (move === 'act')
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 34 : 66;
        ctx.lineTo(Math.cos((i * Math.PI) / 8) * r, Math.sin((i * Math.PI) / 8) * r);
      }
    else
      for (const [ax, ay] of [
        [-58, -22],
        [4, -22],
        [4, -58],
        [66, 0],
        [4, 58],
        [4, 22],
        [-58, 22],
      ])
        ctx.lineTo(ax, ay);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
    ctx.font = '46px "Bowlby One"';
    ctx.textAlign = 'center';
    ctx.lineWidth = 12;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a0820';
    ctx.fillStyle = '#fff3d0';
    ctx.strokeText(word, 0, 172);
    ctx.fillText(word, 0, 172);
    ctx.restore();
  }

  /** Whether a place on the page is on the sign, or on the word under it. */
  onSign(move, clientX, clientY) {
    const box = this.canvas.getBoundingClientRect();
    const x = ((clientX - box.left) * WIDE) / box.width - SIGN_AT[move][0];
    const y = ((clientY - box.top) * HIGH) / box.height - SIGN_AT[move][1];
    return Math.hypot(x, y) < 135 || (Math.abs(x) < 190 && y > 0 && y < 200);
  }

  /** Two banks of clouds, the far one slower, blow across the moon the way his cloak does. Then what stands before them. */
  #sky(now) {
    const { ctx } = this;
    for (const [name, speed, strength] of [
      ['poster-wisps', 9, 0.7],
      ['poster-clouds', 22, 0.9],
    ]) {
      const picture = this.pictures.get(name);
      if (!picture) continue;
      const x = (now * speed) % WIDE;
      ctx.globalAlpha = strength;
      ctx.drawImage(picture, x, 0);
      ctx.drawImage(picture, x - WIDE, 0);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(this.pictures.get('poster-front'), 0, 0);
  }

  /** The front of the film: the poster, with the title let down onto it. */
  title(now, since) {
    this.draw({ place: 'poster', cast: [], sky: true }, 0, now);
    const { ctx } = this;
    const k = this.still ? 1 : Math.min(1, since / 0.9);
    const bounce = 1 - Math.cos(k * 7) * (1 - k) ** 2;
    const [left, top] = PEGS.title[0];
    ctx.save();
    ctx.translate(480, 78 + 700 * 0.47 * bounce);
    ctx.scale(0.47, 0.47);
    ctx.drawImage(this.pictures.get('title-0'), left, top + 250);
    ctx.restore();
    // Whose adventure it is. It arrives when the title has landed.
    ctx.globalAlpha = this.still ? 1 : Math.min(1, Math.max(0, (since - 0.9) / 0.5));
    ctx.font = '34px "Bowlby One"';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#3a0a22';
    ctx.fillStyle = '#fff3d0';
    ctx.strokeText('A Humans & Tax Evasion Adventure', 480, 74);
    ctx.fillText('A Humans & Tax Evasion Adventure', 480, 74);
    ctx.globalAlpha = 1;
  }
}
