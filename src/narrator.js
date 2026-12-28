// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The narrators. One tells the story: he reads out the words on the picture, and takes them very seriously. The other
// one minds the rules, and reads the cards after a mistake. They have known each other for a long time, and it shows.
// (A narrator was Jaki's idea. The second one, and that they argue, was the author's.)
//
// The lines are the only recordings in the game: one small file for each, in content/voice/, made by tools/speak.py.
// One player reads them all, one after another. A phone only lets a page play what a finger has started, but once a
// player has been started, it may go on to other files.

import { CAPTIONS } from '../content/captions.js';

const PATIENCE = 1.6; // seconds that a line may wait for the one before it, in a hurry
const BREATH = 0.9; // seconds between two lines, when there's no hurry
const STUCK = 3; // seconds without a sound, in the middle of a line, before the film goes on without him

const file = (name) => `content/voice/${name}.mp3`;

export class Narrator {
  constructor(settings, sound) {
    this.settings = settings; // { narrator }, from 0 to 1
    this.sound = sound;
    this.ready = new Map();
  }

  /** Fetches the lines of a scene, so that he's never late. */
  prepare(scene) {
    if (!scene || !this.settings.narrator) return;
    for (const beat of [scene.before, ...Object.values(scene.beats)]) {
      const names = (beat?.tells ?? []).map(([, name]) => name).filter((name) => CAPTIONS[name]);
      for (const card of [beat?.fails, beat?.says]) if (card) names.push(`card-${card}`);
      for (const name of names)
        if (!this.ready.has(name)) {
          const line = new Audio();
          line.preload = 'auto';
          line.src = file(name);
          this.ready.set(name, line);
        }
    }
  }

  /** Has to be called from a click or a key, the first time. Goes on with a line that was interrupted. */
  wake() {
    if (!this.player) {
      this.player = new Audio(file('nothing')); // a moment of silence, to be allowed to speak later
      this.sound.lead(this.player);
      this.player.addEventListener('ended', () => {
        const next = this.next;
        this.next = null;
        this.quiet = performance.now();
        if (next) this.#begin(next);
        else this.sound.lower(false);
      });
      this.player.addEventListener('error', () => this.player.error && this.#giveUp());
      this.player.play().catch(() => {});
    } else if (this.halfway) this.player.play().catch(() => {});
    this.halfway = false;
    this.moved = performance.now();
  }

  /** Whoever presses early is ahead of him. He may finish his sentence, if there isn't much left of it. */
  say(name) {
    if (!this.player || !this.settings.narrator) return;
    const { paused, ended, duration, currentTime } = this.player;
    if (!paused && !ended && duration - currentTime < PATIENCE) this.next = name;
    else this.#begin(name);
  }

  #begin(name) {
    this.halfway = false;
    this.next = null;
    this.talking = true;
    this.at = 0;
    this.moved = performance.now();
    this.player.src = file(name);
    this.sound.lower(true);
    this.player.play().catch(() => {
      if (!this.halfway && this.player.paused) this.talking = false;
      this.sound.lower(false);
    });
  }

  /**
   * Still talking. The film waits for him, so this has to be true only while it is: a recording that never arrives
   * doesn't end either, and its player says that it's playing. That once stopped the film forever.
   */
  get busy() {
    const { player } = this;
    if (!player || !this.talking || player.ended) return false;
    if (this.halfway) return true;
    if (player.paused) return false;
    if (player.currentTime !== this.at) {
      this.at = player.currentTime;
      this.moved = performance.now();
    } else if (performance.now() - this.moved > STUCK * 1000) this.#giveUp();
    return this.talking;
  }

  /** The line can't be had. The film goes on without it. */
  #giveUp() {
    if (!this.talking) return;
    this.hush();
    this.quiet = performance.now();
  }

  /** How many seconds a line takes to say. Before its recording is here, that's a guess. */
  #length(name) {
    return this.ready.get(name)?.duration || CAPTIONS[name].length / 14;
  }

  /** The seconds until he has finished, with a breath, and with another line if one is waiting. */
  busyFor(queued) {
    const { player } = this;
    let left = 0;
    if (this.busy) left = (player.duration || 3) - player.currentTime + BREATH;
    else left = BREATH - (performance.now() - (this.quiet ?? -1e6)) / 1000;
    return Math.max(0, left) + (queued ? this.#length(queued) + BREATH : 0);
  }

  /** He has finished, and has taken a breath. */
  get rested() {
    return !this.busy && performance.now() - (this.quiet ?? 0) > BREATH * 1000;
  }

  hold() {
    if (!this.player || this.player.paused) return; // held twice, or done
    this.halfway = true;
    this.player.pause();
  }

  hush() {
    this.halfway = false;
    this.next = null;
    this.talking = false;
    this.player?.pause();
    this.sound.lower(false);
  }
}
