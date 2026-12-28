#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Cuts the drawings in art/drawings/ out of their green background and files them for the game: python3 -I tools/cut.py

A sheet holds the drawings of one movement in a grid. For each, this keeps only the part that is drawn, and writes down
where that part belongs, so that the drawings stay in register when they follow each other. This was once done with pegs:
every sheet of paper had the same holes. Here the peg is the bottom middle of the drawing's cell, or the soles of the feet."""
import io
import json
import math
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
FROM, TO = ROOT / "art/drawings", ROOT / "content/art"
# Everybody who plays has to fetch these, so they're pressed as hard as each kind can bear. Flat color between ink lines looks
# the same at 75 as at 88. A painted wall loses its brushwork there, and the face in the glass, which is dark and soft, goes
# pink. `method` 6 takes longer to make them, and that's only our time.
DRAWN, PAINTED, SHADED = ({"quality": quality, "method": 6} for quality in (75, 80, 84))
AGAIN = {"company", "pinch"}  # these are used once more after they're cut, so they're kept whole until then


def letters():
    font, plain = TTFont(ROOT / "content/fonts/BowlbyOne-Regular.woff2"), io.BytesIO()
    font.flavor = None
    font.save(plain)
    return plain.getvalue()


LETTERS = letters()

# name: columns, rows, peg ("cell": the cell's own bottom middle; "feet": the drawing's lowest point, under its middle;
# "base": its lowest point, under the middle of what it stands on; "middle": its own middle, for what flies and turns)
SHEETS = {
    "arrive": (4, 2, "feet"), "recoil": (3, 2, "feet"), "door": (3, 2, "cell"), "run": (4, 2, "cell"), "dive": (3, 2, "feet"),
    "flat": (3, 2, "feet"), "peek": (3, 2, "cell"), "dash": (4, 2, "cell"), "swing": (3, 2, "feet"), "cheese": (3, 2, "cell"),
    "cheesed": (3, 2, "feet"), "sneak": (4, 2, "feet"), "cat": (3, 2, "cell"), "dodge": (3, 2, "feet"), "triumph": (3, 2, "feet"),
    "dust": (3, 2, "feet"), "four": (1, 1, "feet"), "pen": (1, 1, "cell"), "chandelier": (1, 1, "cell"), "title": (1, 1, "cell"),
    "car": (3, 2, "cell"), "oops": (3, 1, "feet"), "raccoon": (3, 2, "cell"), "parked": (2, 1, "feet"), "carry": (4, 2, "cell"), "load": (3, 2, "feet"),
    "spill": (3, 2, "feet"), "sprinkler": (3, 2, "base"), "socks": (4, 2, "cell"), "indoors": (3, 2, "feet"), "ow": (3, 2, "feet"),
    "seated": (3, 1, "feet"), "tabby": (3, 2, "feet"), "chip": (3, 2, "feet"), "hand": (3, 1, "cell"), "crunch": (3, 2, "feet"), "dipped": (3, 1, "cell"),
    "thirsty": (3, 2, "feet"), "surf": (3, 2, "feet"), "swell": (3, 2, "feet"), "laundry": (3, 1, "cell"), "fizz": (3, 2, "cell"), "lid": (2, 1, "feet"),
    "guzzle": (2, 1, "feet"), "bang": (3, 2, "feet"), "bits": (3, 2, "middle"), "tug": (2, 1, "feet"), "downed": (3, 1, "feet"), "neighbor": (2, 2, "cell"), "wave": (2, 1, "cell"),
    "brother": (3, 2, "cell"), "toy": (3, 2, "feet"), "pinch": (2, 1, "cell"), "flown": (3, 1, "cell"), "dino": (2, 1, "cell"), "dinosaur": (1, 1, "feet"),
    "slipper": (2, 1, "feet"), "sleeve": (1, 1, "cell"), "firewalk": (3, 2, "feet"), "bricked": (2, 1, "feet"),
    "borrow": (2, 1, "cell"), "beam": (1, 1, "feet"), "spire": (1, 1, "feet"),
    "fridge": (2, 1, "feet"), "fetch": (3, 2, "feet"), "cubes": (3, 1, "middle"), "snoop": (2, 1, "cell"), "guard": (3, 1, "feet"), "arrow": (1, 1, "middle"),
    "stroll": (3, 2, "feet"), "pinned": (2, 1, "feet"), "quarrel": (2, 1, "cell"), "rubber": (1, 1, "cell"), "rubbed": (3, 1, "feet"), "nofloor": (3, 2, "feet"),
    "pencil": (1, 1, "middle"), "drawndoor": (2, 1, "feet"), "hero": (3, 2, "feet"), "rival": (3, 2, "feet"), "upset": (3, 2, "feet"), "lent": (3, 3, "middle"),
    "stamped": (3, 2, "feet"), "trip": (3, 2, "feet"), "dare": (1, 1, "cell"), "dread": (1, 1, "cell"), "triumphant": (1, 1, "cell"),
    "guestcar": (3, 1, "cell"), "guestcarry": (3, 2, "feet"), "guestin": (3, 2, "feet"), "fled": (3, 1, "feet"), "five": (1, 1, "cell"), "five-roar": (1, 1, "cell"),
    "lamp": (1, 1, "feet"), "company": (2, 2, "cell"), "party": (1, 1, "cell"), "party-hush": (1, 1, "cell"), "party-roar": (1, 1, "cell"),
}
# The image tool put a mouse into one of these and an armchair into the other. Only the largest thing in them is wanted.
ALONE = {("indoors", 0), ("indoors", 5), ("rival", 0)}  # and four staples have flown into the next cell
LONG_ARM = ("cat", 5)
STAINED = {("crunch", 2)}  # a little of the green got into the lining of his cloak, which is orange
TEAL = {"car", "oops", "surf", "laundry", "fizz", "lid", "guzzle", "bang", "fridge", "fled", "lent"}  # the car's door and the soda are nearly as green as the background
PAINTINGS = ["gate", "corridor", "hall", "vault", "table", "street", "yard", "home", "kitchen", "chasm", "well", "attic", "open", "sky", "pocket", "bricks",
             "counter", "nextwindow", "sheet", "ramp", "sketch", "chapel", "room"]
TOWERS = ["shaft"]  # paintings that go by from top to bottom
TOO_GREEN = {"surf", "laundry"}  # the soda came out greener here than in the fountain
WHITE = {"borrow"}  # nothing in it is green, so what looks green is the background shining through
BLACK = 9  # the faces' background is no brighter than this
# columns, rows, and how many of them are used. In the end's last three he held his pen all wrong; `watcher-pen` has the hand round it.
FACES = {"watcher": (4, 2, 8), "watcher-look": (4, 2, 8), "watcher-end": (3, 2, 3), "watcher-pen": (3, 2, 5), "watcher-tap": (3, 2, 6)}
# What comes from out of the picture goes on past its cell: its last rows are drawn out this far.
LONGER = {"rubber": -700, "guzzle": -700, "pinch": -900, "brother": 900, "flown": 800, "dino": 800}


def whole_of(name, cell):
    """Where a drawing waits, with nothing lost, for whoever uses it again. Made small twice, it would be spoiled twice."""
    return Path(tempfile.gettempdir()) / f"natural-one-{name}-{cell}.png"


def ungreen(picture, from_=45):
    """How much greener than anything else a dot is says how much of the background shows through it."""
    rgb = np.asarray(picture.convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    excess = g - np.maximum(r, b)
    alpha = 1 - np.clip((excess - from_) / (175 - from_), 0, 1)
    edge = ndimage.binary_dilation(alpha < 0.98, iterations=2)
    rgb[..., 1] = np.where(edge, np.minimum(g, np.maximum(r, b)), g)
    return np.dstack([rgb, alpha * 255]).astype(np.uint8)


def sheet(name):
    columns, rows, peg = SHEETS[name]
    dots = ungreen(Image.open(FROM / f"{name}.png"), 95 if name in TEAL else 45)
    if name in TOO_GREEN:
        r, g, b = (dots[..., i].astype(int) for i in range(3))
        soda = (g > b) & (g > r + 25) & (b > r + 15)
        dots[soda, 1], dots[soda, 2] = b[soda], g[soda]
    if name in WHITE:
        dots[..., 1] = np.minimum(dots[..., 1], dots[..., 0])
    dots = dice(name, dots)
    height, width = dots.shape[:2]
    # A drawing may reach over the edge of its cell, so each blob of ink goes to the cell its middle is in, whole.
    blobs, count = ndimage.label(dots[..., 3] > 40, np.ones((3, 3)))
    middles = ndimage.center_of_mass(np.ones_like(blobs), blobs, range(1, count + 1))
    sizes = ndimage.sum(np.ones_like(blobs), blobs, range(1, count + 1))
    owner = np.zeros(count + 1, int) - 1
    for blob, ((y, x), size) in enumerate(zip(middles, sizes), 1):
        if size >= 12:
            owner[blob] = min(int(y * rows / height), rows - 1) * columns + min(int(x * columns / width), columns - 1)
    whose = ndimage.grey_dilation(owner[blobs], size=(3, 3))
    frames = []
    for cell in range(columns * rows):
        mine = whose == cell
        if (name, cell) in ALONE:
            mine &= blobs == max((n for n in range(1, count + 1) if owner[n] == cell), key=lambda n: sizes[n - 1])
        ys, xs = np.where(mine & (dots[..., 3] > 8))
        top, bottom, left, right = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        part = dots[top:bottom, left:right].copy()
        part[~mine[top:bottom, left:right], 3] = 0
        if (name, cell) in STAINED:
            r, g, b = (part[..., i].astype(int) for i in range(3))
            lime = (g > b + 40) & (g > r * 0.62) & (r < 235) & (g > 50)
            lime = ndimage.binary_closing(lime, iterations=2) & (np.maximum(r, g) > 50)
            light = np.maximum(r, g)[lime] / 215
            part[lime, :3] = np.clip(light[:, None] * [250, 105, 10], 0, 255)
        if (name, cell) == LONG_ARM:
            # The drawing stops at the shoulder's height, and the arm has to come from out of the picture. Turned over at the
            # cut, the arm goes on without a seam.
            part = part[6:]  # not the row where the green shone through
            arm = part[:230]
            part = np.concatenate([arm[::-1], arm, arm[::-1], part])
            top -= 3 * 230 - 6
        if (name, cell) == ("rival", 5):
            # An angel's fire is green and blue. It was painted blue all over, for a green flame would have gone with the background.
            r, g, b = (part[..., i].astype(np.float32) for i in range(3))
            deep = np.clip((b - g - 50) / 70, 0, 1) * np.clip((b - 165) / 30, 0, 1) * np.clip((90 - r) / 40, 0, 1)
            high, wide = part.shape[0] * 0.23, part.shape[1]
            deep[: int(high), int(wide * 0.3) : int(wide * 0.392)] *= b[: int(high), int(wide * 0.3) : int(wide * 0.392)] > 225  # but the pen is his, and it is dark blue
            for i, to in enumerate((r * 0.4, 60 + b * 0.55, 40 + b * 0.38)):
                part[..., i] = np.clip(part[..., i] * (1 - deep) + to * deep, 0, 255)
        if name == "four":
            numbers(part, left, top, width)
        if (by := LONGER.get(name, 0)) < 0:
            more = np.asarray(Image.fromarray(part[2:6]).resize((part.shape[1], -by)))
            part, top = np.concatenate([more, part[2:]]), top + by + 2
        elif by:
            more = np.asarray(Image.fromarray(part[-8:-4]).resize((part.shape[1], by)))
            part, bottom = np.concatenate([part[:-4], more]), bottom + by - 4
        if name == "laundry":
            part, left = long_log(part, dots, left, top)
        file = f"{name}-{cell}.webp"
        Image.fromarray(part).save(TO / file, **DRAWN)
        if name in AGAIN:
            Image.fromarray(part).save(whole_of(name, cell))
        if peg == "feet":
            x, y = (left + right) / 2, bottom
        elif peg == "middle":
            x, y = (left + right) / 2, (top + bottom) / 2
        elif peg == "base":
            stands = np.where(part[-20:, :, 3].max(0) > 128)[0]
            x, y = left + (stands.min() + stands.max()) / 2, bottom
        else:
            x, y = (cell % columns + 0.5) * width / columns, (cell // columns + 1) * height / rows
        frames.append([int(left - x), int(top - y), int(right - left), int(bottom - top)])
    return name, frames


# Everything in `company-whole` that is in front of the three friends: the cardboard screen, the tabletop, and all below it.
IN_FRONT = [(0, 474), (113, 474), (117, 455), (130, 440), (165, 428), (157, 344), (225, 372), (280, 363), (332, 369), (393, 341), (390, 389), (480, 387),
            (630, 388), (700, 392), (750, 397), (800, 408), (850, 421), (880, 437), (896, 455), (898, 474), (1024, 474), (1024, 1024), (0, 1024)]


def company(frames):
    """The three friends were drawn from the table up. `company-whole` is the first of the four drawings, finished down to
    the floor. This puts all four of them behind its table and in front of its chairs."""
    size, peg = (1024, 1024), (507, 525)
    picture = Image.open(FROM / "company-whole.png").convert("RGB")
    whole = dice("company-whole", ungreen(picture))
    # Nothing in it is green, so what is dark green is the shadow on the floor.
    r, g, b = (np.asarray(picture).astype(int)[..., i] for i in range(3))
    shadow = (g > r + 40) & (g > b + 40) & (g < 200)
    whole[shadow] = (30, 10, 20, 90)
    whole = Image.fromarray(whole).resize(size, Image.LANCZOS)
    mask = Image.new("L", (4096, 4096))
    ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in IN_FRONT], fill=255)
    front = np.asarray(whole).copy()
    front[..., 3] = (front[..., 3] * (np.asarray(mask.resize(size, Image.LANCZOS)) / 255)).astype(np.uint8)

    def pose(n):
        one = Image.new("RGBA", size)
        one.alpha_composite(Image.open(whole_of("company", n)).convert("RGBA"), (peg[0] + frames[n][0], peg[1] + frames[n][1]))
        return one

    poses = [pose(n) for n in range(4)]
    # Of the chairs' backs, what the first drawing doesn't hide. When they lean, a little more is seen, so each arch goes on
    # behind them the way it was going.
    backs = np.asarray(whole).copy()
    hidden = ndimage.binary_dilation(np.asarray(poses[0])[..., 3] > 20, iterations=3)
    backs[hidden, 3] = 0
    band = slice(270, 345)
    for way, shoulder in ((1, np.where(hidden[band].any(0))[0].min()), (-1, np.where(hidden[band].any(0))[0].max())):
        edge = shoulder - way * 2
        height = [np.where(backs[band, x, 3] > 128)[0].min() for x in (edge - way * 12, edge)]
        slope = (height[1] - height[0]) / 12
        arch = backs[band, edge].copy()
        arch[height[1] + 27 :, 3] = 0  # not the spindles
        for step in range(1, 46):
            up = round(slope * step * (1 - step / 90))  # and flatter toward the top
            part, ink = backs[band, edge + way * step], np.roll(arch, up, 0)
            free = ink[:, 3] > part[:, 3]
            part[free] = ink[free]
    made = []
    for n, one in enumerate(poses):
        paper = Image.fromarray(backs)
        paper.alpha_composite(one)
        dots = np.asarray(paper).copy()
        dots[474:, :, 3] = 0  # their old table, cut off in a straight line
        paper = Image.fromarray(dots)
        paper.alpha_composite(Image.fromarray(front))
        left, top, right, bottom = paper.getchannel("A").point(lambda a: 255 * (a > 8)).getbbox()
        paper.crop((left, top, right, bottom)).save(TO / f"company-{n}.webp", **DRAWN)
        made.append([left - peg[0], top - peg[1], right - left, bottom - top])
    return made


def number(what, size, turn):
    """A numeral in the signs' own letters, white with a dark edge, turned."""
    picture = Image.new("RGBA", (size * 3, size * 3))
    font = ImageFont.truetype(io.BytesIO(LETTERS), size)
    ImageDraw.Draw(picture).text((size * 1.5, size * 1.5), what, "#fff8dc", font, "mm", stroke_width=max(1, size // 14), stroke_fill="#0a1560")
    return picture.rotate(turn, Image.BICUBIC)


# The painted dice came without numerals, and one of the white ones had two sides with 2. Of each side: its numeral, and its
# three corners, first the one that the numeral's head points to. Which number is next to which is as in `src/die.js`.
GOLD, CREAM = ("#f2ae2e", "#0c1512"), ("#ffe9c4", "#5a0a08")
DICE = {
    "dare": (GOLD, [(20, (792, 12), (843, 84), (733, 100)), (18, (792, 12), (733, 100), (695, 50)), (14, (792, 12), (867, 65), (843, 84)),
                    (8, (843, 84), (783, 188), (733, 100)), (10, (733, 100), (783, 188), (683, 128)), (12, (843, 84), (876, 150), (783, 188)),
                    (6, (733, 100), (683, 128), (695, 50)), (2, (843, 84), (867, 65), (876, 150))]),
    "table": (GOLD, [(20, (122, 522), (163, 550), (113, 562)), (18, (122, 522), (113, 562), (80, 555)), (8, (163, 550), (148, 606), (113, 562)),
                     (6, (113, 562), (89, 606), (80, 555)), (10, (113, 562), (148, 606), (89, 606)), (12, (163, 550), (178, 590), (148, 606))]),
    "quarrel": (CREAM, [(7, (429, 782), (448, 814), (410, 814)), (7, (1188, 783), (1207, 815), (1169, 815)), (4, (520, 206), (533, 241), (497, 235))]),
    "company-whole": (CREAM, [(7, (712, 525), (731, 557), (693, 557))]),
}
SPOTS = {"quarrel": [(362, 811, 3), (1118, 812, 3)], "company-whole": [(657, 561, 3)]}  # sheet: (x, y) of the third pip on the left side of a white die, and how large


def on_side(what, corners, colors, size):
    """A numeral laid flat on a side of a die, in a picture of this size."""
    text = f"{what}." if what in (6, 9) else str(what)
    wide = 400  # the side as it is when it faces us, its head at the top
    flat = Image.new("RGBA", (wide, wide))
    font = ImageFont.truetype(io.BytesIO(LETTERS), round(wide * (0.42 if len(text) == 1 else 0.31)))
    ImageDraw.Draw(flat).text((wide / 2, wide * 0.6), text, colors[0], font, "mm", stroke_width=10, stroke_fill=colors[1])
    here = np.array([(wide / 2, 0, 1), (wide, wide * 0.866, 1), (0, wide * 0.866, 1)], float)
    there = np.array([(x * 4, y * 4, 1) for x, y in corners], float)
    back = np.linalg.solve(there, here)  # from the picture's dots to the side's
    left, top = (min(c[i] for c in corners) - 2 for i in (0, 1))
    box = [max(c[i] for c in corners) + 2 - o for i, o in ((0, left), (1, top))]
    move = np.array([(1, 0, 0), (0, 1, 0), (left * 4, top * 4, 1)], float) @ back
    one = flat.transform((box[0] * 4, box[1] * 4), Image.AFFINE, tuple(move[:, 0]) + tuple(move[:, 1]), Image.BICUBIC)
    whole = Image.new("RGBA", size)
    whole.paste(one.resize(box, Image.LANCZOS), (left, top))
    return whole


def dice(name, dots):
    """Writes on a sheet's dice what the painter left out. The gold edges, the light on the stone and his fingers stay on top."""
    if name not in DICE and name not in SPOTS:
        return dots
    picture = Image.fromarray(dots)
    if name in DICE:
        colors, sides = DICE[name]
        light = dots[..., :3].max(2).astype(np.float32)
        for what, *corners in sides:
            one = np.asarray(on_side(what, corners, colors, picture.size)).copy()
            if colors is GOLD and (name, what) != ("dare", 18):  # that one is under the shine, and has to be on top of it
                one[..., 3] = (one[..., 3] * np.clip((215 - light) / 40, 0, 1)).astype(np.uint8)
            picture.alpha_composite(Image.fromarray(one))
    for x, y, r in SPOTS.get(name, []):
        spot = Image.new("RGBA", (80, 80))
        ImageDraw.Draw(spot).ellipse((40 - r * 6.4, 40 - r * 8, 40 + r * 6.4, 40 + r * 8), fill="#1d130c")
        picture.alpha_composite(spot.resize((10, 10), Image.LANCZOS), (x - 5, y - 5))
    return np.asarray(picture).copy()


def numbers(part, left, top, width):
    """Such a die is read at its point. On each side, the three numerals stand each with its head toward its own corner."""
    face = Image.fromarray(part)
    corners, middle = {"4": (0.501, 0.272), "1": (0.083, 0.872), "2": (0.922, 0.872)}, (0.501, 0.672)  # of the drawing's width
    for what, (x, y) in corners.items():
        k = 0.5 if what == "4" else 0.46
        size = round(width * (0.25 if what == "4" else 0.2))
        one = number(what, size, math.degrees(math.atan2(middle[0] - x, middle[1] - y)))
        at = [round((c + (m - c) * k) * width - size * 1.5 - o) for c, m, o in zip((x, y), middle, (left, top))]
        face.alpha_composite(one, (max(0, at[0]), max(0, at[1])), (max(0, -at[0]), max(0, -at[1])))
    part[:] = np.asarray(face)


def long_log(part, dots, left, top):
    """He was drawn over a short log. A beam goes from wall to wall, so a clean piece of it is laid on again and again."""
    def edges(alpha):  # the first and last row of the log, looking down from its middle
        middle = 412
        rows = np.where(alpha < 128)[0]
        return rows[rows < middle].max() + 1, rows[rows > middle].min()
    first, last = edges(dots[:, 946, 3])
    piece = dots[first:last, 926:966]
    ends = np.where(part[412 - top, :, 3] > 128)[0]
    side, wide = 960, part.shape[1]
    out = np.zeros((part.shape[0], wide + 2 * side, 4), np.uint8)
    out[:, side:side + wide] = part
    # He was drawn over a log that isn't quite level, so each half is as high as the end that it covers.
    for from_, end in ((ends[0] + 60, ends[0] + 25), (side + ends[-1] - 14, ends[-1] - 14)):
        first, last = edges(np.pad(part[:, end, 3], (top, 0)))
        one = np.asarray(Image.fromarray(piece).resize((40, last - first)))
        out[first - top:last - top, from_:from_ + side] = np.concatenate([one, one[:, ::-1]] * 12, axis=1)
    return out, left - side


def fingers(peg):
    """The hand that picks him up, before it has him: the first drawing of `pinch`, down to the fingertips."""
    part = Image.open(whole_of("pinch", 0))
    down = 385 - 1024 - peg[1]
    part.crop((0, 0, part.width, down)).save(TO / "fingers-0.webp", **DRAWN)
    return [[peg[0], peg[1], part.width, down]]


def staple():
    """The staples on their way: what flies to the left of the angel with the stapler."""
    picture = Image.open(FROM / "rival.png")
    dots = ungreen(picture)[: picture.height // 2, : picture.width // 3]
    blobs, count = ndimage.label(dots[..., 3] > 40, np.ones((3, 3)))
    sizes = ndimage.sum(np.ones_like(blobs), blobs, range(1, count + 1))
    boxes = ndimage.find_objects(blobs)
    small = [n for n, (down, across) in enumerate(boxes, 1) if sizes[n - 1] > 30 and down.stop - down.start < 40 and across.start > dots.shape[1] * 0.7]
    ys, xs = np.where(np.isin(blobs, small))
    one = Image.fromarray(dots).crop((xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4))
    one = one.resize((one.width * 2, one.height * 2), Image.BICUBIC)
    one.save(TO / "staple-0.webp", **DRAWN)
    return [[-one.width // 2, -one.height // 2, one.width, one.height]]


def inkheart():
    """What the great stamp leaves on the floor, seen from the side as a floor is."""
    size = 4
    picture = Image.new("RGBA", (300 * size, 84 * size))
    pen = ImageDraw.Draw(picture)
    red = (196, 30, 46, 215)
    pen.ellipse((8 * size, 6 * size, 292 * size, 78 * size), outline=red, width=9 * size)
    turns = [i * math.pi / 60 for i in range(120)]
    pen.polygon([((150 + 4.6 * 16 * math.sin(t) ** 3) * size, (40 - 1.45 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) * size) for t in turns], fill=red)
    picture.resize((300, 84), Image.LANCZOS).save(TO / "inkheart-0.webp", **DRAWN)
    return [[-150, -42, 300, 84]]


def stem():
    """The rest of the fountain, below its crown: the lowest rows of each drawing, drawn out long."""
    dots = ungreen(Image.open(FROM / "fizz.png"), 95)
    height, width = dots.shape[:2]
    frames = []
    for cell in range(6):
        x, y = cell % 3 * width // 3, cell // 3 * height // 2
        one = dots[y:y + height // 2, x:x + width // 3]
        middle = one[:, one.shape[1] // 2, 3]
        end = np.where(middle > 200)[0].max() - 6
        row = one[end - 4:end].copy()
        near = np.abs(np.arange(row.shape[1]) - row.shape[1] / 2) < 130
        row[:, ~near] = 0
        part = np.asarray(Image.fromarray(row).resize((row.shape[1], 900)))
        Image.fromarray(part).save(TO / f"stem-{cell}.webp", **DRAWN)
        frames.append([-row.shape[1] // 2, int(end - 3 - height // 2), int(row.shape[1]), 900])
    return frames


def painting(name):
    picture = Image.open(FROM / f"{name}.png").convert("RGB").resize((1536, 1024))
    if name == "table":  # the little blue die has numerals too
        for x, y, turn in ((217, 613, -22), (245, 611, 22)):
            one = number("4", 17, -turn)
            picture.paste(one, (x - 25, y - 25), one)
        picture = Image.fromarray(dice(name, np.asarray(picture.convert("RGBA")))).convert("RGB")
    if name == "home":
        # The table is drawn now, with the friends round it, so the kitchen comes from a painting without one.
        bare = Image.open(FROM / "home-bare.png").convert("RGB").resize((1536, 1024))
        kitchen = np.clip((np.arange(1536) - 1000) / 40, 0, 1) * 255
        picture.paste(bare, (0, 0), Image.fromarray(np.tile(kitchen, (1024, 1)).astype(np.uint8)))
    picture.save(TO / f"{name}.webp", **PAINTED)


def poster():
    """The poster in four layers: the sky and its moon, two banks of clouds, and everything in front of them."""
    Image.open(FROM / "poster-sky.png").convert("RGB").resize((1536, 1024)).save(TO / "poster.webp", **PAINTED)
    front = ungreen(Image.open(FROM / "poster-front.png"), 95)
    Image.fromarray(front).save(TO / "poster-front.webp", **DRAWN)
    for name in ("poster-clouds", "poster-wisps"):
        # Painted on black, so how light a dot is says how much cloud there is, and the black can be taken out of its color.
        dots = np.asarray(Image.open(FROM / f"{name}.png").convert("RGB").resize((1536, 1024))).astype(np.float32)
        thick = np.clip((dots.max(axis=2) - 10) / 150, 0, 1)
        color = np.clip(dots / np.maximum(thick, 0.05)[..., None], 0, 255)
        x = np.arange(1536)
        thick = thick * np.clip(np.minimum(x, 1535 - x) / 150, 0, 1)  # no cloud ends in a straight line where the painting did
        Image.fromarray(np.dstack([color, thick * 255]).astype(np.uint8)).save(TO / f"{name}.webp", **PAINTED)


def tower(name):
    """A wall without an end: the painting's top is laid softly over its bottom, so that it can follow itself."""
    dots = np.asarray(Image.open(FROM / f"{name}.png").convert("RGB").resize((1536, 2304))).astype(np.float32)
    k = np.linspace(0, 1, 256)[:, None, None]
    top = dots[:256] * k + dots[2048:] * (1 - k)
    Image.fromarray(np.concatenate([top, dots[256:2048]]).astype(np.uint8)).save(TO / f"{name}.webp", **PAINTED)


def ease(k):
    """From 0 to 1 without a corner at either end. The eye finds the place where a fade begins if it begins suddenly."""
    k = np.clip(k, 0, 1)
    return k * k * k * (k * (6 * k - 15) + 10)


def soft(width):
    """The picture stops at his shoulders, and light in glass doesn't stop, so it fades out at the sides and the bottom.

    The fade is narrow at the top, to keep the tips of his ears, and gets wider toward the shoulders, which are what
    reaches the edge. It is nothing at all by the time it gets there, so there is no edge to see."""
    from_edge = width / 2 - np.abs(np.arange(640) - 319.5)
    reach = 45 + 150 * ease((np.arange(640) - 300) / 170)
    side = ease((from_edge[None, :] - 3) / reach[:, None])
    down = np.clip((660 - np.arange(640)) / 170, 0, 1) ** 0.8
    return (side * down[:, None])[..., None]


def face(name):
    """The face in the glass. Every cell is set on the same spot, by its eyes' height and its middle, at the same size."""
    columns, rows, used = FACES[name]
    picture = Image.open(FROM / f"{name}.png").convert("RGB")
    w, h = picture.width / columns, picture.height / rows
    for cell in range(used):
        x, y = cell % columns * w, cell // columns * h
        one = picture.crop((int(x) + 2, int(y) + 2, int(x + w) - 2, int(y + h) - 2))
        one = one.resize((round(one.width * 640 / one.height), 640))
        room = Image.new("RGB", (640, 640))
        room.paste(one, ((640 - one.width) // 2, 0))
        # The background was painted nearly black, and nearly black is a gray rectangle once it's light in glass.
        dots = np.clip(np.asarray(room).astype(np.float32) - BLACK, 0, None) * 255 / (255 - BLACK)
        room = Image.fromarray((dots * soft(one.width)).astype(np.uint8))
        room.save(TO / f"{name}-{cell}.webp", **SHADED)


if __name__ == "__main__":
    TO.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(8) as pool:
        frames = dict(pool.map(sheet, SHEETS))
        frames["stem"] = stem()
        frames["staple"], frames["inkheart"] = staple(), inkheart()
        frames["fingers"] = fingers(frames["pinch"][0])
        frames["company"] = company(frames["company"])
        poster()
        list(pool.map(painting, PAINTINGS))
        list(pool.map(tower, TOWERS))
        list(pool.map(face, FACES))
    lines = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in frames.items())
    (ROOT / "content/pegs.js").write_text(
        "// Copyright 2027 Sunday Protocol Games\n\n// Made by tools/cut.py. For each drawing of each sheet: where its left"
        " and top edge lie from its peg, and its size.\n\n// prettier-ignore\nexport const PEGS = {\n" + lines + ",\n};\n")
    print(sum(len(v) for v in frames.values()), "drawings;", sum(f.stat().st_size for f in TO.iterdir()) // 1024, "KB")
