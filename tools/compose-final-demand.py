#!/usr/bin/env python3
"""Original FINAL DEMAND score. Offline synthesis; no samples or service required.

python3 tools/compose-final-demand.py [title temple ...]
Requires numpy and ffmpeg. The authored score is src/score.json. Renders mono at
44.1 kHz, folds reverb/delay tails around the loop, masters to -2 dB peak, then
encodes gapless MP3. build-music.js makes the handheld's 22.05 kHz IMA ADPCM.
"""
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / 'games/final-demand'
RATE = 44100
TAU = 2 * math.pi


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def tone(note, duration, voice):
    t = np.arange(int((duration + .24) * RATE)) / RATE
    f = hz(note)
    phase = TAU * f * t
    if voice == 'bass':
        # Band-limited saw body and a clean sine sub; fast filter-like decay.
        body = sum(np.sin(phase * h) / h for h in range(1, 9))
        sig = .52 * np.sin(phase) + .28 * body * np.exp(-t * 8)
        env = np.minimum(t / .004, 1) * np.minimum(np.maximum(duration + .04 - t, 0) / .06, 1)
    elif voice == 'pad':
        sig = sum((np.sin(phase * d) + .22 * np.sin(phase * d * 2)) for d in [.997, 1.003]) * .28
        env = np.minimum(t / .18, 1) * np.minimum(np.maximum(duration + .24 - t, 0) / .5, 1)
    elif voice == 'brass':
        sig = np.sin(phase + 1.6 * np.sin(phase) * np.exp(-t * 5)) + .18 * np.sin(phase * 2.003)
        env = np.minimum(t / .012, 1) * np.exp(-t * 2.6) * np.minimum(np.maximum(duration + .12 - t, 0) / .16, 1)
    elif voice == 'herald':
        # A warm brass ensemble, with a rounded attack and restrained beating.
        sig = .38 * (np.sin(phase * .9985) + np.sin(phase * 1.0015))
        sig += .19 * np.sin(phase * 2) + .09 * np.sin(phase * 3)
        sig += .045 * np.sin(phase * 5) * np.exp(-t * 3)
        env = np.minimum(t / .025, 1) * np.minimum(np.maximum(duration + .16 - t, 0) / .20, 1)
    elif voice == 'clav':
        # A dry plucked key: the thin upper bite decays ahead of the body.
        sig = .62 * np.sin(phase) * np.exp(-t * 5.5)
        sig += .22 * np.sin(phase * 2) * np.exp(-t * 10)
        sig += .17 * np.sin(phase * 3) * np.exp(-t * 16)
        sig += .08 * np.sin(phase * 5) * np.exp(-t * 24)
        env = np.minimum(t / .002, 1) * np.minimum(np.maximum(duration + .10 - t, 0) / .12, 1)
    elif voice == 'piano':
        # A soft hammer and slightly stretched string partials, without samples.
        sig = .68 * np.sin(phase) * np.exp(-t * 1.7)
        sig += .24 * np.sin(phase * 2.001) * np.exp(-t * 3.2)
        sig += .12 * np.sin(phase * 3.004) * np.exp(-t * 5.8)
        sig += .055 * np.sin(phase * 4.009) * np.exp(-t * 9)
        env = np.minimum(t / .004, 1) * np.minimum(np.maximum(duration + .24 - t, 0) / .30, 1)
    elif voice == 'grit':
        # A short picked reed through soft saturation, kept below the chip hiss.
        body = sum(np.sin(phase * h) / h for h in range(1, 7)) * .40
        sig = .67 * np.tanh(body * 1.8) + .16 * np.sin(phase)
        env = np.minimum(t / .003, 1) * np.exp(-t * 4.6) * np.minimum(np.maximum(duration + .10 - t, 0) / .12, 1)
    elif voice == 'iron':
        # A low reed through a struck resonator: a short, pitched machine reply.
        sig = .62 * np.sin(phase + 2.2 * np.sin(phase * 2) * np.exp(-t * 7))
        sig += .20 * np.sin(phase * 1.003) + .12 * np.sin(phase * 3)
        env = np.minimum(t / .008, 1) * np.exp(-t * 3.4) * np.minimum(np.maximum(duration + .10 - t, 0) / .14, 1)
    elif voice == 'circuit':
        # A short digital reed; a smooth envelope keeps its gated rhythm clean.
        sig = .64 * np.sin(phase + 1.9 * np.sin(phase * 2) * np.exp(-t * 9))
        sig += .19 * np.sin(phase * 2.003) + .09 * np.sin(phase * 3)
        env = np.minimum(t / .004, 1) * np.exp(-t * 4.8) * np.minimum(np.maximum(duration + .06 - t, 0) / .08, 1)
    elif voice == 'organ':
        # Stopped pipes, an open fifth and a soft octave, with restrained breath.
        sig = .58 * np.sin(phase) + .22 * np.sin(phase * 2) + .12 * np.sin(phase * 3)
        sig += .055 * np.sin(phase * 4) + .035 * np.sin(phase * 6)
        sig *= .97 + .03 * np.sin(TAU * 4.2 * t)
        env = np.minimum(t / .018, 1) * np.minimum(np.maximum(duration + .18 - t, 0) / .20, 1)
    elif voice == 'harpsichord':
        # A bright plucked string whose upper partials decay before its body.
        sig = .57 * np.sin(phase) * np.exp(-t * 3.8)
        sig += sum(np.sin(phase * h) * np.exp(-t * (4 + h * 1.8)) / (h * 2.6) for h in range(2, 9))
        env = np.minimum(t / .002, 1) * np.minimum(np.maximum(duration + .18 - t, 0) / .18, 1)
    elif voice == 'choir':
        # A synthetic dark vowel: harmonics shaped around three broad formants.
        weights = []
        for h in range(1, 19):
            formants = sum(gain * math.exp(-.5 * ((f * h - centre) / width) ** 2)
                           for centre, width, gain in [(620, 190, 1), (1080, 240, .65), (2450, 420, .30)])
            weights.append((.16 / h + formants / (h ** .65)) / 2)
        sig = sum((np.sin(phase * h) + .35 * np.sin(phase * h * 1.0015)) * weight
                  for h, weight in enumerate(weights, 1))
        sig *= .96 + .04 * np.sin(TAU * 4.1 * t)
        env = np.minimum(t / .055, 1) * np.minimum(np.maximum(duration + .22 - t, 0) / .26, 1)
    elif voice == 'crucible':
        # Inharmonic vessel resonances ring above a short, pitched iron body.
        sig = .60 * np.sin(phase) * np.exp(-t * 3.4)
        sig += .24 * np.sin(phase * 2.47) * np.exp(-t * 5.5)
        sig += .12 * np.sin(phase * 4.91) * np.exp(-t * 8)
        sig += .06 * np.sin(phase * 7.16) * np.exp(-t * 13)
        env = np.minimum(t / .003, 1) * np.minimum(np.maximum(duration + .20 - t, 0) / .22, 1)
    elif voice == 'reed':
        # A hollow reed with restrained breath, vibrato and a soft attack.
        reed_phase = phase + .0018 * f * np.sin(TAU * 5.1 * t)
        sig = .72 * np.sin(reed_phase) + .16 * np.sin(reed_phase * 2)
        sig += .075 * np.sin(reed_phase * 3) + .035 * np.sin(reed_phase * 5)
        breath = np.sin(TAU * 1247 * t) * np.sin(TAU * 1871 * t) * np.sin(TAU * 2473 * t)
        sig += .055 * breath * np.exp(-t * 2)
        env = np.minimum(t / .035, 1) * np.minimum(np.maximum(duration + .15 - t, 0) / .18, 1)
    elif voice == 'silk':
        # A plucked string with a light bridge buzz and a ringing fundamental.
        sig = .62 * np.sin(phase) * np.exp(-t * 3.7)
        sig += sum(np.sin(phase * h * (1 + h * .00018)) * np.exp(-t * (4 + h * 2.1)) /
                   (h ** 1.35) for h in range(2, 10)) * .28
        env = np.minimum(t / .002, 1) * np.minimum(np.maximum(duration + .20 - t, 0) / .22, 1)
    elif voice == 'sleet':
        # Two restrained detuned reeds, with upper partials receding after attack.
        body = sum((np.sin(phase * h * .997) + np.sin(phase * h * 1.003)) /
                   (h ** 1.45) * np.exp(-t * h * .45) for h in range(1, 10))
        sig = .30 * body + .20 * np.sin(phase)
        env = np.minimum(t / .008, 1) * np.minimum(np.maximum(duration + .14 - t, 0) / .18, 1)
    elif voice == 'strings':
        # A bowed ensemble, with restrained vibrato and a softer upper spectrum.
        bow = phase + .0025 * f * np.sin(TAU * 4.6 * t)
        sig = sum((np.sin(bow * h) + .65 * np.sin(bow * h * 1.002)) / (h ** 1.6) for h in range(1, 9)) * .40
        env = np.minimum(t / .027, 1) * np.minimum(np.maximum(duration + .12 - t, 0) / .16, 1)
    elif voice == 'timpani':
        # Tuned membrane partials and a brief pitch fall, without a sample.
        strike = phase + TAU * 12 * .035 * (1 - np.exp(-t / .035))
        sig = .64 * np.sin(strike) * np.exp(-t * 5)
        sig += .22 * np.sin(phase * 1.51) * np.exp(-t * 8)
        sig += .12 * np.sin(phase * 2.13) * np.exp(-t * 14)
        env = np.minimum(t / .003, 1) * np.minimum(np.maximum(duration + .18 - t, 0) / .20, 1)
    elif voice == 'glass':
        # A struck glass tine: its upper partials sink away before the body.
        sig = .68 * np.sin(phase) * np.exp(-t * 2.8)
        sig += .23 * np.sin(phase * 2.01) * np.exp(-t * 7)
        sig += .09 * np.sin(phase * 3.99) * np.exp(-t * 12)
        env = np.minimum(t / .003, 1) * np.minimum(np.maximum(duration + .20 - t, 0) / .22, 1)
    elif voice == 'undertow':
        # Slow detuned currents with an audible octave for the small speaker.
        sig = .42 * np.sin(phase * .998) + .42 * np.sin(phase * 1.002)
        sig += .16 * np.sin(phase * 2) + .06 * np.sin(phase * 3)
        sig *= .78 + .22 * np.sin(TAU * .65 * t - math.pi / 2)
        env = np.minimum(t / .24, 1) * np.minimum(np.maximum(duration + .24 - t, 0) / .45, 1)
    elif voice == 'witness':
        # A muted glass note with a second, slightly detuned carbon impression.
        sig = .7 * np.sin(phase + 1.1 * np.sin(phase * 2.001) * np.exp(-t * 5))
        sig += .18 * np.sin(phase * 1.004) + .07 * np.sin(phase * 3)
        env = np.minimum(t / .008, 1) * np.exp(-t * 3.3) * np.minimum(np.maximum(duration + .24 - t, 0) / .22, 1)
    elif voice == 'pulse':
        # A dry, short reply leaves the existing arena lead in front.
        sig = .65 * np.sin(phase) + .20 * np.sin(phase * 2) + .09 * np.sin(phase * 3)
        env = np.minimum(t / .004, 1) * np.exp(-t * 8) * np.minimum(np.maximum(duration + .08 - t, 0) / .12, 1)
    elif voice == 'bell':
        sig = np.sin(phase + 2.4 * np.sin(phase * 2.002) * np.exp(-t * 3)) + .14 * np.sin(phase * 3.99)
        env = np.minimum(t / .003, 1) * np.exp(-t * 2.4) * np.minimum(np.maximum(duration + .24 - t, 0) / .24, 1)
    else:
        sig = np.sin(phase + 1.8 * np.sin(phase * 2) * np.exp(-t * 13)) + .24 * np.sin(phase * 1.005)
        env = np.minimum(t / .002, 1) * np.exp(-t * 7) * np.minimum(np.maximum(duration + .12 - t, 0) / .12, 1)
    return (sig * env).astype(np.float32)


def drums(rng):
    def time(seconds):
        return np.arange(int(seconds * RATE)) / RATE
    t = time(.5)
    kick = np.sin(TAU * (47 * t + 70 * .025 * (1 - np.exp(-t / .025)))) * np.exp(-t * 10)
    kick += .12 * rng.uniform(-1, 1, len(t)) * np.exp(-t * 250)
    t = time(.32)
    noise = rng.uniform(-1, 1, len(t))
    snap = noise - np.roll(noise, 1)
    snare = .3 * snap * np.exp(-t * 23) + .48 * np.sin(TAU * 183 * t) * np.exp(-t * 30)
    t = time(.18)
    noise = rng.uniform(-1, 1, len(t))
    hat = (noise - np.roll(noise, 1)) * np.exp(-t * 65) * .22
    t = time(.65)
    metal = sum(np.sin(TAU * f * t) for f in [419, 631, 877, 1229]) * np.exp(-t * 9) * .12
    t = time(1.8)
    noise = rng.uniform(-1, 1, len(t))
    crash = (noise - np.roll(noise, 1)) * np.exp(-t * 3.5) * .12
    return [a.astype(np.float32) for a in (kick, snare, hat, metal, crash)]


def render_warrant(cfg):
    """The Pit's own machinery, in a 32-bar cue and a 16-bar final-round reply."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    # Original struck-steel and piston sounds, synthesized without samples.
    t = np.arange(round(.72 * RATE)) / RATE
    steel = sum(np.sin(TAU * f * t) * np.exp(-t * decay)
                for f, decay in [(173, 8), (251, 10), (397, 14), (659, 18)]) * .17
    noise = rng.uniform(-1, 1, len(t))
    steel += (noise - np.roll(noise, 1)) * np.exp(-t * 95) * .055
    steel *= np.minimum(t / .0015, 1)
    t = np.arange(round(.28 * RATE)) / RATE
    piston = np.sin(TAU * (73 * t + 46 * .018 * (1 - np.exp(-t / .018)))) * np.exp(-t * 19) * .55
    piston *= np.minimum(t / .002, 1)
    steel = steel.astype(np.float32)
    piston = piston.astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        breakdown = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .42 if breakdown else (.76 if opening else 1)
        # The pedal and open fifth leave space for fist and clamp impacts.
        for interval, gain in [(0, .055), (7, .035), (14, .022)]:
            note(root + 12 + interval, at, beat * 4, 'pad', gain)
        kicks = [0, 2.5] if breakdown else [0, 1.75, 2.5]
        if deciding:
            kicks += [1, 3.25]
        elif bar % 2:
            kicks += [3.5]
        for offset in kicks:
            add(dry, kit[0], at + offset * beat, .74 * drive)
        # A heavy half-time backbeat, answered by the metalwork off the beat.
        add(dry, kit[1], at + 2 * beat, .45 * drive)
        add(wet, steel, at + 2 * beat + .012, .37 * drive)
        for i, offset in enumerate([.75, 1.5, 3, 3.75]):
            if breakdown and i % 2:
                continue
            add(wet, steel, at + offset * beat, (.19 if i % 2 else .12) * drive)
            add(dry, piston, at + (offset + .125) * beat, .23 * drive)
        for step in range(8):
            gain = .23 if step % 2 else .12
            add(dry, kit[2], at + step * beat / 2, gain * drive)
            if deciding and step % 2:
                add(dry, kit[2], at + (step / 2 + .25) * beat, .13)
        # A two-bar bass ratchet locks to the kicks, with a falling semitone.
        bass = [(0, 0), (.75, 0), (1.5, 7), (2.5, 0), (3.25, 12), (3.75, -1)]
        for i, (offset, interval) in enumerate(bass):
            if breakdown and i not in (0, 3):
                continue
            note(root + interval, at + offset * beat, beat * (.42 if i in (0, 3) else .22), 'bass', .27 * drive)
        # The established warrant motif becomes a low brass call and iron answer.
        if not opening and not breakdown:
            for m, offset in enumerate([0, .75, 2.25, 3.5]):
                idx = (bar % 2) * 4 + m
                pitch = root + 24 + cfg['melody'][idx]
                voice = 'brass' if bar % 2 == 0 else 'iron'
                note(pitch, at + offset * beat, beat * (.7 if m in (0, 2) else .35), voice, .105)
            if deciding or section in (3, 6, 7):
                for m, offset in enumerate([1.25, 2.75]):
                    answer = cfg.get('answer', [0, 7, 6, 12, 7, 6, 1, 0])[(bar % 4) * 2 + m]
                    note(root + 12 + answer, at + offset * beat, beat * .25, 'iron', .055)
        elif breakdown:
            note(root + 24 + cfg['melody'][(bar % 2) * 4], at + .5 * beat, beat * 1.7, 'iron', .065)
        if bar % 8 == 0:
            add(wet, steel, at, .55)
            note(cfg['root'] - 12, at, beat * 2, 'bass', .11)
        if bar % 4 == 3 and not breakdown:
            for j, offset in enumerate([3, 3.5, 3.75]):
                add(wet, steel, at + offset * beat, .15 + j * .055)
                if deciding:
                    add(dry, piston, at + (offset + .125) * beat, .28)
    return master_loop(dry, wet, beat, cfg)


def render_core(cfg):
    """The Algorithm's clocked circuitry, with an interrupt and a denser reply."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    # An authored electronic clock and a falling data pulse, both synthesized.
    t = np.arange(round(.065 * RATE)) / RATE
    clock = (np.sin(TAU * 1433 * t) + .35 * np.sin(TAU * 2179 * t)) * np.exp(-t * 95)
    clock *= np.minimum(t / .001, 1)
    t = np.arange(round(.24 * RATE)) / RATE
    data = np.sin(TAU * (210 * t + 310 * .025 * (1 - np.exp(-t / .025)))) * np.exp(-t * 22)
    data *= np.minimum(t / .002, 1)
    clock, data = clock.astype(np.float32), data.astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        interrupt = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .35 if interrupt else (.72 if opening else 1)
        for interval, gain in [(0, .07), (6, .025), (12, .04), (19, .025)]:
            note(root + interval, at, beat * 4, 'pad', gain)
        for step in range(16):
            when = at + step * beat / 4
            kicks = [0] if interrupt else [0, 6, 10]
            if deciding:
                kicks += [3, 14]
            if step in kicks:
                add(dry, kit[0], when, .66 * drive)
            if not interrupt and step in [4, 12]:
                add(dry, kit[1], when, .43 * drive)
                add(dry, data, when + .008, .10)
            if step % (4 if interrupt else 2) == 1:
                add(dry, clock, when, (.055 if step % 4 == 1 else .035) * drive)
                add(dry, kit[2], when, .18 * drive)
            # Three, three, two subdivisions cycle against a four-beat bar.
            if step in ([0, 8] if interrupt else [0, 3, 6, 8, 11, 14]):
                interval = [0, 0, 12, 0, 7, -1][[0, 3, 6, 8, 11, 14].index(step)] if not interrupt else 0
                note(root + interval, when, beat * (.5 if interrupt else .22), 'bass', .27 * drive)
            if not opening and not interrupt and step in [2, 5, 9, 13]:
                pitch = root + 24 + [0, 6, 12, 7][[2, 5, 9, 13].index(step)]
                note(pitch, when, beat * .17, 'pulse', .045)
            if deciding and step in [3, 7, 11, 15]:
                answer = cfg['answer'][(bar % 2) * 4 + step // 4]
                note(root + 12 + answer, when, beat * .2, 'circuit', .045)
        if not opening and not interrupt:
            for m, offset in enumerate([0, .75, 2.25, 3.5]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + m]
                note(pitch, at + offset * beat, beat * (.55 if m == 0 else .3), 'circuit', .115)
                if deciding and m in [1, 3]:
                    note(pitch - 12, at + (offset + .25) * beat, beat * .13, 'pulse', .045)
        elif interrupt:
            note(root + 24 + cfg['melody'][bar % 8], at + beat, beat * 1.8, 'circuit', .065)
        if bar % 8 == 0:
            add(wet, kit[4], at, .45)
            note(cfg['root'] - 12, at, beat * 2, 'bass', .10)
        if bar % 4 == 3 and not interrupt:
            for j in range(4 if deciding else 2):
                add(dry, data, at + (3.5 + j * .125) * beat, .10 + j * .025)
    # Drive this short-note mix gently into the existing soft saturation.
    # Its average matches the original Core cue while keeping the peak ceiling.
    return master_loop(dry * 1.4, wet * 1.4, beat, cfg)


def render_castle(cfg):
    """Non-Dom's courtly organ and plucked strings, interrupted by an empty hall."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice == 'bass' else wet, cache[key], when, gain)

    # An original low bell: inharmonic partials ring into the castle's long tail.
    t = np.arange(round(2.1 * RATE)) / RATE
    bell = sum(np.sin(TAU * hz(cfg['root'] + 12) * ratio * t) * np.exp(-t * decay) * gain
               for ratio, decay, gain in [(1, 1.5, .42), (2.04, 2.7, .17), (2.77, 3.8, .11), (4.08, 5.5, .065)])
    bell *= np.minimum(t / .003, 1)
    bell = bell.astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        empty_hall = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .38 if empty_hall else (.62 if opening else 1)
        # Sustained pipes carry the harmony while the lower pedal moves slowly.
        for interval, gain in [(0, .075), (7, .045), (12, .035)]:
            note(root + interval, at, beat * 3.8, 'organ', gain)
        for offset, interval in [(0, 0), (2, 7), (3.5, -1)]:
            if empty_hall and offset:
                continue
            note(root - 12 + interval, at + offset * beat, beat * (.9 if offset == 0 else .45), 'bass', .23 * drive)
        # A restrained two-beat tread leaves room for the long pipe melody.
        for offset in ([0] if empty_hall else [0, 2.5]):
            add(dry, kit[0], at + offset * beat, .52 * drive)
        if not empty_hall:
            add(dry, kit[1], at + 2 * beat, .31 * drive)
            for step in range(8):
                add(dry, kit[2], at + step * beat / 2, (.11 if step % 2 else .065) * drive)
        # The familiar motif has a longer first note and a descending reply.
        if not opening and not empty_hall:
            for m, offset in enumerate([0, 1.5, 2.5, 3.25]):
                pitch = root + 12 + cfg['melody'][(bar % 2) * 4 + m]
                note(pitch, at + offset * beat, beat * (1.3 if m == 0 else .5), 'organ', .12)
        elif empty_hall:
            note(root + 12 + cfg['melody'][bar % 8], at + .5 * beat, beat * 2.7, 'organ', .10)
        # Harpsichord figures curl around the pipes rather than doubling them.
        if not empty_hall:
            offsets = [.5, 1, 2.25, 3.5] if opening else [.5, 1, 1.75, 2.25, 3, 3.75]
            for j, offset in enumerate(offsets):
                pitch = root + 24 + [0, 7, 12, 10, 7, 3][j]
                note(pitch, at + offset * beat, beat * .28, 'harpsichord', .072 * drive)
        if deciding:
            for j, offset in enumerate([.75, 2.75]):
                pitch = root + 24 + cfg['answer'][(bar % 4) * 2 + j]
                note(pitch, at + offset * beat, beat * .32, 'harpsichord', .075)
            add(dry, kit[0], at + 3.5 * beat, .24)
        if bar % 8 == 0:
            add(wet, bell, at, .30 if empty_hall else .42)
        if bar % 4 == 3 and not empty_hall:
            for j, offset in enumerate([3, 3.5, 3.75]):
                note(root + 24 + [7, 3, 2][j], at + offset * beat, beat * .18, 'harpsichord', .065 + .012 * j)
    # A small drive into the shared soft saturation controls the first bell's crest.
    return master_loop(dry * 1.1, wet * 1.1, beat, cfg)


def render_abyss(cfg):
    """Shell's submerged half-time groove, with drifting glass and echo replies."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain, echo=False):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        sig = cache[key]
        add(dry if voice == 'bass' else wet, sig, when, gain)
        if echo:
            for delay, decay in [(.75, .28), (1.5, .12), (2.25, .05)]:
                add(wet, sig, when + delay * beat, gain * decay)

    # A hollow rim and a short rising droplet, both synthesized from scratch.
    t = np.arange(round(.16 * RATE)) / RATE
    rim = (.55 * np.sin(TAU * 372 * t) + .25 * np.sin(TAU * 811 * t)) * np.exp(-t * 45)
    rim += rng.uniform(-1, 1, len(t)) * np.exp(-t * 140) * .10
    rim *= np.minimum(t / .001, 1)
    t = np.arange(round(.34 * RATE)) / RATE
    drop = np.sin(TAU * (440 * t - 180 * .055 * (1 - np.exp(-t / .055)))) * np.exp(-t * 14)
    drop *= np.minimum(t / .004, 1)
    rim, drop = rim.astype(np.float32), drop.astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        drift = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .38 if drift else (.68 if opening else 1)
        for interval, gain in [(0, .11), (7, .065), (14, .045)]:
            note(root + 12 + interval, at, beat * 3.9, 'undertow', gain)
        # A weighted first beat and late answers leave air around the backbeat.
        for offset in ([0] if drift else [0, 1.75, 3.25]):
            add(dry, kit[0], at + offset * beat, .56 * drive)
        if not drift:
            add(dry, kit[1], at + 2 * beat, .21 * drive)
            add(wet, rim, at + 2 * beat, .43 * drive)
            add(wet, rim, at + 2.75 * beat, .11 * drive)
            for j, offset in enumerate([.6, 1, 1.6, 2.6, 3, 3.6]):
                add(dry, kit[2], at + offset * beat, (.16 if j % 3 == 0 else .09) * drive)
        bass = [(0, 0, .8), (1.75, 7, .32), (2.5, 0, .42), (3.25, 12, .48)]
        for offset, interval, duration in bass:
            if drift and offset:
                continue
            note(root + interval, at + offset * beat, beat * duration, 'bass', .29 * drive)
        # Muted offbeat chords and the clear motif occupy different registers.
        if not drift:
            for offset in [.6, 2.6]:
                for interval in [0, 7, 14]:
                    note(root + 12 + interval, at + offset * beat, beat * .2, 'glass', .052 * drive, True)
        if not opening and not drift:
            for j, offset in enumerate([0, 1.25, 2.5, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.85 if j == 0 else .45), 'glass', .16, True)
        elif drift:
            pitch = root + 24 + cfg['melody'][bar % 8]
            note(pitch, at + .5 * beat, beat * 1.5, 'glass', .12, True)
        if deciding:
            for j, offset in enumerate([.75, 2.25]):
                pitch = root + 12 + cfg['answer'][(bar % 4) * 2 + j]
                note(pitch, at + offset * beat, beat * .3, 'glass', .10, True)
            add(dry, kit[0], at + 3.75 * beat, .26)
            add(wet, rim, at + 3.5 * beat, .18)
        if bar % 2 == 1:
            add(wet, drop, at + 3.5 * beat, .075 if drift else .12)
        if bar % 4 == 3 and not drift:
            for j, offset in enumerate([3, 3.5, 3.75]):
                add(wet, rim, at + offset * beat, .10 + .035 * j)
    return master_loop(dry, wet, beat, cfg)


def render_vault(cfg):
    """Audit's bowed ostinato and low drums, interrupted by a suspended ledger."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice == 'bass' else wet, cache[key], when, gain)

    # A dry wooden knock marks the offbeats without competing with hit sounds.
    t = np.arange(round(.12 * RATE)) / RATE
    knock = (.45 * np.sin(TAU * 823 * t) + .26 * np.sin(TAU * 1271 * t)) * np.exp(-t * 55)
    knock *= np.minimum(t / .0015, 1)
    knock = knock.astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        suspended = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .35 if suspended else (.68 if opening else 1)
        for interval, gain in [(0, .065), (7, .04), (13, .022)]:
            note(root + 12 + interval, at, beat * 3.8, 'strings', gain)
        # Alternating bow strokes carry a chromatic eight-note ostinato.
        for step, interval in enumerate([0, 7, 12, 7, 1, 7, 12, 8]):
            if suspended and step not in [0, 4]:
                continue
            note(root + 12 + interval, at + step * beat / 2, beat * .3,
                 'strings', (.11 if step % 2 == 0 else .075) * drive)
        for offset in ([0] if suspended else [0, 2]):
            note(root, at + offset * beat, beat * .8, 'timpani', .29 * drive)
            add(dry, kit[0], at + offset * beat, .39 * drive)
        if not suspended:
            for offset in [1, 3]:
                add(dry, kit[1], at + offset * beat, .29 * drive)
            for offset in [.75, 1.5, 2.75, 3.5]:
                add(dry, knock, at + offset * beat, .13 * drive)
            for step in range(8):
                add(dry, kit[2], at + step * beat / 2, (.14 if step % 2 else .07) * drive)
        for offset, interval in [(0, 0), (1.5, 7), (2, 0), (3.5, -1)]:
            if suspended and offset:
                continue
            note(root + interval, at + offset * beat, beat * .45, 'bass', .22 * drive)
        if not opening and not suspended:
            for j, offset in enumerate([0, 1, 2.5, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.8 if j == 0 else .5), 'strings', .12)
                if bar % 2 == 1 and j == 3:
                    note(pitch + 12, at + (offset + .25) * beat, beat * .45, 'bell', .045)
        elif suspended:
            note(root + 24 + cfg['melody'][bar % 8], at + .5 * beat, beat * 2.7, 'strings', .105)
        if deciding:
            for j, offset in enumerate([.75, 2.25]):
                pitch = root + 24 + cfg['answer'][(bar % 4) * 2 + j]
                note(pitch, at + offset * beat, beat * .35, 'bell', .085)
            note(root + 7, at + 3.5 * beat, beat * .4, 'timpani', .19)
            add(dry, kit[0], at + 1.5 * beat, .24)
        if bar % 4 == 3 and not suspended:
            for j, offset in enumerate([3, 3.5, 3.75]):
                note(root + [0, 7, 12][j], at + offset * beat, beat * .22, 'timpani', .12 + j * .035)
    # Control the bowed ensemble's crest while retaining the original average.
    return master_loop(dry * 1.6, wet * 1.6, beat, cfg)


def render_wastes(cfg):
    """A cold synth hook over broken drums, with a wind-swept middle passage."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    # A band of synthesized wind rises and falls without a recorded ambience.
    count = round(8 * beat * RATE)
    noise = rng.uniform(-1, 1, count)
    wind = np.convolve(noise, np.ones(31) / 31, mode='same')
    wind -= np.convolve(noise, np.ones(401) / 401, mode='same')
    wind *= np.sin(np.linspace(0, math.pi, count)) ** 2
    wind = (wind * .32).astype(np.float32)
    t = np.arange(round(.30 * RATE)) / RATE
    tom = np.sin(TAU * (108 * t + 52 * .022 * (1 - np.exp(-t / .022)))) * np.exp(-t * 16)
    tom = (tom * np.minimum(t / .002, 1) * .55).astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        whiteout = not deciding and section == 4
        rebuilding = not deciding and section == 5
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .27 if whiteout else (.64 if opening else (.70 + .10 * (bar % 4) if rebuilding else 1))
        for interval, gain in [(0, .055), (7, .035), (14, .025)]:
            note(root + 12 + interval, at, beat * 3.8, 'pad', gain)
        if bar % 2 == 0:
            add(wet, wind, at, 1.0 if whiteout else .30)
        # Alternating kicks and ghost snares create a two-bar broken rhythm.
        kicks = [0] if whiteout else ([0, 1.5, 2.75] if bar % 2 == 0 else [0, .75, 2.5, 3.5])
        for offset in kicks:
            add(dry, kit[0], at + offset * beat, .64 * drive)
        if not whiteout:
            for offset in [1, 3]:
                add(dry, kit[1], at + offset * beat, .43 * drive)
            for offset in ([1.75, 2.75] if bar % 2 == 0 else [1.5, 3.75]):
                add(dry, kit[1], at + offset * beat, .10 * drive)
            for step in range(8):
                add(dry, kit[2], at + step * beat / 2, (.18 if step % 2 else .08) * drive)
            if deciding or rebuilding:
                for offset in [1.75, 3.75]:
                    add(dry, kit[2], at + offset * beat, .13 * drive)
        # The rolling root/fifth bass leaves rests beneath the main snare hits.
        for offset, interval in [(0, 0), (.5, 12), (1.5, 7), (2, 0), (2.5, 12), (3.5, 7)]:
            if whiteout and offset:
                continue
            note(root + interval, at + offset * beat, beat * (.6 if whiteout else .31), 'bass', .25 * drive)
        if not opening and not whiteout:
            for j, offset in enumerate([0, .75, 2, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.65 if j in [0, 2] else .42), 'sleet', .14 * drive)
        elif whiteout:
            note(root + 24 + cfg['melody'][bar % 8], at + .5 * beat, beat * 2.5, 'sleet', .075)
        # A lower, dry answer keeps the high lead clear on the mono speaker.
        if deciding or (not opening and not whiteout and section in [2, 6, 7]):
            answer = cfg.get('answer', [12, 19, 15, 12, 10, 7, 15, 19])
            for j, offset in enumerate([1.5, 2.75]):
                note(root + 12 + answer[(bar % 4) * 2 + j], at + offset * beat, beat * .25, 'pulse', .11 * drive)
        if bar % 4 == 3 and not whiteout:
            for j, offset in enumerate([3.25, 3.5, 3.75]):
                add(dry, tom, at + offset * beat, (.17 + j * .055) * drive)
                add(dry, kit[1], at + offset * beat, (.07 + j * .025) * drive)
    # The smallest measured drive that reaches the established arena level.
    return master_loop(dry * 1.15, wet * 1.15, beat, cfg)


def render_vat(cfg):
    """The vessel's iron pulse gathers a synthetic chorus as the debt compounds."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    t = np.arange(round(.36 * RATE)) / RATE
    noise = rng.uniform(-1, 1, len(t))
    valve = (noise - np.roll(noise, 1)) * np.exp(-t * 17) * .10
    valve += np.sin(TAU * (290 * t + 110 * .025 * (1 - np.exp(-t / .025)))) * np.exp(-t * 23) * .12
    valve = (valve * np.minimum(t / .003, 1)).astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        hollow = not deciding and section == 4
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .30 if hollow else (.62 if opening else 1)
        # The low vessel tolls on the downbeat; its tritone arrives off the beat.
        note(root + 12, at, beat * 1.4, 'crucible', .15 * drive)
        if not hollow:
            note(root + 18, at + 2.5 * beat, beat * .65, 'crucible', .10 * drive)
        for offset in ([0] if hollow else [0, .75, 2, 2.75]):
            add(dry, kit[0], at + offset * beat, .61 * drive)
        if not hollow:
            add(dry, kit[1], at + 2 * beat, .40 * drive)
            for offset in [.5, 1.5, 2.5, 3.5]:
                add(wet, valve, at + offset * beat, .19 * drive)
            for step in range(8):
                add(dry, kit[2], at + step * beat / 2, (.13 if step % 2 else .065) * drive)
        for offset, interval, duration in [(0, 0, .55), (.75, 0, .22), (1.5, 6, .35), (2, 0, .55), (3, 7, .25), (3.5, 6, .30)]:
            if hollow and offset:
                continue
            note(root + interval, at + offset * beat, beat * duration, 'bass', .28 * drive)
        # An initially bare iron pattern gains a held chorus, then the main call.
        if not opening:
            for interval, gain in [(0, .075), (6, .035), (12, .045)]:
                note(root + 24 + interval, at, beat * (3.8 if hollow else 3.2), 'choir', gain * (.75 if hollow else 1))
        if not opening and not hollow:
            for j, offset in enumerate([0, 1.25, 2, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.8 if j in [0, 2] else .45), 'choir', .13)
        elif hollow:
            note(root + 24 + cfg['melody'][bar % 8], at + .75 * beat, beat * 1.5, 'crucible', .085)
        if deciding or (not hollow and section in [3, 6, 7]):
            answer = cfg.get('answer', [6, 7, 12, 6, 1, 6, 7, 0])
            for j, offset in enumerate([.5, 2.75]):
                note(root + 24 + answer[(bar % 4) * 2 + j], at + offset * beat, beat * .30, 'crucible', .095)
            add(dry, kit[0], at + 3.5 * beat, .25)
        if bar % 4 == 3 and not hollow:
            for j, offset in enumerate([3, 3.5, 3.75]):
                add(wet, valve, at + offset * beat, .14 + j * .05)
                add(dry, kit[1], at + offset * beat, .09 + j * .025)
    return master_loop(dry, wet, beat, cfg)


def render_temple(cfg):
    """A reed call, plucked replies and skin drums wake the names in the ledger."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    deciding = cfg.get('finalRound', False)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    # Two tuned skins and a dry wooden rim give the rhythm its own body.
    t = np.arange(round(.65 * RATE)) / RATE
    skin = np.sin(TAU * (58 * t + 52 * .042 * (1 - np.exp(-t / .042)))) * np.exp(-t * 7)
    skin += .30 * np.sin(TAU * 91 * t) * np.exp(-t * 12)
    skin += .10 * rng.uniform(-1, 1, len(t)) * np.exp(-t * 110)
    skin = (skin * np.minimum(t / .003, 1)).astype(np.float32)
    t = np.arange(round(.30 * RATE)) / RATE
    upper = (.65 * np.sin(TAU * 126 * t) * np.exp(-t * 15) +
             .24 * np.sin(TAU * 191 * t) * np.exp(-t * 22))
    upper = (upper * np.minimum(t / .002, 1)).astype(np.float32)
    t = np.arange(round(.13 * RATE)) / RATE
    wood = (.45 * np.sin(TAU * 618 * t) + .24 * np.sin(TAU * 947 * t)) * np.exp(-t * 52)
    wood = (wood * np.minimum(t / .001, 1)).astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = bar // 4
        opening = not deciding and section == 0
        stillness = not deciding and section == 4
        rebuilding = not deciding and section == 5
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        drive = .24 if stillness else (.63 if opening else (.74 if rebuilding else 1))
        # The opening spells out the motif on strings before the reed answers.
        for j, offset in enumerate([0, .75, 1.5, 2.75]):
            if stillness and j:
                continue
            interval = [0, 7, 12, 7][(j + bar % 2) % 4]
            note(root + 24 + interval, at + offset * beat, beat * .40, 'silk', .14 * drive)
        for interval, gain in [(0, .045), (7, .025), (12, .035)]:
            note(root + 12 + interval, at, beat * 3.8, 'pad', gain)
        # A small bell answers every fourth bar; the break leaves it exposed.
        if bar % 4 == 0 or stillness:
            note(root + 36, at, beat * 2.6, 'bell', .075 if stillness else .045)
        for offset in ([0] if stillness else [0, 1.5, 2.5]):
            add(dry, skin, at + offset * beat, .47 * drive)
        if not stillness:
            for offset in [1, 3]:
                add(dry, upper, at + offset * beat, .32 * drive)
                add(dry, kit[1], at + offset * beat, .16 * drive)
            for offset in [.5, 1.75, 2.5, 3.75]:
                add(dry, wood, at + offset * beat, (.23 if offset in [1.75, 3.75] else .12) * drive)
            for offset in [.5, 1.5, 2.5, 3.5]:
                add(dry, kit[2], at + offset * beat, .08 * drive)
        for offset, interval in [(0, 0), (.75, 0), (1.5, 7), (2, 0), (2.75, 12), (3.5, 7)]:
            if stillness and offset:
                continue
            note(root + interval, at + offset * beat, beat * .38, 'bass', .22 * drive)
        if not opening and not stillness:
            for j, offset in enumerate([0, 1.25, 2, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.85 if j in [0, 2] else .48), 'reed', .22)
        elif stillness:
            note(root + 24 + cfg['melody'][bar % 8], at + beat, beat * 2.1, 'reed', .095)
        if deciding or (not stillness and section in [3, 6, 7]):
            answer = cfg.get('answer', [7, 10, 12, 7, 3, 7, 2, 0])
            for j, offset in enumerate([.5, 2.75]):
                note(root + 24 + answer[(bar % 4) * 2 + j], at + offset * beat, beat * .32, 'silk', .14)
            add(dry, skin, at + 3.5 * beat, .22)
        if bar % 4 == 3 and not stillness:
            for j, offset in enumerate([3, 3.5, 3.75]):
                add(dry, upper, at + offset * beat, .15 + j * .065)
                add(dry, wood, at + offset * beat, .08 + j * .035)
    return master_loop(dry, wet, beat, cfg)


def render_title(cfg):
    """The Last Return announces the ledger's heroes before the attract match."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse', 'timpani') else wet, cache[key], when, gain)

    t = np.arange(round(.85 * RATE)) / RATE
    drum = np.sin(TAU * (44 * t + 42 * .055 * (1 - np.exp(-t / .055)))) * np.exp(-t * 5.5)
    drum += .24 * np.sin(TAU * 72 * t) * np.exp(-t * 9)
    drum += .075 * rng.uniform(-1, 1, len(t)) * np.exp(-t * 85)
    drum = (drum * np.minimum(t / .004, 1)).astype(np.float32)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        opening = bar < 2
        suspended = bar in (8, 9)
        rally = bar >= 10
        drive = .25 if suspended else (.70 if opening else 1)
        # The first bell and brass call are heard before the fifteen-second demo.
        if bar in (0, 4, 8, 12):
            note(root + 36, at, beat * 2.5, 'bell', .12 if bar == 0 else .075)
            add(wet, kit[4], at, .17 if suspended else .26)
        for interval, gain in [(0, .045), (7, .026), (12, .036)]:
            note(root + 12 + interval, at, beat * 3.7, 'strings', gain)
        for offset in ([0] if suspended else [0, 1.5, 2.75]):
            add(dry, drum, at + offset * beat, .46 * drive)
        if not opening and not suspended:
            add(dry, kit[1], at + 2 * beat, .27)
            add(wet, kit[3], at + 2 * beat, .075)
            for offset in [.5, 1.5, 2.5, 3.5]:
                add(dry, kit[2], at + offset * beat, .12 if rally else .08)
        for offset, interval in [(0, 0), (.75, 0), (1.5, 7), (2.75, 12), (3.5, 7)]:
            if suspended and offset:
                continue
            note(root + interval, at + offset * beat, beat * .48, 'bass', .22 * drive)
        # Keep the authored eight-note identity, with space after its last note.
        if not suspended:
            for j, offset in enumerate([0, .75, 1.75, 3]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.58 if j < 3 else .86), 'herald', .16)
                if rally and j in (0, 2):
                    note(pitch - 12, at + offset * beat, beat * .64, 'strings', .055)
        else:
            note(root + 24 + cfg['melody'][(bar % 2) * 4], at + beat, beat * 2, 'bell', .085)
        if not opening and not suspended:
            for j, offset in enumerate([.5, 2.5, 3.5]):
                pitch = root + 24 + [7, 12, 3][(j + bar % 2) % 3]
                note(pitch, at + offset * beat, beat * .28, 'silk', .08 if rally else .05)
        if bar in (3, 7, 11, 15):
            for j, offset in enumerate([3, 3.5, 3.75]):
                note(root + (12 if j == 1 else 7), at + offset * beat, beat * .35, 'timpani', .14 + j * .035)
    return master_loop(dry, wet, beat, cfg)


def render_select(cfg):
    """A clipped, syncopated groove keeps the roster moving while a rival is chosen."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(wet if voice in ('pad', 'bell') else dry, cache[key], when, gain)

    t = np.arange(round(.14 * RATE)) / RATE
    rim = (.55 * np.sin(TAU * 740 * t) + .25 * np.sin(TAU * 1163 * t)) * np.exp(-t * 48)
    rim = (rim * np.minimum(t / .001, 1)).astype(np.float32)
    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        pocket = bar in (8, 9)
        return_phrase = bar >= 10
        drive = .55 if pocket else 1
        for interval, gain in [(0, .032), (7, .018), (12, .024)]:
            note(root + 12 + interval, at, beat * 3.7, 'pad', gain)
        for offset in ([0, 2.5] if pocket else [0, 1.5, 2.75]):
            add(dry, kit[0], at + offset * beat, .54 * drive)
        for offset in [1, 3]:
            add(dry, rim, at + offset * beat, .30)
            if not pocket:
                add(dry, kit[1], at + offset * beat, .36)
        for step in range(8):
            add(dry, kit[2], at + step * beat / 2, (.20 if step % 2 else .09) * drive)
        for j, offset in enumerate([0, .75, 1.5, 2, 2.75, 3.5]):
            if pocket and j in (1, 4):
                continue
            note(root + (12 if j in (2, 5) else (7 if j == 4 else 0)), at + offset * beat, beat * .28, 'bass', .28 * drive)
        # Short offbeat dyads leave the melodic notes and menu clicks clear.
        for offset in ([2.5] if pocket else [.5, 2.5]):
            for interval in [3, 7]:
                note(root + 12 + interval, at + offset * beat, beat * .24, 'clav', .09)
        for j, offset in enumerate([.25, 1, 2.25, 3]):
            if pocket and j in (1, 3):
                continue
            pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
            note(pitch, at + offset * beat, beat * (.38 if j < 3 else .60), 'clav', .24)
            if return_phrase and j == 3:
                note(pitch - 12, at + 3.5 * beat, beat * .25, 'pulse', .085)
        if bar % 4 == 0:
            note(root + 36, at, beat * 1.6, 'bell', .035)
        if bar % 4 == 3:
            for j, offset in enumerate([3.25, 3.5, 3.75]):
                add(dry, rim, at + offset * beat, .12 + j * .045)
    return master_loop(dry, wet, beat, cfg)


def render_ending(cfg):
    """Piano and answering strings give the recovered names room to be read."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'timpani') else wet, cache[key], when, gain)

    t = np.arange(round(.45 * RATE)) / RATE
    noise = rng.uniform(-1, 1, len(t))
    brush = (noise - np.roll(noise, 1)) * np.exp(-t * 11) * np.minimum(t / .025, 1)
    brush = brush.astype(np.float32)
    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        opening = bar < 4
        quiet = bar in (8, 9)
        returned = bar >= 10
        # A soft open foundation keeps space around the first piano statement.
        for interval, gain in [(0, .045), (7, .025), (12, .030)]:
            note(root + 12 + interval, at, beat * 3.8, 'pad', gain * (.65 if quiet else 1))
        note(root, at, beat * 1.6, 'bass', .13 if not quiet else .065)
        if not quiet:
            note(root + 7, at + 2.5 * beat, beat * .75, 'bass', .075)
        if not opening and not quiet:
            for offset in [1, 3]:
                add(dry, brush, at + offset * beat, .032)
            note(root + 12, at, beat * .7, 'timpani', .075)
        if quiet:
            note(root + 24 + cfg['melody'][(bar % 2) * 4], at + .5 * beat, beat * 2.7, 'piano', .16)
        else:
            for j, offset in enumerate([0, 1, 2.25, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.85 if j in (0, 2) else .58), 'piano', .22)
        # Bowed replies enter after the first phrase and support its final return.
        if not opening and not quiet:
            note(root + 19, at + .5 * beat, beat * 2.6, 'strings', .075)
            for j, offset in enumerate([1.5, 3]):
                answer = cfg['melody'][(bar % 2) * 4 + j * 2]
                note(root + 12 + answer, at + offset * beat, beat * 1.1, 'strings', .085 if returned else .055)
        if bar in (0, 4, 8, 12):
            note(root + 36, at, beat * 2.8, 'bell', .035)
        if returned and bar % 2:
            note(root + 31, at + 3.5 * beat, beat * .65, 'piano', .08)
    return master_loop(dry, wet, beat, cfg)


def render_bonus(cfg):
    """A compact broken-beat riff drives the seal challenge from its first bar."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(wet if voice in ('pad', 'bell') else dry, cache[key], when, gain)

    t = np.arange(round(.25 * RATE)) / RATE
    strike = (.47 * np.sin(TAU * 283 * t) + .24 * np.sin(TAU * 619 * t) + .12 * np.sin(TAU * 947 * t)) * np.exp(-t * 19)
    strike = (strike * np.minimum(t / .002, 1)).astype(np.float32)
    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        breakdown = bar in (12, 13)
        drive = .65 if breakdown else 1
        for offset in [0, 1.75, 2.5]:
            add(dry, kit[0], at + offset * beat, .58 * drive)
        for offset in [1, 3]:
            add(dry, kit[1], at + offset * beat, .41 * drive)
            add(dry, strike, at + offset * beat, .15)
        for step in range(8):
            add(dry, kit[2], at + step * beat / 2, .19 if step % 2 else .085)
        if bar % 2:
            add(dry, kit[1], at + 3.75 * beat, .10)
        for j, offset in enumerate([0, .75, 1.75, 2.5, 3.25]):
            if breakdown and j not in (0, 3):
                continue
            note(root + (12 if j in (2, 4) else 0), at + offset * beat, beat * .28, 'bass', .30 * drive)
        if not breakdown:
            for j, offset in enumerate([0, .75, 2, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.36 if j < 3 else .55), 'grit', .18)
            for j, offset in enumerate([1.5, 2.75]):
                note(root + 12 + [7, 12][j], at + offset * beat, beat * .22, 'clav', .11)
        else:
            note(root + 24, at + 2 * beat, beat * .5, 'grit', .10)
        if bar % 4 == 0:
            note(root + 36, at, beat * 1.3, 'bell', .035)
        if bar % 4 == 3:
            for j, offset in enumerate([3, 3.5, 3.75]):
                add(dry, strike, at + offset * beat, .12 + j * .06)
    # The smallest tested drive that reaches the existing bonus cue's level.
    return master_loop(dry * 1.3, wet * 1.3, beat, cfg)


def render_appeal(cfg):
    """A muted call and a small pulse leave room for the decision to try again."""
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    cache = {}

    def add(dst, sig, when, gain):
        at = round(when * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(pitch, when, duration, voice, gain):
        key = (pitch, round(duration, 4), voice)
        if key not in cache:
            cache[key] = tone(pitch, duration, voice)
        add(dry if voice in ('bass', 'pulse') else wet, cache[key], when, gain)

    t = np.arange(round(.10 * RATE)) / RATE
    tick = (.42 * np.sin(TAU * 417 * t) + .17 * np.sin(TAU * 661 * t)) * np.exp(-t * 58)
    tick = (tick * np.minimum(t / .002, 1)).astype(np.float32)
    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        quiet = bar in (8, 9)
        returned = bar >= 10
        for interval, gain in [(0, .055), (7, .028), (12, .035)]:
            note(root + 12 + interval, at, beat * 3.8, 'pad', gain * (.75 if quiet else 1))
        for offset in ([0] if quiet else [0, 2]):
            note(root, at + offset * beat, beat * .7, 'bass', .16 if not quiet else .075)
        for offset in ([1, 3] if quiet else [0, 1, 2, 3]):
            add(dry, tick, at + offset * beat, .075)
        if quiet:
            note(root + 24 + cfg['melody'][(bar % 2) * 4], at + beat, beat * 2.3, 'witness', .15)
        else:
            for j, offset in enumerate([.5, 1.25, 2.5, 3.25]):
                pitch = root + 24 + cfg['melody'][(bar % 2) * 4 + j]
                note(pitch, at + offset * beat, beat * (.65 if j < 3 else .95), 'witness', .22)
        if bar >= 4 and not quiet:
            for j, offset in enumerate([1.75, 3.5]):
                pitch = root + 12 + cfg['melody'][(bar % 2) * 4 + j * 2]
                note(pitch, at + offset * beat, beat * .65, 'piano', .10 if returned else .065)
        if returned:
            note(root + 19, at, beat * 3.1, 'strings', .055)
    return master_loop(dry, wet, beat, cfg)


def render(cfg):
    if cfg.get('arrangement') == 'one-more-name':
        return render_appeal(cfg)
    if cfg.get('arrangement') == 'break-the-seal':
        return render_bonus(cfg)
    if cfg.get('arrangement') == 'name-beyond-number':
        return render_ending(cfg)
    if cfg.get('arrangement') == 'choose-liability':
        return render_select(cfg)
    if cfg.get('arrangement') == 'last-return-title':
        return render_title(cfg)
    if cfg.get('arrangement') == 'ledger-temple':
        return render_temple(cfg)
    if cfg.get('arrangement') == 'compound-hunger':
        return render_vat(cfg)
    if cfg.get('arrangement') == 'proof-of-violence':
        return render_wastes(cfg)
    if cfg.get('arrangement') == 'red-ink-covenant':
        return render_vault(cfg)
    if cfg.get('arrangement') == 'beneficial-ghost':
        return render_abyss(cfg)
    if cfg.get('arrangement') == 'no-fixed-abode':
        return render_castle(cfg)
    if cfg.get('arrangement') == 'algorithm-core':
        return render_core(cfg)
    if cfg.get('arrangement') == 'warrant-engine':
        return render_warrant(cfg)
    archive = cfg.get('arrangement') == 'carbon-copy'
    deciding = cfg.get('finalRound', False)
    peaceful = cfg.get('arrangement') == 'common-ground'
    beat = 60 / cfg['bpm']
    length = round(cfg['bars'] * 4 * beat * RATE)
    dry = np.zeros(length, dtype=np.float32)
    wet = np.zeros(length, dtype=np.float32)
    rng = np.random.default_rng(cfg['seed'])
    kit = drums(rng)
    cache = {}

    def add(dst, sig, at, gain):
        at = round(at * RATE) % length
        end = min(len(sig), length - at)
        dst[at:at + end] += sig[:end] * gain
        if end < len(sig):
            dst[:len(sig) - end] += sig[end:] * gain

    def note(n, at, dur, voice, gain):
        key = (n, round(dur, 4), voice)
        if key not in cache:
            cache[key] = tone(n, dur, voice)
        add(wet if voice in ('pad', 'bell', 'pluck', 'brass', 'witness') else dry, cache[key], at, gain)

    for bar in range(cfg['bars']):
        at = bar * 4 * beat
        section = (bar // 4) % 8
        root = cfg['root'] + cfg['chords'][(bar // 2) % 4]
        # Eight-bar phrases; bar 16 strips back to a suspended breakdown.
        breakdown = cfg['bars'] == 32 and section == 4
        drive = cfg['drive'] * (.35 if breakdown else 1)
        if archive and section == 0 and not deciding:
            drive *= .55
        for interval in ([0, 7, 16, 23] if peaceful else ([0, 7, 14, 17] if archive else [0, 7, 15, 22])):
            note(root + interval, at, 4 * beat, 'pad', (.07 if interval < 15 else .045) * (.72 if deciding else 1))
        for step in range(16):
            when = at + step * beat / 4
            kick_steps = [0, 8] if peaceful else ([0, 7, 10] if archive else [0, 6, 8])
            if deciding:
                kick_steps = [0, 3, 7, 10, 14] if archive else [0, 3, 6, 8, 11, 14]
            if not breakdown and (step in kick_steps or (step == 14 and bar % 2)):
                add(dry, kit[0], when, .65 * drive)
            if not peaceful and step in [4, 12] and not (archive and section in [0, 4] and step == 4 and not deciding):
                add(dry, kit[1], when, .48 * drive)
                add(wet, kit[3], when + .008, .18 * drive)
            hat = step in [1, 5, 9, 13] if archive else step % 2 == 0
            if hat or (section in [3, 7] and step > 11):
                add(dry, kit[2], when, (.52 if step % 4 == 2 else .28) * drive)
            if deciding and step % 2 == 1:
                add(dry, kit[2], when, (.17 if step % 4 == 3 else .10) * drive)
            if step in ([0, 5, 8, 13] if archive else [0, 3, 6, 8, 10, 14]) and not breakdown:
                bn = root + ((7 if step == 13 else 0) if archive else (12 if step in [6, 14] else 0))
                note(bn, when, beat * .34, 'bass', .30 * cfg['drive'])
            if deciding and step in [2, 9, 15]:
                note(root + (12 if step != 9 else 7), when, beat * .18, 'bass', .13 * drive)
            if deciding and section != 2 and step in [3, 7, 11, 15]:
                answer = cfg['answer'][(bar % 2) * 4 + step // 4]
                note(root + 12 + answer, when, beat * .28, 'pulse', .065)
            if cfg['voice'] == 'pluck' and step % 2 == 1 and not breakdown:
                arp = [0, 7, 12, 15, 19, 15, 12, 7][step // 2]
                note(root + 24 + arp, when, beat * .25, 'pluck', .06)
        if bar % 8 == 0 and not peaceful:
            add(wet, kit[4], at, .7 * cfg['drive'])
            note(cfg['root'] - 12, at, beat * 3, 'bass', .12)
        # Original eight-note motif, answered an octave down in the next phrase.
        # Leave the first four bars of fight cues open so impacts can establish the scene.
        if bar >= 4 or cfg['bars'] == 16:
            for m, offset in enumerate([0, .75, 2, 3.25] if archive else [.5, 1.75, 2.5, 3.25]):
                idx = (bar % 2) * 4 + m
                # The first testimony has gaps. Its answer survives in full.
                if archive and not deciding and ((section in [1, 4] and idx in [2, 5, 6]) or (section == 0)):
                    continue
                pitch = root + 24 + cfg['melody'][idx] + (12 if section in [3, 7] else 0)
                if archive and section == 5:
                    pitch -= 12
                note(pitch, at + offset * beat, beat * (.6 if m != 3 else .9), cfg['voice'], .11 if not breakdown else .07)
                if archive and section in [2, 6] and m == 3:
                    note(pitch - 12, at + (offset + .5) * beat, beat * .8, 'witness', .045)
                if deciding and section == 3 and m in [1, 3]:
                    note(pitch - 12, at + (offset + .375) * beat, beat * .22, 'pulse', .055)
        if bar % 4 == 3 and not breakdown and not peaceful:
            for j in range(4):
                add(dry, kit[1], at + (3 + j / 4) * beat, (.12 + j * .045) * cfg['drive'])
            if deciding:
                for j in range(3):
                    add(wet, kit[3], at + (2.5 + j * .5) * beat, (.11 + j * .025) * drive)
    return master_loop(dry, wet, beat, cfg)


def master_loop(dry, wet, beat, cfg):
    peaceful = cfg.get('arrangement') == 'common-ground'
    deciding = cfg.get('finalRound', False)
    # Circular sends make the reverb and tempo delay continuous at the loop seam.
    mix = dry + wet
    for delay, gain in [(beat * .75, .16), (beat * 1.5, .09), (.047, .08), (.083, .06), (.127, .055), (.193, .04)]:
        mix += np.roll(wet, round(delay * RATE)) * gain
    # Gentle saturation, DC rejection, and headroom for the game's chip effects.
    mix -= np.mean(mix)
    mix = np.tanh(mix * 1.18)
    peak = float(np.max(np.abs(mix)))
    mix *= 10 ** (-2 / 20) / max(peak, .001)
    if peaceful:
        mix *= .52
    if deciding or cfg.get('arrangement') in ('warrant-engine', 'algorithm-core', 'no-fixed-abode', 'beneficial-ghost', 'red-ink-covenant', 'proof-of-violence', 'compound-hunger', 'ledger-temple', 'last-return-title', 'choose-liability', 'name-beyond-number', 'break-the-seal', 'one-more-name'):
        # Match the original arena's measured average loudness, with the same
        # peak ceiling, so the extra rhythm does not bury combat sounds.
        rms = float(np.sqrt(np.mean(mix.astype(np.float64) ** 2)))
        mix *= min(1, 10 ** (cfg['rmsDb'] / 20) / max(rms, .001))
    # A tiny seam crossfade removes any oscillator/sample discontinuity.
    fade = 256
    seam = (mix[:fade] + mix[-fade:]) * .5
    ramp = np.linspace(0, 1, fade)
    mix[:fade] = seam * (1 - ramp) + mix[:fade] * ramp
    mix[-fade:] = mix[-fade:] * (1 - ramp) + seam * ramp
    # End and start at the same sample without audible silence.
    join = (mix[0] + mix[-1]) * .5
    mix[:64] += (join - mix[0]) * np.linspace(1, 0, 64)
    mix[-64:] += (join - mix[-1]) * np.linspace(0, 1, 64)
    return np.round(np.clip(mix, -1, 1) * 32767).astype('<i2')


def main():
    score = json.loads((GAME / 'src/score.json').read_text())
    chosen = sys.argv[1:] or list(score)
    for slot in chosen:
        if slot not in score:
            raise SystemExit('Unknown score cue: ' + slot)
        cfg = score[slot]
        pcm = render(cfg)
        dest = GAME / 'audio' / (slot + '.mp3')
        dest.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix='final-demand-score-') as temp:
            wav = Path(temp) / 'cue.wav'
            with wave.open(str(wav), 'wb') as f:
                f.setnchannels(1)
                f.setsampwidth(2)
                f.setframerate(RATE)
                f.writeframes(pcm.tobytes())
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '128k',
                            '-map_metadata', '-1', '-metadata', 'title=' + cfg['name'],
                            '-metadata', 'album=FINAL DEMAND - The Last Return', str(dest)], check=True)
        rms = float(np.sqrt(np.mean((pcm.astype(np.float64) / 32768) ** 2)))
        print(f'{slot}: {cfg["name"]} / {cfg["bpm"]} BPM / {len(pcm) / RATE:.2f}s / {20 * math.log10(rms):.1f} dB RMS / {dest.stat().st_size} bytes', flush=True)


if __name__ == '__main__':
    main()
