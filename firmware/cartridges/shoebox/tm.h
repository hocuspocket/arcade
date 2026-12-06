/* Shoebox in C: the private header of shoebox.c, which is the one translation
   unit (the parts are #included into it, as mileage.c does), so everything
   here is static and keeps its JavaScript name. The tables are in assets.h,
   generated from the running cartridge by tools/build-shoebox.js. */
#ifndef TM_H
#define TM_H
#ifndef TM_UNITY
#error "tm.h is part of shoebox.c and is compiled through it"
#endif
#include <stdint.h>
#include <stddef.h>
#include <string.h>
#include <stdio.h>
#include <math.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "assets.h"
#include "shoebox.h"

/* =====================================================================
   MAZE
   ===================================================================== */
#define COLS TM_COLS
#define ROWS TM_ROWS
#define T TM_T
#define OX TM_OX
#define OY TM_OY
#define MW TM_MW
#define DOOR_X TM_DOOR_X
#define DOOR_Y TM_DOOR_Y
#define HOUSE_Y TM_HOUSE_Y
#define LOGO_SC TM_LOGO_SC
#define LOGO_W TM_LOGO_W
#define LOGO_H TM_LOGO_H

enum { UP = 0, LEFT = 1, DOWN = 2, RIGHT = 3 };
static const int DX[4] = { 0, -1, 0, 1 }, DY[4] = { -1, 0, 1, 0 };
static const int OPP[4] = { DOWN, RIGHT, UP, LEFT };

/* S.mode and a ghost's state, numbered as tools/sim-shoebox.js digests them */
enum { M_ATTRACT, M_READY, M_PLAY, M_DYING, M_CLEARED, M_OVER };
enum { G_HOUSE, G_LEAVE, G_OUT, G_EYES, G_ENTER };

/* =====================================================================
   STATE
   advance() moves anything that starts with a mover_t: the player and the
   inspectors, whose JS objects share these fields.
   ===================================================================== */
typedef struct { double x, y; int dir, want; } mover_t;
typedef struct { mover_t m; double speed; int anim, dead; } pac_t;
typedef struct {
    mover_t m;
    int idx, corner[2], state, releaseDots, houseT;
    double bob;
    int fright, eaten, phase;
} ghost_t;
typedef struct { double x, y; int t, text, col; } popup_t;
#define POPUP_MAX 16

static struct {
    int mode, t, tick, score, best, lives, level, owed, dots, dotsEaten;
    pac_t pac;
    ghost_t ghosts[4];
    int frightT, frightChain, modeIdx, modeT, tell, bonusT, bonusShownAt, bonusFlash;
    popup_t popups[POPUP_MAX];
    int npopups;
    int freeze, flash, paused;
    int lost;                      /* 1 once this year has cost a life */
} S;

static con_t *con;                 /* the console, set by every entry point */
static char grid[ROWS][COLS];

/* ---- math: the Math calls the JavaScript makes, IEEE double for IEEE double ---- */
static double tm_sin(double x);
static double tm_random(void);
static int js_round(double x);
static double js_sign(double x);
static double js_ceil(double x);
/* ---- drawing helpers ---- */
static void frect(double x, double y, double w, double h, int idx);
static void veil(int x, int y, int w, int h, const uint8_t *table);
/* ---- FONT ---- */
static int textW(const char *s);
static void drawText(const char *s, int x, int y, int col);
static void drawTextC(const char *s, double cx, double y, int col);
static void drawTextR(const char *s, int rx, int y, int col);
static void money(char *out, size_t n, int v);
static void pad(char *out, size_t n, int v, int w);
/* ---- AUDIO, MUSIC ---- */
static void Snd_waka(void);
static void Snd_power(void);
static void Snd_eat(void);
static void Snd_bonus(void);
static void Snd_die(void);
static void Snd_clear(void);
static void Snd_start(void);
static void Bgm_play(void);
static void Bgm_stop(int ms);
static void Bgm_pause(void);
static void Bgm_resume(void);
static int Bgm_playing(void);
/* ---- STATE ---- */
static const con_sprite_t *pacSprite(int dir, int frame);
static const con_sprite_t *insSprite(int idx, int dir, int frame);
static const con_sprite_t *frightSprite(int flash, int frame);
static const con_sprite_t *caseSprite(void);
static void blit(const con_sprite_t *s, double cx, double cy);
static int frightSecs(void);
static int bonusValue(void);
static double ghostSpeed(void);
static int surcharge(void);
static void addScore(int v);
static void steer(void);
static int mazeCacheFlash;      /* tm_draw.c: -1 makes the next draw rebuild the maze */
static void pushPopup(double x, double y, int t, int value, int col);
static void taxYear(char *out, size_t n);
static int wrapCol(int c);
static char at(int c, int r);
static int isWall(int c, int r);
static void buildGrid(void);
static void mkPac(void);
static void mkGhosts(void);
static void resetActors(void);
static void startLevel(void);
static void newGame(void);
/* ---- MOVEMENT ---- */
static void advance(mover_t *e, double dist, void (*onCentre)(mover_t *, int, int));
static void tileOf(const mover_t *e, int out[2]);
static void pacCentre(mover_t *e, int c, int r);
static void chaseTarget(const ghost_t *g, int out[2]);
static int atDesk(void);
static void ghostCentre(mover_t *e, int c, int r);
static void pickDir(ghost_t *g, const int *target, int random);
static void stepGhost(ghost_t *g);
static void reverseAll(void);
/* ---- UPDATE, DRAW ---- */
static void update(void);
static void renderMaze(int flash);
static void drawPellets(void);
static void drawPac(void);
static void drawPacDown(void);
static void drawInspector(const ghost_t *g);
static void drawEnvelope(int x, int y);
static void drawLifeIcon(int x, int y);
static void drawHUD(void);
static void draw(void);
static void banner(const char *text, int col, int y);
static void drawLogo(int x, int y);
static void drawAttract(void);
/* ---- STEP, INPUT, HIGH SCORE ---- */
static void step(void);
static void setDir(int d);
static void pressStart(void);
static void readInput(void);
static void syncLeds(void);
static void loadBest(void);
static void saveBest(void);

#endif
