/* Paper Storm in C: DRAW. Reads the state and never writes it, as the
   emulator's replay checks of game.js. Strings that game.js builds with + are
   built here with cat (a word and a number) once a frame, and with snprintf
   only on the cards that sit between quarters. */
#include <stdio.h>
#include "te.h"

static con_t *con;                      /* set by te_draw */
static const s_t *const S = &te_world.S;
static const drone_t *const drone = &te_world.drone;
static const wing_t *const wing = &te_world.wing;
static const shot_t *const shots = te_world.shots;
static const bullet_t *const bullets = te_world.bullets;
static const enemy_t *const enemies = te_world.enemies;
static const pickup_t *const pickups = te_world.pickups;
static const boom_t *const booms = te_world.booms;
static const pop_t *const pops = te_world.pops;
static const spawner_t *const spawners = te_world.spawners;
static const boss_t *const boss = &te_world.boss;
static const uint8_t *const FLASH = te_world.FLASH;

/* a + n, the + that game.js writes; out holds 32 */
static const char *cat(char *out, const char *a, int n)
{
    const size_t k = strlen(a);
    memcpy(out, a, k);
    pad(out + k, n, 0);
    return out;
}

/* =================================================================
   DRAW
   ================================================================= */
static void drawBack(void)
{
    const int row0 = S->topSlot * BAND_H + S->bgRow;
    const int first = mn(PLAY_H, BG_H - row0);
    con_layer(con, &te_world.BG, 0, row0, 0, HUD_H, W, first);
    if (first < PLAY_H) con_layer(con, &te_world.BG, 0, 0, 0, HUD_H + first, W, PLAY_H - first);
    /* weather in the foreground: blossom, leaves, snow */
    if (S->theme == 1) return;
    const int n = S->theme == 3 ? 16 : 6, col = S->theme == 0 ? SC.special2 : (S->theme == 2 ? SC.accent0 : SC.snow);
    for (int i = 0; i < n; i++) {
        const int x = (i * 53 + ((S->tick * ((i & 3) + 1)) >> 2) + ((fx_sin((S->tick + i * 40) & 255) * 6) >> 8)) % W;
        const int y = HUD_H + ((i * 29 + S->bgPix + (S->tick >> 1)) % PLAY_H);
        con_pixel(con, x < 0 ? x + W : x, y, col);
    }
}
static void drawEnemies(void)
{
    for (int i = 0; i < EN_POOL; i++) {
        const enemy_t *e = &enemies[i];
        if (!e->alive) continue;
        const uint8_t *remap = e->flash > 0 ? FLASH : (e->hold > 0 && (S->tick & 2) ? FLASH : NULL);
        con_blit(con, currentSprite(e), e->x >> 8, e->y >> 8, e->mir < 0, remap);
        if (e->hold > 0) { const int w = (e->hold * 16) >> 5; con_rect(con, (e->x >> 8) - 8, (e->y >> 8) - 12, 16, 2, PAL.greyD); con_rect(con, (e->x >> 8) - 8, (e->y >> 8) - 12, w > 16 ? 16 : w, 2, PAL.mint); }
    }
}
static void drawBoss(void)
{
    if (!boss->alive) return;
    const te_boss_t *bs = &BOSSES[boss->kind];
    const int open = boss->state == BS_OPEN;
    const con_sprite_t *frames = bs->frames;
    const con_sprite_t *spr = &frames[open ? ((S->tick >> 1) & 1) : ((S->tick >> 2) & 1)];
    if (boss->sub == 99 && (S->tick & 2)) return;
    con_blit(con, spr, boss->x >> 8, boss->y >> 8, bs->shells && boss->dir < 0, boss->flash > 0 ? FLASH : (boss->sub == 99 ? FLASH : NULL));
    if (boss->state != BS_DONE && boss->state != BS_LANDING && boss->sub != 99) {
        const int bx = (boss->x >> 8) - 20, by = (boss->y >> 8) - bs->hh - 6;
        con_rect(con, bx - 1, by - 1, 42, 5, PAL.ink);
        con_rect(con, bx, by, boss->hp > 0 ? fx_div(boss->hp * 40, boss->hpMax) >> 8 : 0, 3, (boss->allOpen || (!(bs->steel & 1) || open)) ? PAL.amber : PAL.greyM);
    }
}
static void drawShots(void)
{
    for (int k = 0; k < SHOT_POOL + WING_SHOTS; k++) if (shots[k].alive) con_blit(con, &SPR.shot[0], shots[k].x >> 8, shots[k].y >> 8, 0, NULL);
    for (int i = 0; i < BUL_POOL; i++) {
        const bullet_t *q = &bullets[i];
        if (!q->alive) continue;
        if (q->kind == BK_NOTICE) con_blit(con, &SPR.notice[0], q->x >> 8, q->y >> 8, 0, NULL);
        else if (q->kind == BK_LETTER) con_blit(con, &SPR.letter[0], q->x >> 8, q->y >> 8, 0, NULL);
        else if (q->kind == BK_PELLET) con_blit(con, &SPR.pellet[0], q->x >> 8, q->y >> 8, 0, NULL);
        else if (q->kind == BK_SHELL) con_blit(con, &EV_SPR[0][(S->tick >> 3) & 1], q->x >> 8, q->y >> 8, 0, NULL);
        else con_blit(con, &SPR.smallShell[0], q->x >> 8, q->y >> 8, 0, NULL);
    }
}
static void drawPickups(void)
{
    for (int i = 0; i < PICK_POOL; i++) {
        const pickup_t *p = &pickups[i];
        if (!p->alive) continue;
        const int wob = (8 * fx_sin((p->t << 1) & 255)) >> 8;
        if (p->t > PICK_LIFE - 120 && (S->tick & 2)) continue;
        con_blit(con, &SPR.pickup[p->kind], (p->x >> 8) + wob, p->y >> 8, 0, NULL);
    }
}
static void drawBeam(void)
{
    if (!S->beamOn) return;
    const int x = drone->x >> 8, top = BEAM_TOP, bot = (drone->y >> 8) - 8;
    const int wob = (S->tick & 2) ? 1 : 0;
    con_rect(con, x - BEAM_HW - wob, top, (BEAM_HW << 1) + 1 + (wob << 1), bot - top, FX.beamLo);
    con_rect(con, x - 2, top, 5, bot - top, FX.beam);
    if (S->tick & 1) con_vline(con, x, top, bot - top, FX.beamCore);
}
static void drawDrone(void)
{
    if (S->mode == MODE_LOST && S->clients <= 0) return;
    if (S->respawnT > 0) return;
    if (S->invuln > 0 && (S->tick & 2)) return;
    const int fr = drone->bank == 0 ? ((S->tick >> 2) & 1) : 2 + ((S->tick >> 2) & 1);
    if (S->shieldHits > 0 && !(S->shieldT < 120 && (S->tick & 4))) con_blit(con, &SPR.aura[(S->tick >> 2) & 1], drone->x >> 8, drone->y >> 8, 0, NULL);
    con_blit(con, &SPR.drone[fr], drone->x >> 8, drone->y >> 8, drone->bank > 0, NULL);
    if (wing->state > 0) con_blit(con, &SPR.wing[(S->tick >> 2) & 1], wing->x >> 8, wing->y >> 8, 0, NULL);
}
static void drawBooms(void)
{
    for (int i = 0; i < BOOM_POOL; i++) { const boom_t *b = &booms[i]; if (b->alive) con_blit(con, &SPR.boom[b->t > 12 ? 0 : (b->t > 6 ? 1 : 2)], b->x >> 8, b->y >> 8, 0, NULL); }
    for (int i = 0; i < POP_POOL; i++) { const pop_t *p = &pops[i]; if (p->alive) con_text_c(con, p->text, p->x >> 8, p->y >> 8, p->col, 1); }
}
static void drawHUD(void)
{
    char buf[32];
    con_rect(con, 0, 0, W, HUD_H, PAL.panel);
    con_hline(con, 0, HUD_H - 1, W, PAL.greyD);
    con_text(con, pad(buf, S->score, 7), 4, 4, PAL.white, 1);
    if (S->chain > 1) con_text(con, cat(buf, "X", te_chainMult(S->chain)), 50, 4, PAL.amber, 1);
    /* the bar */
    for (int i = 0; i < HP_MAX; i++) {
        const int on = i < S->hp;
        con_rect(con, 72 + i * 6, 5, 5, 6, on ? (S->hp > 4 ? FX.hpGreen : (S->hp > 2 ? FX.hpAmber : FX.hpRed)) : FX.hpBack);
    }
    con_text(con, cat(buf, "Q", S->stage + 1), 126, 4, PAL.dim, 1);
    for (int i = 0; i < S->clients; i++) con_blit(con, &SPR.drone[0], 150 + i * 12, 8, 0, NULL);
    for (int i = 0; i < S->freezeStock; i++) con_blit(con, &SPR.coin[0], 214 + i * 10, 8, 0, NULL);
    con_text(con, cat(buf, "S", S->shotLvl + 1), 244, 4, FX.pickS, 1); con_text(con, cat(buf, "V", S->speedLvl + 1), 262, 4, FX.pickV, 1);
    if (S->beamCd > 0) { con_rect(con, 284, 6, 32, 4, PAL.greyD); con_rect(con, 284, 6, fx_div(32 * (BEAM_CD - S->beamCd), BEAM_CD) >> 8, 4, PAL.mint); }
    else if (wing->state != 2) con_text(con, "BEAM", 286, 4, PAL.mint, 1);
    else con_text(con, "WING", 286, 4, PAL.mint, 1);
}
static void drawFreeze(void)
{
    if (S->freezeT <= 0) return;
    con_frame(con, 0, HUD_H, W, PLAY_H, FX.freeze); con_frame(con, 1, HUD_H + 1, W - 2, PLAY_H - 2, FX.freezeLo);
    if ((S->tick >> 3) & 1) con_text_c(con, "TIME TO PAY", 160, HUD_H + 6, FX.freeze, 1);
}
static void banner(const char *text, int col, int y, int sc)
{
    const int w = con_text_w(con, text, sc) + 16, h = 7 * sc + 10;
    con_rect(con, 160 - (w >> 1), y - 5, w, h, PAL.panel); con_frame(con, 160 - (w >> 1), y - 5, w, h, col);
    con_text_c(con, text, 160, y, col, sc);
}
static void drawTexts(void)
{
    char buf[48];
    if (S->textT > 0 && S->textIdx >= 0) { const int c = S->textT < 20 && (S->tick & 2) ? PAL.dim : PAL.white; con_text_c(con, TEXTS[S->textIdx], 160, 40, c, 2); }
    if (S->warnT > 0 && boss->alive && ((S->tick >> 3) & 1)) { snprintf(buf, sizeof buf, "WARNING  %s", BOSSES[boss->kind].name); banner(buf, PAL.red, 60, 1); }
}
static void drawTitle(void)
{
    char buf[64], num[16];
    const uint8_t *const SAVE = te_world.SAVE;
    con_rect(con, 0, 16, W, 224, PAL.panel);
    con_clip(con, 0, HUD_H, W, PLAY_H); drawBack(); con_clip_off(con);
    con_rect(con, 0, 0, W, 16, PAL.panel);
    con_rect(con, 20, 18, 280, 46, PAL.panel); con_frame(con, 20, 18, 280, 46, PAL.greyD);
    con_text_c(con, "PAPER STORM", 160, 26, PAL.mint, 3);
    con_text_c(con, "FOUR QUARTERS. FILE EVERYTHING THAT FLIES.", 160, 52, PAL.greyL, 1);
    con_rect(con, 20, 70, 280, 100, PAL.panel); con_frame(con, 20, 70, 280, 100, PAL.greyD);
    for (int i = 0; i < PAPER_STORM_ENEMY_COUNT; i++) {
        const int col = i >> 2, row = i & 3, x = 30 + col * 140, y = 78 + row * 22, fr = ((S->tick >> 4) + i) & 1;
        con_blit(con, &EV_SPR[i][fr], x + 8 + (((S->tick >> 5) + i) & 1), y + 4, 0, NULL);
        con_text(con, ENEMIES[i].name, x + 22, y, PAL.white, 1);
        con_text_r(con, pad(num, ENEMIES[i].points, 2), x + 132, y, PAL.amber, 1);
    }
    con_rect(con, 60, 176, 200, 56, PAL.panel); con_frame(con, 60, 176, 200, 56, PAL.greyD);
    con_blit(con, &SPR.drone[(S->tick >> 2) & 1], 160, 190, 0, NULL);
    if ((S->tick >> 4) & 1) con_text_c(con, "PRESS START", 160, 204, PAL.white, 1);
    if (SAVE[SV_STAGE] > 0) snprintf(buf, sizeof buf, "HI SCORE %s   BEST Q%d", pad(num, hiScore(), 7), SAVE[SV_STAGE]);
    else snprintf(buf, sizeof buf, "HI SCORE %s", pad(num, hiScore(), 7));
    con_text_c(con, buf, 160, 220, PAL.dim, 1);
}
static void card(int y0, int h) { con_rect(con, 24, y0, 272, h, PAL.panel); con_frame(con, 24, y0, 272, h, PAL.greyD); }
static void drawCards(void)
{
    char buf[64], num[16];
    if (S->mode == MODE_CLEAR) {
        card(70, 90);
        snprintf(buf, sizeof buf, "Q%d FILED", S->stage + 1); banner(buf, PAL.mint, 86, 2);
        const te_stage_t *nx = &STAGES[S->stage + 1];
        snprintf(buf, sizeof buf, "NEXT  Q%d  %s", S->stage + 2, nx->name); con_text_c(con, buf, 160, 116, PAL.white, 1);
        if (S->cleanBonus) { snprintf(buf, sizeof buf, "CLEAN QUARTER %d", S->cleanBonus); con_text_c(con, buf, 160, 130, PAL.amber, 1); }
        snprintf(buf, sizeof buf, "BEST CHAIN X%d   FILED %d", te_chainMult(S->bestChain), S->filed); con_text_c(con, buf, 160, 144, PAL.dim, 1);
    } else if (S->mode == MODE_LOST) {
        const te_stage_t *stage = te_world.stage;
        card(70, 104);
        banner("ENQUIRY OPENED", PAL.red, 86, 2);
        snprintf(buf, sizeof buf, "SCORE %s", pad(num, S->score, 7)); con_text_c(con, buf, 160, 116, PAL.white, 1);
        snprintf(buf, sizeof buf, "Q%d  %s   AT %d OF %d", S->stage + 1, stage->quarter, (int)S->dist, (int)stage->lengthPx); con_text_c(con, buf, 160, 128, PAL.dim, 1);
        if (S->hold <= 0 && ((S->tick >> 4) & 1)) {
            if (S->appeals < APPEALS) snprintf(buf, sizeof buf, "PRESS START TO APPEAL  %d LEFT", APPEALS - S->appeals);
            else snprintf(buf, sizeof buf, "NO APPEALS LEFT  PRESS START");
            con_text_c(con, buf, 160, 156, PAL.white, 1);
        }
    } else if (S->mode == MODE_WON) {
        card(34, 182);
        banner("TAX YEAR CLOSED", PAL.mint, 50, 2);
        con_text_c(con, "HMRC  NO FURTHER ACTION", 160, 74, PAL.green, 1);
        snprintf(buf, sizeof buf, "SCORE %s", pad(num, S->score, 7)); con_text_c(con, buf, 160, 94, PAL.white, 1);
        snprintf(buf, sizeof buf, "FILED %d   BEST CHAIN X%d   CLIENTS LOST %d", S->filed, te_chainMult(S->bestChain), S->lost); con_text_c(con, buf, 160, 106, PAL.dim, 1);
        snprintf(buf, sizeof buf, "CAPTURES %d   PICKUPS %d   APPEALS %d", S->captures, S->pickups, S->appeals); con_text_c(con, buf, 160, 118, PAL.dim, 1);
        int r = te_rankOf(S->score); if (S->appeals > 0 && r < 1) r = 1;
        con_text_c(con, A.ranks[r].name, 160, 140, PAL.mint, 2);
        if (S->appeals > 0 && te_rankOf(S->score) == 0) con_text_c(con, "PARTNER MATERIAL NEEDS A CLEAN RUN", 160, 160, PAL.dim, 1);
        if (S->score >= hiScore() && ((S->tick >> 3) & 1)) con_text_c(con, "NEW HIGH SCORE", 160, 176, PAL.amber, 1);
        if ((S->tick >> 4) & 1) con_text_c(con, "PRESS START", 160, 200, PAL.white, 1);
    }
    if (S->paused) banner("PAUSED", PAL.white, 116, 1);
}
static void drawDev(void)
{
    char buf[96], bs[24];
    if (!con_dev() || !S->over) return;
    int alive = 0, bul = 0, sp = 0;
    for (int i = 0; i < EN_POOL; i++) if (enemies[i].alive) alive++;
    for (int i = 0; i < BUL_POOL; i++) if (bullets[i].alive) bul++;
    for (int i = 0; i < SPAWNER_POOL; i++) if (spawners[i].active) sp++;
    if (boss->alive) snprintf(bs, sizeof bs, "%d:%d", boss->state, boss->hp); else snprintf(bs, sizeof bs, "-");
    snprintf(buf, sizeof buf, "DIST %d EV %d EN %d BUL %d SP %d BOSS %s CK %d", (int)S->dist, S->cursor, alive, bul, sp, bs, S->checkpoint);
    con_text(con, buf, 4, 20, PAL.amber, 1);
}
void te_draw(con_t *c)
{
    con = c;
    con_clear(con, PAL.bg);
    if (S->mode == MODE_TITLE) { drawTitle(); return; }
    con_clip(con, 0, HUD_H, W, PLAY_H);
    drawBack();
    drawPickups();
    drawEnemies();
    drawBoss();
    drawShots();
    drawBeam();
    drawDrone();
    drawBooms();
    drawTexts();
    drawFreeze();
    con_clip_off(con);
    drawHUD();
    drawCards();
    drawDev();
}
