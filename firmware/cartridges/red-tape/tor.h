/* Red Tape in C: the private header.

   The cartridge is one translation unit, red_tape.c, which includes this
   header and then the parts, one file per banner group of the JavaScript in
   the same order, so every function keeps its JavaScript name and stays
   static: nothing here can collide with another cartridge in the same image.
   The few symbols the host harness needs are tor_ prefixed (red_tape.h).

   A translation of games/red-tape/game.js, banner by banner, function by
   function. The JS computes positions, speeds, the calendar and the camera in
   IEEE doubles and so does this, the same expressions in the same order, so
   the two can be held to each other tick by tick (tools/host-replay-red-tape.js).
   That carries the cartridge's floats onto the device on purpose; the S3 has no
   hardware double and does them in software. Replacing them with 24.8 fixed
   point is roadmap Phase 1 for both sides at once, and is not this port.

   Every Math.random() of the JS is one tor_rand(), con_next / 2^32, at the
   same site and in the same order; where one JS expression draws twice, the
   draws are taken into locals first in the JS's order. */
#ifndef TOR_H
#define TOR_H
#include <stdint.h>
#include "console.h"
#include "snd.h"
#include "assets.h"

/* ===== WORLD GEOMETRY ===== */
#define W 320
#define H 240
#define FLOOR_TOP 152
#define FLOOR_BOT 224
#define ZONE_W 400
#define ZONES 4
#define WORLD_W (ZONE_W * ZONES)
#define MID_F 0.8
#define MID_ZONE 320                 /* Math.round(ZONE_W * MID_F) */

/* the JS arrays have no bound; these are far past what play reaches, and the
   host harness reports it if one is ever hit (tor_overflow). Served agents stay
   in the list until the level ends, and the rack calls two helpers a scan, so a
   long boss fight with appeals grows it: the agents live in con_alloc_big */
#define MAX_ENEMIES 192
#define SPLASH_WORDS (MAX_ENEMIES / 32 + 2)
#define MAX_PROJ 48
#define MAX_PICKUPS 32
#define MAX_POPUPS 64
#define MAX_QUEUE 16
#define SNOW_N 70
#define POPUP_TEXT 40
#define MAX_PAPERS 256               /* a burst is 60, the drip stops at 110: 170 at most */
#define MAX_FLECKS 64                /* 16 an ink stamp, two stamps a celebration */

enum { MODE_ATTRACT, MODE_PLAY, MODE_CLEARED, MODE_WON, MODE_LOST, MODE_STORY, MODE_CARD, MODE_FINAL, MODE_THEEND };
enum { PS_IDLE, PS_WALK, PS_ATTACK, PS_JUMP, PS_SERVE, PS_HITSTUN, PS_KNOCKDOWN, PS_LIE, PS_GETUP, PS_GRAB };
enum { ES_APPROACH, ES_IDLE, ES_WINDUP, ES_STRIKE, ES_RECOVER, ES_HITSTUN, ES_KNOCKDOWN, ES_THROWN, ES_LIE,
       ES_GETUP, ES_STAGGER, ES_GRABBED, ES_SERVED, ES_ARRIVE, ES_SCAN, ES_VENT, ES_REBOOT };

typedef struct {
    double x, y, z, vz, vx;
    int face, w, h;
    int state, st, atk, atkHit, chain, jumpAtk, jumpHit, invuln, flash;
    int held;                        /* index in S.enemies, -1 for none */
    int grabHits, anim, serveDone;
} tor_player_t;

typedef struct {
    int kind;                        /* KIND_*, TOR_TYPES[kind] is the JS's e.T */
    double x, y, z, vz, vx;
    int face, w, h, hp, maxhp, state, st;
    double cd;
    int side;
    double yoff;
    int flash, stag, thinkT, hitDone, anim;
    int timer, bursts, phase, servesLeft, loot, summoned;   /* the boss's, the Bailiff's, the rack's helpers' */
    uint32_t splash[SPLASH_WORDS];   /* e.splashed: who a thrown agent has bowled, by index */
} tor_enemy_t;

typedef struct { double x, y, z, vx; int life, w, dmg, kind, delay; } tor_proj_t;
typedef struct { double x, y, z, vz; int text, t; } tor_pickup_t;   /* text: index in TOR_EXCUSES */
typedef struct { double x, y; char text[POPUP_TEXT]; int col, t; double vy; } tor_popup_t;   /* col: a K_ colour id */
typedef struct { int x, y, alive, wob; } tor_bin_t;
typedef struct { double x, y, v, w; } tor_flake_t;
typedef struct { int type, side, t; } tor_queued_t;
typedef struct { double x, y, vx, vy, ph; int mark; } tor_paper_t;
typedef struct { double x, y; int t; } tor_fleck_t;
/* S.story: scenes is STORY[S.level].scenes, or ENDING when then is STORY_THEEND */
enum { STORY_CARD, STORY_THEEND };
typedef struct { int on, i, chars, t, wipe, then; } tor_story_t;
/* S.season, the tally of the season just filed */
typedef struct { int on, returns, quota; double spare, frac; int landed, taken, pens; char date[24]; const char *unit; } tor_season_t;

typedef struct {
    int mode, t, tick, level;
    double days;
    int dayAcc, lightT, lightOff, windT, gust, edgeT;
    int returns, penalties, continues;
    int zone; double camX; int camLocked, waveSpawned, waveT;
    tor_queued_t waveQueue[MAX_QUEUE]; int waveN;
    tor_player_t player;
    tor_enemy_t *enemies; int enemyN;   /* MAX_ENEMIES of them from con_alloc_big */
    tor_proj_t projectiles[MAX_PROJ]; int projN;
    tor_pickup_t pickups[MAX_PICKUPS]; int pickupN;
    tor_popup_t popups[MAX_POPUPS]; int popupN;
    tor_bin_t bins[ZONES]; int binN;
    int freeze; double shake; int combo, comboT, streakNext, chain, chainT, lull, tip, tipGuard, paused, showBoxes;
    int hitsLanded, hitsTaken, god;
    /* story, season card, celebration and the final sign-out (tor_story.c) */
    tor_story_t story;
    struct { int hitsLanded, hitsTaken, penalties; } snap;
    tor_season_t season;
    tor_paper_t *papers; int paperN;    /* MAX_PAPERS of them from con_alloc_big */
    tor_fleck_t *flecks; int fleckN;    /* MAX_FLECKS, the same: internal RAM is short on the board */
    int signOut, signT; double panFrom;
} tor_state_t;

/* ===== shared state ===== */
static con_t *tor_con;               /* the console, set at every entry point */
static tor_state_t S;
static int bufHit, bufJump, bufServe;   /* input buffers (ticks remaining) */
static int lastMode;                 /* -1 for the JS's "" */
static tor_flake_t SNOW[SNOW_N];
static int snowN;
extern int tor_overflow;             /* how often a fixed array was full where the JS's grew (red_tape.h) */
static int START_LEVEL;
static int32_t pseed;                /* the paper storm's generator, game.js's pseed */

/* ===== tor_math.c: the JS's Math where C's differs ===== */
static double tor_round(double x);
static double tor_hypot(double a, double b);
static double tor_sin(double x);
static double js_max(double a, double b);
static double js_min(double a, double b);
static double tor_rand(void);               /* Math.random() */

/* ===== tor_state.c: TUNING helpers, text, STATE, HELPERS ===== */
static const tor_level_t *LV(void);
static int quota(int l);
static double unitScale(void);
static double units(double n);
static const char *unitName(void);
static void js_num(char *out, int n, double v);   /* String(v) for the numbers the game prints */
static double rnd(double a, double b);
static double clampd(double v, double a, double b);
static int textW(const char *s, int sc);
static void money(char *out, int n, double v);
static void dateStr(char *out, int n, int idx);
static int monthTicks(int *out, int max);
static tor_player_t mkPlayer(void);
static tor_enemy_t mkEnemy(int type, double x, double y);
static int enemyPush(const tor_enemy_t *e);
static void resetLevel(void);
static void resetRun(void);
static void queueWave(int i);
static void newGame(void);
static void nextLevel(int straight);
static void popup(double x, double y, const char *text, int col, int life);
static void hitstop(int n);
static void shake(double n);
static double shakeRnd(double a, double b, uint32_t k);
typedef struct { double x, w, y, z0, z1; } tor_box_t;
static int nearDepth(double ay, double by, double tol);
static tor_box_t attackBox(double ex, double ew, double ey, double ez, int face, double reach, int low);
static int boxHits(const tor_box_t *box, double vx, double vw, double vy, double vz, double vh, double tol);
static void loseDays(double n);

/* ===== tor_player.c: PLAYER ===== */
static void updatePlayer(tor_player_t *p);
static int grabbable(const tor_player_t *p);
static int serveTarget(const tor_player_t *p);
static void serve(int ei);
static void hurtEnemy(int ei, int dmg, double kb, int knock);
static int guarded(const tor_enemy_t *e);
static void blockHit(tor_enemy_t *e, int dir);
static void enterStagger(tor_enemy_t *e, double kb);
static void dropLoot(tor_enemy_t *e);
static int targetable(const tor_enemy_t *e);
static void throwEnemy(tor_enemy_t *e, int dir);

/* ===== tor_enemy.c: THE ALGORITHM, weather, ENEMIES, pickups, waves, UPDATE ===== */
static void rebootBoss(tor_enemy_t *e);
static void updateEnemy(int idx);
static void playerHit(double days, int dir, int knock);
static void breakBin(tor_bin_t *b);
static void updateSnow(void);
static void update(void);
static int attackLimit(void);

/* ===== tor_sound.c: AUDIO and MUSIC ===== */
static void Snd_hit(void); static void Snd_heavy(void); static void Snd_whiff(void); static void Snd_hurt(void); static void Snd_paper(void);
static void Snd_bin(void); static void Snd_serve(void); static void Snd_pickup(void); static void Snd_grab(void); static void Snd_go(void);
static void Snd_down(void); static void Snd_lose(void);
static void Snd_note(int ch, double f, double dur, double vol); static void Snd_type(void); static void Snd_blip(int k);
static void Snd_stamp(void); static void Snd_whoosh(void);
static int track_of(const char *key);       /* -1 for NULL or unknown */
static void Bgm_play(int k);
static void Bgm_stop(int fade_ticks);
static void Bgm_pause(void);
static void Bgm_resume(void);
static void Bgm_reset(void);
static int trackForLevel(void);

/* ===== tor_gfx.c: drawing on the indexed screen the way the canvas drew ===== */
static const tor_palset_t *tor_ps;   /* the palette set the drawing code's colours index */
#define P(c_) (tor_ps->k[(c_)])
static int tor_ox, tor_oy;           /* ctx.translate while the screen shakes */
static uint8_t tor_remap[PAL_COUNT][256];
static void tor_palset(int set);            /* colours and sprite remaps for a level's palette */
static void tor_show_palette(int set, int wash_a8);   /* what the screen shows: a set, optionally washed toward (5,8,16) */
static void fill(int x, int y, int w, int h, int k);  /* ctx.fillStyle = colour; ctx.fillRect */
static void tint(int x, int y, int w, int h, int tn); /* the same with an rgba() colour */
static void tint_map(int x, int y, int w, int h, const uint8_t *map);
static int tint_fam(int fam, double alpha); /* the family's tint nearest an alpha the JS computes */
static void clip_rect(int x, int y, int w, int h);
static void clip_off(void);
static void drawText(const char *s, int x, int y, int k, int sc);
static void drawTextC(const char *s, double cx, int y, int k, int sc);
static void drawTextR(const char *s, double rx, int y, int k, int sc);
static void drawTextTint(const char *s, double cx, int y, int tn, int sc);   /* drawTextC under globalAlpha */
static void blitPose(int pose, int pal, int face, int x, int feet);   /* drawImage of a compiled sprite whose bottom row sits on feet */

/* layer surfaces: what an offscreen canvas was */
typedef struct { int w, h; uint8_t *px; } tor_surf_t;
static void g_fill(tor_surf_t *g, int x, int y, int w, int h, int k);
static void g_tint(tor_surf_t *g, int x, int y, int w, int h, int tn);
static void g_clear(tor_surf_t *g, int x, int y, int w, int h);
static void g_text(tor_surf_t *g, const char *s, int x, int y, int k, int sc);
static void g_textC(tor_surf_t *g, const char *s, double cx, int y, int k, int sc);
static void fillCircle(tor_surf_t *g, int cx, int cy, int rad, int k);

/* ===== tor_layers.c: the three prerendered layers ===== */
static tor_surf_t farLayer, midLayer, frontLayer;
static int layersBuilt;
typedef struct { int x, y; } tor_pt_t;
typedef struct { double x; int y, sc; const char *text; double phase; } tor_neon_t;
typedef struct { int x, y, c; } tor_fairy_t;
typedef struct { int x, y, w, h; } tor_rect_t;
typedef struct { int16_t x0, x1, y; uint8_t tn; } tor_glow_t;
static tor_neon_t NEON[8]; static int neonN;
static tor_pt_t BLINK_FAR[96], BLINK_NEAR[32], HELI[8];
static int blinkFarN, blinkNearN, heliN;
static int LAMPS[16], STRIPS[32]; static int lampN, stripN;
static tor_fairy_t FAIRY[48]; static int fairyN;
static tor_rect_t BACKSIGN[8]; static int backsignN;
static tor_glow_t *GLOWS; static int glowN;
static void layersAlloc(void);
static void resetLayers(void);
static void buildLayers(void);              /* seed = 20260131 + level * 7919; buildFar(); buildMid(); buildFront(); */

/* ===== tor_draw.c: DRAW ===== */
static void draw(void);
static int themeAt(double worldX);

/* ===== tor_story.c: STORY AND CELEBRATION ===== */
static void enterPlay(void);
static void startStory(void);
static void toTitle(void);
static void storyAdvance(void);
static void storySkip(void);
static void finishSeason(void);
static void celebrateAdvance(int start);
static void finalSkip(void);
static void updateStory(void);
static void updateCard(void);
static void updateCelebrate(void);
static void updateFinal(void);
static void updatePapers(void);
static void drawStoryScreen(void);
static void showStoryPalette(void);   /* a story frame's palette, a painting's band in it (tor_story.c) */

static void drawCelebrate(void);
#define SIGN_OUT_AT 170
#define SIGN_OUT_GAP 50

/* ===== red_tape.c ===== */
static void syncPanel(void);
static void pressStart(void);

#endif
