/* Paper Storm in C: the rules. game.js's create() from ASSETS to STEP, less
   SCROLL (te_scroll.c) and DRAW (te_draw.c), in game.js's order and under its
   names. JS hoists functions, so every one of them is declared up front.

   What has no C side is left out without a stub: api.setStatus (the emulator's
   status line), the warp keys of game.key, and con.snd.tick() at the end of
   update, which the shell's c->tick++ and snd_tick() replace. */
#include <stdio.h>
#include "te.h"

/* =================================================================
   ASSETS
   game.js throws when assets.js was built by a different tool; here the
   same test fails the compile.
   ================================================================= */
typedef char assets_built_by_this_tool[(TE_ASSET_SEG_LINE == SEG_LINE && TE_ASSET_SEG_LEAVE == SEG_LEAVE && TE_ASSET_SEG_STRIDE == SEG_STRIDE &&
    TE_ASSET_EV_STRIDE == EV_STRIDE && TE_ASSET_OP_SPAWN == OP_SPAWN && TE_ASSET_OP_PALETTE == OP_PALETTE) ? 1 : -1];

/* =================================================================
   STATE
   Fixed pools, allocated once. Nothing is pushed or spliced in play.
   ================================================================= */
te_world_t te_world;
static con_t *con;                      /* set by each entry point */
static s_t *const S = &te_world.S;
static drone_t *const drone = &te_world.drone;
static wing_t *const wing = &te_world.wing;
static shot_t *const shots = te_world.shots;
static bullet_t *const bullets = te_world.bullets;
static enemy_t *const enemies = te_world.enemies;
static pickup_t *const pickups = te_world.pickups;
static boom_t *const booms = te_world.booms;
static pop_t *const pops = te_world.pops;
static spawner_t *const spawners = te_world.spawners;
static group_t *const groups = te_world.groups;
static boss_t *const boss = &te_world.boss;
#define N_SHOTS (SHOT_POOL + WING_SHOTS)

/* game.js's functions, hoisted */
static void write32(int at, int v);
static void saveRun(void);
typedef struct { const snd_row_t *rows; int n; } sfx_t;
static void play(sfx_t rows);
static void playHit(sfx_t rows);
static const char *musicFile(int slot);
static void wantMusic(int slot);
static int nearPx(int32_t ax, int32_t ay, int32_t bx, int32_t by, int hw, int hh);
static void addScore(int n);
static void pop(int32_t x, int32_t y, const char *text, int col);
static void boom(int32_t x, int32_t y);
static void showText(int idx);
static int newGroup(int total);
static int armSpawner(int ev);
static enemy_t *spawnEnemy(int type, int pat, int ex, int ey, int mir, int group);
static void runSpawner(spawner_t *sp);
static int fireEvent(int ev);
static void updateScript(void);
static void seekScript(int dist);
static void flushEnemies(void);
static void enemyShoot(const enemy_t *e, int kind, int n, int speed);
static void updateEnemies(int frozen);
static void leaveEnemy(enemy_t *e);
static void fileEnemy(enemy_t *e, int byShot);
static void dropFrom(const enemy_t *e, int forced);
static void fire(void);
static bullet_t *fireBullet(int kind, int32_t x, int32_t y, int32_t vx, int32_t vy);
static void aimBullet(int kind, int32_t x, int32_t y, int speed);
static void fanBullets(int kind, int32_t x, int32_t y, int n, int speed, int step);
static int bossOpenAt(int32_t shotY);
static void updateShots(void);
static void updateBullets(void);
static void splitShell(bullet_t *q);
static void clearBullets(void);
static void spawnPickup(int kind, int32_t x, int32_t y);
static void collect(const pickup_t *p);
static void updatePickups(void);
static void hurtDrone(int kind);
static void loseWing(void);
static void loseClient(void);
static void respawn(void);
static void updatePlayer(void);
static void updateBeam(void);
static void captureEnemy(enemy_t *e);
static void updateWing(void);
static void startBoss(int kind, int phase);
static void bossFiled(const te_boss_t *bs);
static void reform(void);
static void bossFire(const te_boss_t *bs);
static void sweepX(const te_boss_t *bs, int speed);
static void updateBoss(void);
static void clearField(void);
static void startStage(int n, int fromPx);
static void startGame(int fromStage);
static int stageDone(void);
static void finishStage(void);
static void appeal(void);
static void startPressed(void);
static void decayFx(void);
static void updatePlay(void);

/* =================================================================
   SAVE
   read32 and hiScore are in te.h, for DRAW.
   ================================================================= */
static void write32(int at, int v) { uint8_t *const SAVE = te_world.SAVE; SAVE[at] = (uint8_t)(v & 255); SAVE[at + 1] = (uint8_t)((v >> 8) & 255); SAVE[at + 2] = (uint8_t)((v >> 16) & 255); SAVE[at + 3] = (uint8_t)((v >> 24) & 255); }
static void saveRun(void)
{
    uint8_t *const SAVE = te_world.SAVE;
    int changed = 0;
    if (S->score > hiScore()) { write32(SV_HI, S->score); changed = 1; }
    if (S->appeals == 0 && S->score > read32(SV_HI_CLEAN)) { write32(SV_HI_CLEAN, S->score); changed = 1; }
    if (S->stage + 1 > SAVE[SV_STAGE]) { SAVE[SV_STAGE] = (uint8_t)(S->stage + 1); changed = 1; }
    if (S->bestChain > SAVE[SV_CHAIN]) { SAVE[SV_CHAIN] = (uint8_t)S->bestChain; changed = 1; }
    if (S->mode == MODE_WON && S->appeals == 0 && !SAVE[SV_CLEAN]) { SAVE[SV_CLEAN] = 1; changed = 1; }
    if (changed) con_save_commit(con);
}

/* =================================================================
   AUDIO
   Rows of [dt, channel, frequency, length, volume, envelope]. Channels 0 and 1
   pulse, 2 the bright voice, 3 the noise. Six rows or fewer each, because the
   schedule is small; the hit sound plays at most once a tick for the same reason.
   ================================================================= */
static const snd_row_t R_shoot[] = { { 0, 1, 880, 3, 80, 2 } };
static const snd_row_t R_hit[] = { { 0, 3, 200, 3, 120, 1 }, { 0, 0, 660, 4, 110, 1 }, { 2, 0, 990, 4, 100, 1 } };
static const snd_row_t R_heavy[] = { { 0, 3, 90, 4, 140, 1 }, { 0, 1, 220, 6, 120, 1 } };
static const snd_row_t R_clink[] = { { 0, 1, 1400, 2, 80, 2 }, { 2, 1, 1100, 2, 60, 2 } };
static const snd_row_t R_dive[] = { { 0, 0, 523, 3, 90, 0 }, { 3, 0, 494, 3, 90, 0 } };
static const snd_row_t R_hurt[] = { { 0, 1, 330, 8, 140, 1 }, { 4, 1, 180, 12, 140, 1 }, { 0, 3, 70, 8, 130, 1 } };
static const snd_row_t R_capture[] = { { 0, 2, 523, 4, 110, 1 }, { 4, 2, 659, 4, 110, 1 }, { 4, 2, 784, 6, 120, 1 }, { 6, 2, 1047, 10, 130, 1 } };
static const snd_row_t R_freeze[] = { { 0, 2, 1047, 6, 110, 0 }, { 6, 2, 784, 6, 110, 0 }, { 6, 2, 523, 12, 110, 0 } };
static const snd_row_t R_squad[] = { { 0, 0, 784, 4, 110, 1 }, { 4, 0, 988, 4, 110, 1 }, { 4, 0, 1175, 8, 120, 1 } };
static const snd_row_t R_clear[] = { { 0, 0, 523, 6, 130, 1 }, { 6, 1, 659, 6, 130, 1 }, { 6, 0, 784, 6, 130, 1 }, { 6, 1, 1047, 14, 140, 1 } };
static const snd_row_t R_lost[] = { { 0, 0, 440, 10, 130, 0 }, { 10, 0, 415, 10, 130, 0 }, { 10, 0, 392, 10, 130, 0 }, { 10, 0, 349, 20, 130, 0 } };
static const snd_row_t R_won[] = { { 0, 0, 523, 6, 140, 1 }, { 6, 1, 659, 6, 140, 1 }, { 6, 0, 784, 6, 140, 1 }, { 6, 1, 1047, 6, 140, 1 }, { 6, 2, 880, 8, 140, 1 }, { 8, 0, 1047, 20, 150, 1 } };
static const snd_row_t R_filed[] = { { 0, 2, 784, 6, 120, 1 }, { 6, 2, 1047, 12, 130, 1 } };
static const snd_row_t R_confirm[] = { { 0, 1, 880, 3, 100, 1 }, { 4, 1, 1320, 5, 110, 1 } };
static const snd_row_t R_pickup[] = { { 0, 2, 1047, 3, 110, 1 }, { 3, 2, 1568, 5, 120, 1 } };
static const snd_row_t R_levelUp[] = { { 0, 2, 784, 3, 110, 1 }, { 3, 2, 1047, 3, 110, 1 }, { 3, 2, 1568, 8, 130, 1 } };
static const snd_row_t R_shieldUp[] = { { 0, 2, 392, 4, 100, 0 }, { 4, 2, 523, 4, 100, 0 }, { 4, 2, 784, 10, 110, 0 } };
static const snd_row_t R_shieldHit[] = { { 0, 3, 400, 3, 110, 1 }, { 0, 2, 1200, 4, 90, 2 } };
static const snd_row_t R_pellet[] = { { 0, 1, 440, 2, 60, 2 } };
static const snd_row_t R_letter[] = { { 0, 0, 300, 3, 70, 2 } };
static const snd_row_t R_liquidated[] = { { 0, 3, 60, 10, 140, 0 }, { 4, 0, 220, 8, 120, 0 }, { 8, 0, 165, 8, 120, 0 }, { 8, 1, 110, 16, 120, 0 } };
static const snd_row_t R_checkpoint[] = { { 0, 2, 659, 4, 100, 1 }, { 4, 2, 988, 8, 110, 1 } };
static const snd_row_t R_extend[] = { { 0, 2, 659, 4, 120, 1 }, { 4, 2, 784, 4, 120, 1 }, { 4, 2, 988, 4, 120, 1 }, { 4, 2, 1319, 12, 130, 1 } };
static const snd_row_t R_warn[] = { { 0, 1, 110, 8, 120, 0 }, { 10, 1, 110, 8, 120, 0 }, { 10, 1, 147, 16, 130, 0 } };
static const snd_row_t R_contact[] = { { 0, 3, 120, 5, 130, 1 } };
#define ROWS(r) { r, (int)(sizeof r / sizeof r[0]) }
static const struct {
    sfx_t shoot, hit, heavy, clink, dive, hurt, capture, freeze, squad, clear, lost, won, filed, confirm, pickup, levelUp, shieldUp, shieldHit,
        pellet, letter, liquidated, checkpoint, extend, warn, contact;
} SFX = {
    ROWS(R_shoot), ROWS(R_hit), ROWS(R_heavy), ROWS(R_clink), ROWS(R_dive), ROWS(R_hurt), ROWS(R_capture), ROWS(R_freeze), ROWS(R_squad),
    ROWS(R_clear), ROWS(R_lost), ROWS(R_won), ROWS(R_filed), ROWS(R_confirm), ROWS(R_pickup), ROWS(R_levelUp), ROWS(R_shieldUp),
    ROWS(R_shieldHit), ROWS(R_pellet), ROWS(R_letter), ROWS(R_liquidated), ROWS(R_checkpoint), ROWS(R_extend), ROWS(R_warn), ROWS(R_contact),
};
static void play(sfx_t rows) { snd_seq(rows.rows, rows.n); }
static void playHit(sfx_t rows) { if (S->hitT == S->tick) return; S->hitT = S->tick; snd_seq(rows.rows, rows.n); }
static const char *musicFile(int slot)
{
    const char *const *f = MUSIC.files;
    if (slot >= 0 && slot < PAPER_STORM_MUSIC_SLOTS && f[slot]) return f[slot];
    return f[MS_TITLE];
}
static void wantMusic(int slot)
{
    if (slot == MS_BOSS && !MUSIC.files[MS_BOSS]) return;   /* no boss track yet: the quarter keeps playing */
    const char *file = slot < 0 ? NULL : musicFile(slot);
    if (file == NULL) { if (S->musicOn) { snd_music_stop(30); S->musicOn = 0; S->musicSlot = -1; } return; }
    if (!S->musicOn || S->musicSlot != slot) { snd_music(file); S->musicOn = 1; S->musicSlot = slot; }
}

/* =================================================================
   HELPERS
   mn, mx, pad and currentSprite are in te.h, for DRAW. game.js's
   oldest(pool) is written once for each pool it is handed.
   ================================================================= */
static int nearPx(int32_t ax, int32_t ay, int32_t bx, int32_t by, int hw, int hh) { return fx_abs((ax >> 8) - (bx >> 8)) < hw && fx_abs((ay >> 8) - (by >> 8)) < hh; }
static void addScore(int n)
{
    S->score += n; if (S->score > 9999999) S->score = 9999999;
    if (S->score >= S->nextExtend) { S->nextExtend += EXTEND_EVERY; if (S->clients < CLIENTS_MAX) { S->clients++; pop(drone->x, drone->y - 16 * ONE, "EXTEND", PAL.mint); play(SFX.extend); } }
}
static pop_t *oldestPop(void) { int k = 0; for (int i = 1; i < POP_POOL; i++) if (pops[i].t < pops[k].t) k = i; return &pops[k]; }
static boom_t *oldestBoom(void) { int k = 0; for (int i = 1; i < BOOM_POOL; i++) if (booms[i].t < booms[k].t) k = i; return &booms[k]; }
static void pop(int32_t x, int32_t y, const char *text, int col)
{
    pop_t *p = NULL;
    for (int i = 0; i < POP_POOL; i++) if (!pops[i].alive) { p = &pops[i]; break; }
    if (!p) p = oldestPop();
    p->alive = 1; p->x = x; p->y = y; p->col = col; p->t = POP_TICKS;
    int i = 0;
    for (; text[i] && i < POP_TEXT - 1; i++) p->text[i] = text[i];
    p->text[i] = 0;
}
static void boom(int32_t x, int32_t y)
{
    boom_t *b = NULL;
    for (int i = 0; i < BOOM_POOL; i++) if (!booms[i].alive) { b = &booms[i]; break; }
    if (!b) b = oldestBoom();
    b->alive = 1; b->x = x; b->y = y; b->t = BOOM_TICKS;
}
static void showText(int idx) { S->textIdx = idx; S->textT = TEXT_TICKS; }

/* =================================================================
   SCRIPT
   The stage events, keyed by dist. A spawn event arms a spawner, which releases
   its group one member every spacing ticks (or all at once with a spread).
   ================================================================= */
static int newGroup(int total)
{
    group_t *g = &groups[te_world.groupNext]; te_world.groupNext = (te_world.groupNext + 1) % GROUP_POOL;
    g->total = total; g->alive = 0; g->filed = 0; g->open = 1;
    return (te_world.groupNext + GROUP_POOL - 1) % GROUP_POOL;
}
static int armSpawner(int ev)
{
    const int32_t *E = te_world.stage->events;
    for (int i = 0; i < SPAWNER_POOL; i++) {
        spawner_t *sp = &spawners[i];
        if (sp->active) continue;
        sp->active = 1; sp->pat = E[ev + 2]; sp->type = E[ev + 3]; sp->count = E[ev + 4]; sp->left = E[ev + 4]; sp->gap = E[ev + 5];
        sp->ex = E[ev + 6]; sp->ey = E[ev + 7]; sp->spread = E[ev + 8]; sp->flags = E[ev + 9]; sp->gapT = 1;
        sp->group = newGroup(sp->count * ((sp->flags & EFLAG_BOTH) ? 2 : 1));
        return 1;
    }
    return 0;
}
static enemy_t *spawnEnemy(int type, int pat, int ex, int ey, int mir, int group)
{
    for (int i = 0; i < EN_POOL; i++) {
        enemy_t *e = &enemies[i];
        if (e->alive) continue;
        const int side = PATS.side[pat] == 1;
        e->alive = 1; e->type = type; e->pat = pat; e->seg = 0; e->pt = 0; e->mir = mir ? -1 : 1;
        e->x = (mir ? W - ex : ex) * ONE; e->y = side ? ey * ONE : EN_ENTRY_Y;
        e->segX = e->x; e->segY = e->y;
        e->volley = (PATS.segs[PATS.off[pat] * SEG_STRIDE + 7] & SFLAG_V) ? 1 : 0;
        e->hp = ENEMIES[type].hp; e->flash = 0; e->hold = 0; e->group = group; e->life = EN_LIFE; e->carry = 0;
        e->fireT = ENEMIES[type].shotEvery + (i & 3) * 8;
        if (group >= 0) groups[group].alive++;
        return e;
    }
    return NULL;
}
static void runSpawner(spawner_t *sp)
{
    if (--sp->gapT > 0) return;
    const int i = sp->count - sp->left;
    if (sp->spread) {
        /* a squad: every member at once, fanned by spread px */
        for (int k = 0; k < sp->count; k++) {
            const int ox = (sp->spread * (2 * k - sp->count + 1)) >> 1;
            spawnEnemy(sp->type, sp->pat, sp->ex + ox, sp->ey, (sp->flags & EFLAG_MIRROR) != 0, sp->group);
            if (sp->flags & EFLAG_BOTH) spawnEnemy(sp->type, sp->pat, sp->ex + ox, sp->ey, 1, sp->group);
        }
        sp->left = 0;
    } else {
        const enemy_t *e = spawnEnemy(sp->type, sp->pat, sp->ex, sp->ey, (sp->flags & EFLAG_MIRROR) != 0, sp->group);
        if (!e) { sp->gapT = 1; return; }
        if (sp->flags & EFLAG_BOTH) spawnEnemy(sp->type, sp->pat, sp->ex, sp->ey, 1, sp->group);
        sp->left--; sp->gapT = sp->gap > 0 ? sp->gap : 1;
    }
    if (i == 0) play(SFX.dive);
    if (sp->left <= 0) sp->active = 0;
}
static int fireEvent(int ev)
{
    const int32_t *E = te_world.stage->events;
    const int op = E[ev + 1], a = E[ev + 2];
    if (op == OP_SPAWN) return armSpawner(ev);
    if (op == OP_MIDBOSS) { startBoss(a, 1); return 1; }
    if (op == OP_BOSS) { flushEnemies(); startBoss(a, 2); S->mode = MODE_BOSS; return 1; }
    if (op == OP_SPEED) { S->speed = a; return 1; }
    if (op == OP_CHECK) { S->checkpoint = E[ev]; if (E[ev] > 0) { pop(160 * ONE, 60 * ONE, "CHECKPOINT", PAL.mint); play(SFX.checkpoint); } return 1; }
    if (op == OP_TEXT) { showText(a); return 1; }
    if (op == OP_MUSIC) { wantMusic(a); return 1; }
    if (op == OP_PALETTE) { te_loadScenery(con, a); return 1; }
    return 1;
}
static void updateScript(void)
{
    const int32_t *E = te_world.stage->events;
    while (E[S->cursor * EV_STRIDE + 1] != OP_END && E[S->cursor * EV_STRIDE] <= S->dist && !boss->alive) {
        if (!fireEvent(S->cursor * EV_STRIDE)) break;   /* no free spawner: wait a tick */
        S->cursor++;
    }
    for (int i = 0; i < SPAWNER_POOL; i++) if (spawners[i].active) runSpawner(&spawners[i]);
}
/* fast forward the cursor to dist without firing anything but speed, palette and music */
static void seekScript(int dist)
{
    const int32_t *E = te_world.stage->events;
    S->cursor = 0;
    while (E[S->cursor * EV_STRIDE + 1] != OP_END && E[S->cursor * EV_STRIDE] < dist) {
        const int op = E[S->cursor * EV_STRIDE + 1], a = E[S->cursor * EV_STRIDE + 2];
        if (op == OP_SPEED) S->speed = a; else if (op == OP_PALETTE) te_loadScenery(con, a); else if (op == OP_MUSIC) wantMusic(a);
        S->cursor++;
    }
}
/* every live enemy jumps to its leave, for the end boss's entrance */
static void flushEnemies(void)
{
    for (int i = 0; i < EN_POOL; i++) {
        enemy_t *e = &enemies[i];
        if (!e->alive) continue;
        e->seg = PATS.len[e->pat] - 1; e->pt = 0; e->segX = e->x; e->segY = e->y; e->volley = 0;
    }
    for (int i = 0; i < SPAWNER_POOL; i++) spawners[i].active = 0;
}

/* =================================================================
   ENEMIES
   ================================================================= */
static void enemyShoot(const enemy_t *e, int kind, int n, int speed)
{
    if (kind == 1) fireBullet(BK_NOTICE, e->x, e->y + 8 * ONE, 0, speed);
    else if (kind == 2) aimBullet(BK_LETTER, e->x, e->y + 8 * ONE, speed);
    else if (kind == 3) fanBullets(BK_PELLET, e->x, e->y + 8 * ONE, n, speed, 24);
}
static void updateEnemies(int frozen)
{
    const int beamX = drone->x >> 8, beamOn = S->beamOn;
    for (int i = 0; i < EN_POOL; i++) {
        enemy_t *e = &enemies[i];
        if (!e->alive) continue;
        if (e->flash > 0) e->flash--;
        if (frozen) continue;
        const te_enemy_t *T = &ENEMIES[e->type];
        /* the beam holds a capturable scheme: its clock crawls and the hold counts up */
        int held = 0;
        if (beamOn && T->capturable && wing->state == 0) {
            const int ex = e->x >> 8, ey = e->y >> 8;
            if (fx_abs(ex - beamX) <= BEAM_HW && ey > BEAM_TOP && ey < (drone->y >> 8) - 8) { held = 1; if (++e->hold >= BEAM_HOLD) { captureEnemy(e); continue; } }
        }
        if (!held && e->hold > 0) e->hold--;
        const int r = te_pathStep(e, held ? BEAM_SLOW : T->speed, e->mir, drone->x, fx_sin, fx_cos);
        if (r == 2 || --e->life <= 0) { leaveEnemy(e); continue; }
        const int flags = te_segFlags(e);
        if (T->shotKind > 0 && (flags & SFLAG_F) && (e->y >> 8) > HUD_H + 4 && (e->y >> 8) < (drone->y >> 8) - 24) {
            if (--e->fireT <= 0) { enemyShoot(e, T->shotKind, T->shotN, T->shotSpeed); e->fireT = T->shotEvery; }
        }
        if (e->volley && T->shotKind > 0) { e->volley = 0; enemyShoot(e, T->shotKind, T->shotN, T->shotSpeed); }
        /* contact */
        if (S->respawnT == 0 && nearPx(e->x, e->y, drone->x, drone->y, EN_HW + DRONE_HW - 3, EN_HH + DRONE_HH - 2)) {
            hurtDrone(T->contact >= 4 ? HK_HEAVY : (e->type == 6 ? HK_NUDGE : HK_CONTACT));
            boom(e->x, e->y); play(SFX.contact); leaveEnemy(e); continue;
        }
    }
}
static void leaveEnemy(enemy_t *e)
{
    e->alive = 0;
    if (e->group >= 0) { group_t *g = &groups[e->group]; g->alive--; g->open = 0; }
}
static void fileEnemy(enemy_t *e, int byShot)
{
    char text[POP_TEXT];
    if (--e->hp > 0) { e->flash = 4; playHit(SFX.clink); if (byShot) S->shotsHit++; return; }
    const int mult = (e->type == S->chainType) ? te_chainMult(S->chain + 1) : te_chainMult(1);
    if (e->type == S->chainType) S->chain++; else { S->chain = 1; S->chainType = e->type; }
    S->chainT = CHAIN_IDLE;
    if (S->chain > S->bestChain) S->bestChain = S->chain;
    const int bonus = (te_segFlags(e) & SFLAG_D) != 0;
    const int pts = te_scoreFor(e->type, bonus, mult);
    addScore(pts);
    boom(e->x, e->y);
    if (mult > 1) snprintf(text, sizeof text, "%s%d X%d", bonus ? "MID LOOP " : "", pts, mult);
    else snprintf(text, sizeof text, "%s%d", bonus ? "MID LOOP " : "", pts);
    pop(e->x, e->y - 10 * ONE, text, mult > 1 ? PAL.amber : PAL.white);
    if (byShot) S->shotsHit++;
    S->filed++;
    playHit(SFX.hit);
    int forced = 0;
    if (e->group >= 0) {
        group_t *g = &groups[e->group];
        g->alive--; g->filed++;
        if (g->open && g->alive == 0 && g->filed == g->total && g->total >= 2) { addScore(SQUAD_BONUS); snprintf(text, sizeof text, "SQUAD %d", SQUAD_BONUS); pop(e->x, e->y - 20 * ONE, text, PAL.mint); play(SFX.squad); forced = 1; }
    }
    dropFrom(e, forced);
    e->alive = 0;
}
static void dropFrom(const enemy_t *e, int forced)
{
    const te_enemy_t *T = &ENEMIES[e->type];
    if (T->dropChance == 0 && !forced) return;
    S->sinceDrop++;
    int go = forced || S->sinceDrop >= 14;
    if (!go && con_range(con, 256) < T->dropChance) go = 1;
    if (!go) return;
    int kind = te_dropRoll(e->type, con_range(con, 16));
    if (kind < 0) kind = con_range(con, 4);
    spawnPickup(kind, e->x, e->y);
    S->sinceDrop = 0;
}

/* =================================================================
   SHOTS
   The drone's disclosures go up; every enemy bullet comes down through one pool.
   ================================================================= */
static void fire(void)
{
    const shot_table_t t = te_shotTable(S->shotLvl);
    int free = 0;
    for (int i = 0; i < SHOT_POOL; i++) if (!shots[i].alive) free++;
    if (free < t.count) return;
    int k = 0;
    for (int i = 0; i < SHOT_POOL && k < t.count; i++) {
        shot_t *sh = &shots[i];
        if (sh->alive) continue;
        sh->alive = 1; sh->x = drone->x + t.dx[k] * ONE; sh->y = drone->y - 8 * ONE; sh->vx = t.vx[k]; sh->vy = -t.vy; k++;
    }
    if (wing->state == 2) for (int i = SHOT_POOL; i < N_SHOTS; i++) { shot_t *sh = &shots[i]; if (sh->alive) continue; sh->alive = 1; sh->x = wing->x; sh->y = drone->y - 6 * ONE; sh->vx = 0; sh->vy = -t.vy; break; }
    S->shotsFired++; play(SFX.shoot);
}
static bullet_t *fireBullet(int kind, int32_t x, int32_t y, int32_t vx, int32_t vy)
{
    for (int i = 0; i < BUL_POOL; i++) {
        bullet_t *q = &bullets[i];
        if (q->alive) continue;
        q->alive = 1; q->kind = kind; q->x = x; q->y = y; q->vx = vx; q->vy = vy; return q;
    }
    return NULL;
}
static void aimBullet(int kind, int32_t x, int32_t y, int speed)
{
    const int32_t dx = drone->x - x, dy = drone->y - y;
    const int d = mx(1, fx_dist(dx, dy) >> 8);
    fireBullet(kind, x, y, fx_div(dx >> 8, d) * speed >> 8, fx_div(dy >> 8, d) * speed >> 8);
    play(SFX.letter);
}
static void fanBullets(int kind, int32_t x, int32_t y, int n, int speed, int step)
{
    const int a0 = 64 - ((step * (n - 1)) >> 1);
    for (int k = 0; k < n; k++) { const int a = (a0 + k * step) & 255; fireBullet(kind, x, y, (speed * fx_cos(a)) >> 8, (speed * fx_sin(a)) >> 8); }
    play(SFX.pellet);
}
static int bossOpenAt(int32_t shotY)
{
    const te_boss_t *bs = &BOSSES[boss->kind];
    if (boss->allOpen) return 1;
    if ((bs->steel & 1) && boss->state != BS_OPEN) return 0;
    if (bs->steel & 2) { const int row = (shotY >> 8) - ((boss->y >> 8) - bs->hh); if (row < bs->weakY0 || row > bs->weakY1) return 0; }
    return 1;
}
static void updateShots(void)
{
    for (int k = 0; k < N_SHOTS; k++) {
        shot_t *sh = &shots[k];
        if (!sh->alive) continue;
        sh->x += sh->vx; sh->y += sh->vy;
        if (sh->y < SHOT_TOP || (sh->x >> 8) < 0 || (sh->x >> 8) > W) { sh->alive = 0; continue; }
        int hit = 0;
        for (int i = 0; i < EN_POOL && !hit; i++) {
            enemy_t *e = &enemies[i];
            if (e->alive && (e->y >> 8) > HUD_H - 4 && nearPx(sh->x, sh->y, e->x, e->y, EN_HW + 2, EN_HH + 3)) { fileEnemy(e, 1); hit = 1; }
        }
        for (int i = 0; i < BUL_POOL && !hit; i++) {
            bullet_t *q = &bullets[i];
            if (q->alive && (q->kind == BK_SHELL || q->kind == BK_SMALL) && nearPx(sh->x, sh->y, q->x, q->y, q->kind == BK_SHELL ? 7 : 4, q->kind == BK_SHELL ? 7 : 4)) { hit = 1; S->shotsHit++; splitShell(q); }
        }
        if (!hit && boss->alive && boss->state != BS_LANDING && boss->state != BS_DONE && boss->sub != 99) {
            const te_boss_t *bs = &BOSSES[boss->kind];
            if (nearPx(sh->x, sh->y, boss->x, boss->y, bs->hw, bs->hh)) {
                hit = 1;
                if (bossOpenAt(sh->y)) {
                    boss->hp--; boss->flash = 4; S->shotsHit++; playHit(SFX.heavy);
                    if (bs->lift) { boss->baseY -= bs->lift * ONE; if (boss->baseY < 40 * ONE) boss->baseY = 40 * ONE; }
                    if (boss->hp <= 0) bossFiled(bs);
                } else { playHit(SFX.clink); pop(sh->x, sh->y - 6 * ONE, "STEEL", PAL.dim); }
            }
        }
        if (hit) sh->alive = 0;
    }
}
static void updateBullets(void)
{
    for (int i = 0; i < BUL_POOL; i++) {
        bullet_t *q = &bullets[i];
        if (!q->alive) continue;
        q->x += q->vx; q->y += q->vy;
        const int px = q->x >> 8, py = q->y >> 8;
        if (q->kind == BK_SHELL || q->kind == BK_SMALL) { if (px < 4 || px > W - 4) q->vx = -q->vx; }
        if (py > H + 8 || py < HUD_H - 12 || px < -12 || px > W + 12) { q->alive = 0; continue; }
        if (S->respawnT == 0 && nearPx(q->x, q->y, drone->x, drone->y, DRONE_HW, DRONE_HH + 2)) { q->alive = 0; hurtDrone(HK_BULLET); continue; }
        if (wing->state == 2 && nearPx(q->x, q->y, wing->x, drone->y, 6, 6)) { q->alive = 0; loseWing(); }
    }
}
static void splitShell(bullet_t *q)
{
    boom(q->x, q->y); playHit(SFX.hit);
    if (q->kind == BK_SHELL) {
        q->kind = BK_SMALL; q->vx = -SMALL_VX; q->vy = SMALL_VY;
        fireBullet(BK_SMALL, q->x, q->y, SMALL_VX, SMALL_VY);
        addScore(20); pop(q->x, q->y - 8 * ONE, "SPLIT", PAL.dim);
    } else { q->alive = 0; addScore(40); }
}
static void clearBullets(void) { for (int i = 0; i < BUL_POOL; i++) bullets[i].alive = 0; }

/* =================================================================
   PICKUPS
   ================================================================= */
static void spawnPickup(int kind, int32_t x, int32_t y)
{
    for (int i = 0; i < PICK_POOL; i++) {
        pickup_t *p = &pickups[i];
        if (p->alive) continue;
        p->alive = 1; p->kind = kind; p->x = x; p->y = y; p->t = 0; return;
    }
}
static void collect(const pickup_t *p)
{
    char text[POP_TEXT];
    S->pickups++;
    if (p->kind == PK_SHOT) { if (S->shotLvl < 2) { S->shotLvl++; pop(p->x, p->y - 10 * ONE, "SHOT UP", FX.pickS); play(SFX.levelUp); } else { addScore(MAX_LEVEL_BONUS); snprintf(text, sizeof text, "%d", MAX_LEVEL_BONUS); pop(p->x, p->y - 10 * ONE, text, FX.pickS); play(SFX.pickup); } }
    else if (p->kind == PK_SPEED) { if (S->speedLvl < 2) { S->speedLvl++; pop(p->x, p->y - 10 * ONE, "SPEED UP", FX.pickV); play(SFX.levelUp); } else { addScore(MAX_LEVEL_BONUS); snprintf(text, sizeof text, "%d", MAX_LEVEL_BONUS); pop(p->x, p->y - 10 * ONE, text, FX.pickV); play(SFX.pickup); } }
    else if (p->kind == PK_SHIELD) { S->shieldHits = SHIELD_HITS; S->shieldT = SHIELD_TICKS; pop(p->x, p->y - 10 * ONE, "REASONABLE EXCUSE", FX.pickE); play(SFX.shieldUp); }
    else { S->hp = mn(HP_MAX, S->hp + HEAL); pop(p->x, p->y - 10 * ONE, "HEALTH", FX.pickH); play(SFX.pickup); }
}
static void updatePickups(void)
{
    for (int i = 0; i < PICK_POOL; i++) {
        pickup_t *p = &pickups[i];
        if (!p->alive) continue;
        p->t++; p->y += PICK_VY;
        if ((p->y >> 8) > H + 8 || p->t > PICK_LIFE) { p->alive = 0; continue; }
        if (S->respawnT == 0 && nearPx(p->x, p->y, drone->x, drone->y, DRONE_HW + 6, DRONE_HH + 7)) { p->alive = 0; collect(p); }
    }
}

/* =================================================================
   PLAYER
   ================================================================= */
static void hurtDrone(int kind)
{
    if (S->invuln > 0 || S->respawnT > 0) return;
    if (S->god) { pop(drone->x, drone->y - 14 * ONE, "GOD", PAL.mint); return; }
    S->chain = 0; S->chainType = -1;
    if (S->shieldHits > 0) { S->shieldHits--; if (S->shieldHits == 0) { S->shieldT = 0; } pop(drone->x, drone->y - 14 * ONE, "EXCUSED", FX.pickE); play(SFX.shieldHit); S->invuln = INVULN_HIT; return; }
    if (wing->state == 2) { loseWing(); S->invuln = INVULN_HIT; return; }
    S->hp -= te_damageFor(kind); S->clean = 0; S->invuln = INVULN_HIT;
    play(SFX.hurt);
    if (S->hp <= 0) { S->hp = 0; loseClient(); }
}
static void loseWing(void) { boom(wing->x, drone->y); wing->state = 0; pop(wing->x, drone->y - 12 * ONE, "WINGMAN LOST", PAL.dim); play(SFX.hurt); }
static void loseClient(void)
{
    S->clients--; S->lost++;
    boom(drone->x, drone->y); boom(drone->x - 8 * ONE, drone->y + 4 * ONE); boom(drone->x + 8 * ONE, drone->y - 4 * ONE);
    clearBullets();
    wing->state = 0; S->beamOn = 0; S->beamT = 0; S->shieldHits = 0; S->shieldT = 0; snd_silence(2);
    S->shotLvl = mx(0, S->shotLvl - 1);
    pop(drone->x, drone->y - 14 * ONE, "CLIENT LOST", PAL.red);
    if (S->clients <= 0) { S->mode = MODE_LOST; S->hold = LOST_HOLD; saveRun(); play(SFX.lost); return; }
    S->respawnT = RESPAWN_TICKS;
}
static void respawn(void)
{
    drone->x = DRONE_HOME_X; drone->y = DRONE_HOME_Y; S->hp = HP_MAX; S->invuln = INVULN_SPAWN; S->freezeStock = FREEZE_STOCK;
}
static void updatePlayer(void)
{
    const uint16_t held = con->held;
    if (S->respawnT > 0) { if (--S->respawnT == 0) respawn(); return; }
    const int sp = te_speedFor(S->speedLvl);
    drone->bank = 0;
    if (held & BTN_BIT(BTN_LEFT)) { drone->x -= sp; drone->bank = -1; }
    if (held & BTN_BIT(BTN_RIGHT)) { drone->x += sp; drone->bank = 1; }
    if (held & BTN_BIT(BTN_UP)) drone->y -= sp;
    if (held & BTN_BIT(BTN_DOWN)) drone->y += sp;
    drone->x = fx_clamp(drone->x, DRONE_MIN_X, DRONE_MAX_X);
    drone->y = fx_clamp(drone->y, DRONE_MIN_Y, DRONE_MAX_Y);
    if (S->fireT > 0) S->fireT--;
    if (con_take(con, BTN_A)) { S->autofire = !S->autofire; pop(drone->x, drone->y - 14 * ONE, S->autofire ? "AUTOFIRE ON" : "AUTOFIRE OFF", PAL.mint); play(SFX.confirm); }
    if ((S->autofire || (held & BTN_BIT(BTN_A))) && S->fireT == 0) { fire(); S->fireT = FIRE_EVERY; }
    if (con_take(con, BTN_C) && S->freezeStock > 0 && S->freezeT == 0) { S->freezeT = FREEZE_TICKS; S->freezeStock--; S->freezesUsed++; play(SFX.freeze); pop(160 * ONE, 100 * ONE, "TIME TO PAY", FX.freeze); }
    if (S->invuln > 0) S->invuln--;
    if (S->shieldT > 0 && --S->shieldT == 0) { S->shieldHits = 0; pop(drone->x, drone->y - 14 * ONE, "EXCUSE EXPIRED", PAL.dim); }
    if (S->chainT > 0 && --S->chainT == 0) { S->chain = 0; S->chainType = -1; }
}

/* =================================================================
   BEAM
   ================================================================= */
static void updateBeam(void)
{
    const int want = (con->held & BTN_BIT(BTN_B)) && S->beamCd == 0 && S->beamT < BEAM_MAX && wing->state == 0 && S->respawnT == 0;
    if (want) {
        S->beamOn = 1; S->beamT++;
        snd_engine(2, 200 + ((S->tick & 15) << 2), 55, 0);
        if (S->beamT >= BEAM_MAX) { S->beamOn = 0; S->beamCd = BEAM_CD; S->beamT = 0; }
    } else {
        if (S->beamOn) { S->beamCd = BEAM_CD; S->beamT = 0; }
        S->beamOn = 0;
        snd_silence(2);
    }
    if (S->beamCd > 0 && !S->beamOn) S->beamCd--;
}
static void captureEnemy(enemy_t *e)
{
    wing->state = 1; wing->x = e->x; wing->y = e->y; wing->type = e->type;
    leaveEnemy(e);
    S->captures++;
    pop(wing->x, wing->y - 10 * ONE, "DISCLOSED", PAL.mint); play(SFX.capture);
    S->beamOn = 0; S->beamCd = BEAM_CD; S->beamT = 0; snd_silence(2);
}
static void updateWing(void)
{
    if (wing->state != 1) { if (wing->state == 2) { wing->x = drone->x + WING_DX; wing->y = drone->y; } return; }
    const int32_t tx = drone->x + WING_DX, ty = drone->y;
    const int32_t dx = tx - wing->x, dy = ty - wing->y;
    if (fx_abs(dx) < WING_GLIDE && fx_abs(dy) < WING_GLIDE) { wing->x = tx; wing->y = ty; wing->state = 2; pop(tx, ty - 12 * ONE, "WINGMAN", PAL.mint); return; }
    wing->x += dx > 0 ? mn(dx, WING_GLIDE) : mx(dx, -WING_GLIDE);
    wing->y += dy > 0 ? mn(dy, WING_GLIDE) : mx(dy, -WING_GLIDE);
}

/* =================================================================
   BOSSES
   One record, one machine. move picks the flight; steel says when hits count.
   ================================================================= */
static void startBoss(int kind, int phase)
{
    const te_boss_t *bs = &BOSSES[kind];
    boss->kind = kind; boss->alive = 1; boss->hp = bs->hp; boss->hpMax = bs->hp; boss->state = BS_SWEEP; boss->sub = 0; boss->t = 0; boss->dir = 1;
    boss->x = 160 * ONE; boss->baseY = bs->y * ONE; boss->y = boss->baseY; boss->timer = bs->openEvery; boss->spawnT = bs->spawnEvery; boss->fireT = bs->fireEvery; boss->shellT = bs->shellEvery;
    boss->flash = 0; boss->ang = 0; boss->bobDa = bs->bobPeriod > 0 ? fx_div(256, bs->bobPeriod) : 0; boss->lane = 160; boss->sinkT = 0; boss->allOpen = 0; boss->fired = 0;
    if (bs->move == 2) { boss->state = BS_SPECIAL; boss->sub = 0; boss->x = -30 * ONE; boss->y = bs->lowY * ONE; boss->dir = 1; }
    if (bs->move == 3) { boss->state = BS_SPECIAL; boss->sub = 0; boss->lane = bs->sweepMin + con_range(con, 5) * ((bs->sweepMax - bs->sweepMin) >> 2); boss->x = boss->lane * ONE; boss->y = bs->lowY * ONE; }
    S->bossPhase = phase; S->bossArriveT = S->tick; S->warnT = WARN_TICKS;
    play(SFX.warn);
    wantMusic(MS_BOSS);
}
static void bossFiled(const te_boss_t *bs)
{
    char text[POP_TEXT];
    for (int i = 0; i < 3; i++) boom(boss->x + (i - 1) * 14 * ONE, boss->y + (i & 1) * 6 * ONE);
    clearBullets();
    for (int i = 0; i < EN_POOL; i++) if (enemies[i].alive) leaveEnemy(&enemies[i]);
    if (bs->phase2 >= 0) {
        addScore(bs->phase2Bonus); snprintf(text, sizeof text, "LIQUIDATED %d", (int)bs->phase2Bonus); pop(boss->x, boss->y - 20 * ONE, text, PAL.amber); play(SFX.liquidated);
        boss->sub = 99; boss->t = 0; boss->state = BS_SPECIAL;   /* the flicker before it re-forms */
        return;
    }
    boss->state = BS_LANDING; boss->t = 0;
    const int quick = (S->tick - S->bossArriveT) <= QUICK_TICKS;
    addScore(bs->points); snprintf(text, sizeof text, "FILED %d", (int)bs->points); pop(boss->x, boss->y - 20 * ONE, text, PAL.mint); play(SFX.filed);
    if (quick && bs->points > 0) { addScore(QUICK_BONUS); snprintf(text, sizeof text, "QUICK SERVE %d", QUICK_BONUS); pop(boss->x, boss->y - 32 * ONE, text, PAL.amber); }
}
static void reform(void)
{
    const te_boss_t *bs = &BOSSES[boss->kind], *next = &BOSSES[bs->phase2];
    const int32_t x = boss->x, y = boss->y;
    startBoss(bs->phase2, S->bossPhase);
    boss->x = x; boss->y = y; boss->baseY = next->y * ONE;
    pop(boss->x, boss->y - 20 * ONE, "RISES AGAIN", PAL.red);
}
static void bossFire(const te_boss_t *bs)
{
    if (bs->fireKind == 1) fireBullet(BK_NOTICE, boss->x, boss->y + bs->hh * ONE, 0, bs->fireSpeed);
    else if (bs->fireKind == 2) { for (int k = 0; k < bs->fireN; k++) aimBullet(BK_LETTER, boss->x + (k * 2 - bs->fireN + 1) * 8 * ONE, boss->y + bs->hh * ONE, bs->fireSpeed); }
    else if (bs->fireKind == 3) fanBullets(BK_PELLET, boss->x, boss->y + bs->hh * ONE, bs->fireN, bs->fireSpeed, bs->fireN > 4 ? 16 : 24);
}
static void sweepX(const te_boss_t *bs, int speed)
{
    boss->x += speed * boss->dir;
    if ((boss->x >> 8) > bs->sweepMax) boss->dir = -1; else if ((boss->x >> 8) < bs->sweepMin) boss->dir = 1;
}
static void updateBoss(void)
{
    if (!boss->alive) return;
    const te_boss_t *bs = &BOSSES[boss->kind];
    boss->t++;
    if (boss->flash > 0) boss->flash--;
    if (boss->state == BS_LANDING) {
        boss->y += BOSS_LAND_VY;
        if ((boss->y >> 8) >= bs->landY) { boss->state = BS_DONE; boss->t = 0; }
        return;
    }
    if (boss->state == BS_DONE) {
        if (boss->t > BOSS_CLEAR_T && S->bossPhase == 1) { boss->alive = 0; S->bossPhase = 0; wantMusic(S->stage + 1); }
        return;
    }
    if (boss->sub == 99) { if (boss->t >= BOSS_FLICKER) reform(); return; }
    const int openCycle = bs->openEvery > 0;
    /* flight */
    if (bs->move == 0 || bs->move == 1) {
        if (boss->state == BS_SWEEP) {
            sweepX(bs, bs->speed);
            if (openCycle && --boss->timer <= 0) { boss->state = BS_OPEN; boss->timer = bs->openFor; pop(boss->x, boss->y - 18 * ONE, bs->shells ? "BANKING" : "HOVERING", PAL.amber); }
        } else if (boss->state == BS_OPEN) {
            if (bs->shells) sweepX(bs, bs->speed >> 1);
            if (--boss->timer <= 0) { boss->state = BS_SWEEP; boss->timer = bs->openEvery; }
        }
        if (bs->move == 1) { boss->ang += boss->bobDa; boss->y = boss->baseY + bs->bobAmp * fx_sin((boss->ang >> 8) & 255); }
        else boss->y = boss->baseY;
        if (bs->lift && boss->baseY < bs->y * ONE && ++boss->sinkT >= LIFT_SINK_EVERY) { boss->sinkT = 0; boss->baseY += ONE; }
    } else if (bs->move == 2) {
        /* seaplane: strafe low, climb, hover open, descend, strafe back */
        if (boss->state == BS_SPECIAL) {
            if (boss->sub == 0) { boss->x += bs->speed * boss->dir; if ((boss->dir > 0 && (boss->x >> 8) > bs->sweepMax) || (boss->dir < 0 && (boss->x >> 8) < bs->sweepMin)) { boss->sub = 1; boss->t = 0; boss->x = fx_clamp(boss->x, 40 * ONE, 280 * ONE); } }
            else if (boss->sub == 1) { boss->y -= fx_div((bs->lowY - bs->y) * ONE, 30) >> 8; if (boss->t >= 30) { boss->y = bs->y * ONE; boss->state = BS_OPEN; boss->timer = bs->openFor; pop(boss->x, boss->y - 16 * ONE, "HOVERING", PAL.amber); } }
            else { boss->y += fx_div((bs->lowY - bs->y) * ONE, 30) >> 8; if (boss->t >= 30) { boss->y = bs->lowY * ONE; boss->sub = 0; boss->dir = -boss->dir; boss->x = boss->dir > 0 ? bs->sweepMin * ONE : bs->sweepMax * ONE; } }
        } else if (boss->state == BS_OPEN) {
            if (--boss->timer <= 0) { boss->state = BS_SPECIAL; boss->sub = 2; boss->t = 0; }
        }
    } else if (bs->move == 3) {
        /* rocket: rise, hang, fall, wait */
        boss->allOpen = 0;
        if (boss->state == BS_SPECIAL) {
            if (boss->sub == 0) { boss->y -= fx_div((bs->lowY - bs->y) * ONE, 48) >> 8; if (boss->t >= 48) { boss->y = bs->y * ONE; boss->state = BS_OPEN; boss->timer = bs->openFor; } }
            else if (boss->sub == 1) { boss->allOpen = 1; boss->y += bs->speed; if ((boss->y >> 8) > H + 20) { boss->sub = 2; boss->t = 0; } }
            else if (boss->t >= bs->openEvery) { boss->sub = 0; boss->t = 0; boss->lane = bs->sweepMin + con_range(con, 5) * ((bs->sweepMax - bs->sweepMin) >> 2); boss->x = boss->lane * ONE; boss->y = bs->lowY * ONE; play(SFX.dive); }
        } else if (boss->state == BS_OPEN) {
            const int32_t dx = drone->x - boss->x; boss->x += dx > 128 ? 128 : (dx < -128 ? -128 : dx);
            boss->x = fx_clamp(boss->x, bs->sweepMin * ONE, bs->sweepMax * ONE);
            if (--boss->timer <= 0) { boss->state = BS_SPECIAL; boss->sub = 1; boss->t = 0; }
        }
    } else if (bs->move == 4) {
        /* phoenix: sweep, swoop to lowY and back, fire at the bottom */
        if (boss->state == BS_SWEEP) {
            sweepX(bs, bs->speed); boss->y = boss->baseY;
            if (--boss->timer <= 0) { boss->state = BS_OPEN; boss->timer = bs->openFor; boss->ang = 0; boss->fired = 0; boss->bobDa = fx_div(128, bs->openFor); pop(boss->x, boss->y - 18 * ONE, "SWOOPING", PAL.amber); }
        } else if (boss->state == BS_OPEN) {
            sweepX(bs, bs->speed >> 1);
            boss->ang += boss->bobDa;
            const int a = (boss->ang >> 8) & 255;
            boss->y = boss->baseY + (((bs->lowY - bs->y) * fx_sin(a > 128 ? 128 : a)));
            if (a >= 64 && !boss->fired) { boss->fired = 1; bossFire(bs); }
            if (--boss->timer <= 0) { boss->state = BS_SWEEP; boss->timer = bs->openEvery; boss->y = boss->baseY; }
        }
    }
    /* attacks */
    const int open = boss->state == BS_OPEN;
    if (bs->fireEvery > 0 && (!bs->fireOpen || open) && boss->state != BS_SPECIAL) { if (--boss->fireT <= 0) { bossFire(bs); boss->fireT = bs->fireEvery; } }
    if (bs->spawnEvery > 0 && --boss->spawnT <= 0) {
        for (int k = 0; k < bs->spawnCount; k++) spawnEnemy(bs->spawnType, bs->spawnPat, (boss->x >> 8) + (k * 2 - bs->spawnCount + 1) * 12, 0, 0, -1);
        for (int i = 0; i < EN_POOL; i++) if (enemies[i].alive && enemies[i].group < 0 && enemies[i].pt == 0 && enemies[i].seg == 0) { enemies[i].y = boss->y + bs->hh * ONE; enemies[i].segY = enemies[i].y; }
        boss->spawnT = bs->spawnEvery; play(SFX.dive);
    }
    if (bs->shells && --boss->shellT <= 0) { fireBullet(BK_SHELL, boss->x, boss->y + 8 * ONE, boss->x > drone->x ? -SHELL_VX : SHELL_VX, SHELL_VY); boss->shellT = bs->shellEvery; play(SFX.dive); }
    /* contact */
    if (S->respawnT == 0 && boss->sub != 99 && nearPx(boss->x, boss->y, drone->x, drone->y, bs->hw + DRONE_HW - 4, bs->hh + DRONE_HH - 3)) hurtDrone(HK_HEAVY);
}

/* =================================================================
   STAGES AND SCREENS
   ================================================================= */
static void clearField(void)
{
    for (int i = 0; i < EN_POOL; i++) enemies[i].alive = 0;
    for (int i = 0; i < SPAWNER_POOL; i++) spawners[i].active = 0;
    for (int i = 0; i < GROUP_POOL; i++) groups[i].open = 0;
    clearBullets();
    for (int i = 0; i < N_SHOTS; i++) shots[i].alive = 0;
    for (int i = 0; i < PICK_POOL; i++) pickups[i].alive = 0;
    for (int i = 0; i < BOOM_POOL; i++) booms[i].alive = 0;
    for (int i = 0; i < POP_POOL; i++) pops[i].alive = 0;
    boss->alive = 0; S->bossPhase = 0; S->beamOn = 0; S->beamT = 0; S->beamCd = 0; S->freezeT = 0; S->textT = 0; S->warnT = 0; snd_silence(2);
}
static void startStage(int n, int fromPx)
{
    S->stage = n; te_world.stage = &STAGES[n];
    const te_stage_t *stage = te_world.stage;
    clearField();
    S->theme = stage->theme; te_loadScenery(con, stage->scenery);
    S->speed = stage->baseSpeed; S->dist24 = fromPx << 8; S->dist = fromPx; S->checkpoint = fromPx; S->clean = 1;
    seekScript(fromPx);
    te_bgInit(con, fromPx);
    drone->x = DRONE_HOME_X; drone->y = DRONE_HOME_Y; S->respawnT = 0; S->invuln = INVULN_SPAWN; wing->state = 0;
    S->mode = MODE_PLAY;
}
static void startGame(int fromStage)
{
    S->score = 0; S->chain = 0; S->chainType = -1; S->chainT = 0; S->bestChain = 0; S->clients = CLIENTS; S->lost = 0; S->appeals = 0;
    S->hp = HP_MAX; S->shotLvl = 0; S->speedLvl = 0; S->shieldHits = 0; S->shieldT = 0; S->nextExtend = EXTEND_FIRST; S->sinceDrop = 0;
    S->freezeStock = FREEZE_STOCK; S->shotsFired = 0; S->shotsHit = 0; S->freezesUsed = 0; S->captures = 0; S->pickups = 0; S->filed = 0; S->paused = 0;
    con_seed(con, S->seedArg ? (uint32_t)S->seedArg : 0x1E5A7Au);
    startStage(fromStage, 0);
}
static int stageDone(void) { return S->bossPhase == 2 && boss->alive && boss->state == BS_DONE && boss->t > BOSS_CLEAR_T; }
static void finishStage(void)
{
    S->hold = CLEAR_HOLD; S->cleanBonus = 0;
    if (S->clean) { S->cleanBonus = CLEAN_BONUS * (S->stage + 1); addScore(S->cleanBonus); }
    if (S->stage + 1 >= PAPER_STORM_STAGE_COUNT) { S->mode = MODE_WON; S->hold = 0; saveRun(); play(SFX.won); return; }
    S->mode = MODE_CLEAR; play(SFX.clear);
}
static void appeal(void)
{
    S->appeals++; S->clients = CLIENTS; S->hp = HP_MAX; S->shotLvl = 0; S->shieldHits = 0; S->shieldT = 0; S->freezeStock = FREEZE_STOCK; S->chain = 0; S->chainType = -1;
    startStage(S->stage, S->checkpoint);
    play(SFX.confirm);
}
static void startPressed(void)
{
    if (S->mode == MODE_TITLE) { startGame(0); play(SFX.confirm); return; }
    if (S->mode == MODE_CLEAR) { S->hold = 0; return; }
    if (S->mode == MODE_LOST) { if (S->hold <= 0) { if (S->appeals < APPEALS) appeal(); else { S->mode = MODE_TITLE; S->idle = 0; } } return; }
    if (S->mode == MODE_WON) { S->mode = MODE_TITLE; S->idle = 0; return; }
    S->paused = !S->paused;
    if (S->paused) snd_music_pause(); else snd_music_resume();
}

/* =================================================================
   UPDATE
   ================================================================= */
static void decayFx(void)
{
    for (int i = 0; i < BOOM_POOL; i++) if (booms[i].alive && --booms[i].t <= 0) booms[i].alive = 0;
    for (int i = 0; i < POP_POOL; i++) if (pops[i].alive) { pops[i].y -= 96; if (--pops[i].t <= 0) pops[i].alive = 0; }
    if (S->textT > 0) S->textT--;
    if (S->warnT > 0) S->warnT--;
}
static void updatePlay(void)
{
    const int frozen = S->freezeT > 0;
    if (frozen) S->freezeT--;
    updatePlayer();
    updateBeam();
    updateWing();
    updateShots();
    updatePickups();
    if (!frozen) {
        te_updateScroll(con);
        updateScript();
        updateEnemies(0);
        updateBoss();
        updateBullets();
    } else updateEnemies(1);
    decayFx();
    if ((S->mode == MODE_PLAY || S->mode == MODE_BOSS) && stageDone()) finishStage();
}
void te_update(con_t *c)
{
    con = c;
    S->tick++;
    if (con_take(con, BTN_START)) startPressed();
    if (S->paused) return;
    if (S->mode == MODE_TITLE) {
        S->idle++;
        if (con_take(con, BTN_A)) startPressed();
        if ((S->tick & 1) == 0) te_bgScroll(con, 1);
        wantMusic(MS_TITLE);
    } else if (S->mode == MODE_PLAY || S->mode == MODE_BOSS) updatePlay();
    else if (S->mode == MODE_CLEAR) {
        decayFx();
        if (--S->hold <= 0) startStage(S->stage + 1, 0);
    } else if (S->mode == MODE_LOST) { if (S->hold > 0) { S->hold--; } decayFx(); wantMusic(-1); }
    else if (S->mode == MODE_WON) { decayFx(); wantMusic(-1); }
    if (!S->beamOn) snd_silence(2);
}

/* =================================================================
   STEP
   create()'s statements in game.js's order: the palette, the hit flash,
   fresh state, the save's mark, the scroll ring, the dev arguments, the
   title's city, and under ?dev a start straight into a quarter.
   ================================================================= */
/* game.js's argInt returns undefined for an argument that is absent or not
   all digits; here that is a 0 return, with the number in *n otherwise */
static int argInt(const char *name, int32_t *n)
{
    const char *v = con_arg(name);
    if (!v || !*v) return 0;
    uint32_t acc = 0;
    for (int i = 0; v[i]; i++) { const int d = v[i] - 48; if (d < 0 || d > 9) return 0; acc = acc * 10u + (uint32_t)d; }
    *n = (int32_t)acc;
    return 1;
}
void te_init(con_t *c)
{
    con = c;
    te_palDone = 0;
    te_loadPalette(con);
    /* one remap for the hit flash: every index but zero goes white */
    te_world.FLASH[0] = 0;
    for (int i = 1; i < 256; i++) te_world.FLASH[i] = PAL.white;

    memset(S, 0, sizeof *S);
    S->mode = MODE_TITLE; S->chainType = -1; S->clients = CLIENTS; S->hp = HP_MAX; S->freezeStock = FREEZE_STOCK; S->autofire = 1;
    S->speed = 224; S->clean = 1; S->nextExtend = EXTEND_FIRST; S->textIdx = -1; S->hitT = -1; S->musicSlot = -1;
    drone->x = DRONE_HOME_X; drone->y = DRONE_HOME_Y; drone->bank = 0;
    memset(wing, 0, sizeof *wing);
    memset(shots, 0, sizeof te_world.shots);
    memset(bullets, 0, sizeof te_world.bullets);
    memset(enemies, 0, sizeof te_world.enemies);
    for (int i = 0; i < EN_POOL; i++) { enemies[i].mir = 1; enemies[i].hp = 1; enemies[i].group = -1; }
    memset(pickups, 0, sizeof te_world.pickups);
    memset(booms, 0, sizeof te_world.booms);
    memset(pops, 0, sizeof te_world.pops);
    memset(spawners, 0, sizeof te_world.spawners);
    for (int i = 0; i < SPAWNER_POOL; i++) spawners[i].group = -1;
    memset(groups, 0, sizeof te_world.groups);
    te_world.groupNext = 0;
    memset(boss, 0, sizeof *boss);
    boss->kind = -1; boss->state = BS_SWEEP; boss->dir = 1;
    te_world.stage = &STAGES[0];

    /* SAVE: con.save.read() is the blob the shell loaded into c->save */
    te_world.SAVE = con->save;
    uint8_t *const SAVE = te_world.SAVE;
    if (SAVE[SV_MARK] != SAVE_MARK) { for (int i = 0; i < 16; i++) SAVE[i] = 0; SAVE[SV_MARK] = SAVE_MARK; }

    te_bgCreate(con);

    int32_t n = 0;
    S->seedArg = (con_dev() && argInt("seed", &n)) ? n : 0;
    /* the title shows stage 1's city drifting past */
    S->theme = STAGES[0].theme; te_loadScenery(con, STAGES[0].scenery); te_bgInit(con, 0);
    if (con_dev()) {
        const char *god = con_arg("god");
        S->god = god != NULL && strcmp(god, "1") == 0;
        const char *start = con_arg("start");
        if (start != NULL && strcmp(start, "stage") == 0) { n = 0; const int has = argInt("stage", &n); startGame(has && n >= 1 && n <= PAPER_STORM_STAGE_COUNT ? n - 1 : 0); }
    }
}
/* the replay's digest: the 32 slots game.js's stateDigest packs, in its order */
int te_digest(con_t *c, int32_t *out)
{
    (void)c;
    uint32_t mask = 0, sm = 0, pm = 0;
    int live = 0, sp = 0;
    for (int i = 0; i < EN_POOL; i++) if (enemies[i].alive) mask |= 1u << i;
    for (int i = 0; i < BUL_POOL; i++) if (bullets[i].alive) live++;
    for (int i = 0; i < N_SHOTS; i++) if (shots[i].alive) sm |= 1u << i;
    for (int i = 0; i < PICK_POOL; i++) if (pickups[i].alive) pm |= 1u << i;
    for (int i = 0; i < SPAWNER_POOL; i++) if (spawners[i].active) sp++;
    out[0] = drone->x; out[1] = drone->y; out[2] = wing->state; out[3] = wing->x; out[4] = S->score; out[5] = S->chain;
    out[6] = S->stage; out[7] = S->clients; out[8] = S->hp; out[9] = S->mode; out[10] = S->dist24; out[11] = S->bgPix; out[12] = S->cursor;
    out[13] = (int32_t)mask; out[14] = boss->alive ? boss->x : 0; out[15] = boss->alive ? boss->hp : 0; out[16] = boss->alive ? boss->state : -1;
    out[17] = live; out[18] = (int32_t)sm; out[19] = (int32_t)pm; out[20] = S->freezeT; out[21] = S->beamT; out[22] = S->invuln; out[23] = S->shotLvl;
    out[24] = S->speedLvl; out[25] = S->shieldT; out[26] = S->freezeStock; out[27] = S->bossPhase; out[28] = S->checkpoint; out[29] = S->appeals;
    out[30] = sp; out[31] = S->respawnT;
    return 32;
}
