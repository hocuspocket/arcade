#!/usr/bin/env python3
"""Transcribe the ROM's music to MIDI and emit the data for midi/index.html.

    tools/midi-venv/bin/python tools/midi.py            (or any python with basic-pitch[onnx] and mido)

Reads every track listed in TRACKS, decodes it to 22.05 kHz mono with ffmpeg,
runs Spotify's Basic Pitch (the ICASSP 2022 model, ONNX backend) to get note
events, then shapes them for a chip: onsets quantised to the 60 Hz tick, notes
shorter than a tick dropped, at most POLY notes starting in any one tick (the
loudest win), pitch below C3 sent to the bass channel. Writes audio/midi/*.mid
and midi/tracks.js (base64 of each file plus the MP3 size for comparison).

A transcription is a sketch of the record, not the record. It keeps the hooks
and the bass line and loses the mix, which is the point of the exercise: this is
what the tracks would be as note data on a four voice console.
"""
import base64, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio", "midi")
OUT_JS = os.path.join(ROOT, "midi", "tracks.js")
TICK = 1.0 / 60.0
POLY = 8
TEMPO_BPM = 120
PPQ = 480

TRACKS = [
    ("menu",             "audio/menu.mp3",                        "Menu Groove",         "Shell",        "cartridge select"),
    ("tor-attract",      "games/red-tape/audio/attract.mp3",   "City Night Game",     "Red Tape",  "title card"),
    ("tor-stage1",       "games/red-tape/audio/stage1.mp3",    "Arcade Brawler",      "Red Tape",  "the High Street"),
    ("tor-stage2",       "games/red-tape/audio/stage2.mp3",    "Glass-Walled Office", "Red Tape",  "the Office"),
    ("tor-stage3",       "games/red-tape/audio/stage3.mp3",    "Cartridge Horror",    "Red Tape",  "the Basement and the roof"),
    ("shoebox-theme",     "games/shoebox/audio/theme.mp3",          "Miniatura Nervosa",   "Shoebox",       "attract and maze"),
    ("evaders-title",    "games/paper-storm/audio/theme.mp3",     "Cartridge Menace",    "Paper Storm",  "title card"),
    ("evaders-stage",    "games/paper-storm/audio/stage.mp3",     "Vertical Sprint",     "Paper Storm",  "every quarter"),
]


def decode(src, dst):
    subprocess.run(["ffmpeg", "-y", "-nostats", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "22050", dst], check=True)


def transcribe(wav):
    from basic_pitch.inference import predict
    from basic_pitch import ICASSP_2022_MODEL_PATH
    _, _, events = predict(wav, ICASSP_2022_MODEL_PATH, onset_threshold=0.55, frame_threshold=0.35,
                           minimum_note_length=60, melodia_trick=True, multiple_pitch_bends=False)
    return events   # (start_s, end_s, pitch, amplitude, bends)


def shape(events):
    """Quantise to ticks, drop the dust, cap the polyphony per tick, split bass from lead."""
    by_tick = {}
    for start, end, pitch, amp, _ in events:
        t0 = round(start / TICK)
        t1 = max(t0 + 1, round(end / TICK))
        if t1 - t0 < 1:
            continue
        by_tick.setdefault(t0, []).append((t0, t1, int(pitch), amp))
    notes = []
    for t0 in sorted(by_tick):
        group = sorted(by_tick[t0], key=lambda n: -n[3])[:POLY]
        notes.extend(group)
    notes.sort(key=lambda n: (n[0], n[2]))
    return notes


def write_midi(notes, path):
    import mido
    mid = mido.MidiFile(ticks_per_beat=PPQ)
    meta = mido.MidiTrack(); mid.tracks.append(meta)
    meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(TEMPO_BPM), time=0))
    meta.append(mido.MetaMessage("time_signature", numerator=4, denominator=4, time=0))
    ticks_per_sec = PPQ * TEMPO_BPM / 60.0
    lead = mido.MidiTrack(); bass = mido.MidiTrack(); mid.tracks.append(lead); mid.tracks.append(bass)
    lead.append(mido.MetaMessage("track_name", name="lead", time=0)); bass.append(mido.MetaMessage("track_name", name="bass", time=0))
    lead.append(mido.Message("program_change", program=80, channel=0, time=0))   # square lead
    bass.append(mido.Message("program_change", program=38, channel=1, time=0))   # synth bass
    ev = []
    for t0, t1, pitch, amp in notes:
        vel = max(20, min(127, int(amp * 127)))
        ch = 1 if pitch < 48 else 0
        ev.append((int(t0 * TICK * ticks_per_sec), 1, ch, pitch, vel))
        ev.append((int(t1 * TICK * ticks_per_sec), 0, ch, pitch, 0))
    ev.sort(key=lambda e: (e[0], e[1]))
    last = {0: 0, 1: 0}
    for tick, on, ch, pitch, vel in ev:
        track = lead if ch == 0 else bass
        track.append(mido.Message("note_on" if on else "note_off", note=pitch, velocity=vel, channel=ch, time=tick - last[ch]))
        last[ch] = tick
    for tr in (meta, lead, bass):
        tr.append(mido.MetaMessage("end_of_track", time=0))
    mid.save(path)


def seconds_of(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        for key, rel, name, where, use in TRACKS:
            src = os.path.join(ROOT, rel)
            wav = os.path.join(tmp, key + ".wav")
            decode(src, wav)
            events = transcribe(wav)
            notes = shape(events)
            out = os.path.join(OUT_DIR, key + ".mid")
            write_midi(notes, out)
            mp3_bytes = os.path.getsize(src); midi_bytes = os.path.getsize(out)
            rows.append({"key": key, "name": name, "where": where, "use": use, "file": "audio/midi/" + key + ".mid", "source": rel,
                         "seconds": round(seconds_of(src), 1), "notes": len(notes), "mp3Bytes": mp3_bytes, "midiBytes": midi_bytes,
                         "data": base64.b64encode(open(out, "rb").read()).decode("ascii")})
            print(f"{name:22s} {len(events):5d} events -> {len(notes):5d} notes, {midi_bytes/1024:6.1f} KB against {mp3_bytes/1048576:.2f} MB")
    with open(OUT_JS, "w") as f:
        f.write("// GENERATED FILE. DO NOT EDIT. Produced by tools/midi.py from the MP3s in the repo.\n")
        f.write("// Each entry is one track: the MIDI file as base64 so the page works from disk, and the sizes it compares.\n")
        f.write("var TRACKS = " + json.dumps(rows, indent=0) + ";\n")
    total_mp3 = sum(r["mp3Bytes"] for r in rows); total_midi = sum(r["midiBytes"] for r in rows)
    print(f"total: {total_mp3/1048576:.1f} MB of MP3 -> {total_midi/1024:.0f} KB of MIDI ({100 - total_midi/total_mp3*100:.1f}% smaller)")


if __name__ == "__main__":
    main()
