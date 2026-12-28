"""The noises that people make: has them acted, and writes the good takes into content/noises.js.

    voice2/bin/python -I tools/act.py act <folder for the takes> <folder with a reference for each voice>
    voice2/bin/python -I tools/act.py pick <folder for the takes>

The actor is Chatterbox Turbo (MIT license), a machine that can laugh, gasp and groan when it's asked to in brackets. It
speaks like its reference, and all of those are other machines (Kokoro-82M, Apache 2.0): never a person.

It screams the way one reads a shopping list, though. What's funny about a scream is where it goes, so its tune is
written here (TUNES), and WORLD (pyworld, MIT license) takes the voice apart, gives it that tune, and puts it together.

Listen to the takes before you pick. A machine that is asked to scream may well say "scream".
"""

import base64
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
RATE = 24000
LORD, BOY = 1.22, 1.35  # how much faster

# noise: (whose voice, how much faster, how long it may take, what is asked for)
WANTED = {
    "waah": ("lord", LORD, 1.6, "Waaaaaaah!"),
    "yelp": ("lord", LORD, 0.8, "Aaah!"),
    "hup": ("lord", LORD, 0.6, "Hup!"),
    "gasp": ("lord", LORD, 0.9, "[gasp]"),
    "haha": ("lord", 1.4, 1.6, "[laugh]"),
    "sigh": ("lord", LORD, 1.6, "[sigh]"),
    "dismay": ("lord", LORD, 1.5, "[groan] Ohhh."),
    "mm": ("lord", LORD, 0.9, "Mmm!"),
    "aha": ("lord", LORD, 1.0, "Aha!"),
    "aww": ("lord", LORD, 1.2, "Awwww."),
    "wheee": ("lord", LORD, 1.5, "Wheeeeeee!"),
    "ahem": ("lord", LORD, 1.0, "[clear throat]"),
    "SCREAM": ("lord", LORD, 2.6, "[fear] Aaaaaaaaaaaaaaah!"),
    "heave": ("lord", 1.0, 0.8, "Hnnnngh!"),
    "pant": ("lord", LORD, 1.4, "[gasp] Huh. Huh. Huh."),
    "brr": ("lord", LORD, 1.2, "Brrrrrrr!"),
    "CHOO": ("pig", 0.85, 1.6, "Aaah-CHOO!"),
    "bigyawn": ("lord", 1.0, 2.2, "Aaaaaah-hooooo."),
    "giggle": ("boy", BOY, 1.2, "[chuckle]"),
    "laugh1": ("master", 1.0, 2.4, "[laugh]"),
    "laugh2": ("beard", 0.92, 2.4, "[laugh] Ha ha ha!"),
    "laugh3": ("colander", 1.05, 2.4, "[laugh]"),
}
TAKES = 4
# noise: [(second, pitch in Hz), ...]. The last second is how long it takes. Each take gets it a little differently.
TUNES = {
    "waah": [(0, 330), (0.15, 640), (0.8, 520), (1.1, 260)],
    "yelp": [(0, 380), (0.1, 880), (0.38, 420)],
    "hup": [(0, 210), (0.08, 430), (0.24, 330)],
    "dismay": [(0, 340), (0.4, 270), (0.9, 170)],
    "mm": [(0, 190), (0.25, 310), (0.7, 220)],
    "aha": [(0, 230), (0.16, 250), (0.24, 460), (0.6, 340)],
    "aww": [(0, 300), (0.3, 470), (1, 260)],
    "wheee": [(0, 380), (0.5, 780), (1, 620)],
    "SCREAM": [(0, 420), (0.2, 940), (1.4, 860), (2, 330)],
    "heave": [(0, 120), (0.2, 180), (0.45, 120)],
    "bigyawn": [(0, 120), (0.6, 220), (1.4, 170), (2, 85)],
}
TOGETHER = {"laughter": ("laugh1", "laugh2", "laugh3")}


def act(folder, voices):
    import torch
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    from huggingface_hub import snapshot_download

    kinds = ["*.safetensors", "*.json", "*.txt", "*.pt", "*.yaml"]
    actor = ChatterboxTurboTTS.from_local(snapshot_download("ResembleAI/chatterbox-turbo", allow_patterns=kinds, token=False), "cpu")
    now = None
    for name, (who, _, _, asked) in WANTED.items():
        for take in range(TAKES):
            to = folder / f"{name}-{take}.wav"
            if to.exists():
                continue
            if who != now:
                actor.prepare_conditionals(str(voices / f"{who}.wav"))
                now = who
            torch.manual_seed(100 + take)
            said = actor.generate(asked, temperature=0.9 if take < 2 else 1.1).squeeze().cpu().numpy()
            sf.write(to, said, actor.sr)
            print("TAKE", to.stem, round(len(said) / actor.sr, 1), flush=True)


def sung(sound, tune, take):
    """The same throat, with a tune of ours, and as long as we like."""
    import pyworld

    sound = sound.astype(np.float64)
    pitch, at = pyworld.harvest(sound, RATE, f0_floor=60, f0_ceil=600)
    shape = pyworld.cheaptrick(sound, pitch, at, RATE)
    breath = pyworld.d4c(sound, pitch, at, RATE)
    voiced = np.flatnonzero(pitch > 0)
    if len(voiced) < 8:
        return None
    long = tune[-1][0] * (1, 1.12, 0.9, 1.05)[take]
    count = int(long / 0.005)
    # The middle of what was said lasts as long as it has to. A mouth a little smaller than the man's: 1.12.
    where = np.linspace(voiced[0], voiced[-1], count).astype(int)
    bins = np.minimum(np.arange(shape.shape[1]) / 1.12, shape.shape[1] - 1)
    low = np.floor(bins).astype(int)
    shape = shape[where][:, low].copy(order="C")
    breath = np.minimum(breath[where][:, low], 0.75).copy(order="C")
    seconds = np.linspace(0, tune[-1][0], count)
    hz = np.interp(seconds, *zip(*tune)) * (1, 0.94, 1.1, 1.03)[take]
    hz *= 1 + 0.035 * np.sin(np.arange(count) * 0.005 * 2 * np.pi * 6.5 + take) * np.linspace(0.2, 1, count)
    out = pyworld.synthesize(hz, shape, breath, RATE).astype(np.float32)
    edge = min(len(out) // 4, 400)
    out[:edge] *= np.linspace(0, 1, edge)
    return out


def trimmed(path, faster, longest):
    sound, _ = sf.read(path, dtype="float32")
    name, take = path.stem.split("-")
    if name in TUNES:
        sound, faster = sung(sound, TUNES[name], int(take)), 1
        if sound is None:
            return None
        longest = 9
    loud = np.flatnonzero(np.abs(sound) > max(0.02, np.abs(sound).max() * 0.06))
    if not len(loud) or np.abs(sound).max() < 0.05:
        return None
    sound = sound[max(0, loud[0] - 120) : loud[-1] + 1200]
    sound = sound[: int(longest * faster * RATE)]
    at = np.arange(0, len(sound) - 1, faster)
    sound = np.interp(at, np.arange(len(sound)), sound).astype(np.float32)
    end = min(len(sound), RATE // 8)
    sound[-end:] *= np.linspace(1, 0, end)
    return sound


def pick(folder):
    bad = set((folder / "bad.txt").read_text().split()) if (folder / "bad.txt").exists() else set()
    good = {}
    for name, (_, faster, longest, _) in WANTED.items():
        takes = [trimmed(folder / f"{name}-{n}.wav", faster, longest) for n in range(TAKES) if f"{name}-{n}" not in bad]
        good[name] = [take for take in takes if take is not None and len(take) > RATE * 0.12]
    for name, parts in TOGETHER.items():
        sets = list(zip(*(good.pop(part) for part in parts)))
        good[name] = []
        for people in sets:
            all_of_them = np.zeros(max(map(len, people)) + RATE // 4, np.float32)
            for late, one in enumerate(people):
                all_of_them[late * 1900 : late * 1900 + len(one)] += one / np.abs(one).max() * 0.5
            good[name].append(all_of_them)
    book = {}
    with tempfile.TemporaryDirectory() as desk:
        for name, takes in good.items():
            for number, take in enumerate(takes):
                wav, mp3 = f"{desk}/a.wav", f"{desk}/a.mp3"
                sf.write(wav, take / np.abs(take).max() * 0.85, RATE)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "48000", "-write_xing", "0", mp3], check=True)
                book.setdefault(name, []).append(base64.b64encode(Path(mp3).read_bytes()).decode())
    text = "// Copyright 2027 Sunday Protocol Games\n\n// Made by tools/act.py. Don't edit it: each long word is a small MP3, written out as text.\n\n"
    (ROOT / "content" / "noises.js").write_text(text + "export const NOISES = " + json.dumps(book, indent=2) + ";\n")
    print({name: len(takes) for name, takes in book.items()}, (ROOT / "content" / "noises.js").stat().st_size // 1024, "KB")


if sys.argv[1] == "act":
    act(Path(sys.argv[2]), Path(sys.argv[3]))
else:
    pick(Path(sys.argv[2]))
