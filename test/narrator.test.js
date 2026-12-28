// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The film waits for the narrator, so he must never be able to stop it. A made-up player stands in for the browser's.

import assert from 'node:assert/strict';
import test from 'node:test';
import { Narrator } from '../src/narrator.js';

class Player extends EventTarget {
  paused = true;
  ended = false;
  currentTime = 0;
  duration = 4;
  error = null;
  play() {
    this.paused = false; // a real one says so even when its recording never comes
    return this.refuses ? Promise.reject(new Error('no such recording')) : Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

function narrating(t) {
  globalThis.Audio = Player;
  let now = 1000;
  t.mock.method(performance, 'now', () => now);
  const low = [];
  const narrator = new Narrator({ narrator: 1 }, { lead() {}, lower: (is) => low.push(is) });
  narrator.wake();
  const wait = (seconds, spoken = 0) => {
    now += seconds * 1000;
    narrator.player.currentTime += spoken;
  };
  return { narrator, wait, low };
}

test('while he talks, he is busy, however long it takes', (t) => {
  const { narrator, wait } = narrating(t);
  narrator.say('gate');
  for (let i = 0; i < 20; i++) {
    wait(1, 1);
    assert.ok(narrator.busy);
  }
});

test('a recording that never arrives does not stop the film', (t) => {
  const { narrator, wait, low } = narrating(t);
  narrator.say('gate');
  assert.ok(narrator.busy);
  wait(2);
  assert.ok(narrator.busy, 'a slow connection gets a moment');
  wait(2);
  assert.ok(!narrator.busy);
  assert.equal(low.at(-1), false, 'and the music is loud again');
});

test('a recording that is not there does not stop the film', (t) => {
  const { narrator } = narrating(t);
  narrator.say('gate');
  narrator.player.error = { code: 4 };
  narrator.player.dispatchEvent(new Event('error'));
  assert.ok(!narrator.busy);
});

test('a pause is not a recording that got stuck', (t) => {
  const { narrator, wait } = narrating(t);
  narrator.say('gate');
  wait(1, 1);
  assert.ok(narrator.busy);
  narrator.hold();
  wait(600);
  assert.ok(narrator.busy, 'he is only waiting for whoever went to get the pizza');
  narrator.wake();
  assert.ok(narrator.busy);
});
