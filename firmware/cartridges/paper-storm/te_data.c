/* Paper Storm in C: game.js's module scope. COPY, MANUAL, PALETTE, PURE and
   COVER, in game.js's order, then the cartridge record the shell loads. */
#include "te.h"

/* =====================================================================
   COPY
   ===================================================================== */
static const char TITLE[] = "PAPER STORM";
static const char TAGLINE[] = "FOUR QUARTERS. FILE EVERYTHING THAT FLIES.";
static const char BLURB[] = "A VERTICAL SHOOTER OVER THE CITY. SCHEMES COME IN WAVES ALONG FLIGHT PATHS, A BOSS ENDS EVERY QUARTER, "
    "AND NOTHING DIES: A HIT FILES IT. CHAIN THE SAME SCHEME, BEAM ONE INTO A WINGMAN, PICK UP THE POWER-UPS THEY DROP.";

/* =====================================================================
   MANUAL
   game.js's lines on its 48 column grid; a heading starts with *.
   ===================================================================== */
static const char *const MANUAL[] = {
    "*PAPER STORM",
    "ONE TAX YEAR, FOUR QUARTERS. THE CITY SCROLLS",
    "UNDER YOU AND THE SCHEMES FLY IN. EVERY ONE YOU",
    "HIT IS FILED. A HIT ON YOU TAKES A CHUNK OF THE",
    "BAR; AN EMPTY BAR LOSES A CLIENT. THREE CLIENTS,",
    "THREE APPEALS.",
    "*CONTROLS",
    "D-PAD        FLY THE DRONE.",
    "A            AUTOFIRE IS ON. PRESS A TO SWITCH IT",
    "             OFF AND ON AGAIN.",
    "B            HOLD THE DISCLOSURE BEAM. A SCHEME",
    "             HELD IN IT FOR HALF A SECOND SWITCHES",
    "             SIDES AND DOCKS AS YOUR WINGMAN.",
    "C            TIME TO PAY. FREEZES EVERYTHING BUT",
    "             YOU FOR TWO SECONDS. THREE A CLIENT.",
    "START        PAUSE.",
    "*THE SCRIPT",
    "SCHEMES ARRIVE ON PATHS: DIVES, LOOPS, PINCERS,",
    "SQUADS THAT HOVER AND SHOOT. FILE ONE MID LOOP",
    "FOR DOUBLE. FILE A WHOLE SQUAD FOR A BONUS AND",
    "A GUARANTEED DROP. CONSECUTIVE HITS ON THE SAME",
    "SCHEME BUILD THE CHAIN, UP TO X8; A DIFFERENT",
    "SCHEME, A HIT ON YOU OR A QUIET SPELL RESETS IT.",
    "*POWER-UPS",
    "S  SHOT LEVEL: SINGLE, TWIN, SPREAD.",
    "V  SPEED.",
    "E  REASONABLE EXCUSE: A SHIELD FOR THREE HITS.",
    "+  HEALTH.",
    "LOSING A CLIENT COSTS ONE SHOT LEVEL.",
    "*THE BOSSES",
    "A MID-BOSS AND AN END BOSS EVERY QUARTER. SOME",
    "ARE STEEL UNTIL THEY HOVER, BANK OR SWOOP; SOME",
    "ONLY TAKE HITS ON ONE PART. SERVED, NOT SHOT",
    "DOWN: THEY LAND UNDER A FILED BANNER."
};

/* =====================================================================
   PALETTE
   Indices only. The console resets its bank on every launch, so the bank is
   loaded at the first cover draw and again at the top of init. The scenery
   slots are reloaded from a stage's colour block when it starts.
   ===================================================================== */
int te_palDone = 0;
void te_loadPalette(con_t *g)
{
    const uint8_t *p = A.palette;
    int idx = 0;
    for (int i = 0; i + 2 < PAPER_STORM_PALETTE_BYTES && idx < 256; i += 3) { con_pal_set(g, idx, p[i], p[i + 1], p[i + 2]); idx++; }
    te_palDone = 1;
}
/* The cover's load. In the emulator the menu is the page and the cover a
   scratch image, so game.js loads all 256; on the device the menu is drawn
   with palette entries 240 to 255, so the cover leaves those to the shell. */
static void loadCoverPalette(con_t *g)
{
    const uint8_t *p = A.palette;
    int idx = 0;
    for (int i = 0; i + 2 < PAPER_STORM_PALETTE_BYTES && idx < 240; i += 3) { con_pal_set(g, idx, p[i], p[i + 1], p[i + 2]); idx++; }
    te_palDone = 1;
}
void te_loadScenery(con_t *g, int block)
{
    const uint8_t *b = A.scenery.blocks[block < 0 ? 0 : (block >= A.scenery.nblocks ? A.scenery.nblocks - 1 : block)];
    const int base = A.scenery.base;
    for (int i = 0; i < A.scenery.count; i++) con_pal_set(g, base + i, b[i * 3], b[i * 3 + 1], b[i * 3 + 2]);
}

/* =====================================================================
   PURE
   Rules that are arithmetic on tables. tools/test-paper-storm.js holds the JS
   twins to their tables; the replay holds these to the JS twins.
   ===================================================================== */
static const int CHAIN_MULT[8] = { 1, 1, 2, 2, 3, 4, 6, 8 };
static const int SHOT_COUNT[3] = { 1, 2, 3 };
static const int SHOT_DX0[1] = { 0 }, SHOT_DX1[2] = { -6, 6 }, SHOT_DX2[3] = { -6, 0, 6 };
static const int SHOT_VX0[1] = { 0 }, SHOT_VX1[2] = { 0, 0 }, SHOT_VX2[3] = { -96, 0, 96 };
static const int *const SHOT_DX[3] = { SHOT_DX0, SHOT_DX1, SHOT_DX2 };
static const int *const SHOT_VX[3] = { SHOT_VX0, SHOT_VX1, SHOT_VX2 };
static const int DRONE_SPEEDS[3] = { 320, 416, 512 };
static const int DMG[4] = { 2, 3, 4, 2 };             /* bullet, contact, heavy contact, nudge */

int te_chainMult(int chain) { return CHAIN_MULT[chain < 0 ? 0 : (chain > 7 ? 7 : chain)]; }
int te_scoreFor(int type, int bonus, int mult)
{
    if (type < 0 || type >= PAPER_STORM_ENEMY_COUNT) return 0;
    const te_enemy_t *t = &A.enemies[type];
    return (bonus ? t->points << 1 : t->points) * mult;
}
int te_rankOf(int score)
{
    for (int i = 0; i < PAPER_STORM_RANK_COUNT; i++) if (score >= A.ranks[i].min) return i;
    return PAPER_STORM_RANK_COUNT - 1;
}
shot_table_t te_shotTable(int level)
{
    const int l = level < 0 ? 0 : (level > 2 ? 2 : level);
    shot_table_t t = { SHOT_COUNT[l], SHOT_DX[l], SHOT_VX[l], SHOT_VY };
    return t;
}
int te_speedFor(int level) { return DRONE_SPEEDS[level < 0 ? 0 : (level > 2 ? 2 : level)]; }
int te_damageFor(int kind) { return kind >= 0 && kind < 4 ? DMG[kind] : 0; }
/* r is 0..15 from the generator; returns a pickup kind or -1 */
int te_dropRoll(int type, int r)
{
    if (type < 0 || type >= PAPER_STORM_ENEMY_COUNT) return -1;
    const te_enemy_t *e = &A.enemies[type];
    int acc = 0;
    for (int k = 0; k < 4; k++) { acc += e->drop[k]; if (r < acc) return k; }
    return -1;
}
/* the continue point for a stage script at dist: the last CHECK at or before it */
int te_checkpointFor(int stageIdx, int dist)
{
    if (stageIdx < 0 || stageIdx >= PAPER_STORM_STAGE_COUNT) return 0;
    const te_stage_t *st = &A.stages[stageIdx];
    int best = 0;
    for (int i = 0; i < st->evCount; i++) {
        const int at = st->events[i * EV_STRIDE], op = st->events[i * EV_STRIDE + 1];
        if (at > dist) break;
        if (op == OP_CHECK) best = at;
    }
    return best;
}
/* first event index at or after cursor whose at is beyond dist, so cursor..that are due */
int te_nextEvent(const int32_t *events, int cursor, int dist)
{
    int i = cursor;
    while (events[i * EV_STRIDE + 1] != OP_END && events[i * EV_STRIDE] <= dist) i++;
    return i;
}
int te_segFlags(const enemy_t *st) { return A.patterns.segs[(A.patterns.off[st->pat] + st->seg) * SEG_STRIDE + 7]; }
/* One tick of a flight path. st is the enemy record: pat, seg, pt (24.8 ticks into the
   segment), x, y, segX, segY (where the segment began), volley (set when a V segment
   starts). speed is the clock step (256 is authored pace), mir 1 or -1, targetX the
   drone's x for homing. Returns 0 running, 2 ended (off the screen or out of segments).
   tools/build-paper-storm.js runs the same arithmetic to find each pattern's bounds. */
int te_pathStep(enemy_t *st, int32_t speed, int mir, int32_t targetX, int32_t (*sinFn)(int), int32_t (*cosFn)(int))
{
    const te_patterns_t *P = &A.patterns;
    const int32_t *s = P->segs;
    const int base = (P->off[st->pat] + st->seg) * SEG_STRIDE;
    const int kind = s[base];
    st->pt += speed;
    const int32_t lim = s[base + 1] << 8;
    int32_t pt = st->pt;
    int ended = 0;
    if (kind != SEG_LEAVE && kind != SEG_HOME && pt >= lim) { pt = lim; ended = 1; }
    int32_t x = st->segX, y = st->segY;
    if (kind == SEG_LINE || kind == SEG_LEAVE) { x += mir * ((s[base + 2] * pt) >> 8); y += (s[base + 3] * pt) >> 8; }
    else if (kind == SEG_ARC) {
        const int a = (((s[base + 3] << 8) + ((s[base + 4] * pt) >> 8)) >> 8) & 255;
        x += mir * (s[base + 5] + s[base + 2] * cosFn(a)); y += s[base + 6] + s[base + 2] * sinFn(a);
    } else if (kind == SEG_WAVE) {
        x += mir * ((s[base + 2] * pt) >> 8); y += (s[base + 3] * pt) >> 8;
        const int32_t w = s[base + 4] * sinFn(((s[base + 5] * pt) >> 16) & 255);
        if (s[base + 6] == 0) x += mir * w; else y += w;
    } else if (kind == SEG_HOME) {
        const int32_t dx = targetX - st->x, sx = s[base + 2];
        x = st->x + (dx > sx ? sx : (dx < -sx ? -sx : dx)); y = st->y + s[base + 3];
        if (st->pt >= lim) ended = 1;
    }
    st->x = x; st->y = y;
    if (kind == SEG_LEAVE) {
        const int px = x >> 8, py = y >> 8;
        return (px < OFF_L || px > OFF_R || py < OFF_T || py > OFF_B) ? 2 : 0;
    }
    if (ended) {
        st->segX = x; st->segY = y; st->pt -= lim; st->seg++;
        if (st->seg >= P->len[st->pat]) return 2;
        st->volley = (s[base + SEG_STRIDE + 7] & SFLAG_V) ? 1 : 0;
    }
    return 0;
}

/* =====================================================================
   COVER
   46 x 40 through the console blit path: the drone climbing past two schemes.
   The shell has clipped to the card, so clear fills just the card; game.js
   draws into a scratch of w by h at the origin, so every x and y here is
   offset by the card's corner.
   ===================================================================== */
static void drawCover(con_t *g, int x, int y, int w, int h)
{
    if (!te_palDone) loadCoverPalette(g);
    const int t = (int)g->tick;
    con_clear(g, PAL.bg);
    for (int i = 0; i < 5; i++) con_rect(g, x + 4 + i * 9, y + ((t >> 2) + i * 13) % (h + 8) - 8, 5, 6, PAL.greyD);
    const int fr = (t >> 4) & 1;
    con_blit(g, &EV_SPR[1][fr], x + 31, y + 9 + ((t >> 5) & 1), 0, NULL);
    con_blit(g, &EV_SPR[3][fr], x + 14, y + 16 + ((t >> 5) & 1), 0, NULL);
    if (((t >> 3) & 3) == 0) con_blit(g, &SPR.shot[0], x + 12, y + 22, 0, NULL);
    con_blit(g, &SPR.drone[(t >> 2) & 1], x + 12, y + h - 8, 0, NULL);
    con_hline(g, x, y + h - 1, w, FX.beamLo);
}

/* =====================================================================
   THE CARTRIDGE
   ROM.register's fields. The id keys the save blob, as base does in the
   emulator; buttons and status are emulator chrome and have no C side.
   ===================================================================== */
const cart_t PAPER_STORM_CART = {
    "paper-storm", TITLE, TAGLINE, BLURB,
    MANUAL, (int)(sizeof MANUAL / sizeof MANUAL[0]),
    te_init, te_update, te_draw, drawCover, te_digest,
};
