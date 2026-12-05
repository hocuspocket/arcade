/* Red Tape in C: STORY AND CELEBRATION. Included by red_tape.c.

   Before every season: two captioned panels, then a season card. After it: the
   celebration (the last serve, a paper storm, the FILED stamp, the tally, a
   grade). After the last season: the camera goes back to the HMRC letters as
   they go dark, the celebration, two ending panels and THE END. The captions
   and the figures are TOR_STORY and TOR_ENDING, written by
   tools/build-red-tape.js from game.js.

   A panel in the JS is a painting in img/story/<key>.png when one exists, and
   the level's own backdrop with its people at 2x until then. The console
   does the same with the paintings on its SD card (THE PAINTINGS, below);
   the host build has no card, so it draws the stand-ins, as the JS run
   headless (tools/sim-red-tape.js) does, and the replay holds the two
   together. The victory pose is likewise hero-win from the card or the cheer
   sprite at 3x. The filed jingle is the chip fanfare the JS plays when
   audio/filed.mp3 is missing. */

#define ART_H 176                    /* the painting's band; the captions sit below it */
#define CARD_T 150
#define PANEL_T 900
#define WIPE_T 16
#define TYPE_RATE 2
#define T_BURST 30
#define T_STAMP 72
#define T_LAND 78
#define T_PANEL 112
#define T_TALLY 150
#define T_STEP 18
#define T_COUNT 12
#define T_GRADE 262
#define T_DONE 284
#define T_AUTO 1200
#define FINAL_T 420
#define SIGN_CAM 808

/* dev only: straight to the level, for bots (?dev&nostory=1) */
static int nostory(void) { const char *v = con_arg("nostory"); return con_dev() && v && v[0] == '1' && !v[1]; }

/* the scenes S.story walks: the season's two, or the ending's */
static const tor_scene_t *storyScenes(int *n)
{
    if (S.story.then == STORY_THEEND) { *n = TOR_ENDING_N; return TOR_ENDING; }
    *n = TOR_STORY[S.level].sceneN; return TOR_STORY[S.level].scenes;
}

/* ---------- the story ---------- */
static int sceneChars(const tor_scene_t *sc) { int n = 0; for (int i = 0; i < sc->lineN; i++) n += (int)strlen(sc->lines[i]); return n; }
static void startStory(void)
{
    S.story.on = 1; S.story.i = 0; S.story.chars = 0; S.story.t = 0; S.story.wipe = 0; S.story.then = STORY_CARD;
    S.mode = MODE_STORY; S.t = 0; S.paused = 0;
    Bgm_play(trackForLevel());
    if (nostory()) enterPlay();
}
static void startEnding(void)
{
    S.story.on = 1; S.story.i = 0; S.story.chars = 0; S.story.t = 0; S.story.wipe = 0; S.story.then = STORY_THEEND;
    S.mode = MODE_STORY; S.t = 0;
    Bgm_play(track_of("attract"));
}
static void startCard(void) { S.mode = MODE_CARD; S.t = 0; Snd_whoosh(); }
static void toTitle(void) { resetRun(); S.mode = MODE_ATTRACT; S.t = 0; Bgm_play(track_of("attract")); }
static void storyDone(void)
{
    if (S.story.then == STORY_THEEND) { S.mode = MODE_THEEND; S.t = 0; return; }
    startCard();
}
static void updateStory(void)
{
    tor_story_t *st = &S.story;
    int n;
    const tor_scene_t *scenes = storyScenes(&n);
    if (st->wipe > 0) {
        st->wipe--;
        if (st->wipe == (WIPE_T >> 1)) {
            if (st->i + 1 >= n) { storyDone(); return; }
            st->i++; st->chars = 0; st->t = 0;
        }
        return;
    }
    st->t++;
    const int total = sceneChars(&scenes[st->i]);
    if (st->chars < total) {
        const int before = st->chars;
        st->chars = st->chars + TYPE_RATE < total ? st->chars + TYPE_RATE : total;
        if ((st->chars >> 3) != (before >> 3)) Snd_type();
    }
    if (st->t > PANEL_T) storyAdvance();
}
/* A, B or C: the rest of the caption at once, then the next panel */
static void storyAdvance(void)
{
    tor_story_t *st = &S.story;
    if (!st->on || st->wipe > 0) return;
    int n;
    const tor_scene_t *scenes = storyScenes(&n);
    const int total = sceneChars(&scenes[st->i]);
    if (st->chars < total) { st->chars = total; return; }
    st->wipe = WIPE_T; Snd_whoosh();
}
static void storySkip(void) { storyDone(); }
static void updateCard(void)
{
    if (S.t == CARD_T - 50) Snd_note(0, 784, 0.1, 0.35);
    if (S.t == CARD_T - 44) Snd_note(0, 1175, 0.24, 0.35);
    if (S.t >= CARD_T) enterPlay();
}

/* ---------- the paper storm: returns burst from Tally and flutter down the screen ---------- */
static double prand(void)
{
    const uint32_t m = (uint32_t)pseed * 1103515245u;   /* Math.imul, then + 12345 and & 0x7fffffff: the same bits mod 2^32 */
    pseed = (int32_t)((m + 12345u) & 0x7FFFFFFFu);
    return pseed / 2147483647.0;
}
static void burstPapers(void)
{
    const tor_player_t *p = &S.player;
    const int x0 = sx(p->x), y0 = (int)tor_round(p->y - p->h);
    for (int i = 0; i < 60; i++) {
        if (S.paperN >= MAX_PAPERS) { tor_overflow++; return; }
        tor_paper_t *q = &S.papers[S.paperN++];
        q->x = x0; q->y = y0;
        q->vx = (prand() - 0.5) * 6;
        q->vy = -1.5 - prand() * 3.5;
        q->ph = prand() * 6.3;
        q->mark = prand() < 0.2;
    }
}
static void dropPaper(void)
{
    if (S.paperN >= 110) return;
    tor_paper_t *q = &S.papers[S.paperN++];
    q->x = prand() * W; q->y = -6;
    q->vx = (prand() - 0.5) * 0.6;
    q->vy = 0.4 + prand() * 0.4;
    q->ph = prand() * 6.3;
    q->mark = prand() < 0.15;
}
static void inkFlecks(double x, double y)
{
    for (int i = 0; i < 16; i++) {
        if (S.fleckN >= MAX_FLECKS) { tor_overflow++; return; }
        tor_fleck_t *f = &S.flecks[S.fleckN++];
        f->x = x + (prand() - 0.5) * 110;
        f->y = y + (prand() - 0.5) * 34;
        f->t = 26 + (int)(prand() * 20);
    }
}
static void updatePapers(void)
{
    int w = 0;
    for (int i = 0; i < S.paperN; i++) {
        tor_paper_t *q = &S.papers[i];
        q->vy = js_min(q->vy + 0.07, 0.95); q->vx *= 0.97; q->ph += 0.12;
        q->x += q->vx + tor_sin(q->ph) * 0.55; q->y += q->vy;
        if (q->y < H + 8) { if (w != i) S.papers[w] = *q; w++; }
    }
    S.paperN = w;
    w = 0;
    for (int i = 0; i < S.fleckN; i++) {
        tor_fleck_t *f = &S.flecks[i];
        if (--f->t > 0) { if (w != i) S.flecks[w] = *f; w++; }
    }
    S.fleckN = w;
}

/* ---------- the celebration ---------- */
static const char *gradeFor(double frac, int pens) { return pens > 0 ? "SCRAPED IT" : frac > 0.38 ? "PARTNER MATERIAL" : frac > 0.15 ? "SOLID YEAR" : "CUT IT FINE"; }
static void finishSeason(void)
{
    const tor_level_t *L = LV();
    const double spare = js_max(0, S.days);
    tor_season_t *se = &S.season;
    se->on = 1;
    se->returns = S.returns; se->quota = quota(S.level); se->spare = spare; se->frac = spare / L->days;
    se->landed = S.hitsLanded - S.snap.hitsLanded; se->taken = S.hitsTaken - S.snap.hitsTaken; se->pens = S.penalties - S.snap.penalties;
    dateStr(se->date, sizeof se->date, clampi((int)floor(L->days - S.days), 0, L->days)); se->unit = unitName();
    Bgm_stop(24);
    S.paperN = 0; S.fleckN = 0;
    S.t = 0;
    if (S.level < TOR_LEVELS - 1) S.mode = MODE_CLEARED;
    else { S.mode = MODE_FINAL; S.signOut = 1; S.signT = 0; S.panFrom = S.camX; }
    shake(2);
}
/* a tally line: its label, its figure (-1 for none: text counts no figure) and what follows it */
typedef struct { char label[32]; int val; char rest[32]; } tor_row_t;
static int tallyRows(tor_row_t *r)
{
    const tor_season_t *se = &S.season;
    int n = 0;
#define ROW(l_, v_, s_) do { snprintf(r[n].label, sizeof r[n].label, "%s", l_); r[n].val = (v_); snprintf(r[n].rest, sizeof r[n].rest, "%s", s_); n++; } while (0)
    char spareL[32], m[32];
    snprintf(spareL, sizeof spareL, "%s TO SPARE", se->unit ? se->unit : "");
    if (S.mode == MODE_WON) {
        int total = 0; for (int i = 0; i < TOR_LEVELS; i++) total += quota(i);
        money(m, sizeof m, S.penalties);
        ROW("RETURNS FILED", total, ""); ROW("FILED AT", -1, se->date); ROW(spareL, (int)floor(se->spare), "");
        ROW("PUNCHES LANDED", S.hitsLanded, ""); ROW("HITS TAKEN", S.hitsTaken, ""); ROW("PENALTIES", -1, m);
        return n;
    }
    char of[32];
    snprintf(of, sizeof of, " / %d", se->quota);
    money(m, sizeof m, se->pens);
    ROW("RETURNS FILED", se->returns, of); ROW(spareL, (int)floor(se->spare), "");
    ROW("PUNCHES LANDED", se->landed, ""); ROW("HITS TAKEN", se->taken, ""); ROW("PENALTIES", -1, m);
#undef ROW
    return n;
}
static const char *gradeNow(void) { return S.mode == MODE_WON ? gradeFor(S.season.frac, S.penalties) : gradeFor(S.season.frac, S.season.pens); }
static void updateCelebrate(void)
{
    const int t = S.t;
    if (t == T_BURST) { burstPapers(); Snd_whoosh(); }
    if (t == T_STAMP) Snd_whoosh();
    if (t == T_LAND) { shake(3); Snd_stamp(); inkFlecks(W / 2.0, 44); }
    {
        /* the chip fanfare, until there is a jingle: four notes up, then a held chord */
        static const int NOTES[4] = { 523, 659, 784, 1046 };
        const int f = t - T_LAND - 4;
        if (f >= 0 && f < 24 && f % 6 == 0) Snd_note(0, NOTES[f / 6], 0.12, 0.3);
        if (f == 30) { Snd_note(0, 784, 0.7, 0.22); Snd_note(1, 1046, 0.7, 0.22); Snd_note(2, 1318, 0.7, 0.3); }
    }
    if (t == T_PANEL) Snd_whoosh();
    tor_row_t rows[6];
    const int rn = tallyRows(rows);
    for (int i = 0; i < rn; i++) {
        const int at = T_TALLY + i * T_STEP;
        if (t == at) Snd_blip(i);
        if (rows[i].val > 0 && t > at && t <= at + T_COUNT && (t & 1) == 0) Snd_blip(i + 2);
    }
    if (t == T_GRADE) { Snd_stamp(); shake(2); inkFlecks(240, 206); }
    if (t > T_BURST && t < T_DONE + 900 && t % 7 == 0) dropPaper();
    if (t >= T_DONE + T_AUTO) celebrateAdvance(1);
}
/* Start, or any button: the whole tally at once, then on */
static void celebrateAdvance(int start)
{
    (void)start;
    if (S.t < T_DONE) { if (S.t < T_BURST) burstPapers(); S.t = T_DONE; return; }
    if (S.mode == MODE_WON) startEnding(); else nextLevel(0);
}
static void updateFinal(void)
{
    const int t = S.t;
    if (t > 30 && t <= 150) { const double k = (t - 30) / 120.0, e = k * k * (3 - 2 * k); S.camX = S.panFrom + (SIGN_CAM - S.panFrom) * e; }
    for (int j = 0; j < 4; j++) if (S.signT == SIGN_OUT_AT + SIGN_OUT_GAP * j) Snd_note(1, 98, 0.3, 0.35);
    if (t >= FINAL_T) { S.mode = MODE_WON; S.t = 0; }
}
static void finalSkip(void)
{
    S.camX = SIGN_CAM;
    S.signT = S.signT > SIGN_OUT_AT + SIGN_OUT_GAP * 4 ? S.signT : SIGN_OUT_AT + SIGN_OUT_GAP * 4;
    S.mode = MODE_WON; S.t = 0;
}

/* =====================================================================
   DRAWING
   ===================================================================== */
/* ctx.drawImage(sprite, x, y, w * sc, h * sc): a pose blown up, its left edge at x and its top at y */
static void blitPoseScaled(int pose, int pal, int face, int x, int y, int sc)
{
    const con_sprite_t *s = &TOR_POSE[pose][TOR_PAL_HAS_R[pal]];
    const uint8_t *remap = tor_remap[pal];
    for (int j = 0; j < s->h; j++)
        for (int i = 0; i < s->w; i++) {
            const uint8_t v = s->data[j * s->w + (face < 0 ? s->w - 1 - i : i)];
            if (v) con_rect(tor_con, x + i * sc + tor_ox, y + j * sc + tor_oy, sc, sc, remap[v]);
        }
}
/* the anchor x of a pose as getSprite gives it: flipped sprites count from the other edge */
static int poseAx(int pose, int pal, int face)
{
    const con_sprite_t *s = &TOR_POSE[pose][TOR_PAL_HAS_R[pal]];
    return face < 0 ? s->w - 1 - s->ax : s->ax;
}

/* =====================================================================
   THE PAINTINGS, from the SD card (tools/red-tape-card.js writes them,
   tools/sd-sync.py puts them there). The JavaScript draws the backdrop
   stand-in until a painting has loaded, and so does this when the card
   lacks one; the host build has no card, so the replay holds the stand-ins.
   A panel lends its colours a band of the level's palette: the entries the
   story screen's own colours do not use, from the top down. The victory
   pose takes the nearest of the level's colours instead, since the play
   scene is still behind it.
   ===================================================================== */
#define ART_DIR "/sd/hocus/red-tape/story"
#define ART_MAX 64
typedef struct {
    char key[12];
    int w, h, n, keyed, ok;
    uint8_t rgb[ART_MAX][3];
    uint8_t *px;
    size_t cap;
} tor_art_t;
static tor_art_t artPanel, artPose;
static int artShown;                 /* this frame drew a painting: show its palette */
static int artPoseLevel = -1;
static uint8_t artPoseMap[ART_MAX];

/* key's file into a, once: 1 if it is there and whole */
static int artLoad(tor_art_t *a, const char *key)
{
    if (strcmp(a->key, key) == 0) return a->ok;
    snprintf(a->key, sizeof a->key, "%s", key);
    a->ok = 0;
    char path[64];
    snprintf(path, sizeof path, ART_DIR "/%s.tp", key);
    FILE *f = fopen(path, "rb");
    if (!f) return 0;
    uint8_t head[10];
    if (fread(head, 1, 10, f) == 10 && memcmp(head, "TORP", 4) == 0 && head[8] <= ART_MAX) {
        const int w = head[4] | head[5] << 8, h = head[6] | head[7] << 8;
        const size_t need = (size_t)w * h;
        if (need > a->cap) { a->px = con_alloc_big(need); a->cap = a->px ? need : 0; }
        a->w = w; a->h = h; a->n = head[8]; a->keyed = head[9];
        if (a->px && fread(a->rgb, 3, (size_t)a->n, f) == (size_t)a->n && fread(a->px, 1, need, f) == need) a->ok = 1;
    }
    fclose(f);
    return a->ok;
}
/* the entries a panel may take in set: the top ones the story screen's colours do not use */
static int artBand(int set, uint8_t *band)
{
    static const int UI[] = { K_05080F, C_AMBER, C_WHITE, C_DIM, C_RED, K_3A4050 };
    const tor_palset_t *ps = &TOR_PALSET[set];
    int n = 0;
    for (int i = 239; i > 0 && n < ART_MAX; i--) {
        int ui = 0;
        for (int u = 0; u < (int)(sizeof UI / sizeof UI[0]); u++) if (ps->k[UI[u]] == i) ui = 1;
        if (!ui) band[n++] = (uint8_t)i;
    }
    return n;
}
/* the panel, from (sx, sy) in the painting, over the band at the top of the screen */
static void artBlitPanel(int sx, int sy)
{
    uint8_t band[ART_MAX];
    artBand(S.level, band);
    con_t *c = tor_con;
    for (int y = 0; y < ART_H; y++) {
        const uint8_t *src = artPanel.px + (size_t)(sy + y) * artPanel.w + sx;
        uint8_t *dst = c->fb + y * CON_W;
        for (int x = 0; x < W; x++) dst[x] = band[src[x]];
    }
    artShown = 1;
}
/* the victory pose at (x, y), its colours the level's nearest; clipped to the screen */
static void artBlitPose(int x, int y)
{
    if (artPoseLevel != S.level) {
        const tor_palset_t *ps = &TOR_PALSET[S.level];
        for (int j = artPose.keyed; j < artPose.n; j++) {
            int best = 1, bd = 1 << 30;
            for (int i = 1; i < 240; i++) {
                const int dr = ps->rgb[i][0] - artPose.rgb[j][0], dg = ps->rgb[i][1] - artPose.rgb[j][1], db = ps->rgb[i][2] - artPose.rgb[j][2];
                const int d = dr * dr * 3 + dg * dg * 4 + db * db * 2;
                if (d < bd) { bd = d; best = i; }
            }
            artPoseMap[j] = (uint8_t)best;
        }
        artPoseLevel = S.level;
    }
    con_t *c = tor_con;
    x += tor_ox; y += tor_oy;
    for (int yy = 0; yy < artPose.h; yy++) {
        const int sy = y + yy;
        if (sy < c->cy0 || sy >= c->cy1) continue;
        const uint8_t *src = artPose.px + (size_t)yy * artPose.w;
        uint8_t *dst = c->fb + sy * CON_W;
        for (int xx = 0; xx < artPose.w; xx++) {
            const int sx = x + xx, v = src[xx];
            if (sx < c->cx0 || sx >= c->cx1 || (artPose.keyed && v == 0)) continue;
            dst[sx] = artPoseMap[v];
        }
    }
}
/* the screen's palette for a story frame: the level's, with a drawn panel's colours in its band */
static void showStoryPalette(void)
{
    if (!artShown) { tor_show_palette(S.level, 0); return; }
    artShown = 0;
    /* -2 in shownSet: this panel's palette is up, and tor_show_palette has not replaced it */
    static int lvl = -1;
    static char key[sizeof artPanel.key];
    if (shownSet == -2 && lvl == S.level && strcmp(key, artPanel.key) == 0) return;
    lvl = S.level;
    memcpy(key, artPanel.key, sizeof key);
    static uint8_t rgb[768];
    uint8_t band[ART_MAX];
    artBand(S.level, band);
    memcpy(rgb, &TOR_PALSET[S.level].rgb[0][0], 240 * 3);
    for (int j = 0; j < artPanel.n; j++) memcpy(rgb + band[j] * 3, artPanel.rgb[j], 3);
    memcpy(rgb + 720, tor_con->base + 720, 48);
    con_pal_load(tor_con, rgb);
    shownSet = -2;                   /* no set's number: the next tor_show_palette loads its set again */
}

static void drawPanelArt(const tor_scene_t *sc, int t)
{
    const double k = js_min(1, t / (double)PANEL_T);
    if (artLoad(&artPanel, sc->key)) {
        /* a slow pan across the painting, which is a little bigger than its band */
        const int px = (int)tor_round(k * (artPanel.w - W)), py = (int)tor_round(k * (artPanel.h - ART_H) * 0.5);
        artBlitPanel(px, py);
        return;
    }
    /* until the painting exists: the level's own backdrop, panning, with its people at 2x */
    const double cam = S.camX;
    S.camX = sc->cam + tor_round(k * 24);
    clip_outer(0, 0, W, ART_H);
    drawBackground();
    for (int i = 0; i < sc->figN; i++) {
        const tor_fig_t *f = &sc->figs[i];
        const con_sprite_t *s = &TOR_POSE[f->pose][TOR_PAL_HAS_R[f->pal]];
        blitPoseScaled(f->pose, f->pal, f->face, f->x - poseAx(f->pose, f->pal, f->face) * 2, f->y - s->h * 2, 2);
    }
    tint(0, 0, W, ART_H, TN_05080F_030);
    clip_outer_off();
    S.camX = cam;
}
static void drawSeasonCard(void);
static void drawTheEnd(void);
static void drawStoryScreen(void)
{
    fill(0, 0, W, H, K_05080F);
    if (S.mode == MODE_CARD) { drawSeasonCard(); return; }
    if (S.mode == MODE_THEEND) { drawTheEnd(); return; }
    const tor_story_t *st = &S.story;
    int n;
    const tor_scene_t *scenes = storyScenes(&n), *sc = &scenes[st->i < n - 1 ? st->i : n - 1];
    drawPanelArt(sc, st->t);
    fill(0, ART_H, W, H - ART_H, K_05080F);
    fill(0, ART_H, W, 1, C_RED);
    drawText(sc->head, 8, ART_H + 7, C_AMBER, 1);
    for (int i = 0; i < n; i++) fill(W - 8 - (n - i) * 7, ART_H + 8, 4, 4, i == st->i ? C_AMBER : K_3A4050);
    int left = st->chars;
    for (int k = 0; k < sc->lineN && left > 0; k++) {
        char part[64];
        const int len = (int)strlen(sc->lines[k]), take = left < len ? left : len;
        memcpy(part, sc->lines[k], (size_t)take); part[take] = 0;
        drawText(part, 8, ART_H + 20 + k * 11, C_WHITE, 1);
        left -= len;
    }
    if (st->chars >= sceneChars(sc) && (S.tick / 24) % 2 == 0) {
        fill(W - 116, 5, 111, 11, K_05080F);
        drawTextR("A NEXT  START SKIP", W - 8, 7, C_DIM, 1);
    }
    /* the wipe: eight bars close over the old panel and open on the new one */
    if (st->wipe > 0) {
        const int half = WIPE_T >> 1, ph = st->wipe > half ? WIPE_T - st->wipe : st->wipe;
        const int bh = (int)tor_round(ph * 30.0 / half);
        for (int b = 0; b < 8; b++) fill(0, b * 30, W, bh, K_05080F);
    }
}
static void drawSeasonCard(void)
{
    char buf[64];
    const double cam = S.camX; S.camX = 0; drawBackground(); S.camX = cam;
    tint(0, 0, W, H, TN_05080F_055);
    const int t = S.t;
    const tor_level_t *L = LV();
    const int slide = 48 - t * 4 > 0 ? 48 - t * 4 : 0;
    fill(0, 66, W, 100, K_05080F);
    fill(0, 66, W, 1, C_RED); fill(0, 165, W, 1, C_RED);
    snprintf(buf, sizeof buf, "SEASON %d OF %d", S.level + 1, TOR_LEVELS); drawTextC(buf, W / 2.0 - slide, 76, C_DIM, 1);
    drawTextC(L->season, W / 2.0 + slide, 92, C_GREEN, strlen(L->season) > 15 ? 2 : 3);
    drawTextC(TOR_STORY[S.level].place, W / 2.0, 128, C_WHITE, 1);
    snprintf(buf, sizeof buf, "%d RETURNS BY %s", quota(S.level), L->deadline); drawTextC(buf, W / 2.0, 144, C_AMBER, 1);
    if (t > CARD_T - 50 && (t / 4) % 4 != 3) drawTextC("FILE!", W / 2.0, 186, C_AMBER, 4);
}

/* a rubber stamp: a ruled border, the words and seeded gaps where the ink missed, square to the screen */
#define STAMP_MAX (240 * 40)
typedef struct { int w, h; uint8_t m[STAMP_MAX]; } tor_stamp_t;
static void stampRun(void *ctx, int x, int y, int w, int h, int k)
{
    tor_stamp_t *s = (tor_stamp_t *)ctx;
    (void)k;
    for (int yy = y; yy < y + h; yy++) for (int xx = x; xx < x + w; xx++) if (xx >= 0 && yy >= 0 && xx < s->w && yy < s->h) s->m[yy * s->w + xx] = 1;
}
static void stampCanvas(tor_stamp_t *s, const char *text, int sc)
{
    const int tw = textW(text, sc), w = tw + 14, h = 7 * sc + 12;
    s->w = w; s->h = h;
    if (w * h > STAMP_MAX) { s->w = s->h = 0; tor_overflow++; return; }
    memset(s->m, 0, (size_t)(w * h));
    stampRun(s, 0, 0, w, 2, 0); stampRun(s, 0, h - 2, w, 2, 0); stampRun(s, 0, 0, 2, h, 0); stampRun(s, w - 2, 0, 2, h, 0);
    stampRun(s, 3, 3, w - 6, 1, 0); stampRun(s, 3, h - 4, w - 6, 1, 0);
    textRuns(text, 7, 6, 0, sc, stampRun, s);
    int32_t sd = 97 + (int32_t)strlen(text) * 31;
    /* where the ink missed: sparse on a big stamp, sparser on a small one so the words still read */
    const int gaps = (w * h) >> (sc > 1 ? 6 : 8);
    for (int i = 0; i < gaps; i++) {
        sd = (int32_t)(((uint32_t)sd * 1103515245u + 12345u) & 0x7FFFFFFFu);
        s->m[((sd >> 8) % h) * w + sd % w] = 0;
    }
}
static void drawStamp(const tor_stamp_t *s, int col, double cx, double cy, int t0)
{
    const int t = S.t - t0, scale = t < 2 ? 3 : t < 4 ? 2 : t < 6 ? 2 : 1;
    if (t < 0) return;
    const int w = s->w * scale, h = s->h * scale;
    const int x = (int)tor_round(cx - w / 2.0), y = (int)tor_round(cy - h / 2.0);
    const int k = P(col);
    for (int j = 0; j < s->h; j++)
        for (int i = 0; i < s->w; i++)
            if (s->m[j * s->w + i]) con_rect(tor_con, x + i * scale + tor_ox, y + j * scale + tor_oy, scale, scale, k);
}
static void drawPapers(void)
{
    for (int i = 0; i < S.paperN; i++) {
        const tor_paper_t *q = &S.papers[i];
        const int x = (int)tor_round(q->x), y = (int)tor_round(q->y);
        const int face = cos(q->ph * 2) > -0.3;
        if (face) {
            fill(x - 2, y - 3, 5, 6, C_PAPER);
            fill(x - 1, y - 2, 3, 1, C_INK); fill(x - 1, y, 2, 1, C_INK);
            if (q->mark) fill(x, y + 1, 2, 1, C_RED);
        } else fill(x, y - 3, 1, 6, K_C9C4B4);
    }
    for (int i = 0; i < S.fleckN; i++) { const tor_fleck_t *f = &S.flecks[i]; if (f->t > 4 || (f->t & 1)) fill((int)tor_round(f->x), (int)tor_round(f->y), 1, 1, C_RED); }
}
/* the JS's rgba(r,g,b,(x).toFixed(2)): the alpha to two places */
static double fixed2(double a) { return floor(a * 100 + 0.5) / 100; }
static void drawCelebrate(void)
{
    static tor_stamp_t *stamp;          /* in big memory: 9.6 KB is too much for internal RAM */
    if (!stamp) stamp = con_alloc_big(sizeof *stamp);
    char buf[64];
    const int t = S.t, fin = S.mode == MODE_FINAL, won = S.mode == MODE_WON;
    if (fin) {
        if (t > 40 && (S.tick / 24) % 4 != 3) banner("NO FURTHER ACTION", C_GREEN, 206, 1);
        return;
    }
    if (!won && t < 30) { tor_oy = -t; drawHUD(); tor_oy = 0; }
    if (!won && t < 4) tint(0, 0, W, H, tint_fam(FAM_FFFFFF, fixed2(0.7 - t * 0.18)));
    const double dim = clampd((t - T_PANEL + 30) / 40.0, 0, 1) * 0.62;
    if (dim > 0) tint(0, 0, W, H, tint_fam(FAM_05080F, fixed2(dim)));
    drawPapers();
    /* the stamp, and the season it filed */
    if (t >= T_STAMP) {
        if (won) stampCanvas(stamp, "ALL RETURNS FILED", 2); else stampCanvas(stamp, "FILED", 3);
        drawStamp(stamp, C_RED, W / 2.0, 40, T_STAMP);
        if (t >= T_LAND) drawTextC(won ? "HMRC: NO FURTHER ACTION" : LV()->season, W / 2.0, 64, C_WHITE, 1);
    }
    if (t < T_PANEL) return;
    /* the panel slides in from the right, Tally from the left */
    const double k = clampd((t - T_PANEL) / 30.0, 0, 1), e = 1 - (1 - k) * (1 - k);
    const int px = (int)tor_round(W + (128 - W) * e), hx = (int)tor_round(-130 + (14 + 130) * e);
    fill(px, 78, 184, 150, K_0B0F1E);
    fill(px, 78, 184, 1, C_GREEN); fill(px, 227, 184, 1, C_GREEN);
    tint(hx - 6, 104, 118, 124, TN_2BF0A0_007);
    if (artLoad(&artPose, "hero-win")) artBlitPose(hx + (int)tor_round((106 - artPose.w) / 2.0), 226 - artPose.h);
    else {
        const int pose = (t / 18) % 2 ? POSE_CHEER2 : POSE_CHEER;
        const con_sprite_t *s = &TOR_POSE[pose][TOR_PAL_HAS_R[PAL_PLAYER]];
        blitPoseScaled(pose, PAL_PLAYER, 1, hx + 53 - poseAx(pose, PAL_PLAYER, 1) * 3, 226 - s->h * 3, 3);
    }
    tint(hx + 20, 225, 66, 3, TN_000000_04);
    /* the tally, line by line, each figure counting up */
    tor_row_t rows[6];
    const int rn = tallyRows(rows);
    for (int i = 0; i < rn; i++) {
        const int at = T_TALLY + i * T_STEP;
        if (t < at) break;
        const int y = 88 + i * 16;
        const tor_row_t *r = &rows[i];
        if (r->val >= 0) {
            const int v = t >= at + T_COUNT ? r->val : (int)floor((double)r->val * (t - at) / T_COUNT);
            snprintf(buf, sizeof buf, "%d%s", v, r->rest);
        } else snprintf(buf, sizeof buf, "%s", r->rest);
        drawText(r->label, px + 8, y, C_DIM, 1);
        drawTextR(buf, px + 176, y, !strcmp(r->label, "PENALTIES") && (won ? S.penalties : S.season.pens) > 0 ? C_RED : C_WHITE, 1);
    }
    if (t >= T_GRADE) { stampCanvas(stamp, gradeNow(), 1); drawStamp(stamp, C_GREEN, px + 92, 206, T_GRADE); }
    if (t >= T_DONE) {
        const int on = (S.tick / 24) % 2 == 0;
        if (on || !won) {
            if (won) snprintf(buf, sizeof buf, "%s", on ? "PRESS START" : "");
            else snprintf(buf, sizeof buf, "NEXT: %s   %s", TOR_LEVEL[S.level + 1].season, on ? "PRESS START" : "");
            drawTextC(buf, W / 2.0, 231, C_WHITE, 1);
        }
    }
}
static void drawTheEnd(void)
{
    char buf[80], m[32];
    drawPanelArt(&TOR_ENDING[TOR_ENDING_N - 1], PANEL_T);
    tint(0, 0, W, H, TN_05080F_055);
    drawTextC("THE END", W / 2.0, 70, C_AMBER, 4);
    drawTextC("TALLY MARSH VS HMRC", W / 2.0, 110, C_DIM, 1);
    if (S.season.on) drawTextC(gradeFor(S.season.frac, S.penalties), W / 2.0, 130, C_GREEN, 2);
    money(m, sizeof m, S.penalties);
    snprintf(buf, sizeof buf, "PENALTIES %s   HITS TAKEN %d", m, S.hitsTaken);
    drawTextC(buf, W / 2.0, 156, C_WHITE, 1);
    if ((S.tick / 24) % 2 == 0) drawTextC("PRESS START", W / 2.0, 204, C_WHITE, 2);
}
