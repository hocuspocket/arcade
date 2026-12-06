/* Shoebox, cartridge 04, in C: the cartridge itself.

   games/shoebox/game.js translated line by line against console.h and snd.h.
   This file is the one translation unit: the private header, the parts in
   the order of the JavaScript's banners, then STEP, INPUT, HIGH SCORE,
   create() as init, the digest a replay holds, the cover and the cart_t the
   shell launches. Every function keeps its JavaScript name (Snd.waka is
   Snd_waka), so the two files read side by side.

   Floating point, on purpose. Shoebox predates the console's rules: its
   positions, speeds and the inspectors' bob in the house are floats. Here
   they are IEEE doubles, the numbers JavaScript computes with, and every
   expression that makes one is the JavaScript's in the same order, so the
   host replay (tools/host-replay-shoebox.js) holds this to the JS tick by
   tick, last bit included. That carries doubles onto the S3, which has no
   double hardware; replacing them with 24.8 fixed point on both sides is
   Phase 1 of docs/ROADMAP.md, not this port. The doubles live where the
   JavaScript's floats do and nowhere else: mkPac and mkGhosts, advance,
   tileOf and pickDir's tile, stepGhost, the bonus and collision tests, the
   popups, blit's rounding, drawPacDown's pivot and the cover's sine. No
   per pixel loop touches one. Math.random is the console's generator over
   2^32 (tm_random), Math.sin is fdlibm's as node has it (tm_sin), and
   Math.round is js_round. */
#define TM_UNITY 1
#include "tm.h"

#include "tm_math.c"       /* the Math calls, FONT */
#include "tm_state.c"      /* AUDIO, MUSIC, STATE */
#include "tm_move.c"       /* MOVEMENT */
#include "tm_update.c"     /* UPDATE */
#include "tm_draw.c"       /* DRAW */
#include "tm_attract.c"    /* DRAW: the logotype and the title */

/* =====================================================================
   STEP (called by the shell at 60 Hz)
   ===================================================================== */
static int lastMode = -1;
static void step(void)
{
    readInput();
    if (!S.paused || S.mode != M_PLAY) update(); else S.tick++;
    if (S.mode != lastMode) { lastMode = S.mode; syncLeds(); }
}

/* =====================================================================
   INPUT (from the shell)
   Snd.unlock() is the browser's audio gesture and has no console twin.
   ===================================================================== */
static void setDir(int d)
{
    if (S.mode == M_ATTRACT) { newGame(); return; }
    S.pac.m.want = d;
}
static void pressStart(void)
{
    if (S.mode == M_ATTRACT || S.mode == M_OVER) { newGame(); return; }
    S.paused = !S.paused;
    if (S.paused) Bgm_pause(); else Bgm_resume();
    syncLeds();
}
static void readInput(void)
{
    const uint16_t h = con->held;
    if (h & BTN_BIT(BTN_UP)) setDir(UP);
    else if (h & BTN_BIT(BTN_DOWN)) setDir(DOWN);
    else if (h & BTN_BIT(BTN_LEFT)) setDir(LEFT);
    else if (h & BTN_BIT(BTN_RIGHT)) setDir(RIGHT);
    if (con_take(con, BTN_START) || con_take(con, BTN_A)) pressStart();
}
/* the emulator's status line under the screen; the console has none */
static void syncLeds(void) {}

/* =====================================================================
   HIGH SCORE
   localStorage's "shoebox.best" is the save blob: "TMB1", then the best
   score as four bytes, low first.
   ===================================================================== */
static const uint8_t SAVE_SIG[4] = { 'T', 'M', 'B', '1' };
static void loadBest(void)
{
    const uint8_t *b = con->save;
    if (memcmp(b, SAVE_SIG, 4) != 0) return;
    S.best = (int)((uint32_t)b[4] | ((uint32_t)b[5] << 8) | ((uint32_t)b[6] << 16) | ((uint32_t)b[7] << 24));
}
static void saveBest(void)
{
    uint8_t *b = con->save;
    const uint32_t v = (uint32_t)S.best;
    memcpy(b, SAVE_SIG, 4);
    b[4] = (uint8_t)v; b[5] = (uint8_t)(v >> 8); b[6] = (uint8_t)(v >> 16); b[7] = (uint8_t)(v >> 24);
    con_save_commit(con);
}

/* =====================================================================
   create()
   The shell has reset the console: the save blob is in c->save, the default
   palette is loaded and the tick is 0. Everything game.js allocates in
   create() is static here and set again, because init runs on every launch.
   With ?dev the seed argument seeds the generator, as the replays do.
   ===================================================================== */
static void loadPalette(con_t *c)
{
    for (int i = 1; i < TM_PAL_N; i++) con_pal_set(c, i, tm_palette[i * 3], tm_palette[i * 3 + 1], tm_palette[i * 3 + 2]);
    for (int i = 0; i < TM_COVER_N; i++) {
        const int k = tm_cover_pal[i];
        con_pal_set(c, k, tm_palette[k * 3], tm_palette[k * 3 + 1], tm_palette[k * 3 + 2]);
    }
}
static void init(con_t *c)
{
    con = c;
    if (con_dev()) {
        const char *s = con_arg("seed");
        if (s && *s) {
            uint32_t n = 0;
            for (const char *p = s; *p >= '0' && *p <= '9'; p++) n = n * 10u + (uint32_t)(*p - '0');
            con_seed(c, n);
        }
    }
    loadPalette(c);
    memset(&S, 0, sizeof S);
    S.mode = M_ATTRACT; S.lives = 3; S.level = 1;
    memset(grid, 0, sizeof grid);
    wakaFlip = 0;
    bgm.wanted = 0; bgm.paused = 1;
    if (!mazePix) mazePix = (uint8_t *)con_alloc_big((size_t)MW * ROWS * T);
    mazeCache.w = MW; mazeCache.h = ROWS * T; mazeCache.data = mazePix;
    mazeCacheFlash = -1;
    lastMode = -1;

    loadBest();
    buildGrid();
    resetActors();
    S.mode = M_ATTRACT;
    syncLeds();
    Bgm_play();
}

static void tmUpdate(con_t *c) { con = c; step(); }
static void tmDraw(con_t *c) { con = c; draw(); }

/* =====================================================================
   DIGEST
   tools/sim-shoebox.js's digest(), slot for slot: a double is two slots, its
   high and low words, so the last bit counts.
   ===================================================================== */
static int dbl(int32_t *out, int k, double v)
{
    uint64_t u;
    memcpy(&u, &v, 8);
    out[k] = (int32_t)(uint32_t)(u >> 32);
    out[k + 1] = (int32_t)(uint32_t)u;
    return k + 2;
}
static int digest(con_t *c, int32_t *out)
{
    (void)c;
    int k = 0;
    const int head[21] = { S.mode, S.t, S.tick, S.score, S.best, S.lives, S.level, S.owed, S.dots, S.dotsEaten, S.frightT, S.frightChain,
                           S.modeIdx, S.modeT, S.bonusT, S.bonusShownAt, S.bonusFlash, S.freeze, S.flash, S.paused, S.lost };
    for (int i = 0; i < 21; i++) out[k++] = head[i];
    k = dbl(out, k, S.pac.m.x); k = dbl(out, k, S.pac.m.y);
    out[k++] = S.pac.m.dir; out[k++] = S.pac.m.want;
    k = dbl(out, k, S.pac.speed);
    out[k++] = S.pac.anim; out[k++] = S.pac.dead;
    for (int i = 0; i < 4; i++) {
        const ghost_t *g = &S.ghosts[i];
        k = dbl(out, k, g->m.x); k = dbl(out, k, g->m.y);
        out[k++] = g->m.dir; out[k++] = g->m.want; out[k++] = g->state; out[k++] = g->releaseDots; out[k++] = g->houseT;
        k = dbl(out, k, g->bob);
        out[k++] = g->fright; out[k++] = g->eaten; out[k++] = g->phase;
    }
    out[k++] = S.npopups;
    for (int i = 0; i < S.npopups; i++) {
        const popup_t *p = &S.popups[i];
        k = dbl(out, k, p->x); k = dbl(out, k, p->y);
        out[k++] = p->t; out[k++] = p->text; out[k++] = p->col == TM_C_cyan ? 1 : 0;
    }
    uint32_t h = 0x811C9DC5u;
    for (int r = 0; r < ROWS; r++) for (int col = 0; col < COLS; col++) { h ^= (uint8_t)grid[r][col]; h *= 0x01000193u; }
    out[k++] = (int32_t)h;
    return k;
}

/* =====================================================================
   COVER
   The menu card, 46 by 40, drawn with the shell's tick. The menu is one
   frame through one palette, so the cover sets only its own entries, which
   the asset tool put at TM_COVER_BASE where no other installed cover draws,
   and only when they differ, so a menu frame that changes nothing leaves the
   palette clean.
   ===================================================================== */
static void cover(con_t *c, int x, int y, int w, int h)
{
    con = c;
    for (int i = 0; i < TM_COVER_N; i++) {
        const int k = tm_cover_pal[i];
        const uint8_t *q = tm_palette + k * 3, *b = c->base + k * 3;
        if (b[0] != q[0] || b[1] != q[1] || b[2] != q[2]) con_pal_set(c, k, q[0], q[1], q[2]);
    }
    const double tick = c->tick;
    frect(x, y, w, h, TM_RGB_050A07);
    for (int r = 0; r < 4; r++) for (int cc = 0; cc < 4; cc++) if ((r + cc) % 2 == 0) frect(x + 4 + cc * 11, y + 4 + r * 9, 8, 5, TM_RGB_0A4A31);
    for (int i = 0; i < 6; i++) frect(x + 6 + i * 7, y + h - 8, 2, 2, TM_RGB_E7DCBE);
    const double px = x + w / 2.0 - 5 + js_round(tm_sin(tick / 30) * 8), py = y + h / 2.0 - 8;
    frect(px + 3, py, 5, 2, TM_RGB_4A3220); frect(px + 3, py + 2, 5, 3, TM_RGB_E8B98C);
    frect(px + 2, py + 5, 7, 6, TM_RGB_FFC21E); frect(px + 3, py + 11, 5, 4, TM_RGB_2F4A63);
    const double ix = x + w / 2.0 + 10 - js_round(tm_sin(tick / 30) * 6);
    frect(ix + 3, py, 5, 2, TM_RGB_2B211A); frect(ix + 3, py + 2, 5, 3, TM_RGB_E8B98C);
    frect(ix + 2, py + 5, 7, 6, TM_RGB_A67CF0); frect(ix + 3, py + 11, 5, 4, TM_RGB_232A33);
}

/* =====================================================================
   THE CARTRIDGE
   ROM.register's fields from the running cartridge (assets.c); buttons and
   status are emulator chrome and have no C side.
   ===================================================================== */
const cart_t SHOEBOX_CART = {
    tm_id, tm_title, tm_tagline, tm_blurb,
    tm_manual, TM_MANUAL_N,
    init, tmUpdate, tmDraw, cover, digest,
};
