// Copyright 2027 Sunday Protocol Games

// The tunes. Each part is one bar after another, split by |, with the bar's notes spread evenly over it.
// A dot is a rest. x is a drum. The orchestra that plays them, and who
// plays what, are in tools/orchestra.py and art/score.toml. `on` only says what kind of instrument a part was written for.

export const TUNES = {
  // For the title, and for walking up to a castle as if one owned it.
  march: {
    bar: 2.0,
    parts: [
      {
        on: 'horn',
        notes:
          'D3 . . D3 F3 . A3 . | D4 . C4 . A3 . F3 . | G3 . . G3 Bb3 . D4 . | C#4 . A3 . E3 . . . | D3 . . D3 F3 . A3 . | D4 . E4 . F4 . . . | E4 . C#4 . A3 . C#4 . | D4 . . . D3 . . .',
      },
      {
        on: 'pluck',
        notes:
          'D2 . A2 . D2 . A2 . | D2 . A2 . D2 . A2 . | G2 . D3 . G2 . D3 . | A2 . E2 . A2 . E2 . | D2 . A2 . D2 . A2 . | Bb2 . F2 . Bb2 . F2 . | A2 . E2 . A2 . E2 . | D2 . A2 . D2 . . .',
      },
      { on: 'drum', notes: 'x . . . x . x . | x . . . x . . .' },
      { on: 'tick', notes: '. . x . . . x x | . . x . . . x .' },
    ],
  },
  // For a Friday, on the way to friends, with a pizza.
  friday: {
    bar: 1.7,
    parts: [
      { on: 'reed', notes: 'G4 . E4 G4 . A4 G4 . | E4 . C4 E4 . . . . | F4 . D4 F4 . G4 F4 . | D4 . . . B3 . D4 . | G4 . E4 G4 . A4 B4 . | C5 . A4 . F4 . A4 . | G4 . E4 . D4 . B3 . | C4 . . G3 C4 . . .' },
      { on: 'pluck', notes: 'C3 . G3 . E3 . G3 . | C3 . G3 . A2 . E3 . | D3 . A3 . F3 . A3 . | G2 . D3 . B2 . D3 . | C3 . G3 . E3 . G3 . | F2 . C3 . A2 . C3 . | G2 . D3 . G2 . D3 . | C3 . G2 . C3 . . .' },
      { on: 'tick', notes: '. . x . . . x . | . . x . . x x .' },
      { on: 'drum', notes: 'x . . . x . . .' },
    ],
  }, // prettier-ignore
  // For running.
  chase: {
    bar: 1.3,
    parts: [
      {
        on: 'string',
        notes:
          'E4 F4 E4 D#4 E4 B3 E4 G4 | F#4 G4 F#4 F4 F#4 C4 F#4 A4 | G4 A4 G4 F#4 G4 E4 B4 G4 | F#4 E4 D#4 C4 B3 C4 D#4 F#4 | E4 F4 E4 D#4 E4 B3 E4 G4 | A4 Bb4 A4 G#4 A4 E4 C5 A4 | B4 A4 G4 F#4 G4 F#4 E4 D#4 | E4 . B3 . E4 . . .',
      },
      {
        on: 'horn',
        notes:
          'E3 . . . . . G3 . | F#3 . . . . . . . | G3 . . . . . B3 . | B2 . . . D#3 . . . | E3 . . . . . G3 . | A3 . . . . . C4 . | B3 . . . B2 . . . | E3 . . . . . . .',
      },
      {
        on: 'pluck',
        notes:
          'E2 . B2 . E2 . B2 . | D#2 . A2 . D#2 . A2 . | E2 . B2 . E2 . B2 . | B1 . F#2 . B1 . F#2 . | E2 . B2 . E2 . B2 . | A2 . E2 . A2 . E2 . | B1 . F#2 . B1 . F#2 . | E2 . B2 . E2 . . .',
      },
      { on: 'drum', notes: 'x . . x . . x .' },
      { on: 'tick', notes: 'x . x . x . x x' },
    ],
  },
  // For walking on something that makes a noise. The rests are where the noise goes.
  eggshells: {
    bar: 2.2,
    parts: [
      { on: 'pluck', notes: 'A2 . . . E3 . . . | . . F3 . . . E3 . | D3 . . . A3 . . . | . . G#3 . . . . . | A2 . . . E3 . . . | . . F3 . . . A3 . | B3 . . . G#3 . E3 . | A2 . . . . . . .' },
      { on: 'reed', notes: '. . . . . . . . | . . . . C4 . B3 . | . . . . . . . . | . . . . D4 . C4 B3 | . . . . . . . . | . . . . C4 . D4 D#4 | E4 . . . . . . . | . . A4 . . . . .' },
      { on: 'tick', notes: 'x . . . . . . . | . . . . x . . .' },
    ],
  }, // prettier-ignore
  // For going up, quickly, on something that fizzes. Every bar begins a step higher than the last.
  fizzy: {
    bar: 1.4,
    parts: [
      { on: 'pluck', notes: 'C3 G3 E3 G3 C4 G3 E3 G3 | D3 A3 F3 A3 D4 A3 F3 A3 | E3 B3 G3 B3 E4 B3 G3 B3 | F3 C4 A3 C4 F4 C4 A3 C4 | G3 D4 B3 D4 G4 D4 B3 D4 | A3 E4 C4 E4 A4 E4 C4 E4 | B3 F4 D4 F4 B4 F4 D4 F4 | C4 G4 E4 G4 C5 . . .' },
      { on: 'reed', notes: 'E4 . . G4 . . E4 . | F4 . . A4 . . F4 . | G4 . . B4 . . G4 . | A4 . . C5 . . A4 . | B4 . . D5 . . B4 . | C5 . . E5 . . C5 . | D5 . F5 . D5 . B4 . | C5 . . . . . G4 .' },
      { on: 'drum', notes: 'x . . . x . . .' },
      { on: 'tick', notes: 'x x x x x x x x' },
    ],
  }, // prettier-ignore
  // A music box that somebody winds up too fast.
  toybox: {
    bar: 1.6,
    parts: [
      { on: 'pluck', notes: 'G4 E4 C5 E4 G4 E4 | A4 F4 C5 F4 A4 F4 | B4 G4 D5 G4 B4 G4 | C5 G4 E5 G4 C5 . | A4 F4 D5 F4 A4 F4 | G4 E4 C5 E4 G4 E4 | F4 D4 B4 D4 G4 B4 | C5 . G4 . C4 .' },
      { on: 'reed', notes: 'C3 . . G3 . . | F3 . . C3 . . | G3 . . D3 . . | C3 . . E3 . . | F3 . . D3 . . | C3 . . E3 . . | G3 . . G3 . . | C3 . . . . .' },
      { on: 'tick', notes: 'x . x x . x' },
    ],
  }, // prettier-ignore
  // For a trial that somebody else is asleep next to.
  solemn: {
    bar: 3.4,
    parts: [
      { on: 'drum', notes: 'x . . x . . x .' },
      { on: 'reed', notes: 'D3 . . . F3 . E3 . | D3 . . . A3 . G3 . | Bb3 . . . A3 . F3 . | E3 . . . . . . .' },
      { on: 'pluck', notes: '. . D4 . . . . . | . . F4 . . . . . | . . G4 . . . F4 . | . . C#4 . . . A3 .' },
    ],
  }, // prettier-ignore
  // For tiptoeing past a cat.
  tiptoe: {
    bar: 2.6,
    parts: [
      {
        on: 'pluck',
        notes:
          'C3 . Eb3 . G3 . F#3 . | . . G3 . Ab3 . G3 . | F3 . Ab3 . C4 . B3 . | . . C4 . . . . . | C3 . Eb3 . G3 . F#3 . | . . G3 . Eb4 . D4 . | C4 . B3 . Ab3 . G3 . | C3 . . . . . . .',
      },
      {
        on: 'reed',
        notes:
          '. . . . . . . . | . . . . . . C4 B3 | Bb3 . . . . . . . | . . . . G3 Ab3 A3 Bb3 | B3 . . . . . . . | . . . . . . . . | Eb4 . D4 . B3 . D4 . | C4 . . . . . . .',
      },
      { on: 'tick', notes: 'x . . . x . . . | x . . . x . x .' },
    ],
  },
  // For a kitchen, late, with friends.
  kitchen: {
    bar: 3.2,
    parts: [
      {
        on: 'reed',
        notes:
          'A3 . C4 . E4 . D4 C4 | B3 . . . G3 . . . | A3 . C4 . F4 . E4 C4 | D4 . . . . . . . | E4 . G4 . A4 . G4 E4 | F4 . E4 . D4 . C4 . | B3 . D4 . C4 . B3 . | C4 . . . . . . .',
      },
      {
        on: 'pluck',
        notes:
          'F2 C3 A3 C3 F2 C3 A3 C3 | G2 D3 B3 D3 G2 D3 B3 D3 | F2 C3 A3 C3 F2 C3 A3 C3 | G2 D3 B3 D3 G2 D3 B3 D3 | C3 G3 E4 G3 A2 E3 C4 E3 | F2 C3 A3 C3 F2 C3 A3 C3 | G2 D3 B3 D3 G2 D3 B3 D3 | C3 G3 E4 G3 C3 . . .',
      },
    ],
  },
  // Time stands still, except for one clock that hasn't noticed.
  clockwork: {
    bar: 2.4,
    parts: [
      { on: 'tick', notes: 'x . . . x . . .' },
      { on: 'pluck', notes: 'E4 . . . B3 . . . | . . C4 . . . . . | D4 . . . A3 . . . | . . B3 . . . . . | C4 . . . G3 . . . | . . A3 . . . B3 . | C4 . D4 . D#4 . . . | E4 . . . . . . .' },
      { on: 'reed', notes: '. . . . . . . . | . . . . . . G3 . | . . . . . . . . | . . . . . . F#3 . | . . . . . . . . | . . . . . . E3 . | . . . . . . . . | . . . . E3 . . .' },
    ],
  }, // prettier-ignore
  // For somebody whose teeth shine.
  hero: {
    bar: 1.8,
    parts: [
      { on: 'horn', notes: 'C4 . . G3 C4 . E4 . | G4 . . . E4 . . . | F4 . . C4 F4 . A4 . | G4 . . . . . . . | A4 . G4 . F4 . E4 . | D4 . . G3 D4 . F4 . | E4 . . C4 D4 . B3 . | C4 . . . . . . .' },
      { on: 'pluck', notes: 'C2 . G2 . C3 . G2 . | C2 . G2 . C3 . G2 . | F2 . C3 . F3 . C3 . | G2 . D3 . G3 . D3 . | F2 . C3 . F3 . C3 . | G2 . D3 . G3 . D3 . | C3 . A2 . G2 . G2 . | C2 . G2 . C3 . . .' },
      { on: 'drum', notes: 'x . . x x . . .' },
      { on: 'tick', notes: 'x . x x x . x x' },
    ],
  }, // prettier-ignore
  // The loveliest tune in the game, and it belongs to somebody who has your umbrella.
  lovely: {
    bar: 2.1,
    parts: [
      { on: 'pluck', notes: 'C3 G3 E4 C4 E4 G3 | A2 E3 C4 A3 C4 E3 | F2 C3 A3 F3 A3 C3 | G2 D3 B3 G3 B3 D3 | C3 G3 E4 C4 E4 G3 | A2 E3 C4 A3 C4 E3 | D3 A3 F4 D4 F4 A3 | G2 D3 B3 G3 F3 D3' },
      { on: 'string', notes: 'G4 . . E5 . D5 | C5 . . . . B4 | A4 . . C5 . F4 | D5 . . . . . | E5 . . G5 . F5 | E5 . C5 . . A4 | F5 . . E5 . C5 | B4 . . D5 . G4' },
      { on: 'tick', notes: 'x . . x . .' },
    ],
  }, // prettier-ignore
  // Nobody says anything.
  hushed: {
    bar: 3.2,
    parts: [
      { on: 'drum', notes: 'x . . . . . . . | x . . . x . . .' },
      { on: 'reed', notes: 'A2 . . . . . . . | . . . . . . . . | Bb2 . . . . . . . | . . . . A2 . . .' },
    ],
  }, // prettier-ignore
  // The Friday tune again, for somebody who has only ever heard it through a wall.
  nextdoor: {
    bar: 2.9,
    parts: [
      { on: 'pluck', notes: 'G4 . E4 G4 . A4 G4 . | E4 . C4 E4 . . . . | F4 . D4 F4 . G4 F4 . | D4 . . . B3 . D4 . | G4 . E4 G4 . A4 B4 . | C5 . A4 . F4 . A4 . | G4 . E4 . D4 . B3 . | C4 . . G3 C4 . . .' },
      { on: 'reed', notes: 'C3 . . . E3 . . . | C3 . . . A2 . . . | D3 . . . F3 . . . | G2 . . . B2 . . . | C3 . . . E3 . . . | F2 . . . A2 . . . | G2 . . . G2 . . . | C3 . . . . . . .' },
    ],
  }, // prettier-ignore
};
