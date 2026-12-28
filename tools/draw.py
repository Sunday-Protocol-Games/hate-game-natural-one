#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Asks for the drawings that aren't there yet: python3 -I tools/draw.py [--edit] [id ...]
A drawing with an `edit` was changed later: it's made first, and then sent back, with `edit_refs`, to be changed. With
--edit only that second step is done, to the drawing as it is now.
It uses OpenAI's image tool, through the Codex CLI. Each request in drawings.toml may name earlier drawings to go by."""
import re, subprocess, sys, tempfile, tomllib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ART = Path(__file__).resolve().parent.parent / "art"
BOOK = tomllib.loads((ART / "drawings.toml").read_text())


EDIT = "--edit" in sys.argv
ASKED = [name for name in sys.argv[1:] if name != "--edit"]


def make(one):
    to = ART / "drawings" / f"{one['id']}.png"
    if to.exists() and one["id"] not in ASKED:
        return
    if not EDIT and not paint(one, one.get("refs", []), one["ask"], to):
        return
    if "edit" in one:
        paint(one, [one["id"], *one["edit_refs"]], one["edit"], to)


def paint(one, refs, ask, to):
    refs = [ART / "drawings" / f"{name}.png" for name in refs]
    prompt = f"Use the built-in image generation tool to make ONE image, {one['size']}. "
    if refs:
        prompt += "Pass the attached picture(s) to it as reference images: they fix the character's design, colors and line, which must not change. "
    prompt += BOOK["style"] + " " + ask
    command = ["codex", "exec", "-C", tempfile.mkdtemp(), "--skip-git-repo-check", "-s", "workspace-write", "--ephemeral",
               "-m", "gpt-6.1-terra", "-c", 'model_reasoning_effort="low"']
    for ref in refs:
        command += ["-i", str(ref)]
    done = subprocess.run(command + ["--", prompt], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=570)
    log = done.stdout + done.stderr
    session = re.search(r"session id: (\S+)", log)
    made = sorted((Path.home() / ".codex/generated_images" / session[1]).glob("*.png")) if session else []
    if not made:
        print(one["id"], "no picture:", log[-300:], flush=True)
        return False
    to.write_bytes(made[-1].read_bytes())
    print(one["id"], "made", flush=True)
    return True


wanted = [one for one in BOOK["drawing"] if not ASKED or one["id"] in ASKED]
with ThreadPoolExecutor(5) as pool:
    list(pool.map(make, wanted))
