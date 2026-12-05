/* Paper Storm in C: the cartridge's private header.

   games/paper-storm/game.js translated line by line, so the two read side by
   side: the same functions under the same names in the same order, every
   constant and every quirk kept. game.js holds its state in one closure inside
   create(); here that closure is one struct, te_world, whose members carry the
   JS names, and each file reaches it through pointers named like the JS
   objects (S, drone, boss, enemies...). The banners are split over four files:

     te_data.c    COPY, MANUAL, PALETTE, PURE, COVER: game.js's module scope
     te_scroll.c  SCROLL
     te_play.c    STATE, SAVE, AUDIO, HELPERS, SCRIPT, ENEMIES, SHOTS, PICKUPS,
                  PLAYER, BEAM, BOSSES, STAGES AND SCREENS, UPDATE, STEP
     te_draw.c    DRAW

   A function stays static in its file under its JS name. The few that cross
   files carry a te_ prefix, as does every other name with external linkage, so
   the firmware links five cartridges without a clash.

   JS arithmetic, as it carries over: >> floors on negatives in both (GCC
   shifts signed ints arithmetically; the shim's fx.asr names the same rule), %
   truncates toward zero in both, and a hash value that JS holds as an unsigned
   double is a uint32_t here, cast to int32_t wherever the JS applies >> to it.
   Every other intermediate stays inside 32 bits. */
#ifndef PAPER_STORM_TE_H
#define PAPER_STORM_TE_H
#include <stdint.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "assets.h"
#include "paper_storm.h"

/* the generated tables, under the names game.js gives them */
#define A       PAPER_STORM_ASSETS
#define PAL     (A.ui)
#define PLY     (A.player)
#define BOSSC   (A.boss)
#define FX      (A.fx)
#define SC      (A.sc)
#define SPR     (A.sprites)
#define EV_SPR  (A.sprites.evaders)
#define ENEMIES (A.enemies)
#define BOSSES  (A.bosses)
#define STAGES  (A.stages)
#define PATS    (A.patterns)
#define TEXTS   (A.texts)
#define MUSIC   (A.music)

/* ===== PURE ===== */
enum { SEG_LINE = 1, SEG_ARC = 2, SEG_WAVE = 3, SEG_HOLD = 4, SEG_HOME = 5, SEG_LEAVE = 6, SEG_STRIDE = 8 };
enum { SFLAG_F = 1, SFLAG_V = 2, SFLAG_D = 4 };
enum { OP_END = 0, OP_SPAWN = 1, OP_MIDBOSS = 2, OP_BOSS = 3, OP_SPEED = 4, OP_CHECK = 5, OP_TEXT = 6, OP_MUSIC = 7, OP_PALETTE = 8, EV_STRIDE = 10 };
enum { EFLAG_MIRROR = 1, EFLAG_BOTH = 2 };
enum { SHOT_VY = 1024 };
enum { PK_SHOT = 0, PK_SPEED = 1, PK_SHIELD = 2, PK_HEALTH = 3 };
enum { OFF_L = -24, OFF_R = 344, OFF_T = -8, OFF_B = 256 };   /* the rect a leaving enemy must cross */

/* ===== TUNING =====
   24.8 unless the name says ticks or px. One pixel is 256 units. */
enum { ONE = 256, W = 320, H = 240 };
enum { HUD_H = 16, PLAY_H = H - HUD_H };
enum { BG_W = 320, BG_H = 480, BAND_H = 48, BANDS = 10, BG_SEED = 20260131 };
enum { DRONE_MIN_X = 10 * ONE, DRONE_MAX_X = 310 * ONE, DRONE_MIN_Y = 60 * ONE, DRONE_MAX_Y = 226 * ONE };
enum { DRONE_HOME_X = 160 * ONE, DRONE_HOME_Y = 200 * ONE };
enum { DRONE_HW = 7, DRONE_HH = 5 };            /* px half sizes for the hit box */
enum { WING_DX = 14 * ONE, WING_GLIDE = 768 };
enum { SHOT_POOL = 9, WING_SHOTS = 2, SHOT_TOP = (HUD_H + 2) * ONE, FIRE_EVERY = 10 };
enum { EN_POOL = 32, EN_HW = 7, EN_HH = 7, EN_ENTRY_Y = 4 * ONE, EN_LIFE = 1800 };
enum { BUL_POOL = 48, PICK_POOL = 6, BOOM_POOL = 12, POP_POOL = 12, SPAWNER_POOL = 8, GROUP_POOL = 16 };
enum { PICK_VY = 128, PICK_LIFE = 900 };
enum { HP_MAX = 8, HEAL = 4, SHIELD_HITS = 3, SHIELD_TICKS = 900, INVULN_HIT = 30, INVULN_SPAWN = 120, RESPAWN_TICKS = 60 };
enum { BEAM_HW = 10, BEAM_TOP = 36, BEAM_MAX = 60, BEAM_CD = 180, BEAM_HOLD = 30, BEAM_SLOW = 128 };
enum { FREEZE_TICKS = 120, FREEZE_STOCK = 3 };
enum { CLIENTS = 3, CLIENTS_MAX = 5, APPEALS = 3, EXTEND_FIRST = 15000, EXTEND_EVERY = 25000 };
enum { CHAIN_IDLE = 150, SQUAD_BONUS = 200, CLEAN_BONUS = 1000, QUICK_TICKS = 2400, QUICK_BONUS = 500, MAX_LEVEL_BONUS = 500 };
enum { CLEAR_HOLD = 210, LOST_HOLD = 60, BOOM_TICKS = 18, POP_TICKS = 40, TEXT_TICKS = 90, WARN_TICKS = 120 };
enum { SHELL_VY = 320, SHELL_VX = 128, SMALL_VX = 256, SMALL_VY = 384 };
enum { BOSS_LAND_VY = 2 * ONE, BOSS_CLEAR_T = 30, BOSS_FLICKER = 60, LIFT_SINK_EVERY = 8 };
enum { SV_MARK = 0, SV_HI = 1, SV_STAGE = 5, SV_CHAIN = 6, SV_CLEAN = 7, SV_HI_CLEAN = 8, SAVE_MARK = 0xE5 };
enum { MODE_TITLE = 0, MODE_PLAY = 1, MODE_BOSS = 2, MODE_CLEAR = 3, MODE_LOST = 4, MODE_WON = 5 };
enum { BS_SWEEP = 0, BS_OPEN = 1, BS_SPECIAL = 2, BS_LANDING = 3, BS_DONE = 4 };
enum { BK_NOTICE = 0, BK_LETTER = 1, BK_PELLET = 2, BK_SHELL = 3, BK_SMALL = 4 };
enum { HK_BULLET = 0, HK_CONTACT = 1, HK_HEAVY = 2, HK_NUDGE = 3 };
enum { MS_TITLE = 0, MS_BOSS = 5 };
enum { POP_TEXT = 24 };                         /* a pop's text, the longest is REASONABLE EXCUSE */

/* ===== STATE =====
   The closure's objects as records. Fixed pools, sized once; nothing is
   pushed or spliced in play. A JS boolean is an int here. */
typedef struct { int alive; int32_t x, y, vx, vy; } shot_t;
typedef struct { int alive, kind; int32_t x, y, vx, vy; } bullet_t;
/* a pool enemy; its roster entry, game.js's ENEMIES[type], is a te_enemy_t */
typedef struct {
    int alive, type, pat, seg;
    int32_t pt, x, y, segX, segY;
    int mir, volley, hp, flash, fireT, hold, group, life, carry;
} enemy_t;
typedef struct { int alive, kind; int32_t x, y; int t; } pickup_t;
typedef struct { int alive; int32_t x, y; int t; } boom_t;
typedef struct { int alive; int32_t x, y; char text[POP_TEXT]; int col, t; } pop_t;
typedef struct { int active, left, gapT, gap, pat, type, ex, ey, spread, count, flags, group; } spawner_t;
typedef struct { int total, alive, filed, open; } group_t;
typedef struct {
    int alive, kind, hp, hpMax;
    int32_t x, y, baseY;
    int state, sub, t, dir, timer, spawnT, fireT, shellT, flash;
    int32_t ang, bobDa;
    int lane, sinkT, allOpen, fired;
} boss_t;
typedef struct { int32_t x, y; int bank; } drone_t;
typedef struct { int state; int32_t x, y; int type; } wing_t;
typedef struct {
    int tick, mode, paused, idle, hold;
    int stage, score, chain, chainType, chainT, bestChain, clients, appeals;
    int hp, shotLvl, speedLvl, shieldHits, shieldT, invuln, respawnT, lost;
    int freezeStock, freezeT, fireT, autofire;
    int beamOn, beamT, beamCd;
    int32_t speed, dist24, dist;
    int cursor, checkpoint, bossPhase, bossArriveT, clean, nextExtend;
    int textT, textIdx, warnT, sinceDrop, hitT;
    int theme, bgPix, bgRow, topBand, topSlot, bgLast;
    int shotsFired, shotsHit, freezesUsed, captures, pickups, filed;
    int god, over, musicSlot, musicOn;
    int32_t seedArg;            /* 0 stands for undefined: S.seedArg || 0x1E5A7A treats both alike */
    int cleanBonus;             /* set by finishStage, as game.js adds it to S there */
} s_t;

typedef struct {
    s_t S;
    drone_t drone;
    wing_t wing;
    shot_t shots[SHOT_POOL + WING_SHOTS];
    bullet_t bullets[BUL_POOL];
    enemy_t enemies[EN_POOL];
    pickup_t pickups[PICK_POOL];
    boom_t booms[BOOM_POOL];
    pop_t pops[POP_POOL];
    spawner_t spawners[SPAWNER_POOL];
    group_t groups[GROUP_POOL];
    int groupNext;
    boss_t boss;
    const te_stage_t *stage;    /* let stage = STAGES[n] */
    uint8_t *SAVE;              /* con.save.read(): the shell's blob, c->save */
    uint8_t FLASH[256];         /* the hit flash remap: every index but zero goes white */
    con_surface_t BG;           /* the scrolling ring; BG.data is te_scroll.c's BGD, from con_alloc_big */
} te_world_t;

extern te_world_t te_world;

/* ===== ACROSS FILES ===== */
/* te_data.c */
extern int te_palDone;
void te_loadPalette(con_t *g);
void te_loadScenery(con_t *g, int block);
typedef struct { int count; const int *dx, *vx; int vy; } shot_table_t;
int te_chainMult(int chain);
int te_scoreFor(int type, int bonus, int mult);
int te_rankOf(int score);
shot_table_t te_shotTable(int level);
int te_speedFor(int level);
int te_damageFor(int kind);
int te_dropRoll(int type, int r);
int te_checkpointFor(int stageIdx, int dist);
int te_nextEvent(const int32_t *events, int cursor, int dist);
int te_segFlags(const enemy_t *st);
int te_pathStep(enemy_t *st, int32_t speed, int mir, int32_t targetX, int32_t (*sinFn)(int), int32_t (*cosFn)(int));
/* te_scroll.c */
void te_bgCreate(con_t *c);
void te_bgInit(con_t *c, int fromPx);
void te_bgScroll(con_t *c, int px);
void te_updateScroll(con_t *c);
/* te_play.c */
void te_init(con_t *c);
void te_update(con_t *c);
int te_digest(con_t *c, int32_t *out);
/* te_draw.c */
void te_draw(con_t *c);

/* ===== HELPERS shared by te_play.c and te_draw.c ===== */
static inline int mn(int a, int b) { return a < b ? a : b; }
static inline int mx(int a, int b) { return a > b ? a : b; }
/* "" + n, then zeros on the left to w; out holds 12 */
static inline const char *pad(char *out, int n, int w)
{
    char tmp[12];
    int k = 0, neg = n < 0, len;
    unsigned u = neg ? 0u - (unsigned)n : (unsigned)n;
    do { tmp[k++] = (char)('0' + u % 10); u /= 10; } while (u);
    if (neg) tmp[k++] = '-';
    len = k < w ? w : k;
    for (int i = 0; i < len - k; i++) out[i] = '0';
    for (int i = 0; i < k; i++) out[len - 1 - i] = tmp[i];
    out[len] = 0;
    return out;
}
static inline const con_sprite_t *currentSprite(const enemy_t *e) { return &EV_SPR[e->type][(te_world.S.tick >> 3) & 1]; }
/* the save's four byte numbers; read32 is game.js's, with the top byte's sign */
static inline int read32(int at)
{
    const uint8_t *s = te_world.SAVE;
    return (int)(s[at] | (s[at + 1] << 8) | (s[at + 2] << 16)) + (int32_t)((uint32_t)s[at + 3] << 24);
}
static inline int hiScore(void) { return read32(SV_HI); }

#endif
