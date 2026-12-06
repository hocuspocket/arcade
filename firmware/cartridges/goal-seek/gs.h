/* Goal Seek, cartridge 05, in C: the private header.

   games/goal-seek/game.js translated line by line against console.h and
   snd.h. goal_seek.c is the one translation unit and includes the parts in
   the order of the JavaScript's banners; this header carries what the
   JavaScript keeps at module scope and at the top of create(): the
   constants of TUNING, the shapes of the state, the state itself (static,
   one copy, set again at every launch) and the prototypes, because the
   JavaScript calls a function before it is written and C may not. */
#ifndef GS_H
#define GS_H
#ifndef GS_UNITY
#error "gs.h is part of goal_seek.c and is included through it"
#endif
#include <string.h>
#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include "console.h"
#include "cart.h"
#include "snd.h"
#include "assets.h"

/* The generated file, and the names game.js gives its parts. */
static const gs_assets_t *const A = &GOAL_SEEK_ASSETS;
#define PAL (A->ui)
#define PH (A->ph)
#define FXC (A->fx)
#define SC (A->sc)
#define SPR (A->sprites)
#define BODY (A->sprites.body)
#define WIDE (A->sprites.wide)
#define HEADS (A->sprites.heads)
#define TEAMS (A->teams)
#define SQUADS (A->players)
#define VENUES (A->venues)
#define SURFACES (A->surfaces)
#define WEATHERS (A->weathers)
#define SHOTS (A->shots)
#define SEASON (A->season)
#define MUSIC (A->music)

/* JavaScript's undefined, where a helper may return it. */
#define UNDEF INT32_MIN

/* =====================================================================
   PURE: the shot program and the save layout
   ===================================================================== */
enum { SEG_TRAVEL = 1, SEG_MOVE = 2, SEG_LOOP = 3, SEG_STRIDE = 8, ASSET_VERSION = 1 };
enum {
    SV_MARK = 0, SV_HALF = 1, SV_FLAGS = 2, SV_ROUND = 3, SV_SEED = 4, SV_LINEUP = 8, SV_CUP = 14, SV_CUPOPP = 15, SV_RES = 16,
    SV_OTHER = 44, SV_BEST = 45, SV_BESTCUP = 46, SV_TROPHIES = 47, SV_SEASONS = 48, SV_VERSION = 49, SV_SCORERS = 50, SAVE_MARK = 0x47, SAVE_VERSION = 1
};
#if GS_ASSET_SEG_TRAVEL != 1 || GS_ASSET_SEG_LOOP != 3 || GS_ASSET_SEG_STRIDE != 8 || GS_ASSET_VERSION != 1
#error "goal-seek: assets.h was built by a different tool; run npm run build-goal-seek"
#endif

/* =====================================================================
   TUNING
   24.8 unless the name says ticks or px. One pixel is 256 units.
   ===================================================================== */
enum {
    ONE = 256, W = 320, H = 240, HUD_H = 20, VIEW_H = 220,
    WORLD_W = 1024, WORLD_H = 384, SURF_W = 1120, SURF_H = 384, BACK_H = 64,
    TOP_Y = 64, BOT_Y = 352, LEFT_X = 64, RIGHT_X = 960, MID_X = 512, MID_Y = 208, PITCH_L = 896,
    GOAL_Y0 = 180, GOAL_Y1 = 236, BAR_Z = 32, NET_D = 18,
    BOX_D = 112, BOX_Y0 = 128, BOX_Y1 = 288, AREA_D = 40, AREA_Y0 = 160, AREA_Y1 = 256, SPOT_D = 76, CIRCLE_R = 44, ARC_R = 40,
    CAM_MAX_X = SURF_W - W, CAM_MAX_Y = WORLD_H - VIEW_H,
    /* the ball */
    GRAV = 22, BALL_STOP = 40, BOUNCE_MIN = 72,
    PASS_MIN = 700, PASS_MAX = 1640, PASS_END = 320, LOB_VZ = 704, CROSS_VZ = 840, PUNT_VZ = 920, THROW_VZ = 520,
    SHOT_BASE = 1240, SHOT_POW = 26, SHOT_VZ_LO = 180, SHOT_VZ_HI = 540, DASH_SHOT = 160,
    DRIBBLE_X = 7, DRIBBLE_Y = 5,
    TRAP_DX = 9, TRAP_DY = 7, TRAP_Z = 12, HEAD_Z0 = 13, HEAD_Z1 = 32, FAST_BALL = 1150,
    KICK_NOGO = 12, LOSE_NOGO = 24,
    /* players */
    TOP_BASE = 300, TOP_STAT = 16, DASH_MUL = 384, CARRY_MUL = 232, SLUMP_MUL = 150, PUDDLE_MUL = 192,
    JUMP_VZ = 760, PGRAV = 40, APEX = 120, DASH_SUPER = 30,
    SLIDE_V = 720, SLIDE_T = 26, CHARGE_V = 620, CHARGE_T = 16,
    KNOCK_VZ = 560, KNOCK_V = 300, LIE_T = 40, GETUP_T = 14, INV_T = 24,
    KICK_T = 10, CELEB_T = 150, ZAP_T = 50, DIVE_T = 22, DIVE_V = 660,
    BODY_DX = 10, BODY_DY = 6,
    STA_BASE = 120, STA_STAT = 8, STA_DASH = 4, STA_REGEN = 16, STA_FOUL = 40, STA_CLEAN = 24, STA_ZAP = 32, STA_HALF = 128, STA_SLUMP = 32,
    DECIDE = 6, TACKLE_CD = 36, HOLD_T = 50, CARRY_MAX = 160,
    /* match */
    WALKON_T = 50, KICKOFF_AI = 40, KICKOFF_AUTO = 240, DEAD_T = 40, SET_T = 40, SET_FORCE = 300, GOAL_T = 180, HALF_T = 180, FULL_T = 200, PEN_T = 50, FK_RANGE = 190, FK_BEND = 12, FK_CURL = 12, FK_CURL_T = 30, PARRY_WIDE = 75, TIP_WIDE = 30,
    BANNER_T = 90, POP_T = 50
};
/* screens and phases */
enum {
    MODE_TITLE = 0, MODE_FRIENDLY = 1, MODE_FIXTURE = 2, MODE_MATCH = 3, MODE_RESULT = 4, MODE_MENU = 5, MODE_LINEUP = 6, MODE_TABLE = 7,
    MODE_BRACKET = 8, MODE_END = 9
};
enum {
    PH_WALKON = 0, PH_KICKOFF = 1, PH_PLAY = 2, PH_DEAD = 3, PH_SET = 4, PH_GOAL = 5, PH_HALF = 6, PH_FULL = 7, PH_PEN = 8,
    PH_SO_READY = 9, PH_SO_FLY = 10, PH_SO_SHOW = 11
};
enum { K_FRIENDLY = 0, K_LEAGUE = 1, K_CUP = 2, K_PENALTIES = 3, K_DEMO = 4 };
enum { CAPTAIN_SLOT = 4 };
static const char *const SLOT_NAME[6] = { "GK", "DEF", "DEF", "MID", "FWD", "FWD" };
static const int SO_ORDER[6] = { 4, 5, 3, 1, 2, 0 };
enum { R_NONE = 0, R_THROW = 1, R_CORNER = 2, R_GOALKICK = 3, R_KICKOFF = 4, R_PENALTY = 5, R_FREEKICK = 6 };
enum {
    ST_NORMAL = 0, ST_KICK = 1, ST_JUMP = 2, ST_SLIDE = 3, ST_CHARGE = 4, ST_KNOCK = 5, ST_LIE = 6, ST_GETUP = 7, ST_DIVE = 8, ST_HOLD = 9,
    ST_THROW = 10, ST_CELEB = 11, ST_ZAP = 12, ST_OFF = 13
};
enum { RO_HOLD = 0, RO_CHASE = 1, RO_PRESS = 2, RO_COVER = 3, RO_MARK = 4, RO_SUPPORT = 5, RO_RECEIVE = 6, RO_CARRY = 7 };
enum { POS_GK = 0, POS_DEF = 1, POS_MID = 2, POS_FWD = 3 };
static const int SLOT_POS[6] = { POS_GK, POS_DEF, POS_DEF, POS_MID, POS_FWD, POS_FWD };
enum { ORD_NONE = 0, ORD_SHOOT = 1, ORD_PASS = 2 };
enum { MS_TITLE = 0, MS_MATCH = 1, MS_FINAL = 2 };
/* formation: [distance from own goal line, across from the middle] px for GK, DEF, DEF, MID, FWD, FWD */
static const int FORM[6][2] = { { 14, 0 }, { 196, -62 }, { 196, 62 }, { 380, 0 }, { 574, -54 }, { 574, 54 } };
static const int FORM_LO[6] = { 8, 80, 80, 150, 250, 250 }, FORM_HI[6] = { 40, 520, 520, 700, 836, 836 };
static const int TACTIC[3] = { 56, 0, -56 };
static const char *const TACTIC_NAME[3] = { "ATTACK", "BALANCED", "DEFEND" };

/* =====================================================================
   STATE
   Fixed pools, one copy each, set again by init on every launch.
   ===================================================================== */
#define TEXT_N 48                /* room for any banner, sub line or pop the cartridge composes */

typedef struct {
    int32_t tick, mode, paused, idle, hold, row;
    int32_t opp, venue, weather, halfLen;
    uint8_t lineup[6];
    int32_t auto_, autoSeason, stayResult, penMode, fixtureNext;
    int32_t seed, over, musicOn, musicSlot, hitT, kickT, bounceT;
} gs_s_t;

typedef struct {
    int32_t on, turn, first;
    int8_t goals[2], kicks[2], marks[64];
    int32_t winner, kicker, keeper, scored;
} gs_so_t;

typedef struct {
    int32_t phase, t, half, clock, halfTicks, monthTicks, month, venue;
    const gs_surface_t *surf;
    int32_t surfKind;
    const gs_weather_t *wea;
    int32_t home, away, kickFirst, kick, restart, rteam, rx, ry, taker;
    char banner[TEXT_N];
    int32_t bannerT, bannerCol;
    char sub[TEXT_N];
    int32_t subT, strip;
    int32_t wx, wy, windStr, windAng, gustT, gustOn, boltT, flashT, warn, pud;
    int32_t camX, camY, freeze, shake, goalFlash, cardT, cardX, cardY, cardCol, teach, ease, sharp, intro, lastTouch, penAim, penKeeper, penLive, friendly, final_;
    uint32_t seed;
    int32_t done;
    int32_t kind, aiCap, fixture, cupStage;
    gs_so_t so;
} gs_m_t;

typedef struct {
    int32_t ti, kitSide, gk, dir, score, points, cleanT, allow, tactic, pace, passRate, shootDist, dirty;
    int32_t press, line, rush, superUse, human, shots, onTarget, fouls, poss, supers, pens;
} gs_team_s;

typedef struct {
    int32_t i, team, slot, pid, pos;
    const char *tag;
    int32_t x, y, z, vx, vy, vz, wx, wy, face, view;
    int32_t state, st, anim, sta, staMax, spd, pow, ctl, tkl, kpr, shot, head, top;
    int32_t role, tx, ty, ax, ay, nogo, inv, flash, dash, dashDir, tapL, tapR, prevL, prevR;
    int32_t tackCD, hitBall, hitMask, order, holdT, off, captain, aimV, superArm, dashBall, airKick;
    int32_t human, dashT;
} gs_player_s;

typedef struct {
    int32_t x, y, z, vx, vy, vz, owner, last, lastTeam, passTo, shot, shotTeam, power, flags;
    int32_t relaunch, spin, inNet, hitMask, shooter, onTarget, deadT, shotDist, shotT, isShot, curl, curlT;
} gs_ball_s;

typedef struct { int32_t x, y; } gs_v_s;
typedef struct { int32_t alive, x, y, t, kind; } gs_dust_s;
typedef struct { int32_t alive, x, y, t; char text[TEXT_N]; int32_t col; } gs_pop_s;
typedef struct { int32_t alive, x, y, z, t, kind; } gs_trail_s;
typedef struct { int32_t team; const char *tag; int32_t month, half, own, super_; } gs_scorer_s;

typedef struct {
    int32_t shots, onTarget, goals, saves, parries, posts, passes, lobs, tackles, slides, charges, fouls, knockdowns;
    int32_t penalties, penGoals, expiries, supers, superGoals, superByShot[GS_SHOT_COUNT], restarts[7];
    int32_t maxStall, signedOff, zaps, bolts, headers, volleys, blocks, interceptions, playTicks, possTicks[2];
    int32_t offScreen, outOfBounds, matches, popOverflow;
} gs_stats_s;

typedef struct {
    int32_t on, late, round;
    uint32_t seed;
    uint8_t *lineup;             /* S.lineup itself, as in the JavaScript */
    int32_t cup, cupOpp, otherSemi;
    int16_t res[28];
    uint8_t sc[12];
    int32_t finish, champion, lastRound, lostTie, out;
} gs_sea_s;

/* A goal's front: a sprite painted at kickoff, the shape makeGoalSprite gives it. */
enum { GOAL_W = 37, GOAL_H = 93 };
typedef struct {
    con_sprite_t s;
    uint8_t data[GOAL_W * GOAL_H];
    int32_t u0, v0, line, back;
} gs_goal_s;

/* A sound: the rows of a sequence and how many. */
typedef struct { const snd_row_t *rows; int n; } gs_sfx_t;

static con_t *con;
static gs_s_t S;
static gs_m_t M;
static gs_team_s TM[2];
static gs_player_s PL[12];
static gs_ball_s B;
static int32_t SHST[18], PRED[18];
static gs_ball_s PB;              /* the prediction ball: only x, y, z and the velocities are used */
static gs_v_s V;
static gs_dust_s DUST[16];
static gs_pop_s POPS[12];
static gs_trail_s TRAIL[24];
static int32_t PUD[16 * 4];
static gs_scorer_s SCORERS[24];
static int32_t nScorers;
static uint8_t ORDER[20];
static int32_t SKEY[20];
static gs_stats_s STATS;
static gs_sea_s SEA;
static uint8_t SAVE[256];
static uint8_t FLASH[256];
static uint8_t KIT[12][256];
static uint8_t COVER_KIT[256];
static int palDone;
static con_surface_t PITCH;
static gs_goal_s GOALF[2];
static int32_t F_STAND, F_RUN, F_KICK0, F_KICK1, F_JUMP, F_HEADER, F_VOLLEY, F_CHARGE, F_THROW,
    F_CELEB0, F_CELEB1, F_GKREADY, F_GKHOLD, F_GETUP, F_SLUMP;
static int32_t WF_SLIDE, WF_FLAT, WF_KNOCK, WF_DIVE;
enum { SURF_GRASS = 0, SURF_TARMAC = 1, SURF_SAND = 2, SURF_MUD = 3, SURF_ICE = 4, SURF_SNOW = 5 };


/* =====================================================================
   PROTOTYPES
   The JavaScript calls a function before it is written; C declares them
   all here, in the order of the parts.
   ===================================================================== */
static void loadPalette(con_t *g);
static void loadScenery(con_t *g, int venue, int32_t tr, int32_t tg, int32_t tb);
static uint8_t *kitRemap(uint8_t *m, int team, int side, int keeper, int skin, int hair);
static void shotStart(const int32_t *segs, int off, int32_t *st);
static void shotPos(const int32_t *segs, int off, int32_t *st);
static int shotTick(const int32_t *segs, int off, int len, int32_t *st);
static int32_t monthOf(int32_t clock, int32_t halfTicks);
static int32_t regimeFoul(int32_t points, int32_t add, int32_t threshold);
static int32_t regimeClean(int32_t points, int32_t cleanT, int32_t limit);
static uint32_t xorshift(uint32_t s);
static uint32_t quickResult(uint32_t seed, int32_t ra, int32_t rb, int32_t *out);
static int tableBefore(const int32_t *a, const int32_t *b);
static int32_t lobSpeed(int32_t d, int32_t vz, int32_t grav);
static int32_t rollSpeed(int32_t d, int32_t roll, int32_t end, int32_t lo, int32_t hi);
static int shootoutOver(const int8_t *goals, const int8_t *kicks, int n);
static uint8_t *packSeason(const gs_sea_s *o, uint8_t *b);
static gs_sea_s *unpackSeason(const uint8_t *b, gs_sea_s *o);
static uint32_t hash2(int32_t x, int32_t y, int32_t salt);
static void palEntry(con_t *g, int i, int from);
static void drawCover(con_t *g, int ox, int oy, int w, int h, int tick);
static int32_t bodyIndex(const char *name);
static int32_t wideIndex(const char *name);
static void assetsInit(void);
static void saveWrite(void);
static void saveOptions(void);
static void saveSeason(void);
static void play(gs_sfx_t rows);
static void playKick(gs_sfx_t rows);
static void playHit(gs_sfx_t rows);
static const char *musicFile(int slot);
static void wantMusic(int slot);
static int32_t mn(int32_t a, int32_t b);
static int32_t mx(int32_t a, int32_t b);
static int32_t clamp(int32_t v, int32_t lo, int32_t hi);
static int32_t sgn(int32_t v);
static int32_t dirTo(int32_t dx, int32_t dy, int32_t speed);
static int32_t speedOf(int32_t vx, int32_t vy);
static int32_t ownLine(const gs_team_s *t);
static int32_t attackLine(const gs_team_s *t);
static int32_t uOf(const gs_team_s *t, int32_t x);
static int32_t goalDist(const gs_player_s *p);
static int inOwnBox(int ti, int32_t x, int32_t y);
static gs_player_s *keeperOf(int ti);
static int canAct(const gs_player_s *p);
static int isDown(const gs_player_s *p);
static int canTouch(const gs_player_s *p);
static gs_player_s *captainOf(void);
static int fromBehind(const gs_player_s *p, const gs_player_s *q);
static void setText(char *dst, const char *src);
static void pop(int32_t x, int32_t y, const char *text, int32_t col);
static void dust(int32_t x, int32_t y, int32_t kind);
static void trail(int32_t x, int32_t y, int32_t z, int32_t kind);
static void banner(const char *text, int32_t col, const char *sub, int strip);
static int inPuddle(int32_t x, int32_t y);
static void makeGoalSprite(gs_goal_s *g, int32_t back, int32_t line);
static void plot(gs_goal_s *g, int32_t x, int32_t y, int32_t z, int c);
static void paintGoal(int gi);
static int ring(int32_t dx, int32_t dy, int32_t r);
static int isLine(int32_t x, int32_t y);
static int groundPixel(int odd, uint32_t lo, int kind, int32_t x, int32_t y, uint32_t h);
static int puddleAt(int32_t x, int32_t y, uint32_t rows);
static uint32_t puddleRows(int32_t y);
static int backPixel(int kind, int32_t u, int32_t v, int32_t salt);
static void makePuddles(int32_t count, uint32_t seed);
static void paintPitch(int vi, int wi, uint32_t seed);
static void camTarget(void);
static void camera(int snap);
static void touch(void);
static void impact(int32_t frz, int32_t shk);
static void gain(gs_player_s *p);
static void release(gs_player_s *p, int anim);
static void kickToward(gs_player_s *p, int32_t tx, int32_t ty, int32_t speed, int32_t vz);
static void attachBall(gs_player_s *p);
static int ballPhysics(gs_ball_s *b, const gs_surface_t *su, int wind);
static void ballEdges(int32_t px0);
static void ballStep(void);
static void superRelease(gs_player_s *p);
static void superEnd(int keepVel);
static void superStep(void);
static int knockDown(gs_player_s *q, int32_t dir, int32_t cost);
static void signOff(gs_player_s *p);
static int32_t topSpeed(const gs_player_s *p);
static void steer(gs_player_s *p, int32_t tx, int32_t ty);
static void jump(gs_player_s *p);
static void startSlide(gs_player_s *p);
static void startCharge(gs_player_s *p);
static void foul(gs_player_s *p, gs_player_s *q, const char *why);
static void slideHits(gs_player_s *p);
static void chargeHits(gs_player_s *p);
static void stepPlayer(gs_player_s *p);
static void bodies(void);
static void anchor(const gs_team_s *t, gs_player_s *p, int phase);
static int nearestOpp(const gs_player_s *p, int32_t maxD);
static int nearestTo(int32_t x, int32_t y, int team, int32_t maxD);
static int laneBlocked(const gs_player_s *p, const gs_player_s *q);
static int bestPass(const gs_player_s *p, int32_t face);
static int stickPass(const gs_player_s *p, int32_t sx, int32_t sy);
static void passTo(gs_player_s *p, gs_player_s *q, int forceLob);
static void shoot(gs_player_s *p, int32_t aimV, int dashBonus);
static int wantSuper(const gs_player_s *p);
static void carrierThink(gs_player_s *p);
static void teamThink(int ti);
static void tryTackle(gs_player_s *p, const gs_player_s *c, int32_t reach);
static void aiPlayer(gs_player_s *p);
static int predictCross(const gs_player_s *k, int32_t *out);
static void keeperThink(gs_player_s *k);
static void distribute(gs_player_s *k);
static int keeperHands(gs_player_s *k);
static void possession(void);
static int wantShotFrom(const gs_player_s *p);
static void header(gs_player_s *p, int volley);
static void goalLineOut(int side);
static void touchlineOut(void);
static void restartAt(int kind, int team, int32_t x, int32_t y);
static void awardPenalty(int team);
static void goalScored(int side);
static void regimeTick(void);
static void weatherTick(void);
static void tint(void);
static void setupTeam(int side, int ti, int kitSide, int keeperKit, int human, const uint8_t *squadPick);
static void startMatch(int homeTi, int awayTi, int venue, int weather, uint32_t seed, int kind);
static void placeKickoff(int team);
static void setupKickoff(int team);
static void setupSetPiece(void);
static void takeSetPiece(gs_player_s *taker);
static void takePenalty(gs_player_s *taker, int32_t aim);
static int32_t fkSide(int32_t v);
static void freeKickShot(gs_player_s *taker, int32_t aim);
static void startShootout(void);
static void soSetup(void);
static void soResult(int scored, const char *word);
static void halfTime(void);
static void secondHalf(void);
static void fullTime(void);
static void humanCaptain(gs_player_s *p);
static void updatePlay(void);
static void updateDead(int moveAI, int still);
static void updateMatch(void);
static void decayFx(void);
static uint32_t fixtureSeed(int f);
static uint8_t *table(void);
static int positionOf(int team);
static void newSeason(void);
static void nextTie(void);
static int oppOf(void);
static void playTie(void);
static void simulateRound(int r);
static int quickTie(int a, int b, int salt);
static void matchOver(void);
static void afterResult(void);
static void toTitle(void);
static int *menuRows(void);
static void openMenu(void);
static void updateMenu(void);
static void openSeasonStep(void);
static void openLineup(void);
static void updateLineup(void);
static int friendlyVenue(void);
static int friendlyWeather(void);
static void openFriendly(void);
static void openFixture(void);
static void kickOff(void);
static void updateFriendly(void);
static void updateTable(void);
static void updateBracket(void);
static void updateEnd(void);
static void startDemo(void);
static int anyButton(void);
static void update(con_t *c);
static const char *itos(int32_t v, char *buf);
static int32_t screenX(int32_t x, int32_t y);
static int32_t screenY(int32_t y, int32_t z);
static void drawShadows(void);
static void drawPlayer(const gs_player_s *p);
static void drawBall(void);
static void drawEntities(void);
static void drawFx(void);
static void drawWeather(void);
static void drawCursor(void);
static void drawPops(void);
static void drawBanner(void);
static int shirtOf(int side);
static void drawHud(void);
static void drawMinimap(void);
static void prompt(const char *txt);
static void drawMatch(void);
static void drawDev(void);
static void drawTitle(void);
static void row(int y, const char *label, const char *value, int on);
static const char *upper(const char *s, char *buf, size_t n);
static void drawFriendly(void);
static void drawFixture(void);
static const char *ordinal(int32_t n, char *buf, size_t size);
static void drawMenu(void);
static void statBar(int x, int y, const char *label, int32_t v);
static void drawLineup(void);
static void drawTable(void);
static void bracketLine(int y, int a, int b, int winner, int decided);
static void drawBracket(void);
static void drawEnd(void);
static void drawResult(void);
static void draw(con_t *c);

#endif
