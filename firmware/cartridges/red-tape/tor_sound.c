/* Red Tape in C: AUDIO and MUSIC. Included by red_tape.c.

   The JS plays its hits from samples (audio/sfx.js, made by tools/sfx.py from
   a falling sine thump, a band-passed noise burst and a clip) and falls back
   to WebAudio bleeps; its fanfares are bleeps scheduled with setTimeout. Here
   each is a short chip sequence on the console's four channels, built from
   the samples' recipes: the thump on the triangle (2) stepping down in pitch
   tick by tick, the noise burst on 3 (a high frequency for the bright snaps,
   a low one for the crunches), tones on the pulses (0 and 1). A setTimeout
   of t ms is a row t / 16.667 ticks later, rounded.

   The JS draws Math.random for a hit's take and its pitch whether or not a
   sample plays (the arguments are evaluated before sample() is called): the
   same draws happen here, in the same order, and choose the take and the
   pitch, so the sound varies the way the samples do. */

/* =====================================================================
   AUDIO
   ===================================================================== */
static int pick(int n) { return 1 + (int)floor(tor_rand() * n); }
static double vary(void) { return 0.94 + tor_rand() * 0.12; }

static int hz(double f) { return (int)tor_round(f); }

/* a falling thump on the triangle: f0 to f1 over a few ticks, held flat and then decaying */
static int thumpRows(snd_row_t *r, double f0, double f1, int ticks, int vol)
{
    if (ticks > 4) ticks = 4;
    for (int i = 0; i < ticks; i++) {
        const int last = i == ticks - 1;
        const double f = f0 + (f1 - f0) * i / (ticks > 1 ? ticks - 1 : 1);
        r[i].dt = (int16_t)(i ? 1 : 0); r[i].ch = 2; r[i].freq = (int16_t)hz(f);
        r[i].len = (int16_t)(last ? 3 : 1); r[i].vol = (int16_t)(vol - i * vol / (2 * ticks)); r[i].env = (int16_t)(last ? 1 : 0);
    }
    return ticks;
}
static void noiseNow(int coarse, int ticks, int vol) { snd_note(3, coarse, ticks, vol, 1); }

static void Snd_hit(void)
{
    /* hit_light_1..3: thump 160, 150 or 170 Hz falling to 70 in 70 ms, a snap of noise up to 3.2 kHz */
    static const int F0[3] = { 160, 150, 170 }, HI[3] = { 1400, 1250, 1600 };
    const int k = pick(3) - 1;
    const double v = vary();
    snd_row_t r[4];
    const int n = thumpRows(r, F0[k] * v, 70 * v, 4, 200);
    snd_seq(r, n);
    noiseNow(hz(HI[k] * v), 4, 150);
}
static void Snd_heavy(void)
{
    /* hit_heavy_1, 2: a bigger thump 110 or 95 Hz down to 38 or 32 over 150 ms, a lower crunch */
    static const int F0[2] = { 110, 95 }, F1[2] = { 38, 32 };
    const int k = pick(2) - 1;
    const double v = vary();
    snd_row_t r[4];
    const int n = thumpRows(r, F0[k] * v, F1[k] * v, 4, 230);
    r[n - 1].len = 6;
    snd_seq(r, n);
    noiseNow(hz(600 * v), 7, 190);
}
static void Snd_whiff(void)
{
    /* whoosh: a band of noise swelling and dying over 130 ms */
    const double v = vary();
    snd_row_t r[2] = { { 0, 3, 0, 3, 60, 0 }, { 3, 3, 0, 5, 90, 1 } };
    r[0].freq = (int16_t)hz(900 * v); r[1].freq = (int16_t)hz(1100 * v);
    snd_seq(r, 2);
}
static void Snd_hurt(void)
{
    /* hurt: a saw falling from 320 to 110 Hz over 160 ms, on a pulse, and a little noise */
    static const snd_row_t r[] = { { 0, 0, 320, 3, 170, 0 }, { 3, 0, 220, 3, 150, 0 }, { 3, 0, 150, 4, 130, 1 } };
    snd_seq(r, 3);
    noiseNow(700, 6, 80);
}
static void Snd_paper(void)
{
    /* paper_hit: bright noise and a small high thump */
    const double v = vary();
    snd_row_t r[2];
    const int n = thumpRows(r, 220 * v, 140 * v, 2, 110);
    snd_seq(r, n);
    noiseNow(hz(1700 * v), 5, 170);
}
static void Snd_bin(void)
{
    /* bin_break: a thump 130 to 50 Hz and a long rattle of noise */
    snd_row_t r[4];
    const int n = thumpRows(r, 130, 50, 4, 180);
    snd_seq(r, n);
    noiseNow(500, 10, 200);
}
static void Snd_serve(void)
{
    /* serve: two stamps, a square chord stab and a bell at 1046 Hz */
    static const snd_row_t r[] = {
        { 0, 2, 200, 2, 180, 1 }, { 0, 3, 1500, 2, 150, 1 },
        { 6, 2, 200, 2, 180, 1 }, { 0, 3, 1500, 2, 150, 1 },
        { 6, 0, 523, 4, 120, 1 }, { 4, 1, 1046, 16, 130, 1 }
    };
    snd_seq(r, 6);
}
static void Snd_pickup(void)
{
    static const snd_row_t r[] = { { 0, 0, 660, 5, 120, 1 }, { 5, 0, 990, 7, 120, 1 } };
    snd_seq(r, 2);
}
static void Snd_grab(void) { snd_note(0, 240, 4, 120, 1); }
static void Snd_go(void)
{
    static const snd_row_t r[] = { { 0, 1, 523, 6, 120, 1 }, { 7, 1, 784, 10, 120, 1 } };
    snd_seq(r, 2);
}
static void Snd_down(void)
{
    /* thud: thump 75 Hz to 28 over 220 ms, a low noise */
    snd_row_t r[4];
    const int n = thumpRows(r, 75, 28, 4, 230);
    r[n - 1].len = 9;
    snd_seq(r, n);
    noiseNow(250, 6, 150);
}
static void Snd_lose(void)
{
    /* five falling saw notes 180 ms apart, on a pulse */
    static const snd_row_t r[] = { { 0, 1, 440, 13, 120, 0 }, { 11, 1, 415, 13, 120, 0 }, { 11, 1, 392, 13, 120, 0 },
                                   { 11, 1, 370, 13, 120, 0 }, { 11, 1, 349, 13, 120, 1 } };
    snd_seq(r, 5);
}
/* the story and the celebration time these from their own tick clocks, as the JS does. A tone
   of d seconds is round(d * 60) ticks, at least one; its volume is the JS's gain times 300,
   the scale the fanfares above use (0.4 is 120). The channel is the caller's, so a chord's
   three notes sound together: square on the pulses 0 and 1, triangle on 2. */
static void Snd_note(int ch, double f, double dur, double vol)
{
    const int len = (int)tor_round(dur * 60);
    snd_note(ch, hz(f), len > 0 ? len : 1, (int)tor_round(vol * 300), 1);
}
static void Snd_type(void) { snd_note(1, 1900, 1, 21, 1); }                       /* a typewriter tick */
static void Snd_blip(int k) { snd_note(0, 660 + k * 60, 3, 66, 1); }             /* a tally line counting up */
static void Snd_stamp(void)
{
    /* thud: thump 90 Hz to 40 over 200 ms, and a low noise */
    snd_row_t r[4];
    const int n = thumpRows(r, 90, 40, 4, 220);
    r[n - 1].len = 8;
    snd_seq(r, n);
    noiseNow(300, 11, 150);
}
static void Snd_whoosh(void)
{
    /* a band of noise swelling and dying over 120 ms */
    static const snd_row_t r[2] = { { 0, 3, 1000, 3, 50, 0 }, { 3, 3, 1300, 4, 70, 1 } };
    snd_seq(r, 2);
}

/* =====================================================================
   MUSIC: named tracks with a short crossfade. The stream channel takes
   the JS's track keys; a level whose track has no file falls back to the
   previous level's, as the JS does once its <audio> reports the error.
   ===================================================================== */
static int bgmCurrent = -1, bgmWanted = -1;
static int track_of(const char *key)
{
    if (!key) return -1;
    for (int i = 0; i < TRACK_COUNT; i++) if (strcmp(TOR_TRACK_KEY[i], key) == 0) return i;
    return -1;
}
static void Bgm_reset(void) { bgmCurrent = bgmWanted = -1; }
static void Bgm_play(int k)
{
    if (k < 0 || !TOR_TRACK_PRESENT[k]) return;
    if (bgmCurrent == k && bgmWanted == k) return;
    const int prev = bgmCurrent;
    bgmWanted = k; bgmCurrent = k;
    if (prev >= 0 && prev != k) snd_music_stop(30);   /* the old track fades over 500 ms */
    snd_music(TOR_TRACK_KEY[k]);
}
static void Bgm_stop(int fade_ticks)
{
    bgmWanted = -1;
    if (bgmCurrent < 0) return;
    bgmCurrent = -1;
    snd_music_stop(fade_ticks);
}
static void Bgm_pause(void) { if (bgmCurrent >= 0) snd_music_pause(); }
static void Bgm_resume(void) { if (bgmCurrent >= 0 && bgmWanted == bgmCurrent) snd_music_resume(); }
static int trackForLevel(void)
{
    for (int i = S.level; i >= 0; i--) { const int k = track_of(TOR_LEVEL[i].track); if (k >= 0 && TOR_TRACK_PRESENT[k]) return k; }
    return -1;
}
