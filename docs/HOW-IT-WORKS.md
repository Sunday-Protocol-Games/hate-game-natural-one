# How it works

## A film in pieces

The film is cut into **beats** of a few seconds each. A beat knows who is in it, where they go, what is heard, and what comes next. Some beats have a **cue**: a moment at which the player must do one thing. Do it, and the beat in `then` follows. Don't, and it's the one in `lose`, after which the film goes back to the beat in `again`.

All of that is in `content/scenes.js` and `content/scenes/`, and none of it is code. To move the door, change a number.

## Tracks

Everything that moves is a list of moments: `x: [[0, 330], [0.85, 805, 'in']]` says that at second 0 it's at 330, and at second 0.85 at 805, starting slowly. `src/tracks.js` works out everything in between.

It never remembers anything. Ask where everybody is at second 1.5 and you always get the same answer. That is why the film can slow down while it waits for you, and why a test can look at every moment of it in a thirtieth of a second.

## Drawings

Lord Somebody is drawn eight times for one run, and the drawings change twelve times a second, as in most hand-drawn cartoons. Movement _between_ places is smooth, sixty times a second. The eye takes the two together for one person running.

What makes it feel alive isn't the number of drawings. It's three old tricks, and you'll find each of them all over `scenes.js`:

- **Get ready first.** Before he leaps left, he crouches to the right.
- **Squash and stretch.** `sx` and `sy` make him wide when he lands and long when he flies.
- **Hold the funny drawing.** After something awful, nothing moves for a second.

`tools/cut.py` cuts the drawings out of their green background and writes down where each belongs, so that they don't jump about.

## A street without an end

The street that the car drives down is one painting. `pan` in `scenes.js` says how far it has gone by, and `src/view.js` lays the same painting down again and again, turned over every second time. At each seam a house meets its own mirror image, so the edges always fit. (The first painting had a moon in it. Then there were two.)

## A drawing that is rubbed out

In the corridor of pencil, three tracks say what has gone: `blank: [{ from, to }]`. `src/view.js` lays clean graph paper over that stretch, with ragged edges, and draws whoever is still there on top. Nothing is really erased. When time stands still, `stopped` takes the color out of everything that isn't marked `awake`; that's one line of canvas, and it looks like a great deal more.

## The camera stand

`src/view.js` puts a frame together from the back to the front: the painting, a soft shadow on the floor, the drawings, the glow of the torches, dust in the air. Each drawing is tinted once for each place, warm on the side of the lamp and dark on the other. Without that they look like stickers.

## Twenty megabytes, or six hundred

All the pictures together are 20 MB. But a picture that's ready to be drawn is unpacked, four bytes for every dot, and then they're more than 600 MB. So the film begins as soon as the first two scenes have arrived, fetches the rest while they play, and unpacks only the scene that's on and the one after it. `src/pictures.js` works out who needs what, by reading the film.

## The projectionist

`src/story.js` decides which beat is on. It doesn't draw, and it makes no sound: it hands out a list of what happened, and `src/page.js` passes each thing on. So the tests can play the whole film in a few milliseconds.

## Noises

Only the two narrators speak (`src/narrator.js`, and they are recordings). Everybody else makes noises, and none of those is a recording. See `voice()` in `src/sound.js`: a buzz through three filters is a vowel, and a vowel that falls is somebody falling.

## Music

A tune is one bar after another in `content/music.js`, and `art/score.toml` says who plays it, how loud, and what the others do meanwhile. `tools/orchestra.py` turns the two into a recording, on instruments that somebody else has recorded note by note. Lord Somebody has a theme, the march, and it is hidden in four other tunes. Can you hear where?

`src/music.js` plays the recordings. The interesting part is the seam: each one is longer than its tune, and the next round begins while the last notes of this one still ring.

## Checking the film

`node tools/storyboard.mjs FOLDER` photographs every beat at eight moments and lays them side by side. It's the quickest way to see that somebody is standing in the air.

There's something in the glass. We don't talk about it.
