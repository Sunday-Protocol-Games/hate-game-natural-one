// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The orchestra. Each tune is a recording (content/music/, made by tools/orchestra.py), and goes round and round.
//
// A recording that starts again by itself leaves a small hole. So each of ours is longer than its tune, because the last
// notes ring on, and another player starts the next round while they do. That takes several players, who have to be
// allowed to play by a click or a key: `wake()`.

import { LENGTHS } from '../content/orchestra.js';

const file = (name) => `content/music/${name}.mp3`;
const FADE = 0.35; // seconds

export class Music {
  constructor(context, out) {
    this.context = context;
    this.players = Array.from({ length: 4 }, () => {
      const player = new Audio('content/voice/nothing.mp3');
      const gain = context.createGain();
      context.createMediaElementSource(player).connect(gain).connect(out);
      player.play().catch(() => {});
      return { player, gain };
    });
    this.tune = null;
  }

  /** Changes the tune; `null` stops it. The old one fades out, quickly or at once. */
  change(name, fade = FADE) {
    clearTimeout(this.again);
    this.tune = name;
    this.#fade(fade);
    if (name) this.#round(name);
  }

  /** Something that is played once, instead of the tune. */
  once(name) {
    this.change(null, 0.03);
    this.#start(name);
  }

  hold() {
    clearTimeout(this.again);
    this.held = this.players.filter(({ player }) => !player.paused && !player.ended);
    for (const { player } of this.held) player.pause();
  }

  wake() {
    for (const { player } of this.held ?? []) player.play().catch(() => {});
    if (this.held && this.tune) this.#follow(this.tune);
    this.held = null;
  }

  #round(name) {
    this.current = this.#start(name);
    this.#follow(name);
  }

  /** Starts the next round when this one is over. A timer is a little late by itself, so it looks at the player's clock. */
  #follow(name) {
    const { player } = this.current;
    const left = LENGTHS[name] - player.currentTime;
    this.again = setTimeout(
      () => (left < 0.3 ? this.#round(name) : this.#follow(name)),
      Math.max(0, left < 0.3 ? left : Math.min(left - 0.2, 5)) * 1000,
    );
  }

  /** The player who has been at it the longest is the one who's free. */
  #start(name) {
    const next = this.players.shift();
    this.players.push(next);
    const { player, gain } = next;
    gain.gain.cancelScheduledValues(0);
    gain.gain.value = 1;
    player.src = file(name);
    player.play().catch(() => {});
    return next;
  }

  #fade(seconds) {
    const now = this.context.currentTime;
    for (const each of this.players) {
      const { player, gain } = each;
      if (player.paused) continue;
      gain.gain.setTargetAtTime(0, now, seconds / 3);
      const { src } = player;
      setTimeout(
        () => player.src === src && gain.gain.value < 0.02 && player.pause(),
        seconds * 2000,
      );
    }
  }
}
