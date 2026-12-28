# Where the pictures come from

Every picture was made on 2026-12-27 with OpenAI's image tool, through the Codex CLI (`tools/draw.py`). What it was asked for is in `drawings.toml`, word for word, with the earlier drawings it was given to go by. `tools/cut.py` makes the game's files from them.

- No artist, studio, film or game is named in any request.
- **The human** (`human`, `car`, `oops`, `carry`, `load`, `spill`, `socks`, `indoors`, `ow`, `seated`) wears mittens in every drawing, so there are no fingers to get wrong. Each drawing was looked at enlarged on 2026-12-27: two arms, two legs, a left and a right of each, and nobody else's.
- **The friends** (`friends`, `company`, `party`, `party-hush`, `party-roar`) keep their hands in their sleeves, behind the cardboard screen or under the table. Looked at enlarged on the same day: nobody has an arm too many. `party-roar` was made again, because the human's jacket had turned blue. There are no other humans.
- `street`: made again without its moon, because the painting repeats and there were two. `parked`: made again, because one car looked too much like a real model.
- `indoors`: the image tool added a mouse and an armchair that nobody had asked for. `tools/cut.py` leaves them out.
- Lord Somebody has four fingers on each hand, as he was drawn; the one in the glass has five.
- **The giant hand** (`hand`, `dipped`) is a human's, the one with the red beard. Looked at enlarged on 2026-12-27: a thumb and four fingers in each drawing, bending the right way. `hand-nails` is the first version, not used: it had fingernails on the palm side.
- **The marble hand** (`borrow`) is the angel's. Looked at enlarged on the same day: a thumb and four fingers in the open hand; in the one that holds the bottle cap, a thumb and three fingers can be seen, and the little one is behind them.
- `guzzle`: made after `surf`, because the fifth drawing there, which isn't used, looked as if the soda were coming out of him.
- `laundry`: he was drawn over a short log. `tools/cut.py` makes a beam of it, from wall to wall. It also draws out the foot of `fizz` into a long column (`stem`).
- **The little brother** (`boy`, `brother`, and his hands in `pinch`, `flown` and `dino`) is an invented child. The first `boy` was made again: the ears and the nose were a caricature. Looked at enlarged on 2026-12-27: `pinch`, a thumb and four fingers; `flown`, made again, because the fist in `flown-three` had only three fingers: now a thumb and four; `dino`, a thumb and two fingers, and the other two are behind the dinosaur's leg; `boy`, five on each hand that shows them, five toes on each foot from the front.
- **The third friend and the little brother** were redesigned on 2026-12-27 (copper-blond, a colander and a strainer), and the twelve drawings with either of them were edited, not made anew: the `edit` in `drawings.toml`. Every hand in them was then looked at again, enlarged: four fingers and a thumb wherever they show.
- **The friends at the table** (`company`) were drawn from the table up until 2026-12-27, when David saw that they had no legs. `company-whole` finishes the first drawing down to the floor, and `tools/cut.py` puts all four behind its table; `home-bare` is the house without its painted table. Looked at enlarged, all four: three people, two legs and two feet each, under the right person; no hands to be seen.
- **The poster** was painted once whole (`poster`), and then again in layers from that (`poster-front`, `poster-sky`, `poster-clouds`, `poster-wisps`), so that the clouds can drift. The clouds are painted on black, which `tools/cut.py` takes out.
- **The second half** (made the same day; every hand, foot and face looked at enlarged):
  - `fetch`: the human, in mittens as always. `snoop` and `quarrel`: the friends' hands are in their sleeves or behind the books.
  - `dare`, `dread`, `triumphant`: the boy. A thumb and four fingers on each hand in `triumphant`; round the die and before his mouth some fingers are behind the others.
  - `five`: the friends' hands are out of sight. `five-roar` was made three times: in `five-roar-four` the one with the beard had four digits on each hand, and in `five-roar-two` the one with the braid still had. Those two aren't kept here. Now those hands are behind the screen and the table; the one with the colander has a thumb and four fingers, and the two fists of the one with the scarf have four fingers each, thumbs behind them.
  - `rival`, `upset`: the angel, five digits on each hand that shows them. The flames were painted blue. `tools/cut.py` turns the deep blue emerald, because an angel's fire is green and blue round a white heart; the pen stays dark blue. It also cuts the flying staples out of the first drawing.
  - `guestcar`, `guestcarry`, `guestin`, `fled`: the guest is a demon, drawn with a thumb and four fingers. In socks indoors, but with shoes on in `five`; the camera stays above them.
  - `watcher-tap`: the one in the glass, one finger out, the others folded.
  - `sheet`: the drawing on the character sheet is Lord Somebody's own idea of himself. No writing on it.
  - `counter`, `ramp`, `sketch`, `chapel`, `room`: paintings, with nobody in them.
  - `dread`'s painted die is wrong (its sides don't meet as a die's do, and it has no numerals), so the film puts its own over it: `onTheTable` in `content/scenes/roll.js`.
- `watcher-pen`: the last three of `watcher-end` had the pen on the outside of his knuckles. Now the hand is round it, and the thumb is on the button.
- The dice in `dare`, `table`, `quarrel` and `company-whole` came without numerals. `tools/cut.py` lays them flat on their sides, next to each other as on the film's own die, and gives the white dice a third pip where two sides that touch both had 2.
- `four` and the small die on `table` have numerals, which `tools/cut.py` writes on them in the signs' own letters. They stand as they do on such dice: the number at the point is the one that counts.
- `bricks`, `firewalk`, `bricked`: the bricks are of no make. No writing on them.
- `crunch`: a little green had got into the cloak's lining in the third drawing. `tools/cut.py` makes it orange again.
- `table`: made again, because the first one's soda cans looked like a real brand's.
- `lord-a`: a first design for Lord Somebody, not used.
- `die`: a painted die, not used. The one in the game is worked out by `src/die.js`.
- The cat's long arm is one drawing, turned over and joined to itself by `tools/cut.py`.

Fonts: Mansalva and Bowlby One, both under the SIL Open Font License (beside them in `content/fonts/`). Where the voices, the noises and the orchestra come from is below; the noises that nobody acts are made by `src/sound.js` as they're played.

## The narrators' voices

Made on 2026-12-27. Both are a machine's, and neither is, or is meant to sound like, any real person: none was given to the tools or named to them.

- **Both** (`tools/speak.py`): Chatterbox (Resemble AI, MIT license), which acts a line by itself. Each has another machine as its reference (`art/voices/`): "bm_lewis" for the one who tells the story, who is then taken 5% lower, and "bm_george" for the one who minds the rules. Those two are voices of Kokoro-82M, version 1.0, published under the Apache License 2.0. No person was recorded or imitated. Chatterbox puts an inaudible watermark in what it says, which marks it as made by AI. We haven't tried to take it out.
- Three cards (`card-gate`, `card-taken`, `card-home`) had a pause in the middle of a sentence. It was cut out by hand, and the first two sentences of `card-gate` were put together from two takes: `tools/speak.py` would make them with the pause again.
- Whisper (OpenAI, MIT license) listened to the takes while they were made, to throw out the ones with wrong words. Nothing of it is in the game.

A narrator was Jaki's idea. Two of them, who argue, was the author's.

## The noises that people make

Made on 2026-12-27 with `tools/act.py`: laughs, gasps, screams and groans, kept as text in `content/noises.js`. The actor is Chatterbox Turbo (Resemble AI, MIT license), a machine, and its references are other machines (voices of Kokoro-82M, Apache License 2.0). No person was recorded or imitated. The tune of a scream is our own, and WORLD (pyworld, MIT license) bends the voice to it.

## The orchestra

The tunes are our own (`content/music.js`), and so is who plays what (`art/score.toml`). `tools/orchestra.py` has them played with fluidsynth (LGPL; only its sound comes along, none of its code) on the **Fluid (R3) General MIDI SoundFont** by Frank Wen, copyright 2000-2002, 2008, released under the MIT license (Debian's package `fluid-soundfont-gm` 3.1-5.3, taken on December 27, 2026). The recordings in `content/music/` are ours; the credit to Frank Wen stays with them.

## The box

`art/cover.jpg`: painted by OpenAI's image tool, through the Codex CLI (gpt-6.1-terra), on December 27, 2026, with our own drawings attached. AI-made; the lettering and badges are ours. The composition is original. Every hand was looked at enlarged: the guard, a human, has two closed fists, and the angel five digits on each hand, one of which was repainted. The prompts and drafts are in `sp-hate_games-develop`, `docs/drafts/natural-one/cover/`.
