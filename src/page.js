// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Where everything meets: the page, the keys, the clock, and the events that the projectionist hands out.

import { SCENES } from '../content/scenes.js';
import { CARDS, COPIES, MOVES, SCENE_NAMES, SIGNS, TALLY, TELLS } from '../content/words.js';
import { Codes } from './cheats.js';
import { Glass } from './glass.js';
import { CAPTIONS, SECOND } from '../content/captions.js';
import { FIRST, NEEDS, PICTURES } from './pictures.js';
import { Narrator } from './narrator.js';
import { Sound } from './sound.js';
import { Story } from './story.js';
import { at } from './tracks.js';
import { View } from './view.js';

const $ = (id) => document.getElementById(id);
const DRAWER = 'natural-one';

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(DRAWER)) ?? {};
  } catch {
    return {}; // a browser that won't keep things for us can still show a film
  }
})();
const settings = { pace: 'plenty', captions: false, copy: 'clean', alone: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: 0.8, music: 0.6, narrator: 1, ...saved.settings }; // prettier-ignore
// Kept by name, because a scene's number changes whenever there is a new one before it.
// Whoever is working on a scene can go straight to it: put ?from=bridge at the end of the address.
const wanted = new URLSearchParams(location.search).get('from') ?? saved.at;
let reached = Math.max(
  0,
  SCENES.findIndex((scene) => scene.id === wanted),
);

function keep() {
  try {
    localStorage.setItem(DRAWER, JSON.stringify({ settings, at: SCENES[reached].id }));
  } catch {
    /* as above */
  }
}

const view = new View($('film'));
view.still = settings.still;
const glass = new Glass(view);
const sound = new Sound(settings);
const narrator = new Narrator(settings, sound);
const story = new Story(settings);
const codes = new Codes();

let on = 'loading'; // loading, title, story
let held = false; // a box is open on top of it
let began = 0; // when the title came up
let time = 0; // the clock on the wall, in seconds, which stops while a box is open
let verdict = null; // the die that rolls when something has gone wrong

// ---- The clock ----

let last = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  if (held || on === 'loading') return;
  time += dt;
  if (on === 'title') {
    view.title(time, time - began);
    if (time > until) $('caption').textContent = '';
    glass.draw(time);
    return;
  }
  // The drawings for this scene may still be on their way. Then the film holds its breath.
  $('wait').hidden = story.state !== 'film' || isReady(story.scene);
  view.hurry = !$('wait').hidden;
  if (view.hurry) return;
  if (queued && narrator.rested) say(queued);
  if (unread && narrator.rested) {
    narrator.say(`card-${unread}`);
    unread = null;
  }
  deal(story.step(dt));
  if (story.state === 'card' && settings.alone && story.shown > 5 && !narrator.busy && !unread)
    turn();
  if (story.state === 'over' || !story.beat) return;
  if (time > until && story.state === 'film') $('caption').textContent = '';
  view.draw(story.beat, story.t, time);
  if (story.state === 'card' && verdict !== null) {
    const k = settings.still ? 1 : Math.min(1, (story.shown + 0.001) / 1.1);
    if (verdict.k < 1 && k >= 1) land();
    verdict.k = k;
    view.verdict(1, k, time);
  }
  if (story.cueOpen) view.sign(story.beat.cue.move, signOf(story.beat.cue), story.left, time);
  // Some of it isn't on a screen, so there is no glass in front of it, and it's nobody's copy.
  $('tube').classList.toggle('real', Boolean(story.beat.real));
  if (!story.beat.real)
    glass.draw(time, story.beat.clear ? at(story.beat.clear, story.t) : undefined);
}

// ---- The words on the picture ----

let until = 0; // when the line has been up for long enough

/** The long line is for whoever listens. The short one is on the picture, and there isn't always time for one. */
function tell(what) {
  $('tell').textContent = what ? TELLS[what] : '';
  if (what && !CAPTIONS[what]) return;
  if (what && !hurried() && !narrator.rested) queued = what;
  else say(what);
}

/** Only in a chase, and in an argument, does one line follow the other without a breath. */
const hurried = () => sound.tune === 'chase' || story.beat?.quick;

let queued = null; // the line that waits for the narrator to be done with the one before
let unread = null; // the card that waits for him

/** In calm scenes the film takes its time for him. In a chase nobody does. */
story.busyFor = () => (hurried() || !settings.narrator ? 0 : narrator.busyFor(queued));
story.isLine = (what) => Boolean(CAPTIONS[what]);

function say(what) {
  queued = null;
  $('caption').textContent = what ? CAPTIONS[what] : '';
  $('caption').classList.toggle('second', SECOND.has(what));
  if (what) narrator.say(what);
  else narrator.hush();
  until = time + 3 + $('caption').textContent.length / 12;
  if (what) place(story.beat.cue?.move);
}

/** Below, unless that's where the sign comes. */
const place = (move) => $('caption').classList.toggle('above', move === 'act' || move === 'down');

const signOf = (cue) => SIGNS[cue.sign] ?? MOVES[cue.move].sign;

// ---- What happens ----

function deal(events) {
  for (const event of events) DEALT[event.is]?.(event);
}

let film = null; // the tune that the film is at, whatever a card or a mistake has changed it to
const heard = new Map(); // which tune each beat of this scene had

const DEALT = {
  beat({ beat }) {
    asks(null);
    queued = null;
    if (beat.music !== undefined) sound.change(beat.music);
    else if (!beat.fails) sound.change(heard.has(beat) ? heard.get(beat) : film);
    if (beat.fails) return;
    // After a mistake, one goes back to a beat, and to the tune that it had.
    film = sound.tune;
    heard.set(beat, film);
  },
  scene({ scene }) {
    view.forget();
    prepare(scene, scene + 1);
    for (const one of [scene, scene + 1]) narrator.prepare(SCENES[one]);
    film = SCENES[scene].music;
    heard.clear();
    sound.change(film);
  },
  reached({ scene }) {
    reached = Math.max(reached, scene);
    keep();
    prepare(scene - 1, scene); // the last moment of the old one still stands behind the card
  },
  sound: ({ what }) => sound.play(what),
  face: ({ what, for: seconds }) => glass.show(what, time, seconds),
  tell: ({ what }) => tell(what),
  cue({ move }) {
    asks(move);
    place(move);
    sound.play('cue');
  },
  // The narrator stops in the middle of a word, and the orchestra on the wrong note.
  lost() {
    narrator.hush();
    sound.wrong();
  },
  right: () => sound.play('right'),
  slip: () => sound.play('slip'),
  card({ words, fails }) {
    asks(null);
    $('card').classList.toggle('fails', fails);
    $('card').dataset.with = SCENES[story.scene].written ?? 'pen';
    $('card-words').replaceChildren(
      ...CARDS[words].map((line) =>
        Object.assign(document.createElement('p'), { textContent: line }),
      ),
    );
    $('turn').textContent = fails ? 'Try again' : 'Go on';
    $('stop').hidden = true;
    if (!fails) {
      $('caption').textContent = $('tell').textContent = '';
      queued = null;
      unread = words;
    }
    verdict = fails ? { k: 0, words } : null;
    $('card').hidden = fails && !settings.still; // after a mistake, the die lands first
    if (fails) sound.play('dice');
    else {
      sound.change('kitchen');
      $('turn').focus({ preventScroll: true });
    }
  },
  over({ deaths }) {
    sound.change('kitchen');
    $('stop').hidden = true;
    $('tally').textContent = (TALLY[deaths] ?? TALLY.many).replace('{n}', deaths);
    $('over').hidden = false;
    $('over-title').focus();
    tell(null);
    reached = 0;
    keep();
  },
};

function land() {
  sound.play('sad');
  $('caption').textContent = ''; // the card needs the room
  narrator.say(`card-${verdict.words}`);
  $('card').hidden = false;
  $('turn').focus({ preventScroll: true });
}

/** Lights up the button that's wanted, and says so to whoever listens. */
function asks(move) {
  $('pad').classList.toggle('asks', Boolean(move));
  for (const button of $('pad').children)
    button.classList.toggle('now', button.dataset.move === move);
  $('ask').textContent = move ? `${signOf(story.beat.cue)} Press ${MOVES[move].key}.` : '';
}

function turn() {
  if (story.state !== 'card' || $('card').hidden) return;
  $('card').hidden = true;
  $('stop').hidden = false;
  verdict = null;
  unread = null;
  narrator.hush();
  if (document.activeElement === $('turn')) $('turn').blur();
  deal(story.goOn());
}

/** On the title screen, moves may be a code. What it does is said above the menu. */
function enter(move) {
  const found = codes.take(move);
  if (!found) return;
  story.isClumsy = codes.on.has('clumsy');
  sound.isCat = codes.on.has('cat');
  $('film').classList.toggle('old', codes.on.has('old'));
  $('caption').textContent = $('tell').textContent = codes.says(found);
  $('caption').className = 'code';
  until = time + 4;
  sound.wake();
  sound.play('right');
  if (found === 'chapters') open('chapters-box');
}

function press(move) {
  if (on === 'title' && !held) return enter(move);
  if (on !== 'story' || held) return;
  if (story.state === 'card') return void (move === 'act' && turn());
  deal(story.press(move));
}

function start(scene) {
  $('caption').className = '';
  sound.wake();
  narrator.wake();
  narrator.prepare(SCENES[scene]);
  on = 'story';
  $('menu').hidden = true;
  $('stop').hidden = false;
  sound.change('kitchen');
  prepare(scene, scene + 1);
  deal(story.begin(scene));
}

function title() {
  on = 'title';
  $('tube').classList.remove('real');
  began = time;
  story.state = 'idle';
  view.forget();
  prepare(reached, reached + 1);
  asks(null);
  tell(null);
  for (const id of ['card', 'over', 'stop']) $(id).hidden = true;
  $('menu').hidden = false;
  $('go-on').hidden = reached === 0;
  $('go-on').textContent = `Go on: ${SCENE_NAMES[SCENES[reached].id].toLowerCase()}`;
  sound.change('march');
}

// ---- Boxes ----

function open(id) {
  held = true;
  sound.hold();
  narrator.hold();
  $(id).returnValue = '';
  $(id).showModal();
}

/** The same box asks before the film begins, and is there in the middle of it. */
function options(starting = false) {
  $('options-title').textContent = starting ? 'How would you like it?' : 'Options';
  $('done').textContent = starting ? 'Roll the film' : 'Done';
  $('done').value = starting ? 'start' : '';
  $('volumes').hidden = starting;
  $('later').hidden = $('back').hidden = !starting;
  fill();
  open('options-box');
  if (starting) $('done').focus({ preventScroll: true }); // whoever doesn't care presses Enter
}

/** What has been chosen, on the picture. */
function dress() {
  view.still = settings.still;
  if (!Object.hasOwn(COPIES, settings.copy)) settings.copy = 'clean';
  $('stage').classList.toggle('wordless', !settings.captions);
  $('tube').classList.toggle('still', settings.still);
  $('tube').dataset.copy = settings.copy;
  $('copy').replaceChildren(
    ...(COPIES[settings.copy].says ?? []).map((textContent) =>
      Object.assign(document.createElement('span'), { textContent }),
    ),
  );
}

function fill() {
  const form = $('options-box').querySelector('form');
  for (const box of form.elements) {
    if (!(box.name in settings)) continue;
    if (box.type === 'radio') box.checked = box.value === settings[box.name];
    else if (box.type === 'checkbox') box.checked = settings[box.name];
    else box.value = settings[box.name];
  }
}

$('options-box').addEventListener('change', ({ target }) => {
  settings[target.name] =
    target.type === 'checkbox'
      ? target.checked
      : target.type === 'range'
        ? Number(target.value)
        : target.value;
  dress();
  sound.levels();
  keep();
});
for (const box of document.querySelectorAll('dialog'))
  box.addEventListener('close', () => {
    if (box.returnValue === 'options') return options();
    held = false;
    sound.wake();
    if (on === 'story') narrator.wake();
    if (box.returnValue === 'start') start(0);
    if (box.returnValue === 'title') title();
    const chapter =
      box.id === 'chapters-box' && SCENES.findIndex(({ id }) => id === box.returnValue);
    if (chapter !== false && chapter >= 0) start(chapter);
  });
$('copies').replaceChildren(
  ...Object.entries(COPIES).map(([value, { name }]) =>
    Object.assign(document.createElement('option'), { value, textContent: name }),
  ),
);
dress();
$('chapters').replaceChildren(
  ...SCENES.map(({ id }, number) =>
    Object.assign(document.createElement('button'), {
      value: id,
      textContent: `${number + 1}. ${SCENE_NAMES[id]}`,
    }),
  ),
);
const pause = () => on === 'story' && !held && story.state !== 'over' && open('pause-box');

$('play').addEventListener('click', () => options(true));
$('go-on').addEventListener('click', () => start(reached));
$('options').addEventListener('click', () => options());
$('about').addEventListener('click', () => open('about-box'));
$('again').addEventListener('click', title);
$('turn').addEventListener('click', turn);
$('stop').addEventListener('click', pause);

// ---- Hands ----

const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'act', Enter: 'act' }; // prettier-ignore
addEventListener('keydown', (event) => {
  if (held || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Escape') {
    event.preventDefault(); // or the same press would close the box again
    return pause();
  }
  const move = KEYS[event.code];
  // Space and Enter on a button are that button's business.
  if (
    !move ||
    on === 'loading' ||
    (on === 'title' && move === 'act') ||
    (move === 'act' && event.target.closest?.('button'))
  )
    return;
  event.preventDefault();
  if (event.repeat) return;
  if (move === 'act' && !story.beat?.cue && story.state === 'film') {
    narrator.hush();
    return deal(story.skip());
  }
  press(move);
});
$('pad').addEventListener('pointerdown', (event) => {
  const button = event.target.closest('button');
  if (button) press(button.dataset.move);
});
$('pad').addEventListener('click', (event) => {
  // A click without a pointer comes from the keyboard, or from a screen reader.
  if (event.detail === 0) press(event.target.closest('button')?.dataset.move);
});

let from = null;
$('film').addEventListener('pointerdown', (event) => {
  from = [event.clientX, event.clientY];
  $('film').setPointerCapture(event.pointerId);
});
const onSign = (event) =>
  story.cueOpen && view.onSign(story.beat.cue.move, event.clientX, event.clientY);
$('film').addEventListener('pointermove', (event) => {
  $('film').style.cursor = onSign(event) ? 'pointer' : '';
});
$('film').addEventListener('pointerup', (event) => {
  if (!from) return;
  const [x, y] = [event.clientX - from[0], event.clientY - from[1]];
  from = null;
  // Whoever clicks on the sign has read it.
  if (Math.hypot(x, y) < 24) press(onSign(event) ? story.beat.cue.move : 'act');
  else if (Math.abs(x) > Math.abs(y)) press(x < 0 ? 'left' : 'right');
  else press(y < 0 ? 'up' : 'down');
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (held) return;
    sound.wake();
    if (on === 'story') narrator.wake();
    return;
  }
  narrator.hold();
  sound.hold();
  pause();
});

// ---- Setting up ----

/** Has the pictures of these scenes unpacked, and lets go of the others. */
function prepare(...scenes) {
  view.want([...new Set([...FIRST, ...scenes.flatMap((scene) => NEEDS[scene] ?? [])])]);
}

const isReady = (scene) => NEEDS[scene].every((name) => view.pictures.has(name));

/** Fetches pictures, eight at a time, in this order. A bad connection gets as many tries as it needs. */
async function fetchAll(names, tick = () => {}) {
  const queue = [...names];
  const worker = async () => {
    for (let name = queue.shift(); name; name = queue.shift()) {
      try {
        await view.load(name);
        tick();
      } catch {
        queue.push(name);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
}

// Nobody should have to wait for the whole film. Two scenes are enough to begin with, and the rest comes while they play.
const soon = [...new Set([...FIRST, ...NEEDS[reached], ...(NEEDS[reached + 1] ?? [])])];
view.want(soon);
let done = 0;
await Promise.all([
  document.fonts.load('20px "Bowlby One"'),
  document.fonts.load('20px Mansalva'),
  fetchAll(soon, () => {
    $('loading').textContent =
      `Sharpening the pencils… ${Math.round((++done / soon.length) * 100)}%`;
  }),
]);
fetchAll([...NEEDS.slice(reached).flat(), ...PICTURES]);
$('loading').hidden = true;
$('choices').hidden = false;
title();
requestAnimationFrame(frame);

// For the tests, and for whoever is curious: open the browser's console and look.
globalThis.game = { narrator, sound, story, view, glass, settings };
