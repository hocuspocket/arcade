# Audio

## What is wired

| Cartridge | Key | File | Plays | Source |
|---|---|---|---|---|
| Red Tape | attract | games/red-tape/audio/attract.mp3 | title card, loops, fades on Start | Suno, "都市のナイトゲーム" (City Night Game), 149.6 s |
| Red Tape | stage1 | games/red-tape/audio/stage1.mp3 | zone 1 onwards | Suno, "Arcade Brawler", 150 s |
| Red Tape | stage2 | games/red-tape/audio/stage2.mp3 | level 2, the office, from the season card onwards | Suno, "Glass-Walled Office", 119 s |
| Red Tape | stage3 | games/red-tape/audio/stage3.mp3 | level 3, the basement, from the season card onwards | Suno, "Cartridge Horror", 171 s, gain -1.2 dB to match |
| Red Tape | stage4 | games/red-tape/audio/stage4.mp3 | level 4, the roof, pending file: falls back to stage3 | Suno, prompt below, not generated yet |
| Red Tape | filed | games/red-tape/audio/filed.mp3 | once, when the FILED stamp lands in a season's celebration; never loops | Suno, the Return Filed prompt below: 7.6 s, made 2026-11-22, encoded from the WAV at 128 kbps with a 0.1 s fade on the last samples; if the file is missing the celebration plays a chip fanfare (four notes up, a held chord) |
| Red Tape | boss | games/red-tape/audio/boss.mp3 | the last stretch of the roof, pending file: keeps the roof track until it exists | Suno, prompt below, not generated yet |
| Shell | menu | audio/menu.mp3 | cartridge select, loops, fades on launch, back on Home | Suno, "Menu Groove", full take trimmed to 167 s before its fade, gain -1 dB to match |
| Shoebox | theme | games/shoebox/audio/theme.mp3 | attract screen and maze, loops, fades on game over, pauses with the game | Suno, "Miniatura Nervosa", 77 s, gain -1.5 dB to match |
| Mileage Allowance | race | games/mileage/audio/race.mp3 | title card and every race, pauses with the game, fades on the results screen | not generated yet, prompt below; until the file exists the cartridge plays its own chip loop, see the MIDI section |
| Paper Storm | title | games/paper-storm/audio/theme.mp3 | the title card, fades out on the lost and won cards | Suno, "Cartridge Menace", 167 s, level matched at -16.2 LUFS |
| Paper Storm | q1 to q4 | games/paper-storm/audio/stage.mp3 | every quarter in play, pauses with the game; a quarter with its own q1.mp3 to q4.mp3 takes that instead | Suno, "Vertical Sprint", 120 s, no fade, level matched |
| Paper Storm | boss | games/paper-storm/audio/boss.mp3 | every boss; falls back to the quarter track until the file exists | not generated yet, prompt below |
| Tax Patrol | day1 to day5 | games/tax-patrol/audio/day1.mp3 | the title and every day from its day card, pauses with the game, fades out at sunset; a day with its own day2.mp3 to day5.mp3 takes that instead (the build lists what exists) | Suno, "Fighter Jet Deadline", 150 s, made 2026-11-27 from the Deadline Strike prompt below, loud to the end so it loops without a trim, gain -0.5 dB, 128 kbps |
| Final Demand | title | games/final-demand/audio/title.mp3 | the title, its attract fight's return and the mode menu | original score: The Last Return |
| Final Demand | select | games/final-demand/audio/select.mp3 | character select | original score, rendered and wired |
| Final Demand | a stage's id | games/final-demand/audio/temple.mp3, vault, pit, abyss, wastes, castle, vat, core, archive | the original arena arrangement; vat and core are the two boss fights | original score, rendered and wired |
| Final Demand | stage id + `-final` | games/final-demand/audio/temple-final.mp3 and eight arena variations | a tied 1-1 score enters the deciding round | original score variations, rendered and wired |
| Final Demand | ending | games/final-demand/audio/ending.mp3 | a fighter's ending | original score, rendered and wired |
| Final Demand | bonus | games/final-demand/audio/bonus.mp3 | Break the Seal after arcade wins three and six | original score, rendered and wired |
| Final Demand | appeal | games/final-demand/audio/appeal.mp3 | arcade retry countdown and run summary | original score, rendered and wired |

128 kbps 44.1 kHz MP3 from 48 kHz WAV masters (~28 MB each, not in the repo). Both are loud to the last two seconds then fade, so loops restart through the intro.

`Bgm` inside the Red Tape cartridge owns playback: one `<audio>` per track, 500 ms crossfade, pause/resume with the game, muted with the shell's M / LED, removed in `destroy()`. The console has one stream, so there the old track fades out over the same 500 ms and the new one then fades in. Browsers refuse audio before a gesture, so the title card shows a hint until the first input (`gesture()` from the shell).

To add a track: MP3 into `games/red-tape/audio/`, `key: api.base + "audio/file.mp3"` in `TRACKS`, key in `LEVELS[level].track`. Keys not listed in `EAGER` load on first play, and if the file is missing they drop out and the level keeps the previous track, so a slot can be wired before its file exists (stage4 and boss are wired this way). A boss track would be played from `updateWave` when the last wave spawns.

The shell has its own player, `menuBgm` in `index.html`: one detached `<audio>` that fades in over half a second once the menu shows and the browser has seen a gesture, fades out when a cartridge launches, follows M and the LED, and restarts from the top on Home. The menu file is the full take with its closing fade trimmed off, so `loop` on the element restarts it through the intro.

Shoebox has its own `Bgm` in `games/shoebox/game.js`, a single-track version of the Red Tape player: starts on the attract screen (after the first gesture), keeps going through ready, play and dying, fades out on game over, comes back when the attract screen returns, pauses with Start, follows mute, and is removed in `destroy()`. The file is the full Suno take with its fade, so the loop restarts through the intro like the Red Tape tracks.

## The recipe

Both Red Tape tracks came out of the same formula. Follow it exactly for every new track and they will sit in the same sound world.

**Suno settings**

1. Custom mode. Instrumental switched on. Leave Lyrics empty.
2. Style of Music: one prompt from the list below, then a comma, then the shared tail. Keep the whole field under 1000 characters.
3. Exclude Styles: the exclude list, verbatim.
4. Title: anything, Suno uses it as a weak hint so a game-flavoured title helps.
5. Generate, listen to both takes past the one-minute mark. Keep the one whose groove does not change. If both wander, regenerate; do not edit the prompt on the first miss.
6. Download WAV, master in the DAW to the loudness of attract.mp3, export 128 kbps 44.1 kHz MP3.

**Shared tail** (append to every prompt): instrumental, no vocals, no intro build, starts on the beat, steady tempo throughout, authentic 1990 16-bit video game soundtrack, 4-operator FM synthesis only, Sega Mega Drive YM2612 sound chip, 8-bit PCM drum samples, limited polyphony, thin bright nasal FM tones, dry mix with no reverb, no modern production, sounds like it is playing from a real cartridge

**Exclude styles:** vocals, acoustic, orchestral, lo-fi, ambient pads, slow build, modern EDM, synthwave, cinematic, lush, wide stereo, reverb, sidechain compression, hi-fi, trap, dubstep, future bass

**Old school checklist.** The tail does most of the work, but when a take sounds too modern, this is what to listen for and what to push in the prompt:

- Drums should be short 8-bit samples, not layered 808s. Say "clicky FM kick", "short noisy snare", "tinny closed hat".
- No pads. Sustained notes come from FM brass or FM strings that sound slightly hollow.
- Melodies are monophonic. One lead voice at a time, with the occasional detuned double.
- Bass is a bright FM tone that sits forward, not a sub.
- Everything is dry and a little harsh. Reverb and width are the quickest way to sound like 2020.
- If a take still sounds modern after two tries, add "as if recorded from the console's headphone jack" and drop the BPM by 4.

**Prompt template.** Write each prompt as one comma-separated line in this order. Every clause does a job; skipping one is where drift creeps in.

| Clause | Purpose | Title Theme example |
|---|---|---|
| genre + era | anchors the sound chip and decade | 1991 Japanese arcade house |
| BPM | a number, or Suno picks its own | 118 BPM |
| attitude | two adjectives | confident and funky |
| drums | what the kit does | gated snare, hand-clap layers |
| bass | one line | slap bass synth |
| chords or stabs | harmonic texture | FM synth brass stabs, occasional detuned chord swells |
| lead | timbre + key | bright square-wave lead melody in a minor key |
| structure | what repeats, when it breaks down | breakdown to bass and drums every 16 bars then back in |
| reference | "sounds like the X of a Y" | sounds like the opening of a beat 'em up |
| scene | one image | urban night |
| tone limit | what it must not become | cool not aggressive |

Always name the FM instruments (FM brass, FM bass, FM electric piano, square-wave lead, FM bell). Never name real artists or games. Never use words that pull toward modern production: lush, epic, cinematic, wide, massive, atmospheric. Give BPM as a number so the loop maths below works. Keep every prompt in the 96 to 140 BPM band; the two done tracks are 118 and 126 and everything else should feel like a neighbour of those.

## Sound effects

Red Tape's hits are sampled, everything else stays a WebAudio bleep. `tools/sfx.py` synthesises eleven short samples from three things a 1990 sound chip could make (a sine thump that drops in pitch, a noise burst through a band-pass, a hard clip), at 22050 Hz mono, crushed to 8-bit levels, peaks at -1 dBFS:

| Sample | Used for |
|---|---|
| hit_light_1 to 3 | jab and cross (`Snd.hit`, picked at random with a little pitch variance) |
| hit_heavy_1, 2 | uppercut, jump kick, knee, Field Officer swing (`Snd.heavy`) |
| whoosh | a swing or serve that meets nothing (`Snd.whiff`) |
| thud | anyone hitting the floor (`Snd.down`) |
| paper_hit | paperwork or a box file landing on Excel (`Snd.paper`) |
| hurt | Excel taking a hit (`Snd.hurt`) |
| serve | the serve stinger: two stamps and a bell (`Snd.serve`) |
| bin_break | a bin or archive box giving way (`Snd.bin`) |

The tool writes WAVs to `games/red-tape/audio/sfx/` for listening (gitignored, regenerable) and `games/red-tape/audio/sfx.js`, the bank the ROM page loads before the cartridge: signed 8-bit PCM in base64 under `RED_TAPE_SFX`, turned into AudioBuffers on the first play so it works over `file://` with no fetch. Every `Snd` call falls back to its old bleep if the bank is missing. To retune a hit, change its numbers in the tool and rerun; to add one, add a `save(...)` line and a `Snd` entry.

Paper Storm has no samples at all. Its `SFX` table in `games/paper-storm/game.js` holds 27 chip sequences, each a list of rows `[dt, channel, freq, len, vol, env]` handed to `snd.seq`: channels 0 and 1 carry tones (the shot, the dive call, the squad and stage fanfares, the boss warning, the lost descent), channel 2 the bell-like ones (capture, freeze, filed, pickups, level up, shield up, checkpoint, extend), channel 3 the noise hits (a filed scheme, a boss hit, a shield hit, contact). The beam is not a sequence: `snd.engine(2, ...)` hums on channel 2 while B is held and stops when it is released. Two rules keep the schedule inside the shim's 64 pending rows: every sequence is six rows or fewer, and a hit sound plays at most once a tick, because a spread volley into a squad can file three schemes in the same tick. Measured through the busiest stretch of stage 4 with fire held, the schedule peaked at 3 pending rows. This is the model for every cartridge from here on: a sound effect is a table row, and the console's synth plays it.

Music is a table too. `src/stages.js` names a slot per stage (`q1` to `q4`) and the boss machine asks for `boss`; the build tool maps each slot to the first of its files that exists under `games/paper-storm/audio/` (`qN.mp3`, then the shared `stage.mp3` for the quarters) and writes `null` otherwise, and the cartridge falls back to the title track, so per quarter tracks and the boss track can arrive one at a time with no code change. "Vertical Sprint" is the shared quarter track today.

Mileage Allowance goes one step further and has a loop written as data rather than transcribed from a record. The MUSIC banner in `games/mileage/game.js` holds four pattern tables of sixty four steps, seven ticks a step, which is four bars at about 129 beats a minute: a bass on the triangle bouncing root, octave, fifth, octave through A minor, A minor, F and G; a pulse hook that skips up a fourth and answers itself; offbeat chord stabs on the other pulse; hats and a snare on the noise. One tick reads one slot per voice and hands the console a single row through `snd.seq`, so the schedule never holds more than four pending rows for the music. In a race the engine has channel 0 and the tyres channel 3, so the loop there is the bass and the hook alone; on the title and the select screens all four voices play. On the player's final lap the step shortens from seven ticks to six, about 150 beats a minute, and the change is read at a step so it lands on a beat. Effects share the channels and cut a note that is sounding, which is how a chip behaves. The loop plays only while the cartridge has no stream track, so a generated race.mp3 takes over and nothing else changes; it is also the shape every cartridge's music takes on the device, where there is no MP3 decoder at all.

## Suno prompts

**Red Tape, Title Theme** (done, attract.mp3): 1991 Japanese arcade house, 118 BPM, confident and funky, FM synth brass stabs, slap bass synth, gated snare, hand-clap layers, bright square-wave lead melody in a minor key, occasional detuned chord swells, sounds like the opening of a beat 'em up, urban night, cool not aggressive

**Stage 1, High Street, November** (done, stage1.mp3): driving Detroit-influenced techno, 126 BPM, four-on-the-floor kick, rolling 16th-note FM bass, syncopated hi-hats, a hooky two-bar synth lead riff that repeats, brass hits on the offbeat, breakdown to bass and drums every 16 bars then back in, energetic, streetlit city at night, the main stage theme of a side-scrolling brawler

**Cartridge Select, shell menu** (done, audio/menu.mp3, "Menu Groove" replaced the first take "Quiet Cartridge Select" on 2026-09-19; the prompt below produced both): laid-back 16-bit console menu music, 96 BPM, relaxed head-nodding groove, soft FM kick and rimshot, warm rounded synth bass, glassy FM electric piano chords with a gentle chorus, a simple hopeful lead melody in a major key with a slightly wistful minor turn every 8 bars, light arpeggio sparkle underneath, unhurried, like browsing a handheld game library on a quiet evening, calm and inviting, never builds, loops seamlessly

**Level 2, the Office, Corporation Tax** (done, stage2.mp3): driving 1990 16-bit arcade funk, 128 BPM, energetic and pushy but good-natured, punchy clicky FM kick on every beat with a tight snappy snare and hats rushing on the off beats, fast rubbery FM synth bass riff that locks to the kick, bright FM brass stabs answering every two bars, a bold monophonic square-wave lead hook that repeats and climbs a third every 8 bars, quick snare fills into each phrase, a four-bar breakdown to bass and drums every 16 bars then straight back in, sounds like the second stage of a beat 'em up where the pace has picked up, a glass-walled office floor at night with the lights still on, hard-hitting not angry, loops seamlessly. Exclude list for this one also carried: dark, menacing, minor key dirge. An earlier festive new jack swing take at 112 BPM was dropped as too soft for the harder level.

**Level 3, the Basement, Compliance Check** (done, stage3.mp3): driving Detroit-influenced techno for a 1990 16-bit console, 128 BPM, energetic and tense, four-on-the-floor clicky FM kick with a tight dry snare, rolling 16th-note FM bass in a minor key, syncopated tinny hi-hats, a hooky two-bar square-wave lead riff that repeats and darkens a semitone every 16 bars, hollow FM brass hits on the offbeat, metallic percussion like a filing cabinet drawer slamming on the turnaround, breakdown to bass and drums every 16 bars then straight back in, sounds like the underground stage theme of a side-scrolling brawler, a records basement under a tax office lit by one failing strip light, relentless not gloomy, loops seamlessly. Exclude list also carried: happy, major key. A slower dark dub techno take at 104 BPM was tried first and dropped as too much of a lull after the office.

**Level 4, the Rooftop, 31 January** (stage4.mp3, not generated yet): urgent arcade trance, 134 BPM, triumphant but desperate, pounding kick, snare rolls into every phrase, driving FM bass, relentless 16th-note arpeggios, big FM saw lead, siren-like rising synth in the background, a countdown feeling with the energy lifting every 16 bars, sounds like the final stage of a 1990s beat 'em up, snow at night on a rooftop, tense not chaotic

**Boss Fight, The Algorithm** (boss.mp3, not generated yet, starts on the helipad stretch): aggressive 16-bit breakbeat, 140 BPM, menacing and relentless, chopped amen-style drums played by an FM sound chip, growling acid FM bassline, dissonant FM brass clusters, a short four-note lead motif that repeats and transposes up, tension building every 8 bars with no melodic resolution, sounds like the final boss music of a beat 'em up, a locked office at midnight, hard not noisy

**Return Filed (win jingle)** (games/red-tape/audio/filed.mp3, plays as the celebration's stamp lands; run `python3 tools/story_art.py` after adding it so the cartridge knows it is there): short triumphant video game victory fanfare, 8 to 10 seconds, bright major key, FM brass and FM bells, ascending run into a held chord, a cash register chime at the end, ends cleanly with a single hit

**Penalty Notice (lose)**: slow deflating video game game-over music, 72 BPM, resigned rather than dramatic, descending minor chord progression on FM electric piano, thin sad square-wave melody, sounds faintly like corporate telephone hold music, tape-slowdown feel on the last note, 20 seconds

**Serve stinger**: tiny two-second video game pickup sound, three ascending square-wave notes ending on a bright FM bell, clean, satisfying, no reverb tail

**Shoebox theme** (done, games/shoebox/audio/theme.mp3): bouncy 1990 16-bit arcade maze game music, 132 BPM, playful and nervous, clicky FM kick with a short noisy snare and a tinny closed hat on every offbeat, walking FM bass that hops between root and fifth, hollow FM brass chords stabbing on the downbeat, a cheeky monophonic square-wave lead in a minor key that climbs a step every 8 bars then resets, a quick typewriter-clack percussion fill at the end of each phrase, sounds like the main loop of a coin-op maze chaser where something is always right behind you, a tax office at closing time with receipts everywhere, urgent not angry, loops seamlessly

**Mileage Allowance, race** (cartridge 03, not generated yet): 1991 Japanese arcade racing music, 132 BPM, bright and cheeky, clicky FM kick with a tight gated snare and a tinny closed hat on every offbeat, fast bouncing FM slap bass walking between root and fifth, hollow FM brass chords stabbing on the offbeat with a short FM organ answer every two bars, a monophonic square-wave lead hook that skips up a fourth and repeats every four bars, a two-bar break down to bass and drums every sixteen bars then straight back in, sounds like the track select music of a top-down racing game, toy cars tearing across an office desk at night, playful not frantic

At 132 BPM a bar is 1.818 s and sixteen bars is 29.09 s, so cut the loop at 29.09 s on a downbeat with a 5 ms crossfade. One track covers the title card and all eight events; a second track for the Computation screen is a backlog item.

**Final Demand**: an original, sample-free industrial/electronic score, authored in `games/final-demand/src/score.json` and rendered offline by `tools/compose-final-demand.py` (NumPy and ffmpeg). Fifteen original cues cover the title, selection, nine arenas, ending, bonus intermission, arcade appeal and Settlements. Nine further arrangements accompany deciding rounds. Each has a distinct tempo, root, progression and motif; fights have 32-bar arrangements with a breakdown and return. FM bells/plucks, brass, bass, pads and synthesized percussion are mixed to mono with circular delay/reverb and -2 dB peak headroom. No external music generation account or sampled recording is used.

Run `npm run compose-final-demand` to render the MP3s (or pass individual cue ids), then `npm run build-final-demand` to refresh the music manifest, and `npm run build-music` for the handheld's 22.05 kHz IMA ADPCM. The latter checks the device decoder against ffmpeg sample by sample. `npm run audio-check-final-demand` verifies browser decoding of all thirteen cues and the actual cartridge's title/select/story/fight, bonus/skip, appeal/retry/summary/new run, pause, resume, mute and teardown transitions. Menu navigation waits for game ticks so consecutive choices cannot merge into one frame under CPU load.

The six Final Demands each have a distinct chip-synth impact: ledger closure, assessment seal, mechanical clamp, offshore chime, market crash and estate toll. Their tick sequences live with the cartridge's other effects and play at the cinematic impact without adding streamed files. The browser audio check also changes the training opponent while paused, verifies the new arena cue stays paused, then resumes it.

The two arena demands add `finShred` and `finCompound`: stepped mechanical noise for FINE PRINT and low pulses with bubbling noise for COMPOUNDED. Both start once at tick 56 as the victim enters the machinery; the title and winner pose resolve at tick 84. The existing finisher opening and punch supply its anticipation and launch. `npm run arena-check-final-demand` captures the actual programs and renders them twice through the console's C mixer. Their peaks are 2,870 and 2,691, with silent tails; they require no streamed audio files.

Every Final Demand special now has its own cast program. Fourteen cues replace the shared rising beep on the remaining playable moves:

| Fighter | Moves | Character of the cue |
|---|---|---|
| Excel | #REF!, AUTOSUM | descending error-cell tones; an accelerating upward sum |
| Audit | RED INK, ENQUIRY, PAPER TRAIL | dry blade noise; stepped scanner pings; paper flutter over a low rush |
| Bailiff | SEIZURE, CLAMP, WARRANT | metallic catch; low chain rattle; a heavy shove with a short ring |
| Shell | SHELL GAME, PINCER | hollow alternating tones; paired shell clicks |
| Hodl | PUMP, DUMP, RUG PULL | an upward pitch burst; a falling burst; a sharp high-to-low cut |
| Non-Dom | REMITTANCE | a short three-note coin bell |

The existing teleport, TRUST and six boss cues keep their programs. New sequences have three or four rows, last five to nine ticks and play once at the actual move start. SEIZURE uses channels that remain audible beside the successful throw's low pulse/noise. `npm run signature-check-final-demand` checks 96 real casts across all 24 moves, both slots and both facings, plus whiffs, failed inputs, interruption, pause/resume, projectile gating and native synthesis. New single-cue peaks are 1,521 to 3,032; pairing each with another cast and a heavy hit peaks at most 7,208, with silent tails and deterministic output. `tools/render-chip-timeline.c` preserves simultaneous scheduling and four-channel voice stealing for those tests and preview videos. It is a host tool, not a new device API. The fourteen-second WAV reel and individual cues are written under `tools/final-demand-preview/signatures/`; `npm run signature-browser-final-demand` exercises all fourteen through real keyboard input and a running WebAudio context, checks the actual master gain on mute/unmute, then pause/resume and teardown. Its observed queue peak is four pending rows out of 64. No stream or sample is added.

Normal swings begin once on the first active pose. Punch, kick, rising uppercut and air attacks keep their class cues; Excel and the bosses retain the low heavy swish. The five other playable heavy strikes now have their own two-row textures: Audit's palm rush, the Bailiff's low clamp, Shell's pincer snap, Hodl's leather backfist and Non-Dom's fine cloth chop. Only the actual grounded heavy selects these programs; roundhouses, air heavies, specials, impacts and missed grabs keep their existing cues. Every material uses the same noise/triangle channels, zero delays, five/four-tick lengths and decay envelope as the generic heavy, preserving sound priority and footstep reservations.

The ten normal/material textures render deterministically with silent tails. Their native peaks range from 967 to 1,706; two swings followed by a heavy impact peak at most 6,317. `npm run swing-check-final-demand` covers 468 actual normal inputs across nine fighters, both slots and facings, plus pause, hit-stop, interrupted windups, jab chains, guard and special isolation. Each new material also passes the windup interruption and pause checks. `npm run swing-browser-final-demand` covers 45 physical keyboard casts and the active artwork, running WebAudio, master mute, pause and Home teardown; its queue peaks at two pending rows. No stream, sample or combat rule is added.

Normal throw breaks use a three-row noise/triangle release cue lasting eight ticks. It plays once when a fresh D press succeeds; held inputs, failed attempts and command grabs do not emit it. The focused throw check captures the real cue across all eight fighters, both slots and both facings, renders it twice through the console C mixer and checks a silent tail. Its signed 16-bit peak is 2,977. The eight-second lesson preview mixes fourteen actual native sound events with a peak of 5,930. No streamed asset is added.

VAT's three special warnings use a rising low pulse for STANDARD RATE, a hollow triangle phrase for ADDED VALUE and a descending snap for REVERSE CHARGE. The Algorithm uses an ascending pulse for DATA STREAM, a falling low phrase for CELL STORM and a short high-frequency shimmer for RELOCATE. Each is three or four `snd.seq` rows and finishes inside its move's startup. They add no streamed audio files. `npm run cue-check-final-demand` captures the real-pad programs in both facings, checks pause/resume does not restart them, and renders them through `firmware/console/snd.c` using the host tool `tools/render-chip-sequence.c`. The six effects peak between 1,354 and 3,480 on the signed 16-bit console output and end in silence. Preview WAVs, a six-second reel and screenshots are written to `tools/final-demand-preview/cues/`.

Armoured melee contact has two native cues: `armourClang` rings while charges remain and `armourBreak` adds a low impact and descending fragments when the last charge is spent. They replace the normal block sound for absorbed hits; actual guarding keeps its original sound, and an armoured TRUST interaction keeps the reversal cue. `npm run armour-check-final-demand` renders both twice through the C mixer, with peaks of 3,062 and 3,897 and silent tails. No streamed track is added.

Successful boss projectile hits use three additional four-row chip programs: sludge's low triangle/noise splash, the data bolt's descending crystalline pulse and the ground wave's low triangle impact. They last 10, 9 and 10 ticks, with native C peaks of 4,236, 3,483 and 3,745 respectively. They retain the common once-per-tick hit-sound gate; blocked shots still play the block sound. `npm run projectile-check-final-demand` captures the programs from real hits, checks identical synthesis and silent tails through the C mixer, and writes WAV previews under `tools/final-demand-preview/projectiles/`.

Versus results add two original chip fanfares: an ascending pulse phrase over a low triangle for victory, and a lower descending triangle phrase for defeat. They play once on entering the result screen while the arena stream continues, and add no music files. `npm run result-check-final-demand` captures them from complete matches and checks repeatable synthesis, mixer headroom and silent tails through the C mixer. Their signed 16-bit peaks are 3,475 and 1,960. WAV previews live in `tools/final-demand-preview/results/`. The browser audio check verifies result/rematch music continuity using the documented health/clock shortcuts; the result tool and replay tapes complete full matches without shortcuts.

| Cue | Composition | BPM |
|---|---|---|
| title | The Last Return | 100 |
| select | Choose Your Liability | 116 |
| temple | Ledger of the Fallen | 128 |
| vault | Red Ink Covenant | 132 |
| pit | Warrant Engine | 120 |
| abyss | Beneficial Ghost | 124 |
| wastes | Proof of Violence | 140 |
| castle | No Fixed Abode | 112 |
| vat | Compound Interest | 126 |
| core | No Right of Appeal | 144 |
| ending | A Name Beyond the Number | 88 |
| bonus | Break the Seal | 132 |
| appeal | One More Name | 96 |

Break the Seal uses a brisk twenty-bar pluck arrangement, 36.36 seconds before encoding. Render it with `python3 -I tools/compose-final-demand.py bonus`; `node tools/build-music.js` produces the mono 22.05 kHz IMA ADPCM version and compares the native decoder with ffmpeg on every sample. The bonus stream pauses with the scene, resumes on Start, and returns to the selection cue when skipped or finished. A low noise/triangle crack marks each opened file; an ascending pulse phrase celebrates the extra appeal. `npm run bonus-check-final-demand` captures both chip programs from play and renders them with the console's C mixer, checking headroom, repeatability and silent tails. The browser audio check covers bonus entry, pause/resume and skip.

One More Name uses sixteen bars of restrained bells, bass and percussion, lasting forty seconds with -16.2 dB RMS before encoding. Render it with `python3 -I tools/compose-final-demand.py appeal`. It starts on the arcade loss, continues into the run summary without restarting, and gives way to selection or title music when the player chooses. The existing defeat fanfare plays once; a four-tick 784 Hz chip pulse marks each of the last three seconds. `npm run appeal-check-final-demand` captures exactly three pulses and verifies repeatable native synthesis, a signed 16-bit peak of 1,343 and a silent tail. Its WAV preview is `tools/final-demand-preview/appeal/countdown.wav`.


**Paper Storm, title** (done, games/paper-storm/audio/theme.mp3, slot title; its prompt also produced "Vertical Sprint", the shared quarter track in audio/stage.mp3): fast 1990 16-bit arcade shooter music, 140 BPM, urgent and heroic, clicky FM kick with a tight snappy snare and tinny hats on every offbeat, driving 16th-note FM bass in a minor key that locks to the kick, a bright monophonic square-wave lead hook that climbs a fourth every four bars, hollow FM brass stabs answering on the offbeat, a rising arpeggio under every turnaround, a four-bar break down to bass and drums every sixteen bars then straight back in, sounds like the first stage of a vertical shooter, a small drone over a city skyline at night with the office lights still on, brisk not frantic, loops seamlessly. Exclude: slow, ambient, orchestral.

The file is the full take with its own ending, so the loop restarts through the intro like the Red Tape tracks; at 140 BPM a bar is 1.714 s and sixteen bars 27.43 s if a tight loop is ever wanted. The shim's stream channel does the playing: one detached element, a half second fade in, fades counted in ticks, paused with the game, muted with M.

**Paper Storm, Q1 NEW TAX YEAR** (audio/q1.mp3, slot q1, not generated yet): bright 1991 16-bit arcade shooter music, 132 BPM, cheerful and brisk, clicky FM kick with a tight snappy snare and hats on the offbeats, bouncing FM bass hopping between root and fifth in a major key, a chirpy square-wave lead that skips up and back every two bars, glassy FM chime answers, a short arpeggio turnaround every eight bars, a four-bar break to bass and drums every sixteen then straight back in, sounds like the first stage of a vertical shooter, a small drone climbing over spring suburbs and a high street in the sun, playful not frantic, loops seamlessly. Exclude: slow, dark, minor key dirge.

**Paper Storm, Q2 THE RIVER** (audio/q2.mp3, slot q2, not generated yet): rolling 1991 16-bit arcade shooter music, 136 BPM, confident and flowing, four-on-the-floor FM kick with a gated snare, a wide rubbery FM bass that walks in eighths, shimmering FM electric piano chords with chorus, a sustained square-wave lead melody in a major key with a lift to the fourth every eight bars, a two-bar break every sixteen then straight back in, sounds like the second stage of a vertical shooter, a drone following a river through a summer city under bridges, steady not sleepy, loops seamlessly. Exclude: ballad, ambient.

**Paper Storm, Q3 OFFICE TOWERS** (audio/q3.mp3, slot q3, not generated yet): driving 1991 16-bit arcade shooter music, 140 BPM, tense and determined, tight FM kick with a dry snare and fast closed hats, a hard 16th-note FM bass in a minor key, stabbing hollow FM brass on the offbeat, a bold square-wave lead that climbs a semitone every sixteen bars, a rising arpeggio under every turnaround, a break to bass and drums every sixteen then straight back in, sounds like the third stage of a vertical shooter, a drone along a seafront at dusk with the pier lights coming on, relentless not gloomy, loops seamlessly. Exclude: happy, major key.

**Paper Storm, boss** (audio/boss.mp3, slot boss, not generated yet): aggressive 16-bit boss music, 150 BPM, menacing and urgent, pounding FM kick with a cracking snare on every second beat, growling acid FM bassline, dissonant FM brass clusters, a four-note square-wave motif that repeats and transposes up every four bars, snare rolls into every phrase, no melodic resolution, sounds like the boss fight of a vertical shooter with a zeppelin or a jet filling the top of the screen, hard not noisy, loops seamlessly. Exclude: calm, resolution, vocals.

Drop each file under `games/paper-storm/audio/` with the name above and run `npm run build-paper-storm`; the tool fills the slot and the cartridge plays it from the next launch. Loop advice as for the other tracks: generate two to three minutes, cut sixteen bars from the middle on a downbeat with a 5 ms crossfade, or keep the full take and let the loop restart through the intro.

**ROM boot jingle**: two-second handheld console start-up sound, a rising three-note FM chime ending on a soft major chord with a short bell tail, clean, friendly, no drums

## MIDI, the chip form

The console does not play these: it plays the recordings from its SD card (see Loops, below). The MIDI is the raw material for chip arrangements, should a track ever be wanted on the four chip channels instead.

The MP3 renders are the biggest thing in the ROM by a wide margin (17.1 MB for eight tracks against under 3 MB for everything else, see the flash estimate in ROADMAP section 4). `tools/midi.py` transcribes every track to MIDI with Spotify's Basic Pitch, shapes the notes for a chip (onsets on the 60 Hz tick, nothing shorter than a tick, at most eight notes starting in one tick, pitches below C3 on a bass channel) and writes `audio/midi/*.mid` plus `midi/tracks.js`. The eight tracks come to about 126 KB of MIDI, 99 percent smaller than the MP3s. `midi/index.html` (the `/midi/` route on the site, linked from the colophon) lists them all and plays them through a four voice chip synth in the browser, with a voice cap, a lead wave selector and a piano roll, so the whole soundtrack can be heard the way the console's synth would play it.

A transcription is a sketch of the record, not the record: expect the hooks and the bass, not the mix, and expect the odd wrong octave. It is the starting point for hand cleaned chip arrangements, not the end. To rerun: `python3.11 -m venv tools/midi-venv && tools/midi-venv/bin/pip install "basic-pitch[onnx]" mido`, then `tools/midi-venv/bin/python tools/midi.py` (ffmpeg on the path). The venv is gitignored; the MIDI files and the page data are committed.

## Loops

Suno adds an ending regardless. Generate 2 to 3 minutes and cut from the middle. With the tempo fixed the maths is exact: at 126 BPM a bar is 1.905 s, 16 bars is 30.48 s; at 96 BPM a bar is 2.5 s, 16 bars is 40 s exactly. Cut on a downbeat, 5 ms crossfade at the seam, export 44.1 kHz. Nothing is exported by hand for the handheld: its form is made from the MP3 by a tool, as the next paragraph says.

The Suno plan is paid and the tracks are fully licensed, including for distribution on hardware (owner, 2026-09-17). The console does not play MP3. Since 2026-10-02 (docs/ROADMAP.md D3, resolved) it plays every track full length from its microSD card, as IMA ADPCM in a WAV file, mono, 22.05 kHz, at `hocus/<cartridge id>/<track>.wav` on the card (`hocus/shell/menu.wav` for the menu). To make them, `node tools/build-music.js` (ffmpeg on the path) converts every MP3 the emulator plays into `firmware/sdcard/` and checks the console's decoder against ffmpeg's on every sample; to load them, `python3 tools/sd-sync.py` puts that folder on the card over the USB cable, skipping what is already there. Eight tracks are 11.8 MB, about 11 KB a second. `firmware/README.md` (The music) has the rest.

## Generating both forms from one master

`tools/build-audio.js` is the missing half of the pipeline. Every other asset in cartridge 03 is produced by a tool from a source file, and music is the one exception: the five tracks in the repo were hand mastered in a DAW. The tool takes the WAV master and writes both the 128 kbps MP3 the emulator streams and the 22.05 kHz mono IMA ADPCM blob the firmware will, so the two are the same cut of the same master and neither can drift from the other.

It still does not exist. What exists since 2026-10-02 is the console's half made another way: `tools/build-music.js` converts the MP3 the emulator plays, not a master, into the console's ADPCM, full length rather than a cut loop, so the two forms are the same recording though the console's has been through the MP3 first.

Until it exists the ADPCM row of the size table in the cartridge 03 plan is a projection, 330 KB for a 29 s loop, and the MP3 is hand produced like the others. That is an inherited exception to the rule that assets are generated, not a new one, and it is recorded here rather than left as a surprise.

Cartridge 03 plays its track through the console API rather than through an `<audio>` element of its own: `con.snd.music("audio/race.mp3")`, with the path relative to `api.base` and not a key, so no name-to-file table lives inside the portability contract. The shim's stream channel is one detached element created at load and never appended to the document, which is what keeps the smoke test's assertion of zero `<audio>` elements true.


### Carbon Copy and the witness

The Sealed Archive uses **Carbon Copy**, an original 118 BPM, thirty-two-bar cue. Its muted glass voice and syncopated bass leave gaps in the first statement of the melody; later phrases restore it, with an octave-lower answer. The deterministic offline composer makes the 65.08-second loop, folds its effect tails across the seam and retains the existing thirteen cues unchanged. Render just this track with `python3 -I tools/compose-final-demand.py archive`, then rebuild the cartridge and music banks.

Redacted also has six chip programs: the file cast and impact, omission and return, objection readiness and reversal. The teleport uses its own paper-strip visual and return cue. Counter labels use the actual special name. Sounds follow simulation steps and the existing mixer, pause and mute controls.


### Introduction gestures

Nine short chip sequences accompany personal preparation poses: cloth and paper rustle, an eyepiece click, clamp metal, pearl chimes, a visor chirp, silk, a low wet rumble and paired crystal tones. They fire from the pre-fight update clock when the second pose becomes visible, once per fighter. Skipping into combat takes priority. Native mixer peaks range from 608 to 1,874, with distinct deterministic waveforms and silent tails; existing fight and music cues are unchanged.


### Deciding-round arrangements

Nine original sixteen-bar variations begin only when both fighters have one round win. Each retains its arena's tempo, harmony, motif and lead voice while adding a dry pulse reply, denser kick and bass syncopation, and short fills. The third four-bar phrase leaves the reply out for breathing room; the final phrase answers the lead an octave below. Full Testimony restores the missing notes of Carbon Copy from its first phrase.

| Arena | Deciding cue | BPM | Loop |
|---|---|---:|---:|
| temple | Ledger Unbound | 128 | 30.00 s |
| vault | The Covenant Falls Due | 132 | 29.09 s |
| pit | The Last Warrant | 120 | 32.00 s |
| abyss | No Shore to Return To | 124 | 30.97 s |
| wastes | Proof at Any Cost | 140 | 27.43 s |
| castle | The Last Address | 112 | 34.29 s |
| vat | Interest Falls Due | 126 | 30.48 s |
| core | The Core Objects | 144 | 26.67 s |
| archive | Full Testimony | 118 | 32.54 s |

Render a variation with `python3 -I tools/compose-final-demand.py temple-final`, substituting another arena id as needed. `finalRound`, `answer` and `rmsDb` in `src/score.json` author the arrangement and its measured loudness target. Each is mastered to the original arena MP3's average level, beneath the existing peak ceiling. The encoded MP3s measure 0.46 dB below their original arenas, leaving a little extra space for impacts. Circular effects and the PCM seam join retain a continuous loop. All fourteen preceding renders remain sample-identical. The nine MP3s add 4,384,989 bytes; `build-music.js` also supplies the console's 22.05 kHz mono IMA ADPCM streams.

### Common Ground

Settlements use **Common Ground**, an original 84 BPM, sixteen-bar bell-and-pad cue with a major-third harmony and a new eight-note motif. Sparse percussion, no snare fills and a lower master level leave room for the six quiet gift sounds. The 45.71-second MP3 measures -22.8 dB RMS before encoding. An ascending native cue begins the scene; the previous stream fades for thirty ticks before Common Ground starts. At tick 72, separate cup, paper, key, boat, ice and planting sounds accompany the offer. Practice reset restores the original arena stream; pause, mute and Home use the existing sound lifecycle.

Render with `python3 -I tools/compose-final-demand.py settlement`. The optional `common-ground` arrangement leaves all twenty-three preceding PCM renders sample-identical. The new cue renders deterministically with an equal first/last PCM sample and gapless decoded duration. `settlement-browser-final-demand` checks physical entry, stream playback, pause/mute/reset and teardown.


### Margot's stamp

A short paper impact, warm pulse and rising triangle answer accompany the visible stamp at cameo age 36. The sequence uses three native rows and fires once per match. It follows the live game clock, respects pause, hit-stop and mute, and leaves the arena score running. The native renderer gives repeatable output with a peak of 1,871 and a silent tail. The real-keyboard browser check earns the cue from the title, pauses and mutes during the entrance, and verifies music and Home teardown. No music file changed.


### Combo completion

ONE-TWO and AIR MAIL share a restrained ascending G-B-D triangle phrase. It fires once when the final required hit lands inside a connected combo. The three-row native sequence has a signed 16-bit peak of 1,120, repeatable synthesis and a silent tail. Pause and mute use the normal sound lifecycle, and the arena score continues. Trials add no streamed music file. `trial-check-final-demand` renders the cue through the C mixer; `trial-browser-final-demand` earns all three tested cues through physical keyboard play.


### Restored Files

The endings gallery uses the existing ending score. Entering from the title starts the track; opening an earned file, turning pages and returning to the gallery keep it continuous. Returning to the title restores its theme. Confirmation and navigation use the established native cues. The physical browser check verifies streamed playback, mute, save reload and Home teardown after a complete final-boss AI match. No music file changes.


## Final Demand walking foley

Six quiet native textures give the nine fighters different walking materials. They use one noise row and, except for cloth, one triangle row; every row starts immediately and lasts two to four ticks. Native peaks range from 335 to 1,059, below the attack cues. No streamed score file changes.

| Texture | Fighters | Character |
| --- | --- | --- |
| Shoes | Excel, Audit | dry heel contact |
| Boots | Bailiff, Hodl | low, heavy tread |
| Claws | Shell | short chitin click |
| Cloth | Non-Dom, Redacted | quiet shuffle |
| Sludge | VAT | broad wet slap |
| Metal | Algorithm | bright armored contact |

A footfall occurs on entry to walk1 or walk4, after movement, body separation and camera limits. A fighter must remain grounded and walking and must have moved at least half a native pixel. Releasing direction, walking into a fixed boundary, jumping, guarding or interrupting the step produces no phantom footfall. Pause and hit-stop freeze the walk cycle.

The cartridge records when already scheduled notes end on each of the four chip channels. Footsteps yield on their required channels until those tails finish, including future rows in a warning or impact sequence. Critical cues always retain their ordinary unconditional scheduling and may interrupt a footstep. Simultaneous steps share the noise voice, with alternating slot priority. This adds sixteen bytes of audio reservation state, no extra mixer queue and no gameplay or rendering state.

`npm run footstep-check-final-demand` covers sixteen checks, 72 real-input walks across all fighters, both slots, both facings and both directions, plus nineteen render-pure captures, boundaries, interruption, pause, delayed voice reservations and native synthesis. `npm run footstep-browser-final-demand` runs that fixture and then exercises all six textures through physical keyboard and WebAudio, including master mute, pause and Home; the observed pending queue peaks at two of 64 rows.

All 47 preceding replay tapes remain exact over 60,323 ticks and 7,557 sampled frames, with 39 browser cases agreeing across 117 launches. A separate 22,238-tick audio comparison preserves all 691 existing sound events and their timings; its 115 added footsteps repeat exactly and respect earlier voice tails. The local twenty-second preview at `tools/final-demand-preview/footsteps/footsteps.mp4` contains 1,200 real gameplay frames, 36 footsteps and six existing swing cues rendered by the native mixer under the existing arena scores. Its pixels, palette, state, RNG and pre-existing audio events match the previous game throughout.


## Bailiff steel contacts

The Bailiff's ordinary floor contact layers a short noise impact, a 73 Hz triangle thud and a quiet 440 Hz steel edge. His heavier knockdown/KO fall combines a broader noise hit, 65 Hz pulse weight, 147 Hz triangle body and a 392 Hz metal ring. The three-row `bailiffLand` and four-row `bailiffFall` programs start every note on the contact tick and finish within nine ticks, leaving no scheduled late note that could replace a later attack sound. Footsteps continue to yield to these voice reservations.

The native C mixer produces repeatable signed 16-bit peaks of 2,534 and 5,051, with silent tails and headroom. Landing checks also render the existing ordinary, body, VAT and Algorithm cues. The fixed preceding-build audit replaces exactly eleven Bailiff floor cues among 1,943 native events; every other call and timing stays exact. Physical keyboard checks confirm three active voices for the boot and four for the armour fall, with pause/reset/Home lifecycle coverage. The local `tools/final-demand-preview/bailiff-impact/impact-cues.wav` compares old boot, new boot, old body fall and new armour fall. The accompanying sixteen-second video includes actual sound from both builds under the existing Pit score. No streamed music file changes.


## Final Demand guard materials

Successful guards now sound like the defending fighter's clothing or body. Excel and Audit retain the padded impact; six new short native programs supply the other materials.

| Fighters | Guard sound |
|---|---|
| Excel, Audit | Padded impact |
| Bailiff | Steel clang with two metallic partials |
| Shell | Hard shell clack with a lower body resonance |
| Hodl | Low leather thud |
| Non-Dom, Redacted | Muted cloth impact |
| VAT | Low wet impact |
| Algorithm | Bright electronic interval |

The contact resolver selects the defender's material for both melee and blocked projectiles. Failed guards, clean hits, armour absorption, reversals and throws keep their existing cues. Each guard uses two or three chip rows, all starting on contact and ending within three ticks. There are no delayed notes to overwrite the next attack. Existing same-tick impact priority and footstep reservations remain in force. No music file, gameplay timing, damage, art or palette changes.

`npm run guard-check-final-demand` exercises high and low guards across all nine fighters, both player slots and both facings, projectile chip damage, failed guards, misses, pause/reset and rendering purity. It also renders the seven materials through the native C mixer and checks repeatability, silent tails, headroom and a following heavy hit. `npm run guard-browser-final-demand` adds physical C-button guards against the repeated projectile lesson, master mute and Home teardown. The local before/after clip is `tools/final-demand-preview/guards/guard-materials.mp4`.

The native programs have signed 16-bit peaks from 1,863 to 2,959 and silent tails. A full comparison with `05233b1` runs all 59 tapes twice through the new build and once through the old: only 52 of 2,013 native sound events change, each an existing guard replaced at the same tick. The other 1,961 programs and all timestamps remain exact, including footsteps. The 64,609-tick gameplay replays keep every prior golden and agree across 153 browser launches. Physical guards pass for all nine fighters, with a peak queue of three rows.


## Final Demand: the Algorithm's circuitry

No Right of Appeal and The Core Objects use the dedicated `algorithm-core` arrangement at their existing 144 BPM. The original melody and chord cycle now sit over short gated circuit tones, a synthesized electronic clock, falling data pulses and a three-three-two bass pattern. The 32-bar base cue opens with less activity and drops to a four-bar middle interruption; the sixteen-bar deciding cue enters with the full melody, answering phrases and denser percussion. All sounds are synthesized locally, without samples.

Render with `python3 -I tools/compose-final-demand.py core core-final`. A modest drive into the existing soft saturation lets the short-note base arrangement reach the original -14.6 dB RMS target without exceeding the -2 dB peak ceiling. The actual PCM levels are -14.601 and -14.602 dB RMS; decoded MP3 peaks are 0.717 and 0.571. The base interruption measures -24.09 dB RMS against approximately -13.7 to -14.0 dB in the full sections. Loop lengths remain 53.333 and 26.667 seconds, with exact decoded sample counts and equal first/last PCM samples. All twenty-two other PCM renders and MP3 files remain exact.

The native comparison is saved locally at `tools/final-demand-preview/core-score/core-score.mp4`. The first two twelve-second parts reuse the same Excel/Algorithm fight footage and chip sounds under the old and new base themes. The third captures a naturally earned 1-1 match and its deciding arrangement. Its actual chip events are rendered by the console C mixer, with music at the production gain of 0.25.


### Castle organ and harpsichord arrangement, 2026-11-15

No Fixed Abode and The Last Address use the dedicated `no-fixed-abode` arrangement at their original 112 BPM. Sustained pipe-organ harmony, a low pedal, plucked harpsichord figures and an inharmonic tolling bell give Non-Dom's arena its own timbre. The base cue opens with sparse plucked strings, introduces longer organ phrases, then leaves a four-bar empty-hall passage before the full texture returns. The deciding cue starts with the main motif and adds higher answering figures and another bass-drum accent. All instruments are synthesized locally.

The two cues retain their original melody, chords, 32/16 bars and 68.571/34.286-second lengths. A small drive into the existing soft saturation controls the bell's crest before matching the -16.52 dB RMS target. Actual PCM averages are -16.521/-16.523 dB; decoded peaks are 0.752/0.679. The base's empty-hall section measures -20.94 dB. Both deterministic PCM loops join at identical endpoint samples, and gapless MP3 decodes retain all 3,024,000/1,512,000 samples. Every other cue's PCM and MP3 is byte-identical.


### 2026-11-15: Offshore Abyss arrangements

Beneficial Ghost and No Shore to Return To now use the dedicated `beneficial-ghost` arrangement in `tools/compose-final-demand.py`. A low half-time groove carries struck glass tines, slowly moving detuned tones, muted offbeat chords and circular echo replies. Original synthesized rim and droplet sounds add an underwater identity without external samples. A sparse opening and four-bar drifting middle give the base cue space; the deciding cue enters with the full motif, lower answering phrases and extra rhythmic accents.

The existing 124 BPM melody and harmony remain, with 32/16 bars and 61.935/30.968-second loops. Both retain the original -16.37 dB RMS target and leave combat effects in front. All twenty-two other PCM renders and committed MP3s are exact. Rebuild these two cues with `python3 tools/compose-final-demand.py abyss abyss-final`, then run `node tools/build-music.js` for the console's ADPCM files.


### 2026-11-15: Vault of Arrears arrangements

Red Ink Covenant and The Covenant Falls Due now use the dedicated `red-ink-covenant` arrangement in `tools/compose-final-demand.py`. New bowed-string and tuned-membrane voices carry a chromatic ostinato over low drums and synthesized wooden knocks. The base cue opens sparsely and suspends its pulse for four bars in the middle. The deciding cue starts with the full string melody, adds a bell answer and increases the drum accents. Everything is synthesized locally without external samples.

The original 132 BPM melody and harmony remain, with 32/16 bars and 58.182/29.091-second loops. Both retain the original -15.51 dB RMS target; a 1.6 drive into the existing soft saturation controls the string ensemble's crest. All twenty-two other PCM renders and MP3s remain exact. Rebuild with `python3 tools/compose-final-demand.py vault vault-final`, then `node tools/build-music.js` for the console's ADPCM tracks.


### 2026-11-15: Frozen Wastes arrangements

Proof of Violence and Proof at Any Cost use the dedicated `proof-of-violence` arrangement in `tools/compose-final-demand.py`. A new detuned reed-like synth carries the established motif over alternating kick patterns, ghost snares, rolling bass and short tom fills. Filtered synthesized noise supplies the wind texture. The base cue drops into a four-bar whiteout and rebuilds over four bars; the deciding cue starts with the full lead and adds a lower answering phrase. No recorded samples are used.

The 140 BPM melody, chord progression and 32/16-bar durations remain. The two loops are 54.857/27.429 seconds and retain the original -15.11 dB RMS target. A measured 1.15 drive into the existing soft saturation reaches that average while preserving peak headroom. All twenty-two other PCM renders and MP3 files remain exact. Rebuild with `python3 tools/compose-final-demand.py wastes wastes-final`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: VAT's compound chorus

Compound Interest and Interest Falls Due use the dedicated `compound-hunger` arrangement. New synthesized vowel and inharmonic vessel voices build an iron pulse into a dark chorus, with short valve-like breaths, low bass and a heavy backbeat. The base opens with the bare vessel and drops to a hollow four-bar passage before the chorus returns. The deciding cue starts with the full melody and adds ringing answers and extra kick accents. Every sound is synthesized locally; no vocal or percussion recordings are used.

The original 126 BPM melody, progression and 32/16-bar durations remain: 60.952/30.476 seconds. The existing -15.46 dB RMS target is reached without additional drive before mastering; decoded peaks are 0.742/0.629. All twenty-two other PCM renders and MP3 files remain exact. Rebuild with `python3 tools/compose-final-demand.py vat vat-final`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: the Ledger Temple's reed and drum score

Ledger of the Fallen and Ledger Unbound use the dedicated `ledger-temple` arrangement. A hollow synthetic reed carries the established melody over plucked-string replies, two tuned skin drums and dry woodblock accents. The base begins with strings and percussion, introduces the reed, then drops to four bars of exposed bells and held notes before rebuilding. The deciding cue starts with the full melody, adds string answers and stronger drum fills. Every sound is synthesized locally without recordings.

Both retain 128 BPM, the original motif and chord progression, and 32/16 bars: exactly 60/30 seconds or 2,646,000/1,323,000 samples at 44.1 kHz. Average levels remain at the original base/final targets of -15.43/-15.89 dB RMS. Decoded peaks are 0.735/0.602 with no clipping; the base's quiet passage measures -25.76 dB RMS. The unchanged master path needs no extra drive. All twenty-two other PCM renders and committed MP3s remain exact. Rebuild with `python3 tools/compose-final-demand.py temple temple-final`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: The Last Return title arrangement

The title and opening story now use `last-return-title`: a warm synthesized brass ensemble, a deep marching drum, bowed harmonies, bells and plucked replies. The established eight-note motif starts immediately, before the fifteen-second attract match. Two opening bars establish the call; the full backbeat and replies enter next, two quieter bars expose the bells, and the final six bars rally into the loop. The new `herald` voice and drum are synthesized locally without recordings.

The original 100 BPM, progression, melody and sixteen-bar form remain. The loop is exactly 38.4 seconds or 1,693,440 PCM samples at 44.1 kHz. Average level is -16.127 dB RMS against the original -16.125; PCM/decoded peaks are 0.725/0.691 and the decoded seam jump is 0.00062. All twenty-three other PCM renders and MP3s remain exact. Render with `python3 tools/compose-final-demand.py title`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: Choose Your Liability selection groove

Fighter selection now uses the dedicated `choose-liability` arrangement. A new synthesized `clav` voice gives the existing motif a dry plucked-key attack over syncopated bass, a clipped backbeat and a tuned rim. Short offbeat dyads answer the melody. The ninth and tenth bars leave more space before lower answering notes rejoin the last phrase. Everything is synthesized locally without recordings.

The original 116 BPM, melody, progression and sixteen bars remain: 1,459,862 samples at 44.1 kHz, about 33.10345 seconds. Average level is -15.486 dB RMS against the original -15.439, a difference under 0.05 dB. PCM/decoded peaks are 0.794/0.795, the decoded seam jump is 0.00061 and the existing master needs no extra drive. All twenty-three other PCM renders and MP3s remain exact. Render with `python3 tools/compose-final-demand.py select`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: A Name Beyond the Number ending arrangement

The earned endings and Restored Files now use `name-beyond-number`: soft synthesized piano over an open foundation, with bowed replies entering after the first phrase. A restrained brush and tuned low drum support the return. The ninth and tenth bars leave a single piano statement exposed before the strings return. The new piano voice uses a soft hammer envelope and slightly stretched partials; no recordings are used.

The original 88 BPM, melody, progression and sixteen-bar form remain: 1,924,364 samples at 44.1 kHz, about 43.63637 seconds. Average level is -16.403 dB RMS against the original -16.402; PCM/decoded peaks are 0.688/0.654, with a decoded seam jump of 0.00081. The existing master needs no extra drive. All twenty-three other PCM renders and MP3s remain exact. Render with `python3 tools/compose-final-demand.py ending`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: Break the Seal bonus arrangement

The bonus round now uses `break-the-seal`: a short picked riff over broken drum accents, syncopated bass, clipped plucked replies and tuned metal strikes. The motif starts in the first bar so it is present during the twelve-second challenge. The thirteenth and fourteenth bars pull back to drums, bass and a short reply before the final phrase returns. The new `grit` voice is synthesized locally without recordings.

The original 132 BPM, melody, progression and twenty bars remain: 1,603,636 samples at 44.1 kHz, about 36.36363 seconds. A measured 1.3 pre-master drive brings average level to -14.680 dB RMS against the original -14.678. PCM/decoded peaks are 0.770/0.755 and the decoded seam jump is 0.00501. All twenty-three other PCM renders and MP3s remain exact. Render with `python3 tools/compose-final-demand.py bonus`, then `node tools/build-music.js` for native ADPCM.


### 2026-11-15: One More Name appeal arrangement

The appeal and case-closed screens use `one-more-name`: a muted synthesized melody over a small pulse, soft bass and pads. Piano replies enter after four bars, the ninth and tenth bars leave more space, and bowed tones support the return. The original 96 BPM, sixteen bars, root, progression and motif remain. No recordings or external samples are used.

The loop contains 1,764,000 samples at 44.1 kHz, exactly forty seconds. RMS is -16.160 dB against the original -16.160, with PCM and decoded peaks of 0.624 and 0.592. The decoded seam jump is 0.00130. All twenty-three other PCM renders and MP3s remain exact. Render with `python3 tools/compose-final-demand.py appeal`, then `node tools/build-music.js` for native ADPCM.

**Tax Patrol, Deadline Strike** (done, games/tax-patrol/audio/day1.mp3, "Fighter Jet Deadline"; the owner asked for action and tactics, then fast metal, over a first draft that was too solemn). Style: high-speed 16-bit speed metal air strike music, 168 BPM, aggressive and precise, minor key with a heroic major turn every sixteen bars, double-kick 16th-note FM drums, rapid-fire snare fills, galloping palm-muted FM distortion guitar riffs, driving octave-jumping FM bass locked to the kick, a shredding square-wave lead with fast tapping runs that trades solos with screaming FM brass, sharp stop-start hits before each chorus, fighter jet through a combat zone on a hard deadline, relentless but tight, loops seamlessly, then the shared tail with "FM-synthesized guitars" added. Exclude: the shared list plus growls, screaming vocals, real guitars, live drums, live band, rock recording, solemn. 168 BPM is outside the 96 to 140 band on purpose: metal needs it.
