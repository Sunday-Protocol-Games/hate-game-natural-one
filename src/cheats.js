// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The codes. They're moves, made on the title screen, so that a phone and a keyboard have the same ones. This is the
// only file that knows them, apart from docs/WALKTHROUGH.txt, and a test sees to it that the two agree.
//
// Doing one again turns it off. None of them is kept: whoever closes the page is honest again.

export const CHEATS = {
  chapters: {
    code: ['right', 'up', 'left', 'down', 'right', 'up'],
    on: 'The game master has left the notes open.',
  },
  clumsy: {
    code: ['down', 'down', 'up', 'down', 'down', 'up'],
    on: 'Butterfingers. Everything will go wrong once.',
    off: 'Your fingers have been wiped.',
  },
  old: {
    code: ['left', 'right', 'left', 'right', 'left', 'right'],
    on: 'Somebody has moved the antenna.',
    off: 'The color is back.',
  },
  cat: {
    code: ['up', 'up', 'up', 'down'],
    on: 'The cat will be doing all the voices.',
    off: 'The cat has gone back to sleep.',
  },
};

const LONGEST = Math.max(...Object.values(CHEATS).map(({ code }) => code.length));

export class Codes {
  constructor() {
    this.on = new Set();
    this.moves = [];
  }

  /** One more move. Gives back which code that was the end of, if any. */
  take(move) {
    this.moves = [...this.moves, move].slice(-LONGEST);
    const found = Object.keys(CHEATS).find((name) => {
      const { code } = CHEATS[name];
      return code.join() === this.moves.slice(-code.length).join();
    });
    if (!found) return null;
    this.moves = [];
    // There's nothing to turn off about a list of chapters.
    if (!this.on.delete(found) && CHEATS[found].off) this.on.add(found);
    return found;
  }

  says(name) {
    const { on, off } = CHEATS[name];
    return !off || this.on.has(name) ? on : off;
  }
}
