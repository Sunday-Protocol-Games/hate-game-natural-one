// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What the two narrators have to say, as JSON for tools/speak.py: who says it, and how many
// seconds there are to say it in. A line lasts until the next one, and that can be in the next beat. The cards after a
// mistake are read as well, by the one who minds the rules, like all other cards, and he can take as long as he likes.

import { CAPTIONS, SECOND } from '../content/captions.js';
import { SCENES } from '../content/scenes.js';
import { CARDS } from '../content/words.js';

const beatsOf = (scene) => ({ ...(scene.before && { before: scene.before }), ...scene.beats });

export function lines() {
  const room = {};
  for (const scene of SCENES) {
    const beats = beatsOf(scene);
    const said = (beat) => (beat.tells ?? []).filter(([, what]) => CAPTIONS[what]);
    for (const beat of Object.values(beats))
      said(beat).forEach(([from, what], i, all) => {
        let to = all[i + 1]?.[0] ?? beat.for;
        const next = !all[i + 1] && !beat.says && beats[beat.then];
        if (next) to += said(next)[0]?.[0] ?? next.for;
        // Without a chase, the film waits for him a little.
        const hurried = beat.quick || (beat.music ?? scene.music) === 'chase';
        room[what] = Math.min(room[what] ?? 99, to - from + (hurried ? 0 : 2));
      });
  }
  const spoken = Object.keys(CAPTIONS)
    .filter((name) => CAPTIONS[name])
    .map((name) => ({ name, who: SECOND.has(name) ? 2 : 1, text: [CAPTIONS[name]], room: Math.round((room[name] ?? 99) * 100) / 100 })); // prettier-ignore
  const cards = new Set(SCENES.flatMap((scene) => [scene.card, ...Object.values(beatsOf(scene)).flatMap((beat) => [beat.says, beat.fails])]).filter(Boolean)); // prettier-ignore
  return [
    ...spoken,
    ...[...cards].map((name) => ({ name: `card-${name}`, who: 2, text: CARDS[name], room: 99 })),
  ];
}

if (process.argv[1] === import.meta.filename) console.log(JSON.stringify(lines()));
