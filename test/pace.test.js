// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Plays the whole film against the lengths of the recordings, without a screen and without a sound. The film goes
// slower for whoever is speaking, but it may never stand still: a drawing that stands still is only a drawing.

import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import test from 'node:test';
import { CAPTIONS } from '../content/captions.js';
import { SCENES } from '../content/scenes.js';
import { Story } from '../src/story.js';

const FRAME = 1 / 60;
const BREATH = 0.9; // as in src/narrator.js
const lengthOf = (name) =>
  statSync(new URL(`../content/voice/${name}.mp3`, import.meta.url)).size / 6000; // 48 kbit/s, always

test('the film never stops for the narrator, and he never loses a line', () => {
  const story = new Story({ pace: 'plenty', alone: false });
  let now = 0;
  let done = -9; // when he has finished
  let queued = null; // the line that waits, and since when
  let tune = null;
  let stands = 0; // frames without any movement, one after another
  const late = [];
  const hurried = () => tune === 'chase' || story.beat?.quick;
  story.isLine = (what) => Boolean(CAPTIONS[what]);
  story.busyFor = () =>
    hurried()
      ? 0
      : Math.max(0, done + BREATH - now) + (queued ? lengthOf(queued.what) + BREATH : 0);
  const say = (what) => {
    done = now + lengthOf(what);
    queued = null;
  };
  const deal = (events) => {
    for (const { is, scene, beat, what } of events) {
      if (is === 'scene') tune = SCENES[scene].music;
      if (is === 'beat' && beat.music !== undefined) tune = beat.music;
      if (is === 'card') tune = 'kitchen';
      if (is === 'card' || (is === 'tell' && CAPTIONS[what]))
        assert.equal(queued, null, `"${queued?.what}" was never read`);
      if (is !== 'tell' || !CAPTIONS[what]) continue;
      if (!hurried() && now < done + BREATH) queued = { what, since: now };
      else say(what);
    }
  };

  deal(story.begin(0));
  while (story.state !== 'over') {
    now += FRAME;
    assert.ok(now < 3600, 'it has to end some time');
    if (queued && now > done + BREATH) {
      if (now - queued.since > 1.5) late.push(queued.what);
      say(queued.what);
    }
    const { beat, t } = story;
    deal(story.step(FRAME));
    if (story.state === 'card') {
      now = Math.max(now, done) + 9; // the time to read it
      done = now - 9;
      deal(story.goOn());
    } else if (story.beat === beat && story.state === 'film') {
      stands = story.t - t < FRAME * 0.15 ? stands + 1 : 0;
      assert.ok(stands < 3, `it stands still at ${story.t.toFixed(1)} s of ${story.id}`);
      if (story.cueOpen && story.waited > 1.5) deal(story.press(beat.cue.move));
    }
  }
  assert.ok(late.length <= 1, `these lines come late: ${late}`);
});

test('the film is quick when a sign comes up, and only then slows down', () => {
  const story = new Story({ pace: 'plenty', alone: false });
  story.begin(0);
  while (!story.cueOpen) story.state === 'card' ? story.goOn() : story.step(FRAME);
  const speeds = [];
  for (let i = 0; i < 120; i++) {
    const { t } = story;
    story.step(FRAME);
    speeds.push((story.t - t) / FRAME);
  }
  for (let i = 1; i < speeds.length; i++) assert.ok(speeds[i] <= speeds[i - 1] + 1e-6);
  assert.ok(speeds.at(-1) > 0.15);
});
