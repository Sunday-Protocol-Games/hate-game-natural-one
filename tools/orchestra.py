# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0

"""Has the tunes played by an orchestra, and writes content/music/<tune>.mp3 and content/orchestra.js.

    sudo apt install fluidsynth fluid-soundfont-gm ffmpeg
    python3 -I tools/orchestra.py [tune ...]          (--fluidsynth and --font say where those two are, if elsewhere)

The orchestra is Fluid (R3) by Frank Wen, under the MIT license: thousands of single notes, played by people. This writes
down who plays which of them when, as a MIDI file, and fluidsynth looks up the notes and mixes them.

A tune's file is longer than the tune: the last notes ring on. The game starts the next round exactly when the tune is over,
while the end of the last one is still in the air, so there's no seam. LENGTHS in content/orchestra.js says when that is.
"""

import argparse
import json
import random
import re
import struct
import subprocess
import tempfile
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "content/music"
TICKS = 960  # for one second
RING = 2.5  # seconds for the last notes to fade

# The numbers are General MIDI's, and where each sits, from left (0) to right (127).
PLAYERS = {
    "piano": (0, 60), "celesta": (8, 50), "glockenspiel": (9, 78), "musicbox": (10, 64), "xylophone": (13, 84),
    "accordion": (21, 50), "guitar": (24, 78), "violin": (40, 44), "cello": (42, 78), "contrabass": (43, 84),
    "tremolo": (44, 54), "pizzicato": (45, 70), "harp": (46, 38), "timpani": (47, 64), "strings": (48, 60),
    "choir": (52, 64), "trumpet": (56, 80), "trombone": (57, 86), "tuba": (58, 72), "horns": (60, 40),
    "bassoon": (70, 74), "clarinet": (71, 54), "piccolo": (72, 46), "flute": (73, 50),
}  # fmt: skip
STRUCK = {"bassdrum": 36, "snare": 38, "crash": 49, "tambourine": 54, "shaker": 70, "woodblock": 76, "triangle": 81}
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def pitch(note):
    return STEPS[note[0]] + note.count("#") - note[1:].count("b") + 12 * (int(note[-1]) + 1)


def chord(name):
    minor = name.endswith("m")
    root = pitch(name.removesuffix("m") + "3")
    return root, root + (3 if minor else 4), root + 7


class Page:
    """The sheet music: everybody's notes, in ticks."""

    def __init__(self):
        self.parts = {}

    def note(self, who, at, long, key, loud):
        # Nobody is exactly in time, or exactly as loud as the last time.
        at = max(0, round((at + random.gauss(0, 0.005)) * TICKS))
        loud = max(1, min(127, round(loud + random.gauss(0, 3))))
        part = self.parts.setdefault("drums" if who in STRUCK else who, [])
        part += [(at, 1, 0x90, key, loud), (at + max(30, round(long * TICKS)), 0, 0x80, key, 0)]

    def write(self, path):
        channels = [n for n in range(16) if n != 9]
        assert len(self.parts) <= 16, "an orchestra can have fifteen kinds of players, and drums"
        tracks = [chunk(b"MTrk", b"\x00\xff\x51\x03" + (1_000_000).to_bytes(3, "big") + b"\x00\xff\x2f\x00")]
        for who, notes in self.parts.items():
            channel = 9 if who == "drums" else channels.pop(0)
            data = b"\x00" + bytes((0xB0 | channel, 91, 60))
            if who != "drums":
                program, place = PLAYERS[who]
                data += b"\x00" + bytes((0xB0 | channel, 10, place)) + b"\x00" + bytes((0xC0 | channel, program))
            last = 0
            for at, _, kind, key, loud in sorted(notes):
                data += number(at - last) + bytes((kind | channel, key, loud))
                last = at
            tracks.append(chunk(b"MTrk", data + b"\x00\xff\x2f\x00"))
        path.write_bytes(chunk(b"MThd", struct.pack(">HHH", 1, len(tracks), TICKS)) + b"".join(tracks))


def chunk(kind, data):
    return kind + struct.pack(">I", len(data)) + data


def number(n):
    out = [n & 127]
    while n := n >> 7:
        out.append(n & 127 | 128)
    return bytes(reversed(out))


def line(page, who, bars, begin, bar, count, loud, up=0, short=False):
    """A part, from the first bar to the last. If it has fewer bars than the tune, it starts again."""
    for b in range(count):
        notes = bars[b % len(bars)].split()
        each = bar / len(notes)
        for i, note in enumerate(notes):
            if note == ".":
                continue
            rest = next((k for k in range(i + 1, len(notes)) if notes[k] != "."), len(notes)) - i
            key = STRUCK[who] if who in STRUCK else 38 if note == "x" else pitch(note) + 12 * up
            long = each * (0.6 if short else rest * 0.95)
            accent = 8 if i == 0 else 0
            page.note(who, begin + b * bar + i * each, long, key, loud + accent)


def perform(tune, score):
    """The sheet music for all passes, and how many seconds it lasts."""
    page = Page()
    parts = [[bar.strip() for bar in part["notes"].split("|")] for part in tune.get("parts", [])]
    bar = score.get("bar") or tune["bar"]
    count = max((len(part) for part in parts), default=1)
    begin = 0
    for each in score["pass"]:
        for play in each.get("play", []):
            which, who, up, loud, *how = play.split()
            line(page, who, parts[int(which)], begin, bar, count, int(loud), int(up), "short" in how)
        for add in each.get("add", []):
            head, notes = add.split(":")
            who, loud, *how = head.split()
            bars = [b.strip() for b in notes.split("|")]
            assert len(bars) in (1, count), f"{who} has {len(bars)} bars, and the tune has {count}"
            line(page, who, bars, begin, bar, count, int(loud), 0, "short" in how)
        chords = [chord(name) for name in each.get("chords", "").split()]
        assert len(chords) in (0, count), f"{len(chords)} chords for {count} bars"
        three = parts and len(parts[0][0].split()) == 6
        beats = 3 if three else 4
        for b, keys in enumerate(chords):
            at = begin + b * bar
            for player in each.get("pad", []):
                who, loud = player.split()
                for key in keys:
                    page.note(who, at, bar * 0.98, key, int(loud))
            for player in each.get("off", []):
                who, loud = player.split()
                for i in range(beats):
                    for key in keys:
                        page.note(who, at + (i + 0.5) * bar / beats, bar / beats * 0.25, key, int(loud))
            for player in each.get("bass", []):
                who, loud = player.split()
                for i, key in ((0, keys[0]), (beats // 2, keys[2] - 12)):
                    page.note(who, at + i * bar / beats, bar / beats * 0.7, key - (12 if key > 47 else 0), int(loud))
        begin += count * bar
    return page, begin


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument("--fluidsynth", default="fluidsynth")
    ask.add_argument("--font", default="/usr/share/sounds/sf2/FluidR3_GM.sf2")
    ask.add_argument("names", nargs="*")
    told = ask.parse_args()
    script = "import('./content/music.js').then((m) => console.log(JSON.stringify(m.TUNES)))"
    tunes = json.loads(subprocess.run(["node", "-e", script], cwd=ROOT, check=True, capture_output=True).stdout)
    scores = tomllib.loads((ROOT / "art/score.toml").read_text())
    assert not tunes.keys() - scores.keys(), f"nobody plays {tunes.keys() - scores.keys()}"
    OUT.mkdir(exist_ok=True)
    lengths = {}
    for name, score in scores.items():
        random.seed(name)
        page, seconds = perform(tunes.get(name, {}), score)
        if not score.get("once"):
            lengths[name] = round(seconds, 3)
        if told.names and name not in told.names:
            continue
        with tempfile.TemporaryDirectory() as folder:
            midi, raw = Path(folder, "a.mid"), Path(folder, "a.wav")
            page.write(midi)
            play = [told.fluidsynth, "-ni", "-g", "0.5", "-r", "44100", "-o", "synth.reverb.room-size=0.6"]
            subprocess.run([*play, "-F", raw, told.font, midi], check=True, capture_output=True)
            # Quiet tunes stay a little quieter than loud ones: each is only brought halfway to the same loudness.
            heard = subprocess.run(["ffmpeg", "-i", raw, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
            level = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", heard.stderr)[-1])
            gain = -18 - level + (-3 if level < -30 else 0)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", raw, "-t", str(seconds + RING)]
                + ["-af", f"volume={gain:.1f}dB,alimiter=limit=0.9:level=0,afade=t=out:st={seconds + RING - 0.8}:d=0.8"]
                + ["-map_metadata", "-1", "-b:a", "112k", OUT / f"{name}.mp3"],
                check=True,
            )
        size = (OUT / f"{name}.mp3").stat().st_size // 1024
        print(f"{name}: {seconds:.1f} s, {len(page.parts)} kinds of players, it was {level} LUFS, {size} KB")
    (ROOT / "content/orchestra.js").write_text(
        "// Written by tools/orchestra.py: after how many seconds each tune starts again.\n\n"
        f"export const LENGTHS = {json.dumps(lengths, indent=2)};\n"
    )


if __name__ == "__main__":
    main()
