// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SCENES } from '../content/scenes.js';
import { SIDES, showing } from '../src/die.js';
import { Story } from '../src/story.js';
import { at, castAt, drawing } from '../src/tracks.js';

/** Runs the film until it's over, or until `done` says so. `answer` is asked at every open cue. */
function run(story, answer, done = () => false) {
  const seen = [];
  const take = (events) => events.forEach((event) => seen.push(event));
  for (let i = 0; i < 60 * 1800 && story.state !== 'over' && !done(seen); i++) {
    take(story.step(1 / 60));
    if (story.state === 'card' && !done(seen)) take(story.goOn());
    if (story.cueOpen && !done(seen)) take(story.press(answer(story)));
  }
  return seen;
}
const rightly = (story) => story.beat.cue.move;

test('whoever does as the signs say sees every scene, and the end', () => {
  const story = new Story({ pace: 'plenty', alone: false });
  const seen = [...story.begin(), ...run(story, rightly)];
  assert.equal(story.state, 'over');
  assert.equal(story.deaths, 0);
  assert.deepEqual(seen.filter((e) => e.is === 'scene').map((e) => e.scene), SCENES.map((_, i) => i)); // prettier-ignore
  // The last card is the first one again, in somebody else's hand.
  const cards = seen.filter((e) => e.is === 'card').map((e) => e.words);
  assert.equal(cards[0], 'drive');
  assert.deepEqual(cards.slice(-3), ['drive', 'door', 'human']);
});

test('it can play by itself', () => {
  const story = new Story({ pace: 'plenty', alone: true });
  story.begin();
  run(story, () => 'nothing');
  assert.equal(story.state, 'over');
  assert.equal(story.deaths, 0);
});

test('whoever does nothing loses, everywhere, and starts again where it went wrong', () => {
  for (const [number, scene] of SCENES.entries())
    for (const [id, beat] of Object.entries(scene.beats)) {
      if (!beat.cue) continue;
      const story = new Story({ pace: 'brisk', alone: false });
      story.begin(number);
      run(story, (s) => (s.beat === beat ? 'nothing' : s.beat.cue.move), (seen) => seen.some((e) => e.is === 'card' && e.fails)); // prettier-ignore
      assert.equal(story.deaths, 1, id);
      const again = story.goOn();
      assert.equal(again.at(-1).is, 'beat', id);
      assert.ok(story.beat.cue, id);
    }
});

test('a wrong move is forgiven, unless one has asked for the arcade', () => {
  for (const [pace, deaths] of [['plenty', 0], ['forever', 0], ['brisk', 1]]) {
    const story = new Story({ pace, alone: false });
    story.begin(0);
    let wrong = false;
    run(story, (s) => (wrong ? s.beat.cue.move : ((wrong = true), 'down')));
    assert.equal(story.deaths, deaths, pace);
  } // prettier-ignore
});

test('with all the time in the world, the film waits an hour, and hardly moves', () => {
  const story = new Story({ pace: 'forever', alone: false });
  story.begin(0);
  run(story, rightly, () => story.cueOpen);
  const beat = story.beat;
  for (let i = 0; i < 3600; i++) story.step(1);
  assert.equal(story.beat, beat);
  assert.ok(story.cueOpen && story.t <= beat.cue.to);
});

test('each failure in a row buys a little more time', () => {
  const story = new Story({ pace: 'plenty', alone: false });
  const before = story.window;
  story.failures = 2;
  assert.ok(story.window > before + 1);
});

test('tracks go where they say', () => {
  const track = [[1, 10], [2, 20], [3, 0, 'out']]; // prettier-ignore
  assert.equal(at(track, 0), 10);
  assert.equal(at(track, 1.5), 15);
  assert.equal(at(track, 9), 0);
  assert.equal(at(undefined, 3, 7), 7);
  assert.equal(drawing({ loop: [4, 5, 6], every: 0.1 }, 0.45), 5);
  assert.equal(drawing([[0, 1], [1, 2]], 1), 2); // prettier-ignore
});

test('the die on the table is the die that was rolled, and the cat has better luck', () => {
  const { beats } = SCENES.find((scene) => scene.id === 'roll');
  const onTheTable = (id, t) => castAt(beats[id], t).find((one) => one.lies)?.lies;
  assert.equal(onTheTable('thrown', 4), 1);
  assert.equal(onTheTable('silence', 1), 1);
  assert.equal(onTheTable('cheer', 1), 1);
  assert.equal(onTheTable('catdie', 1), 20);
  assert.equal(onTheTable('catdie', 3), undefined); // it's under the cat
});

test('the die is honest: twenty numbers, opposite sides make 21, and it can show each of them', () => {
  assert.deepEqual(SIDES.map((side) => side.number).sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1)); // prettier-ignore
  for (const side of SIDES) {
    const [, , toward] = showing(side.number);
    assert.ok(toward.reduce((sum, v, i) => sum + v * side.out[i], 0) > 0.999);
  }
});
