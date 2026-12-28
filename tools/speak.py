# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0

"""The two narrators: reads the lines on the picture and the cards aloud, into content/voice/.

    python3 -m venv voice && voice/bin/pip install chatterbox-tts faster-whisper
    voice/bin/python -I tools/speak.py art/voices content/voice [names of lines]

Both are machines, and neither is meant to sound like anybody: Chatterbox (MIT license) acts a line, and speaks like
whoever it is given as a reference. So it's given other machines: "bm_lewis" and "bm_george" of Kokoro-82M (Apache 2.0),
reading a few sentences. Never give it a person. The first narrator is then taken lower, so that nobody mixes them up.

It can't be told how to say a line, and it sometimes mumbles. So each line is said a few times; another machine
(Whisper, MIT license) listens and writes down what it hears; and of the takes with the right words, the best is kept.
A line that is in the folder already is left alone, unless it's asked for by name.
"""

import difflib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
HAMMY = {1: 0.7, 2: 0.85}  # how much each may overact
STRICT = {1: 0.65, 2: 0.35}  # how closely he keeps to the reference, and so to its accent
LOWER = {1: 0.95, 2: 1.0}  # of the pitch, and of the size of the man
QUICKER = 1.18  # as much as a line may be hurried if there's little time
BYTES = 6000  # a second, at 48 kbit/s
WARM = ["equalizer=f=110:t=q:w=0.9:g=3", "equalizer=f=320:t=q:w=1:g=-2"]
ROOM = [
    "highpass=f=50", "equalizer=f=3200:t=q:w=1:g=2", "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2",
    "aecho=0.9:0.5:23|41:0.10|0.06", "loudnorm=I=-17:TP=-1.5", "aresample=44100",
]  # fmt: skip

# He finds this remarkable, and is too polite to say so: of several takes, the one that climbs at the end is kept.
EYEBROW = set("""cruise can gap binned bell mine sat walk inside point alcove peek flat jump toe claw taken tremble roof
borrow hung moonrise fall goodnight pocketed slippered pricked window snoop arrow crowned fletched drawing ordinary
throughdoor rubbedout shining ten cat reach angel tape parcel approved loot oneumbrella natural parkedin kept whatplay
borrowed blanket standing insidehome smallone neighbor swelling gulp peeking""".split())
# It could not have ended otherwise: the take that falls the furthest.
GRAVE = set("""parked hedged spilled beaten bonk eaten over popped one rubber everything itsaone stairs vow low dipped crumb
notasked stopped thatwas dishes catcomes fell iced pinned batted dark""".split())


def aloud(text):
    """What is written, as it's said."""
    if text == "You rolled a 1.":
        return "You rolled a one!"
    for number, word in (("20", "twenty"), ("1", "one"), ("4", "four")):
        text = re.sub(rf"\b{number}\b", word, text)
    return re.sub(r"[“”()]", "", text)


def words(text):
    text = text.lower().replace("’", "'")
    for number, word in (("40", "forty"), ("20", "twenty"), ("10", "ten"), ("11", "eleven"), ("1", "one"), ("4", "four")):
        text = re.sub(rf"\b{number}\b", word, text)
    return re.sub(r"[^a-z' ]", " ", text.replace("-", " ")).split()


def ending(sound, rate):
    """How far the voice climbs (above 0) or falls (below 0) at the end, in octaves."""
    pitch = librosa.pyin(sound.astype(np.float32), fmin=55, fmax=400, sr=rate)[0]
    pitch = pitch[~np.isnan(pitch)]
    if len(pitch) < 20:
        return 0
    return float(np.log2(np.median(pitch[-6:]) / np.median(pitch)))


class Narrator:
    def __init__(self, desk):
        self.voice = ChatterboxTTS.from_pretrained("cpu")
        self.ears = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
        self.voices = {}
        for who, name in ((1, "first"), (2, "second")):
            self.voice.prepare_conditionals(str(desk / f"{name}.wav"), exaggeration=HAMMY[who])
            self.voices[who] = self.voice.conds

    def heard(self, sound):
        sound = librosa.resample(sound, orig_sr=self.voice.sr, target_sr=16000)
        return " ".join(part.text for part in self.ears.transcribe(sound, beam_size=2)[0])

    def say(self, who, text, seed, room, wish):
        """The best of a few takes, and how much of the text could be understood."""
        self.voice.conds = self.voices[who]
        rate, asked, takes = self.voice.sr, words(aloud(text)), []
        for take in range(6):
            torch.manual_seed(seed + take * 1000)
            sound = self.voice.generate(aloud(text), exaggeration=HAMMY[who], cfg_weight=STRICT[who]).squeeze().cpu().numpy()
            loud = np.flatnonzero(np.abs(sound) > 0.015)
            if len(loud) < rate / 5:
                continue
            sound = sound[max(0, loud[0] - 480) : loud[-1] + 1800]
            right = difflib.SequenceMatcher(None, asked, words(self.heard(sound))).ratio()
            long = len(sound) / rate / LOWER[who]
            score = 4 * right - 3 * max(0, long / QUICKER - room) - 2 * max(0, long - 1.5 - len(text) / 8)
            score += {"up": 1, "down": -1, None: 0}[wish] * max(-0.8, min(0.8, ending(sound, rate)))
            takes.append((score, right, sound))
            good = [one for one in takes if one[1] > 0.95]
            if len(good) >= (3 if wish else 1):
                break
        _, right, sound = max(takes, key=lambda one: one[0])
        edge = min(len(sound), 1200)
        sound[-edge:] *= np.linspace(1, 0, edge)
        return sound, right


def main():
    desk, to, *only = sys.argv[1:]
    to = Path(to)
    to.mkdir(exist_ok=True)
    script = json.loads(subprocess.run(["node", ROOT / "tools" / "lines.mjs"], capture_output=True, check=True).stdout)
    wanted = [line for line in script if (line["name"] in only if only else not (to / f"{line['name']}.mp3").exists())]
    narrator = Narrator(Path(desk)) if wanted else None
    for line in wanted:
        name, who = line["name"], line["who"]
        rate, parts, sure = narrator.voice.sr, [], 1
        wish = "up" if name in EYEBROW else "down" if name in GRAVE else None
        for number, text in enumerate(line["text"]):
            sound, right = narrator.say(who, text, sum(map(ord, name)) + number, line["room"], wish)
            sure = min(sure, right)
            parts += [sound, np.zeros(int(rate * 0.4), np.float32)]
        sound = np.concatenate(parts[:-1])
        long = len(sound) / rate / LOWER[who]
        hurry = min(QUICKER, max(1, long / (line["room"] + 0.1)))
        tune = [f"asetrate={rate * LOWER[who]:.0f}", "aresample=44100", f"atempo={hurry:.3f}"]
        with tempfile.NamedTemporaryFile(suffix=".wav") as raw:
            sf.write(raw.name, sound, rate)
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-i", raw.name, "-af", ",".join(tune + (WARM if who == 1 else []) + ROOM),
                "-ac", "1", "-b:a", f"{BYTES * 8}", "-write_xing", "0", "-map_metadata", "-1", to / f"{name}.mp3",
            ], check=True)  # fmt: skip
        note = ("" if sure > 0.95 else f"  UNSURE {sure:.2f}") + ("" if long / hurry <= line["room"] + 0.35 else "  TOO LONG")
        print("LINE", name, f"{long / hurry:.1f} s of {line['room']:.1f}{note}", flush=True)


main()
