/* Red Tape, cartridge 01, in C: the cartridge itself.

   games/red-tape/game.js translated line by line against console.h and
   snd.h. This file is the one translation unit: the private header, then
   the parts in the order of the JavaScript's banners, then STEP and INPUT,
   which are create() itself, the cover, the digest and the cart_t the shell
   launches. Every function in the parts is static and keeps its JavaScript
   name, so the two files can be read side by side.

   The JS computes in doubles and so does this, on purpose: see tor.h. The
   alpha the JS paints with becomes palette work: see tor_gfx.c. */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>
#include "tor.h"
#include "red_tape.h"

int tor_overflow;

#include "tor_math.c"     /* Math.round, Math.hypot, Math.sin, Math.random as the JS has them */
#include "tor_state.c"    /* TUNING's helpers, WORLD GEOMETRY's strings, STATE, HELPERS */
#include "tor_player.c"   /* PLAYER */
#include "tor_enemy.c"    /* THE ALGORITHM and the weather, ENEMIES, BINS, PICKUPS, PROJECTILES, WAVES AND CAMERA, UPDATE */
#include "tor_sound.c"    /* AUDIO, MUSIC */
#include "tor_gfx.c"      /* the canvas calls on the indexed screen and on the layer surfaces */
#include "tor_layers.c"   /* the three prerendered layers */
#include "tor_draw.c"     /* DRAW */
#include "tor_story.c"    /* STORY AND CELEBRATION */

/* =====================================================================
   STEP (called by the runtime at 60 Hz)
   ===================================================================== */
static void press(int k);
static void readInput(void)
{
    if (con_take(tor_con, BTN_A)) press(0);
    if (con_take(tor_con, BTN_B)) press(1);
    if (con_take(tor_con, BTN_C)) press(2);
    if (con_take(tor_con, BTN_START)) pressStart();
    if (S.mode == MODE_ATTRACT && (HELD(BTN_UP) || HELD(BTN_DOWN) || HELD(BTN_LEFT) || HELD(BTN_RIGHT))) newGame();
}
static void step(void)
{
    readInput();
    if (!S.paused || S.mode != MODE_PLAY) update(); else S.tick++;
    if (S.mode != lastMode) {
        lastMode = S.mode; syncPanel();
        bufHit = 0; bufJump = 0; bufServe = 0;   /* a press on a card never becomes a punch in the level */
    }
}

/* =====================================================================
   INPUT
   ===================================================================== */
static void press(int k)
{
    /* Snd.unlock() is the browser's audio gesture; the console needs none */
    if (S.mode == MODE_ATTRACT) { newGame(); return; }
    if (S.mode == MODE_STORY) { storyAdvance(); return; }
    if (S.mode == MODE_CARD) { if (S.t > 20) enterPlay(); return; }
    if (S.mode == MODE_CLEARED || S.mode == MODE_WON) { celebrateAdvance(0); return; }
    if (S.mode == MODE_FINAL) { finalSkip(); return; }
    if (S.mode == MODE_THEEND) return;
    if (k == 0) bufHit = 8;
    if (k == 1) bufJump = 8;
    if (k == 2) bufServe = 8;
}
static void setPaused(int v)
{
    S.paused = v; syncPanel();
    if (v) Bgm_pause(); else Bgm_resume();
}
static void pressStart(void)
{
    if (S.mode == MODE_ATTRACT) { newGame(); return; }
    if (S.mode == MODE_STORY) { storySkip(); return; }
    if (S.mode == MODE_CARD) { enterPlay(); return; }
    if (S.mode == MODE_CLEARED || S.mode == MODE_WON) { celebrateAdvance(1); return; }
    if (S.mode == MODE_FINAL) { finalSkip(); return; }
    if (S.mode == MODE_THEEND) { toTitle(); return; }
    if (S.mode == MODE_LOST) {
        /* appeal: take the fine, get some days back, keep progress */
        const int fine = TOR_PENALTIES[S.continues < TOR_PENALTY_N - 1 ? S.continues : TOR_PENALTY_N - 1];
        S.penalties += fine; S.continues++;
        S.days = js_min(LV()->days / 2.0, TUNE_CONTINUE_DAYS * unitScale()); S.dayAcc = 0;
        S.player = mkPlayer(); S.player.x = S.camX + 40; S.player.y = 190;
        for (int i = 0; i < S.enemyN; i++) {
            tor_enemy_t *e = &S.enemies[i];
            if (e->state == ES_SERVED) continue;
            if (TOR_TYPES[e->kind].boss) { rebootBoss(e); continue; }   /* the rack has no "approach": it would never overheat again */
            e->state = ES_APPROACH; e->st = 0; e->cd = rnd(60, 120); e->z = 0;
        }
        S.projN = 0;
        S.mode = MODE_PLAY; S.t = 0; Bgm_play(trackForLevel()); Snd_go();
        return;
    }
    setPaused(!S.paused);
}
/* the page's status line under the console; the device has none */
static void syncPanel(void) {}

/* dev warp: with ?dev, keys 1-4 jump to a street so a set can be checked without playing through */
static void warpTo(int z)
{
    if (S.mode != MODE_PLAY || z < 0 || z >= ZONES) return;
    S.zone = z; S.camX = z * ZONE_W; S.camLocked = 1;
    S.enemyN = 0; S.projN = 0; S.pickupN = 0;
    int credit = 0;
    for (int i = 0; i < z; i++) for (int k = 0; k < LV()->waveN[i]; k++) { const int s = TOR_TYPES[LV()->waves[i][k].type].serves; credit += s ? s : 1; }
    S.returns = S.returns > credit ? S.returns : credit;
    S.player = mkPlayer(); S.player.x = S.camX + 40; S.player.y = 190;
    queueWave(z); const int tk = trackForLevel(); if (tk >= 0) Bgm_play(tk); syncPanel();
}
void tor_dev_key(con_t *c, int key)
{
    const int dev = con_dev();
    tor_con = c;
    if (key == 'h' || key == 'H') S.showBoxes = !S.showBoxes;
    if (key == 'p' || key == 'P') { if (S.mode == MODE_PLAY) setPaused(!S.paused); }
    if (dev && key >= '1' && key <= '4') warpTo(key - '1');
    if (dev && (key == 'n' || key == 'N') && S.mode == MODE_PLAY) nextLevel(1);
    if (dev && (key == 'o' || key == 'O') && S.mode == MODE_PLAY && LV()->dark) S.lightT = 30;   /* bring the outage forward */
    if (dev && (key == 'g' || key == 'G')) { S.god = !S.god; popup(S.player.x, S.player.y - S.player.h - 6, S.god ? "GOD ON" : "GOD OFF", C_CYAN, 40); }   /* no time loss, for watching a fight */
    if (dev && (key == 'e' || key == 'E') && S.mode == MODE_PLAY) { S.returns = quota(S.level); finishSeason(); }   /* fake a filed season, celebration and all (E, since V is the D button) */
}

/* =====================================================================
   create(api): what the JS does once per launch. Nothing here survives a
   launch but the layer surfaces' memory, which is cleared before use.
   ===================================================================== */
static uint32_t argU32(const char *name, uint32_t dflt)
{
    const char *v = con_arg(name);
    if (!v || !*v) return dflt;
    uint32_t n = 0;
    for (const char *p = v; *p; p++) { if (*p < '0' || *p > '9') return dflt; n = n * 10u + (uint32_t)(*p - '0'); }
    return n;
}
static void tor_init(con_t *c)
{
    tor_con = c;
    memset(&S, 0, sizeof S);
    bufHit = bufJump = bufServe = 0; lastMode = -1; snowN = 0; pseed = 20260131;
    tor_ps = NULL; shownSet = shownWash = -1;
    /* ?dev&level=N starts runs there (the JS reads one digit) and seed=N fixes the
       generator. Outside dev the generator is left as the shell hands it over: the
       firmware seeds it from the hardware before every launch, so no two sessions
       draw the same numbers, and the host replay seeds it where
       tools/sim-red-tape.js starts Math.random. */
    const char *lv = con_arg("level");
    const int n = (lv && lv[0] >= '0' && lv[0] <= '9' && lv[0] != '0') ? lv[0] - '0' : 1;
    START_LEVEL = con_dev() ? clampi(n - 1, 0, TOR_LEVELS - 1) : 0;
    if (con_dev()) con_seed(c, argU32("seed", 20260131u));
    layersAlloc();
    Bgm_reset();
    S.mode = MODE_ATTRACT;
    resetRun();
    S.mode = MODE_ATTRACT;
    Bgm_play(track_of("attract"));
    syncPanel();
}
static void tor_update(con_t *c) { tor_con = c; step(); }
static void tor_draw(con_t *c) { tor_con = c; draw(); }

/* the menu card: the HMRC sign glowing over the street, Tally and a clerk. The card has its
   own colours: they go in entries 1 to 12, which the shell moves into the card's band. */
static void tor_cover(con_t *c, int x, int y, int w, int h)
{
    static const int COL[14] = { K_0B0F1E, K_1E2433, K_3D424E, K_0B0F1E, K_0B1512, K_8CFFD1, K_3B2A1E, K_E8B98C, K_2E4A7A, K_22304A, K_8A6A45, K_D9B08C, K_7A7F8C, K_3A3E4A };
    for (int i = 0; i < 14; i++) con_pal_set(c, 1 + i, TOR_K_RGB[COL[i]][0], TOR_K_RGB[COL[i]][1], TOR_K_RGB[COL[i]][2]);
    const double tick = c->tick;
    con_rect(c, x, y, w, h, 1);
    con_rect(c, x, y + h - 20, w, 20, 2);
    con_rect(c, x, y + h - 8, w, 8, 3);
    /* neon sign: rgba(43,240,160, 0.14 a) over the night sky, entry 4 mixed to it each frame */
    const double a = 0.85 + 0.15 * tor_sin(tick / 12);
    const int a8 = (int)tor_round((int)floor(0.14 * a * 100 + 0.5) / 100.0 * 255);
    const uint8_t *sky = TOR_K_RGB[K_0B0F1E];
    con_pal_set(c, 4, (43 * a8 + sky[0] * (255 - a8) + 127) / 255, (240 * a8 + sky[1] * (255 - a8) + 127) / 255, (160 * a8 + sky[2] * (255 - a8) + 127) / 255);
    con_rect(c, x + 4, y + 3, w - 8, 16, 4);
    con_rect(c, x + 8, y + 5, w - 16, 12, 5);
    con_text_c(c, "HMRC", x + w / 2, y + 7, 6, 1);
    /* Tally and a clerk */
    const int px = x + 8, py = y + h - 8;
    con_rect(c, px + 2, py - 16, 5, 2, 7); con_rect(c, px + 2, py - 14, 5, 3, 8);
    con_rect(c, px + 1, py - 11, 7, 6, 9); con_rect(c, px + 8, py - 10, 5, 2, 8);
    con_rect(c, px + 2, py - 5, 5, 5, 10);
    const int cx = x + w - 16 + (int)tor_round(tor_sin(tick / 20) * 2), cy = py;
    con_rect(c, cx + 2, cy - 16, 5, 2, 11); con_rect(c, cx + 2, cy - 14, 5, 3, 12);
    con_rect(c, cx + 1, cy - 11, 7, 6, 13); con_rect(c, cx + 2, cy - 5, 5, 5, 14);
}

/* =====================================================================
   THE DIGEST: tools/sim-red-tape.js's digestWide, slot for slot. The
   cartridge's digest() is its compact form: the globals and the player as
   they are, each list as its count and an FNV-1a of its slots.
   ===================================================================== */
typedef struct { int32_t *out; int max, n, compact, inBlock; uint32_t h; } sink_t;
static uint32_t fnv32(uint32_t h, uint32_t v) { for (int k = 0; k < 4; k++) { h ^= (v >> (8 * k)) & 255u; h *= 0x01000193u; } return h; }
static void put(sink_t *s, int32_t v)
{
    if (s->compact && s->inBlock) { s->h = fnv32(s->h, (uint32_t)v); return; }
    if (s->n < s->max) s->out[s->n] = v;
    s->n++;
}
static void putd(sink_t *s, double d) { uint64_t u; memcpy(&u, &d, 8); put(s, (int32_t)(uint32_t)(u & 0xFFFFFFFFu)); put(s, (int32_t)(uint32_t)(u >> 32)); }
static void blockBegin(sink_t *s, int count)
{
    if (s->compact) { if (s->n < s->max) s->out[s->n] = count; s->n++; s->inBlock = 1; s->h = 0x811C9DC5u; }
    put(s, count);
}
static void blockEnd(sink_t *s)
{
    if (!s->compact) return;
    s->inBlock = 0;
    put(s, (int32_t)s->h);
}
static int32_t textHash(const char *t) { uint32_t h = 0x811C9DC5u; for (const unsigned char *p = (const unsigned char *)t; *p; p++) { h ^= *p; h *= 0x01000193u; } return (int32_t)h; }
static int popupCol(int k) { return k == C_GREEN ? 0 : k == C_RED ? 1 : k == C_AMBER ? 2 : k == C_DIM ? 3 : k == C_CYAN ? 4 : 5; }
static void digestInto(sink_t *s)
{
    put(s, S.mode); put(s, S.t); put(s, S.tick); put(s, S.level);
    putd(s, S.days); put(s, S.dayAcc); put(s, S.lightT); put(s, S.lightOff);
    put(s, S.windT); put(s, S.gust); put(s, S.edgeT);
    put(s, S.returns); put(s, S.penalties); put(s, S.continues);
    put(s, S.zone); putd(s, S.camX); put(s, S.camLocked); put(s, S.waveSpawned); put(s, S.waveT);
    put(s, S.freeze); putd(s, S.shake); put(s, S.combo); put(s, S.comboT); put(s, S.paused);
    put(s, S.hitsLanded); put(s, S.hitsTaken);
    put(s, bufHit); put(s, bufJump); put(s, bufServe); put(s, lastMode + 1);
    const tor_player_t *p = &S.player;
    putd(s, p->x); putd(s, p->y); putd(s, p->z); putd(s, p->vz); putd(s, p->vx); put(s, p->face);
    put(s, p->state); put(s, p->st); put(s, p->atk); put(s, p->atkHit); put(s, p->chain);
    put(s, p->jumpAtk); put(s, p->jumpHit); put(s, p->invuln); put(s, p->flash);
    put(s, p->held); put(s, p->grabHits); put(s, p->anim); put(s, p->serveDone);
    /* the story, the season card, the celebration and the sign-out */
    put(s, S.signOut); put(s, S.signT); putd(s, S.panFrom); put(s, pseed);
    put(s, S.snap.hitsLanded); put(s, S.snap.hitsTaken); put(s, S.snap.penalties);
    const tor_story_t *st = &S.story;
    put(s, st->on); put(s, st->i); put(s, st->chars); put(s, st->t); put(s, st->wipe); put(s, st->then);
    /* S.season is null in the JS between seasons: every field reads as 0 */
    static const tor_season_t none;
    const tor_season_t *se = S.season.on ? &S.season : &none;
    put(s, se->on); put(s, se->returns); put(s, se->quota); putd(s, se->spare); putd(s, se->frac);
    put(s, se->landed); put(s, se->taken); put(s, se->pens);
    put(s, textHash(se->on ? se->date : "")); put(s, textHash(se->on && se->unit ? se->unit : ""));
    blockBegin(s, S.waveN);
    for (int i = 0; i < S.waveN; i++) { put(s, S.waveQueue[i].type); put(s, S.waveQueue[i].side); put(s, S.waveQueue[i].t); }
    blockEnd(s);
    blockBegin(s, S.enemyN);
    for (int i = 0; i < S.enemyN; i++) {
        const tor_enemy_t *e = &S.enemies[i];
        put(s, e->kind); putd(s, e->x); putd(s, e->y); putd(s, e->z); putd(s, e->vz); putd(s, e->vx); put(s, e->face);
        put(s, e->hp); put(s, e->maxhp); put(s, e->state); put(s, e->st); putd(s, e->cd); put(s, e->side); putd(s, e->yoff);
        put(s, e->flash); put(s, e->stag); put(s, e->thinkT); put(s, e->hitDone); put(s, e->anim);
        put(s, e->timer); put(s, e->bursts); put(s, e->phase); put(s, e->servesLeft); put(s, e->loot); put(s, e->summoned);
        for (int k = 0; k < SPLASH_WORDS; k++) put(s, (int32_t)e->splash[k]);
    }
    blockEnd(s);
    blockBegin(s, S.projN);
    for (int i = 0; i < S.projN; i++) {
        const tor_proj_t *q = &S.projectiles[i];
        putd(s, q->x); putd(s, q->y); putd(s, q->z); putd(s, q->vx); put(s, q->life); put(s, q->w); put(s, q->dmg); put(s, q->kind); put(s, q->delay);
    }
    blockEnd(s);
    blockBegin(s, S.pickupN);
    for (int i = 0; i < S.pickupN; i++) { const tor_pickup_t *k = &S.pickups[i]; putd(s, k->x); putd(s, k->y); putd(s, k->z); putd(s, k->vz); put(s, k->text); put(s, k->t); }
    blockEnd(s);
    blockBegin(s, S.popupN);
    for (int i = 0; i < S.popupN; i++) { const tor_popup_t *q = &S.popups[i]; putd(s, q->x); putd(s, q->y); put(s, textHash(q->text)); put(s, popupCol(q->col)); put(s, q->t); putd(s, q->vy); }
    blockEnd(s);
    blockBegin(s, S.binN);
    for (int i = 0; i < S.binN; i++) { put(s, S.bins[i].x); put(s, S.bins[i].y); put(s, S.bins[i].alive); put(s, S.bins[i].wob); }
    blockEnd(s);
    blockBegin(s, snowN);
    for (int i = 0; i < snowN; i++) { putd(s, SNOW[i].x); putd(s, SNOW[i].y); putd(s, SNOW[i].v); putd(s, SNOW[i].w); }
    blockEnd(s);
    blockBegin(s, S.paperN);
    for (int i = 0; i < S.paperN; i++) { const tor_paper_t *q = &S.papers[i]; putd(s, q->x); putd(s, q->y); putd(s, q->vx); putd(s, q->vy); putd(s, q->ph); put(s, q->mark); }
    blockEnd(s);
    blockBegin(s, S.fleckN);
    for (int i = 0; i < S.fleckN; i++) { putd(s, S.flecks[i].x); putd(s, S.flecks[i].y); put(s, S.flecks[i].t); }
    blockEnd(s);
}
int tor_digest_wide(con_t *c, int32_t *out, int max)
{
    sink_t s = { out, max, 0, 0, 0, 0 };
    (void)c;
    digestInto(&s);
    return s.n < max ? s.n : max;
}
static int tor_digest(con_t *c, int32_t *out)
{
    sink_t s = { out, 256, 0, 1, 0, 0 };
    (void)c;
    digestInto(&s);
    return s.n < 256 ? s.n : 256;
}

const cart_t RED_TAPE_CART = {
    TOR_ID, TOR_TITLE, TOR_TAGLINE, TOR_BLURB, TOR_MANUAL, TOR_MANUAL_N,
    tor_init, tor_update, tor_draw, tor_cover, tor_digest
};
