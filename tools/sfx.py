#!/usr/bin/env python3
"""
Synthesise the short hit and punch samples for Red Tape.

  python tools/sfx.py                 # writes games/red-tape/audio/sfx/*.wav and games/red-tape/audio/sfx.js

The WAVs are for listening (gitignored, regenerable). sfx.js is what the cartridge loads: the same
samples as signed 8-bit PCM in base64 under one global, so they play over file:// with no fetch.

Everything is built from three parts a 1990 sound chip could make: a sine thump that
drops in pitch, a burst of white noise through a band-pass, and a hard clip. Output is
22050 Hz mono 16-bit, then crushed to 8-bit levels for the grit. Peaks sit at -1 dBFS.
Change a number, rerun, listen. Seeded, so the same numbers give the same files.
"""
import os, struct, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "games", "red-tape", "audio", "sfx")
rng = np.random.default_rng(31012026)

def t(ms): return np.arange(int(SR * ms / 1000)) / SR
def env(n, attack_ms, decay_ms, curve=4.0):
    a = int(SR * attack_ms / 1000); e = np.ones(n)
    if a: e[:a] = np.linspace(0, 1, a)
    d = np.exp(-np.linspace(0, curve, n - a)); e[a:] = d
    return e
def thump(ms, f0, f1, curve=4.0):
    tt = t(ms); f = f0 * (f1 / f0) ** (tt / tt[-1])
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(len(tt), 1, ms, curve)
def noise(ms, lo, hi, attack=1, curve=5.0):
    n = len(t(ms)); x = rng.uniform(-1, 1, n)
    b, a = butter(2, [lo / (SR / 2), min(hi, SR / 2 - 1) / (SR / 2)], btype="band")
    return lfilter(b, a, x) * env(n, attack, ms, curve)
def mix(*parts):
    n = max(len(p) for p, _ in parts); out = np.zeros(n)
    for p, g in parts: out[:len(p)] += p * g
    return out
def clip(x, drive): return np.tanh(x * drive) / np.tanh(drive)
def crush(x, bits=8):
    q = 2 ** (bits - 1); return np.round(x * q) / q
def finish(x, bits=8):
    x = x / (np.abs(x).max() or 1) * 0.89   # -1 dBFS
    return crush(x, bits)
BANK = {}
def save(name, x):
    BANK[name] = (np.clip(x, -1, 1) * 127).astype("<i1").tobytes()
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("%-14s %4d ms" % (name, int(len(x) * 1000 / SR)))

os.makedirs(OUT, exist_ok=True)

# jab and cross: a snap of noise over a short thump, three takes so a combo does not machine-gun
for i, (f0, hi) in enumerate([(160, 3200), (150, 2800), (170, 3600)]):
    save("hit_light_%d" % (i + 1), finish(clip(mix((thump(70, f0, 70), 0.9), (noise(60, 900, hi, 1, 6), 0.7)), 1.6)))

# the uppercut, jump kick and Field Officer swing: bigger thump, lower crunch, a little longer
for i, (f0, f1) in enumerate([(110, 38), (95, 32)]):
    save("hit_heavy_%d" % (i + 1), finish(clip(mix((thump(150, f0, f1, 3.5), 1.0), (noise(110, 300, 1800, 1, 4), 0.8)), 2.4)))

# a swing that meets nothing
save("whoosh", finish(mix((noise(130, 500, 2400, 25, 3), 0.8)) * np.hanning(len(t(130))) ** 0.5, 8))

# hitting the floor: knockdown, throw landing, thrown agent landing
save("thud", finish(clip(mix((thump(220, 75, 28, 3.0), 1.0), (noise(90, 120, 900, 1, 5), 0.6)), 2.0)))

# paperwork or a box file landing on Tally
save("paper_hit", finish(mix((noise(80, 1500, 6000, 1, 7), 0.9), (thump(50, 220, 140), 0.4))))

# Tally taking one: a falling saw over a hurt noise
def saw(ms, f0, f1):
    tt = t(ms); f = f0 * (f1 / f0) ** (tt / tt[-1]); ph = np.cumsum(f) / SR
    return (2 * (ph % 1) - 1) * env(len(tt), 1, ms, 3.5)
save("hurt", finish(mix((saw(160, 320, 110), 0.7), (noise(100, 400, 2000, 1, 5), 0.4))))

# serving a return: two stamps and a bright bell, the stinger AUDIO.md asks for
def square(ms, f):
    tt = t(ms); return np.sign(np.sin(2 * np.pi * f * tt)) * env(len(tt), 1, ms, 2.5)
def bell(ms, f):
    tt = t(ms); return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * env(len(tt), 1, ms, 3.0)
stamp = finish(clip(mix((thump(50, 200, 90), 0.8), (noise(35, 800, 4000, 1, 8), 0.7)), 1.8))
gap = np.zeros(int(SR * 0.07))
serve = np.concatenate([stamp, gap, stamp, gap, finish(mix((square(60, 523), 0.5), (square(60, 659)[::1], 0.0))), finish(bell(260, 1046)) * 0.8])
save("serve", finish(serve))

# a bin or archive box giving way
save("bin_break", finish(clip(mix((thump(120, 130, 50), 0.7), (noise(160, 200, 3000, 1, 3), 0.9)), 2.0)))

# the bank the cartridge loads
import base64
js = ["// GENERATED FILE. DO NOT EDIT. Produced by tools/sfx.py; change the numbers there and rerun.",
      "// Signed 8-bit PCM, %d Hz, mono, base64. The cartridge turns each into an AudioBuffer on the first play." % SR,
      "var RED_TAPE_SFX = {", "  rate: %d," % SR, "  samples: {"]
for k in BANK:
    js.append('    %s: "%s",' % (k, base64.b64encode(BANK[k]).decode()))
js[-1] = js[-1].rstrip(",")
js += ["  }", "};", ""]
out_js = os.path.join(OUT, "..", "sfx.js")
with open(out_js, "w") as f:
    f.write("\n".join(js))
print("sfx.js: %d samples, %d KB" % (len(BANK), os.path.getsize(out_js) // 1024))
