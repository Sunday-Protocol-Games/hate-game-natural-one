# Natural One

**A Humans & Tax Evasion Adventure.** A cartoon that you steer. _(The title is a working title.)_

![The title: a red demon points at a castle under a huge moon](docs/pictures/title.jpg)

You are a human. You have two legs, one car, and plans for this evening. There's a raccoon in the road.

![A very small yellow car brakes for a raccoon that is running on a rolling garbage can](docs/pictures/raccoon.jpg)

![Four friends lean in over a kitchen table while one of them whispers something terrible](docs/pictures/friends.jpg)

Once you've got the good chair, you are Lord Somebody the Dread (name to follow). A rival has your good pen. There is a castle, there is a door, and it is an ordinary door.

![It is not an ordinary door](docs/pictures/door.jpg)

The film plays by itself until it needs you. Then a sign says what to do, and you do it: left, right, jump, duck, or grab (or ring a doorbell with your nose). If you don't, you have rolled a 1, and that is worth seeing too.

![A stone die as big as a house](docs/pictures/die.jpg)

The people at the table make it up as they go along, and it shows. Two of them argue about a rule, and time stands still until they've found the page.

![Everything is gray but Lord Somebody, who is tickling a guard's nose with a lace handkerchief](docs/pictures/rules.jpg)

Somebody decides that there was no corridor there after all.

![Lord Somebody runs along a pencil drawing, with a hand and a huge eraser close behind him](docs/pictures/eraser.jpg)

## Play it

    npm run dev        # then open http://localhost:4700
    npm test

It needs Node 22 or later, and nothing else: no packages, no build, no account. Arrow keys or W, A, S, D, and the space bar; or click on the signs; on a phone, tap them, or use the buttons, or swipe.

It's meant to be easier than such things used to be. The film slows down while it waits for you, each mistake buys you more time, a slip of the thumb costs nothing, and you start again where it went wrong. Before it begins, it asks how you would like it: it can wait forever, or play itself while you watch, or be a tape that somebody has recorded over. If you miss the old days, that's there too.

If you're stuck, there's a [walkthrough](docs/WALKTHROUGH.txt), in plain text, as there used to be. It takes all of this very seriously.

## The House Rules

![Four pages of the manual: a worn green cover; Lord Somebody's character sheet; half of a map on graph paper, marked secret; and page forty, on ramps and stairs, covered in an argument](docs/pictures/manual.jpg)

There's a [manual](manual/natural-one-manual.pdf), as there used to be one in the box: forty-four pages, and the friends' only copy. How to play is in it, and the legend, and a map that you aren't supposed to look at. They've all written in the margins. Somebody else has, too. There's a [booklet](manual/natural-one-manual-booklet.pdf) to print, fold and staple. Don't turn page 41 until you've finished.

## Learn from it

| You want to know                                                      | Read                                                                                                                   |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| How to make a cartoon out of lists of numbers                         | [`content/scenes/`](content/scenes), then [`src/tracks.js`](src/tracks.js)                                             |
| How a game can be tested without a screen                             | [`src/story.js`](src/story.js) and [`test/`](test)                                                                     |
| How to cut a drawing out of a green background                        | [`tools/cut.py`](tools/cut.py)                                                                                         |
| How to light a flat drawing, and give it a shadow                     | [`src/view.js`](src/view.js)                                                                                           |
| How to have a narrator who is never late, and may finish his sentence | [`src/narrator.js`](src/narrator.js), [`tools/speak.py`](tools/speak.py)                                               |
| How to write captions that people have time to read                   | [`content/captions.js`](content/captions.js), and its test                                                             |
| How to write for an orchestra without having one                      | [`content/music.js`](content/music.js), [`art/score.toml`](art/score.toml), [`tools/orchestra.py`](tools/orchestra.py) |
| How to let a tune go round without a hole in it                       | [`src/music.js`](src/music.js)                                                                                         |
| How to roll a twenty-sided die in 3D with no library                  | [`src/die.js`](src/die.js)                                                                                             |
| How to make somebody scream without recording anybody                 | `voice()` in [`src/sound.js`](src/sound.js)                                                                            |

Start with [`docs/HOW-IT-WORKS.md`](docs/HOW-IT-WORKS.md).

![Eight drawings of a demon running](docs/pictures/sheet.jpg)

## Who made it

By David Singer. A Malebolge Interactive Entertainment release of a Good With Computers production, paid for, in theory, by Infernal Obligations Unlimited. (Those three are invented. Sunday Protocol Games isn't.) AI tools were used in making it.

For mature audiences, 18 and up.\*
\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.

The code is under the Apache License 2.0. The names, characters, writing, pictures and music are not licensed: see [`LICENSE.md`](LICENSE.md). Copyright 2027 Sunday Protocol Games.
