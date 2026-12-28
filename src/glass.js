// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The front of the picture tube, and what can be seen in it. Glass reflects whoever is in front of it. That's all this
// file will say about it, and the game says nothing at all.

import { HIGH, WIDE } from './view.js';

export const FACES = {
  calm: 'watcher-0', blink: 'watcher-1', lean: 'watcher-2', wince: 'watcher-3', laugh: 'watcher-4', away: 'watcher-5', touched: 'watcher-6', chip: 'watcher-7',
  left: 'watcher-look-0', right: 'watcher-look-1', up: 'watcher-look-2', down: 'watcher-look-3', mortified: 'watcher-look-4', cheer: 'watcher-look-5', sip: 'watcher-look-6', impressed: 'watcher-look-7',
  end0: 'watcher-end-0', end1: 'watcher-end-1', end2: 'watcher-end-2', end3: 'watcher-pen-0', end4: 'watcher-pen-1', end5: 'watcher-pen-4', end6: 'watcher-pen-2', end7: 'watcher-pen-3',
  tap0: 'watcher-tap-0', tap1: 'watcher-tap-1', tap2: 'watcher-tap-2', tap3: 'watcher-tap-3', tap4: 'watcher-tap-4', tap5: 'watcher-tap-5',
}; // prettier-ignore

/** What somebody does who is only watching. The seconds are how long, and then it's back to calm. */
const IDLE = [['blink', 0.16], ['blink', 0.16], ['chip', 1.8], ['blink', 0.16], ['sip', 2.4], ['blink', 0.16], ['away', 1.6], ['blink', 0.16]]; // prettier-ignore
const FAINT = 0.3;
const CHANGE = 0.22; // seconds from one expression to the next

export class Glass {
  constructor(view) {
    this.view = view;
    this.now = this.before = 'calm';
    this.changed = -9;
    this.until = 0;
    this.nextIdle = 4;
    this.idle = 0;
    this.scan = this.#lines();
  }

  /** Makes the face in the glass do something for a while. */
  show(face, time, seconds = 1.5) {
    if (this.view.still && !/^(end|tap)/.test(face)) return; // for less motion it holds still, except where the story needs it
    this.#to(face, time);
    this.until = time + seconds;
  }

  #to(face, time) {
    if (face === this.now) return;
    this.before = this.now;
    this.now = face;
    this.changed = time;
  }

  /** `clear` is how plainly it's seen, from 0 to 1; without it, it's as faint as such things are. */
  draw(time, clear = FAINT) {
    if (time > this.until) {
      if (this.now !== 'calm') this.#to('calm', time);
      if (time > this.nextIdle && !this.view.still) {
        const [face, seconds] = IDLE[this.idle++ % IDLE.length];
        this.#to(face, time);
        this.until = time + seconds;
        this.nextIdle = time + seconds + 2.5 + (this.idle % 3);
      }
    }
    const { ctx } = this.view;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'screen'; // light on top of light, so it shows best where the picture is dark
    const k = Math.min(1, (time - this.changed) / CHANGE);
    const breath = this.view.still ? 0 : Math.sin(time * 1.3) * 5;
    const near = this.now === 'lean' ? k : this.before === 'lean' ? 1 - k : 0;
    const size = 900 + near * 90;
    for (const [face, strength] of [[this.before, 1 - k], [this.now, k]]) {
      const picture = this.view.pictures.get(FACES[face]);
      if (!picture || strength <= 0) continue;
      ctx.globalAlpha = clear * strength;
      ctx.drawImage(picture, WIDE / 2 - size / 2 + 40, 130 + breath - near * 30, size, size);
    } // prettier-ignore
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.scan, 0, 0);
  }

  /** The lines of the tube, its dark corners, and a window's light across the top: all of it stands still. */
  #lines() {
    const canvas = document.createElement('canvas');
    canvas.width = WIDE;
    canvas.height = HIGH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgb(0 0 0 / 0.10)';
    for (let y = 0; y < HIGH; y += 4) ctx.fillRect(0, y, WIDE, 1.5);
    const corners = ctx.createRadialGradient(
      WIDE / 2,
      HIGH / 2,
      HIGH * 0.52,
      WIDE / 2,
      HIGH / 2,
      HIGH * 0.95,
    );
    corners.addColorStop(0, 'rgb(4 2 10 / 0)');
    corners.addColorStop(1, 'rgb(4 2 10 / 0.72)');
    ctx.fillStyle = corners;
    ctx.fillRect(0, 0, WIDE, HIGH);
    const shine = ctx.createLinearGradient(0, 0, 420, 420);
    shine.addColorStop(0, 'rgb(255 255 255 / 0.13)');
    shine.addColorStop(0.5, 'rgb(255 255 255 / 0.03)');
    shine.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(760, 0);
    ctx.quadraticCurveTo(330, 130, 0, 560);
    ctx.fill();
    return canvas;
  }
}
