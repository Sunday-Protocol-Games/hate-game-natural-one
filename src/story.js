// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The projectionist: which beat is on, how far along it is, and whether the player has done what was asked.
//
// It draws nothing and makes no sound. It hands out what happened as a list of plain events, and page.js passes
// them on to whoever deals with them.

import { SCENES } from '../content/scenes.js';

/** How many seconds there are to answer. `Infinity` waits for as long as it takes. */
export const PACES = { plenty: 3.2, forever: Infinity, brisk: 1.3 };
const AFTER_A_MISTAKE = 0.6; // what each failure in a row at the same spot adds, in seconds

const SLOWEST = 0.7; // of its speed: how far the film may slow down for whoever is speaking
const EASE = 4; // how quickly it changes its speed, per second
const LINGER = 1.7; // above 1, the film is still quick when the sign comes up, and slows down after that

export class Story {
  constructor(settings) {
    this.settings = settings; // { pace, alone }
    this.isClumsy = false; // whether everything goes wrong once, for whoever wants to see how
    this.busyFor = () => 0; // how many seconds the narrator still needs before he can begin another line
    this.isLine = () => false; // whether he reads these words
    this.speed = 1; // of the film
    this.state = 'idle'; // idle, film, card, over
    this.failures = 0;
    this.deaths = 0;
  }

  /** From the start, or from a scene. */
  begin(scene = 0) {
    this.scene = scene;
    this.failures = this.deaths = 0;
    this.botched = new Set();
    return this.#arrive(scene);
  }

  #show(beat, id) {
    this.state = 'film';
    this.beat = beat;
    this.id = id;
    this.t = 0;
    this.told = -1;
    this.waited = 0; // real seconds that the cue has been open
    this.answered = false;
    return [{ is: 'beat', id, beat }];
  }

  #card(words, then, fails = false) {
    this.state = 'card';
    this.shown = 0;
    this.afterwards = then;
    return [{ is: 'card', words, fails }];
  }

  /** A scene begins with its card. Some have a moment of film even before that, and some need no card. */
  #arrive(scene) {
    this.scene = scene;
    const { before, card } = SCENES[scene];
    if (before) return this.#show(before, 'before');
    return card ? this.#card(card, () => this.#enter(scene)) : this.#enter(scene);
  }

  #enter(scene, id = SCENES[scene].first) {
    this.scene = scene;
    return [{ is: 'scene', scene }, ...this.#show(SCENES[scene].beats[id], id)];
  }

  get cueOpen() {
    const cue = this.state === 'film' && this.beat.cue;
    return Boolean(cue) && !this.answered && this.t >= cue.from;
  }

  get window() {
    return PACES[this.settings.pace] + this.failures * AFTER_A_MISTAKE;
  }

  /** What's left of the time to answer, from 1 to 0. */
  get left() {
    return this.window === Infinity ? 1 : Math.max(0, 1 - this.waited / this.window);
  }

  /** Lets `dt` real seconds go by. */
  step(dt) {
    if (this.state === 'card') {
      this.shown += dt;
      return [];
    }
    if (this.state !== 'film') return [];
    const events = [];
    const { cue } = this.beat;
    const was = this.cueOpen;
    if (was) {
      this.waited += dt;
      // While we wait for an answer, the film creeps from the cue's beginning to its end, and never past it.
      const share =
        this.window === Infinity
          ? 1 - Math.exp(-this.waited / 2)
          : 1 - (1 - Math.min(1, this.waited / this.window)) ** LINGER;
      this.t = cue.from + (cue.to - cue.from) * share;
      if (this.settings.alone && this.waited > 0.7) return this.press(cue.move);
      if (this.waited >= this.window) return this.#lose();
    } else {
      this.speed += (this.#pace() - this.speed) * Math.min(1, dt * EASE);
      this.t += dt * this.speed;
      if (cue && !this.answered && this.t >= cue.from) this.t = cue.from;
    }
    for (const [kind, list] of [
      ['sound', this.beat.sounds],
      ['face', this.beat.faces],
      ['tell', this.beat.tells],
    ])
      for (const one of list ?? [])
        if (one[0] > this.told && one[0] <= this.t)
          events.push({ is: kind, what: one[1], for: one[2] });
    this.told = this.t;
    if (!was && this.cueOpen) events.push({ is: 'cue', move: cue.move, id: this.id });
    if (this.t >= this.beat.for) events.push(...this.#end());
    return events;
  }

  /**
   * How fast the film should go, so that the narrator is done when his next line is due. It used to stop and wait for
   * him, and every stop showed: a drawing that stands still is only a drawing. Now it knows beforehand how long he
   * needs, and goes a little slower all the way.
   */
  #pace() {
    const busy = this.busyFor(this.beat);
    return busy <= 0 ? 1 : Math.min(1, Math.max(SLOWEST, this.#untilNextLine() / busy));
  }

  /** Seconds of film until he has to begin the next line, or until there's a sign to be read, or a card. */
  #untilNextLine() {
    const { beats } = SCENES[this.scene];
    let { beat, t } = this;
    let gone = -t;
    for (let i = 0; i < 4 && beat; i++) {
      const line = beat.tells?.find(([from, what]) => from > t && this.isLine(what));
      if (beat.cue && !(line?.[0] < beat.cue.from)) return Math.max(0, gone + beat.cue.from);
      if (line) return gone + line[0];
      gone += beat.for;
      if (beat.fails || beat.says) break;
      beat = beats[beat.then];
      t = -1;
    }
    return Math.max(0, gone);
  }

  #end() {
    const { beat } = this;
    const { before, card } = SCENES[this.scene];
    if (beat === before) return this.#card(card, () => this.#enter(this.scene));
    if (beat.fails)
      return this.#card(
        beat.fails,
        () => this.#show(SCENES[this.scene].beats[beat.again], beat.again),
        true,
      );
    // Now and then somebody writes a card in the middle of things.
    return beat.says ? this.#card(beat.says, () => this.#next(beat)) : this.#next(beat);
  }

  #next(beat) {
    if (beat.then) return this.#show(SCENES[this.scene].beats[beat.then], beat.then);
    const next = this.scene + 1;
    if (next === SCENES.length) {
      this.state = 'over';
      return [{ is: 'over', deaths: this.deaths }];
    }
    return [{ is: 'reached', scene: next }, ...this.#arrive(next)];
  }

  #lose() {
    this.failures++;
    this.deaths++;
    return [
      { is: 'lost' },
      ...this.#show(SCENES[this.scene].beats[this.beat.lose], this.beat.lose),
    ];
  }

  /** The player does something: 'left', 'right', 'up', 'down' or 'act'. */
  press(move) {
    if (!this.cueOpen) return [];
    // A wrong answer only counts for those who asked for it to be hard. For the rest it's a slip of the thumb.
    if (move !== this.beat.cue.move)
      return this.settings.pace === 'brisk' ? this.#lose() : [{ is: 'slip' }];
    if (this.isClumsy && !this.botched.has(this.beat)) {
      this.botched.add(this.beat);
      return this.#lose();
    }
    this.answered = true;
    this.failures = 0;
    return [
      { is: 'right', move },
      ...this.#show(SCENES[this.scene].beats[this.beat.then], this.beat.then),
    ];
  }

  /** Turns the card over. */
  goOn() {
    return this.state === 'card' ? this.afterwards() : [];
  }

  /** Straight on past a beat in which nothing is asked, unless it's one that has to be seen. */
  skip() {
    if (this.state !== 'film' || this.beat.cue || this.beat.held) return [];
    this.t = this.beat.for;
    return this.#end();
  }
}
