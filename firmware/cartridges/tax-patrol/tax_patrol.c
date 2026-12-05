/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/tax-patrol/game.js.
   Change the JavaScript and run: npm run jsc -- tax-patrol; then the host replay. */
#include <stdint.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "jsc_rt.h"
#include "assets.h"
#include "tax_patrol.h"

#if defined(__GNUC__)
#pragma GCC diagnostic ignored "-Wunused-variable"
#pragma GCC diagnostic ignored "-Wunused-function"
#pragma GCC diagnostic ignored "-Wunused-parameter"
#pragma GCC diagnostic ignored "-Wunused-but-set-variable"
#pragma GCC diagnostic ignored "-Wunused-const-variable"
#endif

static con_t *jc;                     /* the console, set on every entry from the shell */
static int32_t jcx, jcy, jcw, jch;     /* the menu card, while the cover draws */

struct tpg_S;
struct tpg_jet;
struct tpg_cam;
struct tpg_rets;
struct tpg_puffs;
struct tpg_msl;
struct tpg_parts;
struct tpg_stats_ret;
struct tpg_S {
    int32_t mode;
    int32_t view;
    int32_t nextView;
    int32_t viewT;
    int32_t tick;
    int32_t t;
    int32_t day;
    int32_t pickDay;
    int32_t elapsed;
    int32_t got;
    int32_t need;
    int32_t missiles;
    int32_t armT;
    int32_t autopilot;
    int32_t invert;
    int32_t clouds;
    int32_t setOpen;
    int32_t setRow;
    int32_t paused;
    int32_t god;
    int32_t over;
    int32_t fired;
    int32_t fetched;
    int32_t flown;
    int32_t result;
    int32_t grade;
    int32_t best;
    int32_t unlocked;
    int32_t allDone;
    int32_t lightKey;
    int32_t flash;
    int32_t haze;
};
struct tpg_jet {
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t yaw;
    int32_t pitch;
    int32_t bank;
    int32_t speed;
    int32_t roll;
    int32_t rollT;
    int32_t rollDir;
    int32_t pulling;
};
struct tpg_cam {
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t yaw;
    int32_t pitch;
    int32_t bank;
};
struct tpg_rets {
    int32_t alive;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t ph;
};
struct tpg_puffs {
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t r;
};
struct tpg_msl {
    int32_t alive;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t vx;
    int32_t vy;
    int32_t vz;
    int32_t tgt;
    int32_t life;
};
struct tpg_parts {
    int32_t kind;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t life;
    int32_t max;
};
struct tpg_stats_ret {
    int32_t mode;
    int32_t day;
    int32_t got;
    int32_t need;
    int32_t elapsed;
    int32_t fired;
    int32_t fetched;
    int32_t view;
    int32_t samples;
    int32_t spritePx;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t ground;
    int32_t ticks;
    int32_t grade;
};

static const snd_row_t jsc_rows0[3] = { { 0, 1, 659, 6, 110, 2 }, { 8, 1, 880, 6, 110, 2 }, { 8, 1, 1319, 14, 120, 1 } };
static const snd_row_t jsc_rows1[3] = { { 0, 1, 1568, 5, 130, 1 }, { 5, 1, 2093, 10, 140, 1 }, { 0, 2, 523, 12, 110, 1 } };
static const snd_row_t jsc_rows2[3] = { { 0, 1, 1047, 5, 130, 1 }, { 5, 1, 1319, 5, 130, 1 }, { 5, 1, 1568, 10, 140, 1 } };
static const snd_row_t jsc_rows3[5] = { { 0, 1, 784, 14, 120, 1 }, { 14, 1, 659, 14, 120, 1 }, { 14, 1, 523, 14, 120, 1 }, { 14, 1, 392, 40, 120, 1 }, { 0, 2, 196, 40, 100, 1 } };
static const snd_row_t jsc_rows4[6] = { { 0, 1, 784, 8, 140, 2 }, { 8, 1, 988, 8, 140, 2 }, { 8, 1, 1175, 8, 140, 2 }, { 8, 1, 1568, 24, 150, 1 }, { 0, 2, 392, 24, 120, 1 }, { 24, 2, 523, 30, 120, 1 } };
static const char * const tp_K_MANUAL_HEADS_a0[6] = {
    "TAX PATROL",
    "CONTROLS",
    "THE DAY",
    "MISSILES",
    "VIEWS",
    "THE PLACES"
};

const struct tp_K_MANUAL_HEADS_t tp_K_MANUAL_HEADS = { .items = tp_K_MANUAL_HEADS_a0, .items_len = 6 };

static const char * const tp_K_MANUAL_a0[48] = {
    "TAX PATROL",
    "THE LAST WEEK OF JANUARY. THE YEAR'S RETURNS ARE",
    "ADRIFT OVER THE LAKE COUNTRY AND HMRC HAS SENT ITS",
    "PATROL JET TO BRING THEM IN. THE JET CANNOT CRASH:",
    "IT PULLS UP ON ITS OWN BEFORE THE HILLS.",
    "CONTROLS",
    "D-PAD LEFT   BANK AND TURN.",
    "D-PAD RIGHT",
    "D-PAD UP     CLIMB. DOWN DIVES. SWAP THEM IN",
    "             THE SETTINGS.",
    "A            HOLD FOR THE AFTERBURNER.",
    "B            FIRE A MISSILE TO FETCH A RETURN.",
    "C            SWITCH VIEW: CHASE OR TOP DOWN.",
    "D            BARREL ROLL.",
    "START        PAUSE.",
    "SELECT       SETTINGS, ON THE TITLE OR PAUSED.",
    "THE DAY",
    "EVERY DAY IS ONE SORTIE. THE SUN SINKS AS THE",
    "CLOCK AT THE TOP RUNS DOWN; COLLECT EVERY RETURN",
    "BEFORE IT SETS. FLY THROUGH ONE TO COLLECT IT.",
    "THE RADAR AT THE BOTTOM RIGHT SHOWS THE ONES",
    "AROUND YOU, AHEAD AT THE TOP. SOME FLOAT LOW",
    "OVER THE WATER, SOME HIGH IN THE CLOUD.",
    "THE SOONER THE LAST ONE IS IN, THE BETTER THE",
    "GRADE. FIVE DAYS, THE LAST ONE 31 JANUARY.",
    "MISSILES",
    "FOUR ON THE RAILS. A MISSILE FLIES TO THE",
    "NEAREST RETURN AHEAD OF THE NOSE AND BRINGS IT",
    "IN. WITH NOTHING AHEAD IT FLIES STRAIGHT AND",
    "FALLS. ONE RE-ARMS EVERY FIVE SECONDS.",
    "VIEWS",
    "CHASE: BEHIND THE JET, THE HORIZON AHEAD.",
    "TOP DOWN: NORTH UP, THE JET'S SHADOW SAYS HOW",
    "HIGH IT IS.",
    "SETTINGS: CLOUDS HIGH, HIGH AND LOW, LOW OR OFF.",
    "HIGH AT FIRST: THIN STREAKS FAR OVERHEAD, OUT OF",
    "THE WAY. THE DISTANT HAZE ON OR OFF, OFF AT FIRST",
    "SO EVERY PIXEL STAYS CRISP. UP CLIMBS OR DIVES.",
    "THE RETURNS ARE WHERE THEY ARE EITHER WAY.",
    "THE PLACES",
    "THE LAKES AND THE HARBOUR CITY ARE MADE UP.",
    "WEDNESDAY IS THE REAL JURASSIC COAST IN DORSET:",
    "DURDLE DOOR, LULWORTH COVE, CORFE CASTLE, OLD",
    "HARRY ROCKS, STUDLAND, SANDBANKS, POOLE HARBOUR",
    "AND BROWNSEA ISLAND, THE HILLS STRETCHED UPWARD.",
    "MAP DATA: OPENSTREETMAP CONTRIBUTORS, ODBL.",
    "HEIGHTS: MAPZEN TERRAIN TILES, FROM SRTM,",
    "EU-DEM, ETOPO1 AND OTHERS."
};

const struct tp_K_MANUAL_t tp_K_MANUAL = { .items = tp_K_MANUAL_a0, .items_len = 48 };

static const uint8_t tp_K_BAY_d0[16] = {
    0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5,
};

const struct tp_K_BAY_t tp_K_BAY = { .items = tp_K_BAY_d0, .items_len = 16 };

static const char * const tp_K_GRADES_a0[4] = {
    "S",
    "A",
    "B",
    "C"
};

const struct tp_K_GRADES_t tp_K_GRADES = { .items = tp_K_GRADES_a0, .items_len = 4 };

static const char * const tp_K_CLOUD_NAMES_a0[4] = {
    "HIGH",
    "HIGH + LOW",
    "LOW",
    "OFF"
};

const struct tp_K_CLOUD_NAMES_t tp_K_CLOUD_NAMES = { .items = tp_K_CLOUD_NAMES_a0, .items_len = 4 };

static const int32_t tp_K_SFX_GRAB_d1[6] = {
    0,1,1047,5,130,1,
};
static const int32_t tp_K_SFX_GRAB_d2[6] = {
    5,1,1319,5,130,1,
};
static const int32_t tp_K_SFX_GRAB_d3[6] = {
    5,1,1568,10,140,1,
};
static const int32_t * const tp_K_SFX_GRAB_a0[3] = {
    tp_K_SFX_GRAB_d1,
    tp_K_SFX_GRAB_d2,
    tp_K_SFX_GRAB_d3
};

const struct tp_K_SFX_GRAB_t tp_K_SFX_GRAB = { .items = tp_K_SFX_GRAB_a0, .items_len = 3 };

static const int32_t tp_K_SFX_FETCH_d1[6] = {
    0,1,1568,5,130,1,
};
static const int32_t tp_K_SFX_FETCH_d2[6] = {
    5,1,2093,10,140,1,
};
static const int32_t tp_K_SFX_FETCH_d3[6] = {
    0,2,523,12,110,1,
};
static const int32_t * const tp_K_SFX_FETCH_a0[3] = {
    tp_K_SFX_FETCH_d1,
    tp_K_SFX_FETCH_d2,
    tp_K_SFX_FETCH_d3
};

const struct tp_K_SFX_FETCH_t tp_K_SFX_FETCH = { .items = tp_K_SFX_FETCH_a0, .items_len = 3 };

static const int32_t tp_K_SFX_CLEAR_d1[6] = {
    0,1,784,8,140,2,
};
static const int32_t tp_K_SFX_CLEAR_d2[6] = {
    8,1,988,8,140,2,
};
static const int32_t tp_K_SFX_CLEAR_d3[6] = {
    8,1,1175,8,140,2,
};
static const int32_t tp_K_SFX_CLEAR_d4[6] = {
    8,1,1568,24,150,1,
};
static const int32_t tp_K_SFX_CLEAR_d5[6] = {
    0,2,392,24,120,1,
};
static const int32_t tp_K_SFX_CLEAR_d6[6] = {
    24,2,523,30,120,1,
};
static const int32_t * const tp_K_SFX_CLEAR_a0[6] = {
    tp_K_SFX_CLEAR_d1,
    tp_K_SFX_CLEAR_d2,
    tp_K_SFX_CLEAR_d3,
    tp_K_SFX_CLEAR_d4,
    tp_K_SFX_CLEAR_d5,
    tp_K_SFX_CLEAR_d6
};

const struct tp_K_SFX_CLEAR_t tp_K_SFX_CLEAR = { .items = tp_K_SFX_CLEAR_a0, .items_len = 6 };

static const int32_t tp_K_SFX_SUNSET_d1[6] = {
    0,1,784,14,120,1,
};
static const int32_t tp_K_SFX_SUNSET_d2[6] = {
    14,1,659,14,120,1,
};
static const int32_t tp_K_SFX_SUNSET_d3[6] = {
    14,1,523,14,120,1,
};
static const int32_t tp_K_SFX_SUNSET_d4[6] = {
    14,1,392,40,120,1,
};
static const int32_t tp_K_SFX_SUNSET_d5[6] = {
    0,2,196,40,100,1,
};
static const int32_t * const tp_K_SFX_SUNSET_a0[5] = {
    tp_K_SFX_SUNSET_d1,
    tp_K_SFX_SUNSET_d2,
    tp_K_SFX_SUNSET_d3,
    tp_K_SFX_SUNSET_d4,
    tp_K_SFX_SUNSET_d5
};

const struct tp_K_SFX_SUNSET_t tp_K_SFX_SUNSET = { .items = tp_K_SFX_SUNSET_a0, .items_len = 5 };

static const int32_t tp_K_SFX_DAY_d1[6] = {
    0,1,659,6,110,2,
};
static const int32_t tp_K_SFX_DAY_d2[6] = {
    8,1,880,6,110,2,
};
static const int32_t tp_K_SFX_DAY_d3[6] = {
    8,1,1319,14,120,1,
};
static const int32_t * const tp_K_SFX_DAY_a0[3] = {
    tp_K_SFX_DAY_d1,
    tp_K_SFX_DAY_d2,
    tp_K_SFX_DAY_d3
};

const struct tp_K_SFX_DAY_t tp_K_SFX_DAY = { .items = tp_K_SFX_DAY_a0, .items_len = 3 };

static const int32_t tp_K_HAZE_EDGE_d0[3] = {
    60,150,280,
};

const struct tp_K_HAZE_EDGE_t tp_K_HAZE_EDGE = { .items = tp_K_HAZE_EDGE_d0, .items_len = 3 };

static const int32_t tp_K_BOUNCE_d0[6] = {
    -3,-4,-3,-2,-1,0,
};

const struct tp_K_BOUNCE_t tp_K_BOUNCE = { .items = tp_K_BOUNCE_d0, .items_len = 6 };

static const char TITLE[] = "TAX PATROL";
static const char TAGLINE[] = "Every return in before the sun goes down.";
static const char BLURB[] = "Fly the patrol jet over lake country at the end of January. Returns float over the water and in the clouds: fly through them or send a missile to fetch them, and file the day's batch before sunset.";
static const char PRE_STYLE[] = "margin:0 0 4px;font-family:\"IBM Plex Mono\",monospace;font-size:12.5px;line-height:1.55;color:var(--muted);white-space:pre-wrap;";
static const int32_t MAP = 512;
static const int32_t MAPM = 511;
static const int32_t MAPQ = 131072;
static const int32_t MAPQM = 131071;
static const int32_t HALFQ = 65536;
static const int32_t LIT_LO = 16;
static const int32_t LIT_HI = 120;
static const int32_t FX_LO = 160;
static const int32_t FX_HI = 176;
static const int32_t TOWN_LO = 196;
static const int32_t TOWN_HI = 221;
static const int32_t ONE = 256;
static const int32_t HU = 1280;
static const int32_t UH = 51;
static const int32_t SPD_CRUISE = 140;
static const int32_t SPD_BURN = 260;
static const int32_t SPD_ACCEL = 3;
static const int32_t BANK_MAX = 10240;
static const int32_t BANK_RATE = 400;
static const int32_t TURN = 430;
static const int32_t PITCH_MAX = 4600;
static const int32_t PITCH_RATE = 220;
static const int32_t CLEAR = 16;
static const int32_t FLOOR = 8;
static const int32_t PULL = 640;
static const int32_t CEIL = 76800;
static const int32_t ROLL_TICKS = 40;
static const int32_t ROLL_STEP = 1638;
static const int32_t K_UP = 1;
static const int32_t K_DOWN = 2;
static const int32_t K_LEFT = 4;
static const int32_t K_RIGHT = 8;
static const int32_t K_BURN = 16;
static const int32_t GRAB_XY = 1024;
static const int32_t GRAB_Z = 3584;
static const int32_t MSL_SPEED = 600;
static const int32_t MSL_TURN = 2;
static const int32_t COVER_BASE = 120;
static const int32_t COVER_ROOM = 40;
static uint8_t COVER_MAP[256];
static int32_t COVER_SRC[40];
static int32_t COVER_SRC_len;
static uint8_t COVER_FOLD[256];
static int32_t CV_SKY[3];
static int32_t CV_SKY_len;
static int32_t CV_WATER[3];
static int32_t CV_WATER_len;
static int32_t CV_HAZE;
static int32_t CV_GLINT;
static int32_t CV_FOAM;
static int32_t CV_HILL[4];
static int32_t CV_HILL_len;
static struct tp_spr CV_SUN;
static struct tp_spr CV_JET;
static struct tp_spr CV_RET[2];
static int32_t CV_RET_len;
static struct tp_spr CV_SPARK;
static struct tp_spr CV_FLAME;
static int32_t CV_WHITE;
static const int32_t W = 320;
static const int32_t H = 240;
static const int32_t COLS = 160;
static const int32_t STEPS = 152;
static const int32_t BIN = 8;
static const int32_t NBINS = 20;
static const int32_t CAM_BACK = 3584;
static const int32_t CAM_UP = 3584;
static const int32_t CAM_NEAR = 384;
static const int32_t HORIZON = 104;
static const int32_t SUN_YAW = 32768;
static const int32_t RE_ARM = 300;
static const int32_t RAILS = 4;
static const int32_t MSL_LIFE = 150;
static const int32_t MSL_POOL = 6;
static const int32_t PART_POOL = 72;
static const int32_t TRAIL_N = 20;
static const int32_t BB_MAX = 200;
static const int32_t CARD_TICKS = 150;
static const int32_t LOW_TIME = 600;
static const int32_t VIEW_FADE = 14;
static const int32_t MODE_TITLE = 0;
static const int32_t MODE_CARD = 1;
static const int32_t MODE_FLY = 2;
static const int32_t MODE_CLEAR = 3;
static const int32_t MODE_SUNSET = 4;
static const int32_t MODE_END = 5;
static const int32_t VIEW_CHASE = 0;
static const int32_t VIEW_TOP = 1;
static const int32_t PT_SMOKE = 1;
static const int32_t PT_SPARK = 2;
static const int32_t PT_SPRAY = 3;
static const int32_t SAVE_MARK = 167;
static const int32_t SV_MARK = 0;
static const int32_t SV_UNLOCK = 1;
static const int32_t SV_INVERT = 2;
static const int32_t SV_DONE = 3;
static const int32_t SV_BEST = 4;
static const int32_t SV_HAZE = 14;
static const int32_t SV_CLOUDS = 15;
static const int32_t RET_MAX = 20;
static const int32_t PUFF_MAX = 160;
static const int32_t HI_MAX = 24;
static const int32_t SET_ROWS = 3;
static const uint8_t *HM;
static const uint8_t *CM;
static int32_t worldNow;
static const uint8_t *LV_H[16];
static int32_t LV_H_len;
static const uint8_t *LV_C[16];
static int32_t LV_C_len;
static int32_t LV_FROM[16];
static int32_t LV_FROM_len;
static struct tpg_S S;
static struct tpg_jet jet;
static struct tpg_cam cam;
static struct tpg_rets rets[20];
static int32_t rets_len;
static struct tpg_puffs puffs[160];
static int32_t puffs_len;
static int32_t nPuffs;
static int32_t hiX[24];
static int32_t hiY[24];
static int32_t hiW[24];
static int32_t nHi;
static struct tpg_msl msl[6];
static int32_t msl_len;
static struct tpg_parts parts[72];
static int32_t parts_len;
static int32_t *trail;
static int32_t trailHead;
static const int32_t NKEYS = 4;
static int32_t sunElev;
static jsc_str_t playing;
static int32_t partNext;
static uint8_t *frame;
static uint8_t *F;
static int32_t *ybuf;
static int32_t *hc;
static uint8_t hazeA[160];
static uint8_t hazeB[160];
static uint8_t hazeT[160];
static int32_t *colAng;
static uint8_t *occ;
static int32_t binZ[20];
static int32_t fxq;
static int32_t fyq;
static int32_t rxq;
static int32_t ryq;
static int32_t horizon;
static int32_t tanQ8;
static int32_t samples;
static int32_t drawn;
static int32_t PX;
static int32_t PY;
static int32_t PZ;
static int32_t *BB_Z;
static int32_t *BB_X;
static int32_t *BB_Y;
static int32_t *BB_K;
static int32_t *BB_O;
static int32_t nBB;
static const int32_t BK_PUFF = 1;
static const int32_t BK_RET = 2;
static const int32_t BK_MSL = 3;
static const int32_t BK_PART = 4;
static const int32_t BK_MARK = 5;
static int32_t inCloud;
static const int32_t PS = 3;
static const int32_t PL = 2;
static const int32_t EDGE = 96;
static const int32_t LOGO_X = 58;
static const int32_t LOGO_Y = 50;
static const int32_t BADGE_Y = 33;
static const int32_t FLY_T = 18;
static const int32_t FLY_GAP = 7;
static const int32_t FLY_FROM = 10;
static const int32_t BADGE_AT = 63;
static const int32_t WING_AT = 77;
static const int32_t WING_T = 16;
static const int32_t GLINT_AT = 93;
static const int32_t SHEEN_AT = 123;
static const int32_t SKY_LO = 178;
static const int32_t SKY_HI = 184;
static const int32_t TXT = 2;
static const int32_t SHD = 1;
static int32_t DIGEST[24];
static int32_t drawTop__ox;
static int32_t drawTop__oy;
static int32_t drawTop__nLow;

static int32_t coverColour(int32_t i);
static struct tp_spr *coverSprite(const struct tp_spr *spr);
static void useWorld(int32_t w);
static void loadPalette(const uint8_t *p);
static void loadSave(void);
static void toTitle(void);
static void applyLight(int32_t elapsed, int32_t total);
static int32_t argInt(const char *name);
static void startDay(int32_t d);
static void update(void);
static void draw(void);
static int32_t *stateDigest(void);
static struct tpg_stats_ret *stats(void);
static void drawCover(int32_t w_2, int32_t h, int32_t tick);
static void place(int32_t day);
static void resetJet(void);
static void music(int32_t d_2);
static int32_t lightAt(int32_t elapsed_2, int32_t total_2, int32_t keys);
static void blendEntry(int32_t i_2, const uint8_t *a, const uint8_t *b, int32_t t);
static void settingsStep(void);
static void engineSound(void);
static int32_t keysNow(void);
static int32_t autoKeys(void);
static void fire(void);
static void flightStep(struct tpg_jet *j, int32_t keys_2, const uint8_t *H_2);
static void camStep(void);
static void stepParts(void);
static void stepMissiles(void);
static int32_t grabbed(int32_t dx, int32_t dy, int32_t dz, int32_t reach);
static int32_t wrapDelta(int32_t d_3);
static void collect(int32_t k, int32_t byMissile);
static void sunset(void);
static void drawTop(void);
static void drawChase(void);
static void drawLogo(void);
static void hud(void);
static void screens(void);
static int32_t groundAt(const uint8_t *H_3, int32_t x, int32_t y);
static int32_t wrapQ(int32_t v);
static int32_t cosA(int32_t a_2);
static int32_t sinA(int32_t a_3);
static void camSnap(void);
static void writeSave(int32_t bestDay, int32_t bestLeft);
static int32_t pickTarget(void);
static int32_t approach(int32_t v_2, int32_t t_2, int32_t r);
static int32_t clearanceAt(const uint8_t *H_4, int32_t x_2, int32_t y_2, int32_t yaw);
static void spawn(int32_t kind, int32_t x_3, int32_t y_3, int32_t z, int32_t life);
static void homingStep(struct tpg_msl *m, int32_t dx_2, int32_t dy_2, int32_t dzT);
static void dayClear(void);
static int32_t lowOn(void);
static int32_t drawTop__sx(int32_t wx);
static int32_t drawTop__sy(int32_t wy);
static void sshade(const struct tp_spr *spr_2, int32_t x_4, int32_t y_4);
static const struct tp_spr *puffSpr(int32_t size, int32_t i_3, int32_t lit);
static int32_t pickSize(const int32_t *table, int32_t table__len, int32_t px);
static void sblit(const struct tp_spr *spr_3, int32_t x_5, int32_t y_5, int32_t bin, int32_t fade);
static void drawTop__topClouds(int32_t above);
static void terrain(void);
static void sky(void);
static void highCloud(void);
static void billboards(void);
static void trails(void);
static void jetChase(void);
static void cloudFog(void);
static int32_t flyOffset(int32_t i_4, int32_t t_3);
static void logoBlit(const struct tp_spr *spr_4, int32_t x_6, int32_t y_6, int32_t flip, int32_t cut, int32_t ripple, int32_t t_4);
static const char *clockText(int32_t ticks);
static void textS(const char *s, int32_t x_7, int32_t y_7, int32_t c, int32_t sc);
static const char *pad3(int32_t n);
static void radar(void);
static void textRS(const char *s_2, int32_t x_8, int32_t y_8, int32_t c_2, int32_t sc_2);
static void textCS(const char *s_3, int32_t x_9, int32_t y_9, int32_t c_3, int32_t sc_3);
static void tri(int32_t x_10, int32_t y_10, int32_t dir, int32_t c_4);
static int32_t bestOf(int32_t d_4);
static void settingsPanel(void);
static void panel(int32_t y0, int32_t h_2);
static int32_t gradeOf(int32_t left, int32_t total_3);
static int32_t hcAt(int32_t x_11);
static int32_t highOn(void);
static int32_t project(int32_t wx_2, int32_t wy_2, int32_t wz);
static int32_t binOf(int32_t zf);
static void lineOcc(int32_t x0, int32_t y0_2, int32_t x1, int32_t y1, int32_t c_5, int32_t bin_2);
static void addBB(int32_t kind_2, int32_t obj);
static int32_t pxSize(int32_t worldQ8, int32_t zf_2);
static void line(int32_t x0_2, int32_t y0_3, int32_t x1_2, int32_t y1_2, int32_t c_6);
static int32_t stateDigest__retlen;

/* coverColour, games/tax-patrol/game.js:209 */
static int32_t coverColour(int32_t i)
{
    if (i == 0) {
        return 0;
    }
    if (COVER_MAP[i] == 0) {
        if (COVER_SRC_len >= 40) {
            jsc_abort("tax-patrol: the menu cover draws with more than 40 colours");
        }
        COVER_MAP[i] = (uint8_t)((120 + COVER_SRC_len));
        (JSC_PUSH_CHECK(COVER_SRC_len, 40, "COVER_SRC (room 40; set capacity in tools/jsc/carts/tax-patrol.json)", 213), COVER_SRC[COVER_SRC_len] = i, COVER_SRC_len++);
    }
    return COVER_MAP[i];
}

/* coverSprite, games/tax-patrol/game.js:223 */
static struct tp_spr *coverSprite(const struct tp_spr *spr)
{
    int32_t d__len = spr->data_len;
    uint8_t *d = (uint8_t *)jsc_alloc_zero((size_t)d__len * 1);
    for (int32_t i = 0; i < d__len; i++) {
        d[i] = (uint8_t)(COVER_FOLD[spr->data[i]]);
        coverColour(d[i]);
    }
    static struct tp_spr *jsc_ret226;
    static int32_t jsc_ret226_i;
    if (!jsc_ret226) jsc_ret226 = (struct tp_spr *)jsc_alloc_zero(16 * sizeof(struct tp_spr));
    struct tp_spr *jsc_ret226_p = &jsc_ret226[jsc_ret226_i];
    jsc_ret226_i = (jsc_ret226_i + 1) % 16;
    *jsc_ret226_p = (struct tp_spr){ .w = spr->w, .h = spr->h, .ax = spr->ax, .ay = spr->ay, .pts = spr->pts, .pts_len = spr->pts_len, .data = d, .data_len = d__len };
    return jsc_ret226_p;
}

/* useWorld, games/tax-patrol/game.js:300 */
static void useWorld(int32_t w)
{
    if (w == worldNow) {
        return;
    }
    worldNow = w;
    const struct tp_items *WD = (&TAX_PATROL_WORLDS.items[w]);
    HM = WD->height;
    CM = WD->colour;
    LV_H_len = 0;
    LV_C_len = 0;
    LV_FROM_len = 0;
    (JSC_PUSH_GUARD(LV_H_len, 16, "LV_H (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 306), LV_H[LV_H_len] = HM, LV_H_len++);
    (JSC_PUSH_GUARD(LV_C_len, 16, "LV_C (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 306), LV_C[LV_C_len] = CM, LV_C_len++);
    (JSC_PUSH_GUARD(LV_FROM_len, 16, "LV_FROM (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 306), LV_FROM[LV_FROM_len] = 0, LV_FROM_len++);
    for (int32_t m = 0; m < WD->mips_len; m++) {
        (JSC_PUSH_GUARD(LV_H_len, 16, "LV_H (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 308), LV_H[LV_H_len] = WD->mips[m].height, LV_H_len++);
        (JSC_PUSH_GUARD(LV_C_len, 16, "LV_C (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 308), LV_C[LV_C_len] = WD->mips[m].colour, LV_C_len++);
        int32_t k = 0;
        while ((k < 152) && (TAX_PATROL_ASSETS.proj.z[k] < JSC_SHL(TAX_PATROL_ASSETS.world.mips[m][1], 8))) {
            k++;
        }
        (JSC_PUSH_GUARD(LV_FROM_len, 16, "LV_FROM (room 16; set capacity in tools/jsc/carts/tax-patrol.json)", 311), LV_FROM[LV_FROM_len] = k, LV_FROM_len++);
    }
}

/* loadPalette, games/tax-patrol/game.js:111 */
static void loadPalette(const uint8_t *p)
{
    for (int32_t i = 0; i < 256; i++) {
        con_pal_set(jc, i, p[JSC_N(((int64_t)i * 3), 112)], p[JSC_N((((int64_t)i * 3) + 1), 112)], p[JSC_N((((int64_t)i * 3) + 2), 112)]);
    }
}

/* loadSave, games/tax-patrol/game.js:344 */
static void loadSave(void)
{
    uint8_t *b = jsc_save_read(jc);
    if (b[0] != 167) {
        return;
    }
    S.unlocked = ((b[1] < 1) ? 1 : ((b[1] > 5) ? 5 : b[1]));
    S.invert = (b[2] & 1);
    S.allDone = (b[3] & 1);
    S.haze = (b[14] & 1);
    S.clouds = (b[15] & 3);
}

/* toTitle, games/tax-patrol/game.js:484 */
static void toTitle(void)
{
    S.mode = 0;
    S.t = 0;
    S.pickDay = (S.unlocked - 1);
    place(0);
    resetJet();
    S.autopilot = 1;
    music(0);
}

/* applyLight, games/tax-patrol/game.js:368 */
static void applyLight(int32_t elapsed, int32_t total)
{
    int32_t at = lightAt(elapsed, total, 4);
    int32_t k = (at >> 9);
    int32_t t = (at & 511);
    const uint8_t *a = TAX_PATROL_ASSETS.light[k];
    const uint8_t *b = TAX_PATROL_ASSETS.light[(k + 1)];
    for (int32_t i = 16; i < 120; i++) {
        blendEntry(i, a, b, t);
    }
    for (int32_t i = 160; i < 176; i++) {
        blendEntry(i, a, b, t);
    }
    for (int32_t i = 196; i < 221; i++) {
        blendEntry(i, a, b, t);
    }
    sunElev = (TAX_PATROL_ASSETS.sunElev[k] + (JSC_I32(((int64_t)((TAX_PATROL_ASSETS.sunElev[(k + 1)] - TAX_PATROL_ASSETS.sunElev[k])) * t)) >> 8));
    S.lightKey = at;
}

/* argInt, games/tax-patrol/game.js:1347 */
static int32_t argInt(const char *name)
{
    const char *v = con_arg(name);
    if (!(jsc_truthy_s(v))) {
        return 0;
    }
    int32_t n = 0;
    for (int32_t i = 0; i < jsc_strlen(v); i++) {
        int32_t d = (jsc_char_code(v, i) - 48);
        if ((d < 0) || (d > 9)) {
            return 0;
        }
        n = (JSC_I32((((int64_t)n * 10) + d)) | 0);
    }
    return n;
}

/* startDay, games/tax-patrol/game.js:476 */
static void startDay(int32_t d)
{
    S.day = d;
    S.mode = 1;
    S.t = 0;
    S.elapsed = 0;
    S.missiles = 4;
    S.armT = 0;
    S.autopilot = 1;
    S.fired = 0;
    S.fetched = 0;
    S.paused = 0;
    place(d);
    resetJet();
    applyLight(0, TAX_PATROL_ASSETS.days[d].ticks);
    snd_seq(jsc_rows0, 3);
    music(d);
}

/* update, games/tax-patrol/game.js:652 */
static void update(void)
{
    S.tick++;
    S.t++;
    if (S.flash > 0) {
        S.flash--;
    }
    if (S.viewT > 0) {
        S.viewT--;
        if (S.viewT == 14) {
            S.view = S.nextView;
        }
    }
    if ((S.mode == 2) && con_take(jc, BTN_START)) {
        S.paused = (S.paused ^ 1);
        S.setOpen = 0;
        if (S.paused) {
            snd_music_pause();
        } else {
            snd_music_resume();
        }
    }
    if (S.paused) {
        if (S.setOpen) {
            settingsStep();
        } else if (con_take(jc, BTN_SELECT)) {
            S.setOpen = 1;
            S.setRow = 0;
        }
        engineSound();
        return;
    }
    if ((((S.mode == 2) || (S.mode == 1)) && con_take(jc, BTN_C)) && (S.viewT == 0)) {
        S.nextView = (S.view ^ 1);
        S.viewT = 28;
    }
    if ((S.mode == 0) && S.setOpen) {
        settingsStep();
    } else if (S.mode == 0) {
        if (con_take(jc, BTN_LEFT) && (S.pickDay > 0)) {
            S.pickDay--;
        }
        if (con_take(jc, BTN_RIGHT) && ((S.pickDay + 1) < S.unlocked)) {
            S.pickDay++;
        }
        if (con_take(jc, BTN_SELECT)) {
            S.setOpen = 1;
            S.setRow = 0;
        }
        if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
            startDay(S.pickDay);
        }
    } else if (S.mode == 1) {
        if (((S.t >= 150) || con_take(jc, BTN_START)) || con_take(jc, BTN_A)) {
            S.mode = 2;
            S.t = 0;
            S.autopilot = 1;
        }
    } else if (S.mode == 3) {
        if ((S.t > 60) && (con_take(jc, BTN_START) || con_take(jc, BTN_A))) {
            if ((S.day + 1) < 5) {
                startDay((S.day + 1));
            } else {
                S.mode = 5;
                S.t = 0;
            }
        }
    } else if (S.mode == 4) {
        if ((S.t > 60) && (con_take(jc, BTN_START) || con_take(jc, BTN_A))) {
            startDay(S.day);
        } else if ((S.t > 60) && con_take(jc, BTN_SELECT)) {
            toTitle();
        }
    } else if (S.mode == 5) {
        if ((S.t > 60) && (con_take(jc, BTN_START) || con_take(jc, BTN_A))) {
            toTitle();
        }
    }
    int32_t keys = 0;
    if (S.mode == 2) {
        keys = keysNow();
        if ((keys || ((jc->held & BTN_BIT(BTN_B)) != 0)) || ((jc->held & BTN_BIT(BTN_D)) != 0)) {
            S.autopilot = 0;
        }
        if (S.autopilot) {
            keys = (autoKeys() | (keys & 16));
        }
        if (con_take(jc, BTN_B)) {
            fire();
        }
        if (con_take(jc, BTN_D) && (jet.rollT == 0)) {
            jet.rollT = 40;
            jet.rollDir = ((keys & 4) ? (-1) : 1);
            snd_note(3, 420, 22, 60, 1);
        }
    } else {
        keys = autoKeys();
    }
    flightStep((&jet), keys, HM);
    camStep();
    stepParts();
    if (((S.mode == 2) || (S.mode == 3)) || (S.mode == 4)) {
        stepMissiles();
    }
    if (S.mode == 2) {
        S.flown++;
        for (int32_t k = 0; k < S.need; k++) {
            struct tpg_rets *r = (&rets[k]);
            if (r->alive && grabbed(wrapDelta((r->x - jet.x)), wrapDelta((r->y - jet.y)), (r->z - jet.z), 0)) {
                collect(k, 0);
            }
        }
        if ((S.mode == 2) && !(S.god)) {
            S.elapsed++;
            int32_t left = (TAX_PATROL_ASSETS.days[S.day].ticks - S.elapsed);
            if (((left <= 600) && (left > 0)) && ((left % 60) == 0)) {
                snd_note(1, 1760, 3, 70, 1);
            }
            if (left <= 0) {
                sunset();
            }
        }
    }
    if ((S.tick & 3) == 0) {
        if (S.mode == 0) {
            applyLight(1125, 4500);
        } else {
            applyLight(S.elapsed, TAX_PATROL_ASSETS.days[S.day].ticks);
        }
    }
    engineSound();
}

/* draw, games/tax-patrol/game.js:1327 */
static void draw(void)
{
    if (S.view == 1) {
        drawTop();
    } else {
        drawChase();
    }
    if (S.mode == 0) {
        drawLogo();
    }
    ((void)0);
    if ((S.mode == 2) || (S.mode == 1)) {
        hud();
    }
    screens();
    if (S.over && con_dev()) {
        con_rect(jc, 0, 14, 150, 30, 6);
        con_text(jc, jsc_fmt("SAMPLES %d", (int)samples), 2, 16, 3, 1);
        con_text(jc, jsc_fmt("SPRITE PX %d", (int)drawn), 2, 25, 3, 1);
        con_text(jc, jsc_fmt("Z %d G %d", (int)((jet.z >> 8)), (int)(groundAt(HM, jet.x, jet.y))), 2, 34, 3, 1);
    }
    int32_t fv = ((S.viewT > 0) ? ((S.viewT > 14) ? (S.viewT - 14) : (14 - S.viewT)) : 14);
    con_pal_fade(jc, ((S.viewT > 0) ? (JSC_I32(((int64_t)fv * 256)) >> 4) : 256));
}

/* stateDigest, games/tax-patrol/game.js:1372 */
static int32_t *stateDigest(void)
{
    int32_t alive = 0;
    int32_t mm = 0;
    for (int32_t i = 0; i < 20; i++) {
        if (rets[i].alive) {
            alive |= JSC_SHL(1, i);
        }
    }
    for (int32_t i = 0; i < 6; i++) {
        if (msl[i].alive) {
            mm |= JSC_SHL(1, i);
        }
    }
    DIGEST[0] = jet.x;
    DIGEST[1] = jet.y;
    DIGEST[2] = jet.z;
    DIGEST[3] = jet.yaw;
    DIGEST[4] = jet.pitch;
    DIGEST[5] = jet.bank;
    DIGEST[6] = jet.speed;
    DIGEST[7] = jet.roll;
    DIGEST[8] = S.mode;
    DIGEST[9] = S.day;
    DIGEST[10] = S.elapsed;
    DIGEST[11] = S.got;
    DIGEST[12] = alive;
    DIGEST[13] = mm;
    DIGEST[14] = S.missiles;
    DIGEST[15] = S.armT;
    DIGEST[16] = S.view;
    DIGEST[17] = cam.yaw;
    DIGEST[18] = cam.z;
    DIGEST[19] = S.autopilot;
    DIGEST[20] = S.fired;
    DIGEST[21] = S.fetched;
    DIGEST[22] = S.lightKey;
    DIGEST[23] = S.paused;
    stateDigest__retlen = 24;
    return DIGEST;
}

/* drawCover, games/tax-patrol/game.js:234 */
static void drawCover(int32_t w_2, int32_t h, int32_t tick)
{
    int32_t t = (tick | 0);
    for (int32_t k = 0; k < COVER_SRC_len; k++) {
        int32_t i = JSC_N(((int64_t)(COVER_SRC[k]) * 3), 236);
        con_pal_set(jc, (120 + k), TAX_PATROL_ASSETS.light[2][i], TAX_PATROL_ASSETS.light[2][(i + 1)], TAX_PATROL_ASSETS.light[2][(i + 2)]);
    }
    for (int32_t y = 0; y < 22; y++) {
        con_hline(jc, jcx + (0), jcy + (y), w_2, CV_SKY[((y < 7) ? 0 : ((y < 15) ? 1 : 2))]);
    }
    con_blit(jc, (const con_sprite_t *)((&CV_SUN)), jcx + (11), jcy + (20), 0, COVER_MAP);
    con_hline(jc, jcx + (0), jcy + (21), w_2, CV_HAZE);
    for (int32_t y = 22; y < h; y++) {
        con_hline(jc, jcx + (0), jcy + (y), w_2, CV_WATER[((y < 26) ? 2 : ((y < 31) ? 1 : 0))]);
    }
    con_rect(jc, jcx + (27), jcy + (19), 19, 3, CV_HILL[3]);
    con_rect(jc, jcx + (31), jcy + (17), 10, 2, CV_HILL[3]);
    con_rect(jc, jcx + (24), jcy + (22), 22, 2, CV_HILL[0]);
    con_rect(jc, jcx + (26), jcy + (21), 8, 1, CV_HILL[1]);
    con_rect(jc, jcx + (36), jcy + (20), 6, 2, CV_HILL[2]);
    con_hline(jc, jcx + (23), jcy + (24), 23, CV_FOAM);
    con_rect(jc, jcx + (0), jcy + (21), 9, 2, CV_HILL[1]);
    for (int32_t k = 0; k < 4; k++) {
        con_pixel(jc, jcx + (JSC_I32((((t >> 2) + ((int64_t)k * 13)) % 46))), jcy + (JSC_I32((28 + ((int64_t)k * 3)))), CV_GLINT);
    }
    con_blit(jc, (const con_sprite_t *)((&CV_RET[((t >> 4) & 1)])), jcx + (34), jcy + ((9 + ((t >> 5) & 1))), 0, COVER_MAP);
    if (((t >> 3) & 3) == 0) {
        con_blit(jc, (const con_sprite_t *)((&CV_SPARK)), jcx + (39), jcy + (5), 0, COVER_MAP);
    }
    int32_t jy = (29 + ((((t >> 4) & 3) == 3) ? 1 : 0));
    con_blit(jc, (const con_sprite_t *)((&CV_JET)), jcx + (17), jcy + (jy), 0, COVER_MAP);
    const int32_t *P = CV_JET.pts;
    if (P != NULL) {
        con_blit(jc, (const con_sprite_t *)((&CV_FLAME)), jcx + ((17 + P[0])), jcy + ((jy + P[1])), 0, COVER_MAP);
        con_blit(jc, (const con_sprite_t *)((&CV_FLAME)), jcx + ((17 + P[2])), jcy + ((jy + P[3])), 0, COVER_MAP);
    }
    con_pixel(jc, jcx + ((17 + ((P != NULL) ? P[4] : (-10)))), jcy + (((jy + ((P != NULL) ? P[5] : 0)) + 1)), CV_WHITE);
}

/* place, games/tax-patrol/game.js:410 */
static void place(int32_t day)
{
    const struct tp_days *D = (&TAX_PATROL_ASSETS.days[day]);
    useWorld(D->world);
    con_seed(jc, (uint32_t)(JSC_USHR(JSC_I32(((int64_t)(D->seed) * INT64_C(2654435761))), 0)));
    nPuffs = 0;
    for (int32_t c = 0; (c < D->clouds) && (nPuffs < 154); c++) {
        int32_t cx = JSC_SHL(con_range(jc, 512), 8);
        int32_t cy = JSC_SHL(con_range(jc, 512), 8);
        int32_t cz = JSC_SHL((150 + con_range(jc, 26)), 8);
        int32_t n = (TAX_PATROL_ASSETS.world.cloud.puffs[0] + con_range(jc, ((TAX_PATROL_ASSETS.world.cloud.puffs[1] - TAX_PATROL_ASSETS.world.cloud.puffs[0]) + 1)));
        for (int32_t k = 0; k < n; k++) {
            struct tpg_puffs *p = (&puffs[nPuffs++]);
            p->x = wrapQ((cx + JSC_SHL((con_range(jc, 28) - 14), 8)));
            p->y = wrapQ((cy + JSC_SHL((con_range(jc, 28) - 14), 8)));
            p->z = (cz + JSC_SHL((con_range(jc, 10) - 3), 8));
            p->r = JSC_SHL((TAX_PATROL_ASSETS.world.cloud.radius[0] + con_range(jc, ((TAX_PATROL_ASSETS.world.cloud.radius[1] - TAX_PATROL_ASSETS.world.cloud.radius[0]) + 1))), 8);
        }
    }
    int32_t hs = JSC_N(((((int64_t)(D->seed) * 97) + 13) % 65521), 430);
    nHi = 0;
    for (int32_t c = 0; (c < 18) && (nHi < 24); c++) {
        hs = JSC_N(((((int64_t)hs * 75) + 74) % 65537), 433);
        hiX[nHi] = JSC_SHL((hs & 511), 8);
        hs = JSC_N(((((int64_t)hs * 75) + 74) % 65537), 434);
        hiY[nHi] = JSC_SHL((hs & 511), 8);
        hs = JSC_N(((((int64_t)hs * 75) + 74) % 65537), 435);
        hiW[nHi] = (TAX_PATROL_ASSETS.world.cloud.high.w[0] + (hs % ((TAX_PATROL_ASSETS.world.cloud.high.w[1] - TAX_PATROL_ASSETS.world.cloud.high.w[0]) + 1)));
        nHi++;
    }
    for (int32_t i = 0; i < 20; i++) {
        rets[i].alive = 0;
    }
    for (int32_t i = 0; i < D->returns; i++) {
        struct tpg_rets *r = (&rets[i]);
        int32_t tries = 0;
        int32_t ok = 0;
        while (!ok && (tries < 40)) {
            tries++;
            int32_t ang = con_range(jc, 65536);
            int32_t dist = JSC_SHL((40 + con_range(jc, (D->spread - 40))), 8);
            r->x = wrapQ((65536 + (JSC_I32(((int64_t)(cosA(ang)) * (dist >> 8))) >> 6)));
            r->y = wrapQ((65536 + (JSC_I32(((int64_t)(sinA(ang)) * (dist >> 8))) >> 6)));
            int32_t g = groundAt(HM, r->x, r->y);
            if (con_range(jc, 256) < D->high) {
                struct tpg_puffs *p = (nPuffs ? (&puffs[con_range(jc, nPuffs)]) : NULL);
                if ((p != NULL) && (con_range(jc, 2) == 0)) {
                    r->x = p->x;
                    r->y = p->y;
                    r->z = p->z;
                } else {
                    r->z = JSC_SHL(((g + 70) + con_range(jc, 60)), 8);
                }
            } else {
                r->z = JSC_SHL(((g + 22) + con_range(jc, 30)), 8);
            }
            if (r->z > 71680) {
                r->z = 71680;
            }
            ok = (r->z > JSC_SHL((groundAt(HM, r->x, r->y) + 18), 8));
            int32_t clr = TAX_PATROL_ASSETS.worldClear[D->world];
            for (int32_t dy = (-clr); ((dy <= clr) && ok) && (clr > 0); dy += 4) {
                for (int32_t dx = (-clr); (dx <= clr) && ok; dx += 4) {
                    if (r->z <= JSC_SHL((groundAt(HM, (r->x + JSC_SHL(dx, 8)), (r->y + JSC_SHL(dy, 8))) + 18), 8)) {
                        ok = 0;
                    }
                }
            }
            for (int32_t k = 0; (k < i) && ok; k++) {
                if ((fx_abs(wrapDelta((rets[k].x - r->x))) < 10240) && (fx_abs(wrapDelta((rets[k].y - r->y))) < 10240)) {
                    ok = 0;
                }
            }
        }
        r->alive = 1;
        r->ph = con_range(jc, 65536);
    }
    S.need = D->returns;
    S.got = 0;
}

/* resetJet, games/tax-patrol/game.js:466 */
static void resetJet(void)
{
    const int32_t *ST = TAX_PATROL_ASSETS.worldStart[worldNow];
    jet.x = JSC_SHL(ST[0], 8);
    jet.y = JSC_SHL(ST[1], 8);
    jet.yaw = ST[2];
    jet.pitch = 0;
    jet.bank = 0;
    jet.roll = 0;
    jet.rollT = 0;
    jet.speed = 140;
    jet.z = JSC_SHL((groundAt(HM, jet.x, jet.y) + 60), 8);
    if (jet.z < 38400) {
        jet.z = 38400;
    }
    camSnap();
    for (int32_t i = 0; i < 6; i++) {
        msl[i].alive = 0;
    }
    for (int32_t i = 0; i < 72; i++) {
        parts[i].life = 0;
    }
    for (int32_t i = 0; i < 160; i++) {
        trail[i] = 0;
    }
}

/* music, games/tax-patrol/game.js:394 */
static void music(int32_t d_2)
{
    const char *m = jsc_or_s(TAX_PATROL_ASSETS.music[d_2], "");
    if (jsc_streq(m, jsc_sval(&playing))) {
        if (jsc_truthy_s(m)) {
            snd_music_resume();
        }
        return;
    }
    playing = jsc_str(m);
    if (jsc_truthy_s(m)) {
        snd_music(m);
    } else {
        snd_music_stop(30);
    }
}

/* lightAt, games/tax-patrol/game.js:195 */
static int32_t lightAt(int32_t elapsed_2, int32_t total_2, int32_t keys)
{
    int32_t e = ((elapsed_2 < 0) ? 0 : ((elapsed_2 > total_2) ? total_2 : elapsed_2));
    int32_t l = fx_div(JSC_I32(((int64_t)e * (keys - 1))), total_2);
    int32_t k = (l >> 8);
    int32_t t = (l & 255);
    if (k >= (keys - 1)) {
        k = (keys - 2);
        t = 256;
    }
    return (JSC_SHL(k, 9) | t);
}

/* blendEntry, games/tax-patrol/game.js:377 */
static void blendEntry(int32_t i_2, const uint8_t *a, const uint8_t *b, int32_t t)
{
    int32_t o = JSC_N(((int64_t)i_2 * 3), 378);
    con_pal_set(jc, i_2, (a[o] + (JSC_I32(((int64_t)((b[o] - a[o])) * t)) >> 8)), (a[(o + 1)] + (JSC_I32(((int64_t)((b[(o + 1)] - a[(o + 1)])) * t)) >> 8)), (a[(o + 2)] + (JSC_I32(((int64_t)((b[(o + 2)] - a[(o + 2)])) * t)) >> 8)));
}

/* settingsStep, games/tax-patrol/game.js:1247 */
static void settingsStep(void)
{
    if (con_take(jc, BTN_UP)) {
        S.setRow = (((S.setRow + 3) - 1) % 3);
    }
    if (con_take(jc, BTN_DOWN)) {
        S.setRow = ((S.setRow + 1) % 3);
    }
    int32_t d = 0;
    if (con_take(jc, BTN_LEFT)) {
        d = (-1);
    }
    if (con_take(jc, BTN_RIGHT) || con_take(jc, BTN_A)) {
        d = 1;
    }
    if (d != 0) {
        if (S.setRow == 0) {
            S.clouds = (((S.clouds + 4) + d) & 3);
        } else if (S.setRow == 1) {
            S.haze = (S.haze ^ 1);
        } else {
            S.invert = (S.invert ^ 1);
        }
        writeSave((-1), 0);
    }
    if ((con_take(jc, BTN_B) || con_take(jc, BTN_SELECT)) || con_take(jc, BTN_START)) {
        S.setOpen = 0;
    }
}

/* engineSound, games/tax-patrol/game.js:400 */
static void engineSound(void)
{
    if (((S.mode == 0) || (S.mode == 5)) || S.paused) {
        snd_silence(0);
        snd_silence(3);
        return;
    }
    snd_engine(0, ((60 + (jet.speed >> 2)) + (jet.pulling ? 12 : 0)), 34, 2);
    if (jet.speed > 160) {
        snd_engine(3, (180 + (jet.speed >> 1)), (22 + ((jet.speed - 140) >> 3)), 0);
    } else {
        snd_silence(3);
    }
}

/* keysNow, games/tax-patrol/game.js:494 */
static int32_t keysNow(void)
{
    int32_t k = 0;
    if ((jc->held & BTN_BIT(BTN_LEFT)) != 0) {
        k |= 4;
    }
    if ((jc->held & BTN_BIT(BTN_RIGHT)) != 0) {
        k |= 8;
    }
    if ((jc->held & BTN_BIT(BTN_UP)) != 0) {
        k |= (S.invert ? 2 : 1);
    }
    if ((jc->held & BTN_BIT(BTN_DOWN)) != 0) {
        k |= (S.invert ? 1 : 2);
    }
    if ((jc->held & BTN_BIT(BTN_A)) != 0) {
        k |= 16;
    }
    return k;
}

/* autoKeys, games/tax-patrol/game.js:504 */
static int32_t autoKeys(void)
{
    int32_t s = sinA(JSC_N(((int64_t)(S.tick) * 90), 506));
    int32_t k = ((s > 6000) ? 8 : ((s < (-6000)) ? 4 : 0));
    int32_t g = JSC_SHL(groundAt(HM, jet.x, jet.y), 8);
    if (jet.z < (g + 17920)) {
        k |= 1;
    } else if (jet.z > (g + 35840)) {
        k |= 2;
    }
    return k;
}

/* fire, games/tax-patrol/game.js:534 */
static void fire(void)
{
    if (S.missiles <= 0) {
        return;
    }
    struct tpg_msl *m = NULL;
    for (int32_t i = 0; (i < 6) && !((m != NULL)); i++) {
        if (!(msl[i].alive)) {
            m = (&msl[i]);
        }
    }
    if (!((m != NULL))) {
        return;
    }
    S.missiles--;
    S.fired++;
    if (S.armT <= 0) {
        S.armT = 300;
    }
    int32_t c = cosA(jet.yaw);
    int32_t s = sinA(jet.yaw);
    int32_t cp = cosA(jet.pitch);
    int32_t sp = sinA(jet.pitch);
    m->alive = 1;
    m->life = 150;
    m->x = jet.x;
    m->y = jet.y;
    m->z = (jet.z - 512);
    int32_t v = (jet.speed + 300);
    m->vx = (JSC_I32(((int64_t)((JSC_I32(((int64_t)v * cp)) >> 14)) * c)) >> 14);
    m->vy = (JSC_I32(((int64_t)((JSC_I32(((int64_t)v * cp)) >> 14)) * s)) >> 14);
    m->vz = (JSC_I32(((int64_t)v * sp)) >> 14);
    m->tgt = pickTarget();
    snd_note(3, 900, 14, 120, 1);
    snd_note(2, 330, 12, 90, 1);
}

/* flightStep, games/tax-patrol/game.js:151 */
static void flightStep(struct tpg_jet *j, int32_t keys_2, const uint8_t *H_2)
{
    int32_t tb = ((keys_2 & 4) ? (-10240) : ((keys_2 & 8) ? 10240 : 0));
    j->bank = approach(j->bank, tb, 400);
    j->yaw = ((j->yaw + (JSC_I32(((int64_t)(sinA(j->bank)) * 430)) >> 14)) & 65535);
    int32_t tp = ((keys_2 & 1) ? 4600 : ((keys_2 & 2) ? (-4600) : 0));
    j->pitch = approach(j->pitch, tp, 220);
    j->speed = approach(j->speed, ((keys_2 & 16) ? 260 : 140), 3);
    int32_t horiz = (JSC_I32(((int64_t)(j->speed) * cosA(j->pitch))) >> 14);
    int32_t vert = (JSC_I32(((int64_t)((JSC_I32(((int64_t)(j->speed) * sinA(j->pitch))) >> 14)) * 1280)) >> 8);
    j->x = wrapQ((j->x + (JSC_I32(((int64_t)horiz * cosA(j->yaw))) >> 14)));
    j->y = wrapQ((j->y + (JSC_I32(((int64_t)horiz * sinA(j->yaw))) >> 14)));
    j->z = (j->z + vert);
    int32_t need = clearanceAt(H_2, j->x, j->y, j->yaw);
    j->pulling = 0;
    if (j->z < need) {
        j->z = (j->z + (((need - j->z) < 640) ? (need - j->z) : 640));
        if (j->pitch < 2400) {
            j->pitch = approach(j->pitch, 2400, 440);
        }
        j->pulling = 1;
    }
    int32_t floor_ = JSC_SHL((groundAt(H_2, j->x, j->y) + 8), 8);
    if (j->z < floor_) {
        j->z = floor_;
    }
    if (j->z > 76800) {
        j->z = 76800;
        if (j->pitch > 0) {
            j->pitch = approach(j->pitch, 0, 440);
        }
    }
    if (j->rollT > 0) {
        j->rollT--;
        j->roll = (JSC_I32((j->roll + ((int64_t)(j->rollDir) * 1638))) & 65535);
        if (j->rollT == 0) {
            j->roll = 0;
        }
    }
}

/* camStep, games/tax-patrol/game.js:519 */
static void camStep(void)
{
    int32_t dy = ((jet.yaw - cam.yaw) & 65535);
    if (dy >= 32768) {
        dy -= 65536;
    }
    cam.yaw = ((cam.yaw + (dy >> 2)) & 65535);
    cam.x = wrapQ((jet.x - (JSC_I32(((int64_t)(cosA(cam.yaw)) * 14)) >> 6)));
    cam.y = wrapQ((jet.y - (JSC_I32(((int64_t)(sinA(cam.yaw)) * 14)) >> 6)));
    cam.z = (cam.z + (((jet.z + 3584) - cam.z) >> 3));
    int32_t g = JSC_SHL((groundAt(HM, cam.x, cam.y) + 6), 8);
    if (cam.z < g) {
        cam.z = g;
    }
    cam.pitch = (cam.pitch + (((jet.pitch >> 1) - cam.pitch) >> 3));
    cam.bank = (cam.bank + (((jet.bank >> 1) - cam.bank) >> 3));
}

/* stepParts, games/tax-patrol/game.js:606 */
static void stepParts(void)
{
    for (int32_t i = 0; i < 72; i++) {
        struct tpg_parts *p = (&parts[i]);
        if (p->life <= 0) {
            continue;
        }
        p->life--;
        if (p->kind == 1) {
            p->z = (p->z + 24);
        } else if (p->kind == 3) {
            p->z = (p->z - 40);
        }
    }
    if ((S.tick & 1) == 0) {
        int32_t on = (((((fx_abs(jet.bank) > 4000) || (jet.speed > 180)) || (jet.rollT > 0)) || jet.pulling) ? 1 : 0);
        int32_t rx = (-(sinA(jet.yaw)));
        int32_t ry = cosA(jet.yaw);
        int32_t lift = (JSC_I32(((int64_t)(sinA((jet.bank + jet.roll))) * 2)) >> 6);
        for (int32_t w = 0; w < 2; w++) {
            int32_t sgn = (w ? 1 : (-1));
            int32_t o = JSC_N(((int64_t)((((int64_t)w * 20) + trailHead)) * 4), 620);
            trail[o] = wrapQ(JSC_N(((jet.x + ((int64_t)sgn * (JSC_I32(((int64_t)rx * 2)) >> 6))) - (JSC_I32(((int64_t)(cosA(jet.yaw)) * 2)) >> 6)), 621));
            trail[(o + 1)] = wrapQ(JSC_N(((jet.y + ((int64_t)sgn * (JSC_I32(((int64_t)ry * 2)) >> 6))) - (JSC_I32(((int64_t)(sinA(jet.yaw)) * 2)) >> 6)), 622));
            trail[(o + 2)] = JSC_I32((jet.z - ((int64_t)sgn * (JSC_I32(((int64_t)lift * 1280)) >> 8))));
            trail[(o + 3)] = on;
        }
        trailHead = ((trailHead + 1) % 20);
    }
    if (((groundAt(HM, jet.x, jet.y) <= 92) && (jet.z < 27648)) && ((S.tick & 3) == 0)) {
        spawn(3, wrapQ((jet.x - (JSC_I32(((int64_t)(cosA(jet.yaw)) * 3)) >> 6))), wrapQ((jet.y - (JSC_I32(((int64_t)(sinA(jet.yaw)) * 3)) >> 6))), 24576, 22);
    }
}

/* stepMissiles, games/tax-patrol/game.js:564 */
static void stepMissiles(void)
{
    for (int32_t i = 0; i < 6; i++) {
        struct tpg_msl *m = (&msl[i]);
        if (!(m->alive)) {
            continue;
        }
        if ((m->tgt >= 0) && !(rets[m->tgt].alive)) {
            m->tgt = pickTarget();
        }
        if (m->tgt >= 0) {
            struct tpg_rets *r = (&rets[m->tgt]);
            homingStep(m, wrapDelta((r->x - m->x)), wrapDelta((r->y - m->y)), (JSC_I32(((int64_t)((r->z - m->z)) * 51)) >> 8));
        } else {
            m->vz = (m->vz - 5);
        }
        m->x = wrapQ((m->x + m->vx));
        m->y = wrapQ((m->y + m->vy));
        m->z = (m->z + (JSC_I32(((int64_t)(m->vz) * 1280)) >> 8));
        if ((m->life & 1) == 0) {
            spawn(1, m->x, m->y, m->z, 40);
        }
        for (int32_t k = 0; k < S.need; k++) {
            struct tpg_rets *r = (&rets[k]);
            if (r->alive && grabbed(wrapDelta((r->x - m->x)), wrapDelta((r->y - m->y)), (r->z - m->z), 1024)) {
                collect(k, 1);
                m->alive = 0;
                break;
            }
        }
        if (!(m->alive)) {
            continue;
        }
        if (m->z < JSC_SHL(groundAt(HM, m->x, m->y), 8)) {
            m->alive = 0;
            for (int32_t k = 0; k < 4; k++) {
                spawn(1, m->x, m->y, (m->z + JSC_SHL(k, 9)), JSC_N((50 + ((int64_t)k * 6)), 580));
            }
            continue;
        }
        if (--m->life <= 0) {
            m->alive = 0;
        }
    }
    if (S.missiles < 4) {
        if (--S.armT <= 0) {
            S.missiles++;
            S.armT = ((S.missiles < 4) ? 300 : 0);
        }
    }
}

/* grabbed, games/tax-patrol/game.js:176 */
static int32_t grabbed(int32_t dx, int32_t dy, int32_t dz, int32_t reach)
{
    int32_t r = (reach ? reach : 1024);
    return ((((((dx > (-r)) && (dx < r)) && (dy > (-r))) && (dy < r)) && (dz > (-3584))) && (dz < 3584));
}

/* wrapDelta, games/tax-patrol/game.js:136 */
static int32_t wrapDelta(int32_t d_3)
{
    int32_t v = (d_3 & 131071);
    if (v >= 65536) {
        v -= 131072;
    }
    return v;
}

/* collect, games/tax-patrol/game.js:587 */
static void collect(int32_t k, int32_t byMissile)
{
    struct tpg_rets *r = (&rets[k]);
    r->alive = 0;
    S.got++;
    if (byMissile) {
        S.fetched++;
    }
    for (int32_t i = 0; i < 3; i++) {
        spawn(2, r->x, r->y, (r->z + JSC_SHL((i - 1), 10)), JSC_N((24 + ((int64_t)i * 6)), 591));
    }
    ((byMissile) ? snd_seq(jsc_rows1, 3) : snd_seq(jsc_rows2, 3));
    S.flash = 40;
    if ((S.got >= S.need) && (S.mode == 2)) {
        dayClear();
    }
}

/* sunset, games/tax-patrol/game.js:647 */
static void sunset(void)
{
    S.mode = 4;
    S.t = 0;
    snd_music_stop(60);
    playing = jsc_str("");
    snd_seq(jsc_rows3, 5);
}

/* drawTop, games/tax-patrol/game.js:1057 */
static void drawTop(void)
{
    samples = 0;
    drawn = 0;
    drawTop__ox = (((jet.x >> 8) - 160) & 511);
    drawTop__oy = (((jet.y >> 8) - 120) & 511);
    int32_t n1 = (((512 - drawTop__ox) < 320) ? (512 - drawTop__ox) : 320);
    for (int32_t r = 0; r < 240; r++) {
        int32_t s = JSC_SHL(((drawTop__oy + r) & 511), 9);
        int32_t o = JSC_N(((int64_t)r * 320), 1062);
        memcpy(F + (o), CM + ((s + drawTop__ox)), (size_t)((((s + drawTop__ox) + n1)) - ((s + drawTop__ox))) * sizeof *F);
        if (n1 < 320) {
            memcpy(F + ((o + n1)), CM + (s), (size_t)((((s + 320) - n1)) - (s)) * sizeof *F);
        }
    }
    drawTop__nLow = (lowOn() ? nPuffs : 0);
    for (int32_t i = 0; i < drawTop__nLow; i++) {
        struct tpg_puffs *p = (&puffs[i]);
        int32_t r = (p->r >> 8);
        int32_t x = (drawTop__sx(p->x) + ((p->z >> 8) >> 2));
        int32_t y = drawTop__sy(p->y);
        if ((x > 370) || (y > 290)) {
            continue;
        }
        sshade(puffSpr(pickSize(TAX_PATROL_ASSETS.puffR, 12, r), i, 0), x, y);
    }
    for (int32_t i = 0; i < S.need; i++) {
        struct tpg_rets *r = (&rets[i]);
        if (!(r->alive)) {
            continue;
        }
        int32_t x = drawTop__sx(r->x);
        int32_t y = drawTop__sy(r->y);
        if ((x > 340) || (y > 260)) {
            continue;
        }
        int32_t alt = ((r->z >> 8) - groundAt(HM, r->x, r->y));
        sshade((&TAX_PATROL_ASSETS.shadow.small), (x + (alt >> 3)), (y + 2));
        sblit((&TAX_PATROL_ASSETS.returns[(10 + ((JSC_I32((S.tick + ((int64_t)i * 7))) >> 4) & 1))]), x, (y + (JSC_I32(((int64_t)(sinA(JSC_N((((int64_t)(S.tick) * 400) + r->ph), 1085))) * 2)) >> 14)), (-1), 0);
        if ((JSC_I32((S.tick + ((int64_t)i * 5))) & 31) < 4) {
            sblit((&TAX_PATROL_ASSETS.spark[1]), (x + 7), (y - 8), (-1), 0);
        }
    }
    for (int32_t i = 0; i < 72; i++) {
        struct tpg_parts *p = (&parts[i]);
        if (p->life <= 0) {
            continue;
        }
        int32_t x = drawTop__sx(p->x);
        int32_t y = drawTop__sy(p->y);
        if ((x > 328) || (y > 248)) {
            continue;
        }
        if (p->kind == 2) {
            sblit((&TAX_PATROL_ASSETS.spark[((p->life >> 2) & 3)]), x, y, (-1), 0);
        } else {
            int32_t age = (p->max - p->life);
            sblit((&TAX_PATROL_ASSETS.smoke[JSC_N((((int64_t)(((p->kind == 3) ? 0 : ((age < (p->max >> 1)) ? 1 : 2))) * 4) + ((age < 8) ? 0 : 1)), 1094)]), x, y, (-1), 0);
        }
    }
    for (int32_t i = 0; i < 6; i++) {
        struct tpg_msl *m = (&msl[i]);
        if (!(m->alive)) {
            continue;
        }
        sblit((&TAX_PATROL_ASSETS.missile), drawTop__sx(m->x), drawTop__sy(m->y), (-1), 0);
    }
    drawTop__topClouds(0);
    int32_t jalt = ((jet.z >> 8) - groundAt(HM, jet.x, jet.y));
    int32_t hi = (((jet.yaw + 512) >> 10) & 63);
    const struct tp_spr *spr = (&TAX_PATROL_ASSETS.jet.top[hi]);
    sshade(spr, (160 + (jalt >> 3)), (120 + (jalt >> 5)));
    sblit(spr, 160, 120, (-1), 0);
    if (jet.speed > 160) {
        const int32_t *P = spr->pts;
        sblit((&TAX_PATROL_ASSETS.flame[(S.tick & 1)]), (160 + P[0]), (120 + P[1]), (-1), 0);
        sblit((&TAX_PATROL_ASSETS.flame[((S.tick + 1) & 1)]), (160 + P[2]), (120 + P[3]), (-1), 0);
    }
    drawTop__topClouds(1);
}

/* drawChase, games/tax-patrol/game.js:1041 */
static void drawChase(void)
{
    samples = 0;
    drawn = 0;
    terrain();
    sky();
    highCloud();
    billboards();
    trails();
    jetChase();
    cloudFog();
}

/* drawLogo, games/tax-patrol/game.js:1162 */
static void drawLogo(void)
{
    int32_t t = S.t;
    for (int32_t i = 5; i >= 0; i--) {
        int32_t off = flyOffset(i, t);
        if (off >= 400) {
            continue;
        }
        const struct tp_spr *spr = (&TAX_PATROL_ASSETS.logo.letters[i]);
        int32_t x = JSC_N(((58 + ((int64_t)i * 32)) + off), 1168);
        int32_t k = JSC_N((t - (10 + ((int64_t)i * 7))), 1168);
        if (k < 18) {
            int32_t len = JSC_N(((int64_t)((18 - k)) * 9), 1171);
            for (int32_t r = 3; r < 36; r += 7) {
                int32_t c = ((r < 20) ? (178 + (JSC_I32(((int64_t)r * 6)) >> 5)) : 186);
                int32_t y = (50 + r);
                int32_t x0 = ((x + 30) + ((36 - r) >> 2));
                if ((y < 0) || (y >= 240)) {
                    continue;
                }
                for (int32_t xx = x0; (xx < (x0 + len)) && (xx < 320); xx += (((xx - x0) >> 3) + 1)) {
                    if (xx >= 0) {
                        F[JSC_N((((int64_t)y * 320) + xx), 1176)] = (uint8_t)(c);
                    }
                }
            }
        }
        logoBlit(spr, x, 50, 0, (-1), (k >= 18), t);
    }
    if (t < 63) {
        return;
    }
    int32_t kb = (t - 63);
    int32_t drop = ((kb < 10) ? (JSC_I32(((int64_t)(((int64_t)((10 - kb)) * (10 - kb))) * 3)) >> 3) : ((kb < 16) ? (tp_K_BOUNCE.items[(kb - 10)] >> 1) : 0));
    int32_t by = (33 - drop);
    if (t >= 77) {
        int32_t kw = (t - 77);
        int32_t reach = ((kw >= 16) ? 999 : (JSC_I32(((int64_t)46 * kw)) >> 4));
        int32_t lift = ((kw >= 16) ? (JSC_I32(((int64_t)(sinA(JSC_N(((int64_t)t * 500), 1187))) * 1)) >> 14) : 0);
        logoBlit((&TAX_PATROL_ASSETS.logo.wing), 187, (by + lift), 0, reach, 0, t);
        logoBlit((&TAX_PATROL_ASSETS.logo.wing), 132, (by + lift), 1, reach, 0, t);
    }
    logoBlit((&TAX_PATROL_ASSETS.logo.badge), 160, by, 0, (-1), 0, t);
}

/* hud, games/tax-patrol/game.js:1226 */
static void hud(void)
{
    const struct tp_days *D = (&TAX_PATROL_ASSETS.days[S.day]);
    con_rect(jc, 0, 0, 320, 12, 6);
    con_hline(jc, 0, 12, 320, 9);
    con_text(jc, jsc_fmt("RETURNS %d/%d", (int)(S.got), (int)(S.need)), 4, 3, (((S.flash > 0) && (S.flash & 4)) ? 10 : 14), 1);
    con_text_c(jc, D->name, 160, 3, 5, 1);
    int32_t left = (D->ticks - S.elapsed);
    int32_t fill = (JSC_I32(((int64_t)(fx_div(((left < 0) ? 0 : left), D->ticks)) * 70)) >> 8);
    con_rect(jc, 244, 3, 72, 7, 1);
    con_rect(jc, 245, 4, fill, 5, ((left <= 600) ? ((S.tick & 16) ? 7 : 15) : 10));
    con_text_r(jc, clockText(((left < 0) ? 0 : left)), 240, 3, ((left <= 600) ? 7 : 2), 1);
    textS(jsc_fmt("SPD %s", pad3((JSC_I32(((int64_t)(jet.speed) * 3)) >> 1))), 4, 216, 2, 1);
    textS(jsc_fmt("ALT %lld", (long long)(((int64_t)((jet.z >> 8)) * 10))), 4, 226, 2, 1);
    for (int32_t k = 0; k < 4; k++) {
        con_blit(jc, (const con_sprite_t *)((&TAX_PATROL_ASSETS.pip[((k < S.missiles) ? 1 : 0)])), JSC_I32((76 + ((int64_t)k * 5))), 222, 0, NULL);
    }
    if (S.missiles < 4) {
        con_rect(jc, 76, 231, (JSC_I32(((int64_t)(fx_div((300 - S.armT), 300)) * 19)) >> 8), 1, 5);
    }
    if (S.view == 0) {
        radar();
    } else {
        textRS("TOP", 314, 226, 5, 1);
    }
    if (jet.pulling && (S.tick & 8)) {
        textCS("PULL UP", 160, 30, 15, 1);
    }
    if ((S.autopilot && (S.mode == 2)) && (S.tick & 32)) {
        textCS("AUTOPILOT - TAKE THE STICK", 160, 30, 14, 1);
    }
}

/* screens, games/tax-patrol/game.js:1277 */
static void screens(void)
{
    const struct tp_days *D = (&TAX_PATROL_ASSETS.days[S.day]);
    if (S.mode == 0) {
        if (S.t > 63) {
            textCS("EVERY RETURN IN BEFORE THE SUN GOES DOWN", 160, 98, 2, 1);
        }
        const struct tp_days *d = (&TAX_PATROL_ASSETS.days[S.pickDay]);
        const char *dt = jsc_fmt("DAY %d  %s", (int)((S.pickDay + 1)), d->name);
        int32_t dw = con_text_w(jc, dt, 1);
        textCS(dt, 160, 168, 10, 1);
        if (S.pickDay > 0) {
            tri(((160 - (dw >> 1)) - 10), 168, (-1), 10);
        }
        if ((S.pickDay + 1) < S.unlocked) {
            tri(((160 + (dw >> 1)) + 10), 168, 1, 10);
        }
        int32_t best = bestOf(S.pickDay);
        if (best) {
            textCS(jsc_fmt("BEST: %s OF DAYLIGHT LEFT", clockText(best)), 160, 178, 5, 1);
        }
        if ((S.t & 32) == 0) {
            textCS("PRESS START", 160, 194, 2, 2);
        }
        textCS("SELECT: SETTINGS", 160, 218, 5, 1);
        if (S.setOpen) {
            settingsPanel();
        }
    } else if (S.mode == 1) {
        panel(70, 76);
        con_text_c(jc, jsc_fmt("DAY %d  %s", (int)((S.day + 1)), D->name), 160, 80, 10, 2);
        con_text_c(jc, D->where, 160, 100, 14, 1);
        con_text_c(jc, jsc_fmt("%d RETURNS BEFORE SUNSET", (int)(S.need)), 160, 116, 2, 1);
        con_text_c(jc, jsc_fmt("%s OF DAYLIGHT", clockText(D->ticks)), 160, 128, 5, 1);
    } else if (S.mode == 3) {
        panel(56, 104);
        con_text_c(jc, "DAY FILED", 160, 66, 10, 3);
        con_text_c(jc, jsc_fmt("%d RETURNS IN", (int)(S.need)), 160, 96, 2, 1);
        con_text_c(jc, jsc_fmt("%s OF DAYLIGHT LEFT", clockText(S.result)), 160, 108, 2, 1);
        con_text_c(jc, jsc_fmt("%d FETCHED BY MISSILE OF %d FIRED", (int)(S.fetched), (int)(S.fired)), 160, 120, 5, 1);
        con_text_c(jc, jsc_fmt("GRADE %s   BEST %s", tp_K_GRADES.items[S.grade], clockText(S.best)), 160, 134, 14, 1);
        if ((S.t > 60) && ((S.t & 32) == 0)) {
            con_text_c(jc, (((S.day + 1) < 5) ? "START: NEXT DAY" : "START"), 160, 148, 2, 1);
        }
    } else if (S.mode == 4) {
        panel(64, 86);
        con_text_c(jc, "THE SUN HAS SET", 160, 74, 7, 2);
        int32_t n = (S.need - S.got);
        con_text_c(jc, jsc_fmt("%d%s STILL ADRIFT", (int)n, ((n == 1) ? " RETURN" : " RETURNS")), 160, 98, 2, 1);
        con_text_c(jc, "THEY WILL BE LATE. THE PENALTY IS YOURS.", 160, 110, 5, 1);
        if ((S.t > 60) && ((S.t & 32) == 0)) {
            con_text_c(jc, "START: FLY THE DAY AGAIN   SELECT: TITLE", 160, 132, 2, 1);
        }
    } else if (S.mode == 5) {
        panel(50, 120);
        con_text_c(jc, "31 JANUARY", 160, 62, 10, 3);
        con_text_c(jc, "EVERY RETURN FILED ON TIME", 160, 92, 2, 1);
        con_text_c(jc, "THE LAKES ARE CLEAR. HMRC STANDS THE", 160, 110, 5, 1);
        con_text_c(jc, "PATROL DOWN UNTIL NEXT JANUARY.", 160, 120, 5, 1);
        if ((S.t > 60) && ((S.t & 32) == 0)) {
            con_text_c(jc, "START", 160, 150, 2, 1);
        }
    }
    if (S.paused && S.setOpen) {
        settingsPanel();
    } else if (S.paused) {
        panel(96, 40);
        con_text_c(jc, "PAUSED", 160, 104, 2, 2);
        con_text_c(jc, "SELECT: SETTINGS", 160, 124, 5, 1);
    }
}

/* groundAt, games/tax-patrol/game.js:137 */
static int32_t groundAt(const uint8_t *H_3, int32_t x, int32_t y)
{
    return H_3[(JSC_SHL(((y >> 8) & 511), 9) | ((x >> 8) & 511))];
}

/* wrapQ, games/tax-patrol/game.js:134 */
static int32_t wrapQ(int32_t v)
{
    return (v & 131071);
}

/* cosA, games/tax-patrol/game.js:133 */
static int32_t cosA(int32_t a_2)
{
    return TAX_PATROL_ASSETS.sin[(((a_2 >> 6) + 256) & 1023)];
}

/* sinA, games/tax-patrol/game.js:132 */
static int32_t sinA(int32_t a_3)
{
    return TAX_PATROL_ASSETS.sin[((a_3 >> 6) & 1023)];
}

/* camSnap, games/tax-patrol/game.js:513 */
static void camSnap(void)
{
    cam.yaw = jet.yaw;
    cam.pitch = 0;
    cam.bank = 0;
    cam.x = wrapQ((jet.x - (JSC_I32(((int64_t)(cosA(cam.yaw)) * 14)) >> 6)));
    cam.y = wrapQ((jet.y - (JSC_I32(((int64_t)(sinA(cam.yaw)) * 14)) >> 6)));
    cam.z = (jet.z + 3584);
}

/* writeSave, games/tax-patrol/game.js:354 */
static void writeSave(int32_t bestDay, int32_t bestLeft)
{
    uint8_t *b = jsc_save_read(jc);
    b[0] = (uint8_t)(167);
    b[1] = (uint8_t)(S.unlocked);
    b[2] = (uint8_t)(S.invert);
    b[3] = (uint8_t)(S.allDone);
    b[14] = (uint8_t)(S.haze);
    b[15] = (uint8_t)(S.clouds);
    if (bestDay >= 0) {
        b[JSC_N((4 + ((int64_t)bestDay * 2)), 357)] = (uint8_t)((bestLeft & 255));
        b[JSC_N(((4 + ((int64_t)bestDay * 2)) + 1), 357)] = (uint8_t)(((bestLeft >> 8) & 255));
    }
    jsc_save_write(jc, b);
}

/* pickTarget, games/tax-patrol/game.js:550 */
static int32_t pickTarget(void)
{
    int32_t c = cosA(jet.yaw);
    int32_t s = sinA(jet.yaw);
    int32_t best = (-1);
    int32_t bd = 30720;
    for (int32_t i = 0; i < S.need; i++) {
        struct tpg_rets *r = (&rets[i]);
        if (!(r->alive)) {
            continue;
        }
        int32_t dx = wrapDelta((r->x - jet.x));
        int32_t dy = wrapDelta((r->y - jet.y));
        int32_t ahead = (JSC_I32((((int64_t)dx * c) + ((int64_t)dy * s))) >> 14);
        int32_t side = (JSC_I32((((int64_t)dy * c) - ((int64_t)dx * s))) >> 14);
        if ((ahead <= 0) || (((int64_t)(fx_abs(side)) * 7) > ((int64_t)ahead * 4))) {
            continue;
        }
        int32_t d = fx_dist(dx, dy);
        if (d < bd) {
            bd = d;
            best = i;
        }
    }
    return best;
}

/* approach, games/tax-patrol/game.js:138 */
static int32_t approach(int32_t v_2, int32_t t_2, int32_t r)
{
    return ((v_2 < t_2) ? (((v_2 + r) > t_2) ? t_2 : (v_2 + r)) : (((v_2 - r) < t_2) ? t_2 : (v_2 - r)));
}

/* clearanceAt, games/tax-patrol/game.js:140 */
static int32_t clearanceAt(const uint8_t *H_4, int32_t x_2, int32_t y_2, int32_t yaw)
{
    int32_t c = cosA(yaw);
    int32_t s = sinA(yaw);
    int32_t g = groundAt(H_4, x_2, y_2);
    for (int32_t k = 1; k <= 3; k++) {
        int32_t d = JSC_N(((int64_t)k * 9), 144);
        int32_t h = groundAt(H_4, (x_2 + (JSC_I32(((int64_t)c * d)) >> 6)), (y_2 + (JSC_I32(((int64_t)s * d)) >> 6)));
        if (h > g) {
            g = h;
        }
    }
    return JSC_SHL((g + 16), 8);
}

/* spawn, games/tax-patrol/game.js:601 */
static void spawn(int32_t kind, int32_t x_3, int32_t y_3, int32_t z, int32_t life)
{
    struct tpg_parts *p = (&parts[partNext]);
    partNext = ((partNext + 1) % 72);
    p->kind = kind;
    p->x = x_3;
    p->y = y_3;
    p->z = z;
    p->life = life;
    p->max = life;
}

/* homingStep, games/tax-patrol/game.js:182 */
static void homingStep(struct tpg_msl *m, int32_t dx_2, int32_t dy_2, int32_t dzT)
{
    int32_t d = fx_dist(fx_dist(dx_2, dy_2), dzT);
    if (d < 256) {
        d = 256;
    }
    int32_t wx = (JSC_I32(((int64_t)(fx_div(dx_2, d)) * 600)) >> 8);
    int32_t wy = (JSC_I32(((int64_t)(fx_div(dy_2, d)) * 600)) >> 8);
    int32_t wz = (JSC_I32(((int64_t)(fx_div(dzT, d)) * 600)) >> 8);
    m->vx = (m->vx + ((wx - m->vx) >> 2));
    m->vy = (m->vy + ((wy - m->vy) >> 2));
    m->vz = (m->vz + ((wz - m->vz) >> 2));
}

/* dayClear, games/tax-patrol/game.js:637 */
static void dayClear(void)
{
    const struct tp_days *D = (&TAX_PATROL_ASSETS.days[S.day]);
    int32_t left = (D->ticks - S.elapsed);
    S.mode = 3;
    S.t = 0;
    S.result = left;
    S.grade = gradeOf(left, D->ticks);
    int32_t best = bestOf(S.day);
    S.best = ((left > best) ? left : best);
    if (((S.day + 1) < 5) && (S.unlocked < (S.day + 2))) {
        S.unlocked = (S.day + 2);
    }
    if ((S.day + 1) >= 5) {
        S.allDone = 1;
    }
    if (left > best) {
        writeSave(S.day, left);
    } else {
        writeSave((-1), 0);
    }
    snd_seq(jsc_rows4, 6);
}

/* lowOn, games/tax-patrol/game.js:334 */
static int32_t lowOn(void)
{
    return ((S.clouds == 1) || (S.clouds == 2));
}

/* sx, games/tax-patrol/game.js:1068 */
static int32_t drawTop__sx(int32_t wx)
{
    return (((((wx >> 8) - drawTop__ox) + 96) & 511) - 96);
}

/* sy, games/tax-patrol/game.js:1069 */
static int32_t drawTop__sy(int32_t wy)
{
    return (((((wy >> 8) - drawTop__oy) + 96) & 511) - 96);
}

/* sshade, games/tax-patrol/game.js:770 */
static void sshade(const struct tp_spr *spr_2, int32_t x_4, int32_t y_4)
{
    int32_t w = spr_2->w;
    int32_t h = spr_2->h;
    const uint8_t *d = spr_2->data;
    int32_t x0 = (x_4 - spr_2->ax);
    int32_t y0 = (y_4 - spr_2->ay);
    for (int32_t sy = 0; sy < h; sy++) {
        int32_t Y = (y0 + sy);
        if ((Y < 0) || (Y >= 240)) {
            continue;
        }
        for (int32_t sx = 0; sx < w; sx++) {
            int32_t X = (x0 + sx);
            if (((X < 0) || (X >= 320)) || (d[JSC_N((((int64_t)sy * w) + sx), 777)] == 0)) {
                continue;
            }
            F[JSC_N((((int64_t)Y * 320) + X), 778)] = (uint8_t)(TAX_PATROL_ASSETS.shade[F[JSC_N((((int64_t)Y * 320) + X), 778)]]);
        }
    }
}

/* puffSpr, games/tax-patrol/game.js:941 */
static const struct tp_spr *puffSpr(int32_t size, int32_t i_3, int32_t lit)
{
    return (&TAX_PATROL_ASSETS.puffs[JSC_N((((int64_t)((((int64_t)size * 3) + (i_3 % 3))) * 2) + lit), 941)]);
}

/* pickSize, games/tax-patrol/game.js:933 */
static int32_t pickSize(const int32_t *table, int32_t table__len, int32_t px)
{
    int32_t k = 0;
    while (((k + 1) < table__len) && (table[(k + 1)] <= px)) {
        k++;
    }
    return k;
}

/* sblit, games/tax-patrol/game.js:751 */
static void sblit(const struct tp_spr *spr_3, int32_t x_5, int32_t y_5, int32_t bin, int32_t fade)
{
    int32_t w = spr_3->w;
    int32_t h = spr_3->h;
    const uint8_t *d = spr_3->data;
    int32_t x0 = (x_5 - spr_3->ax);
    int32_t y0 = (y_5 - spr_3->ay);
    for (int32_t sx = 0; sx < w; sx++) {
        int32_t X = (x0 + sx);
        if ((X < 0) || (X >= 320)) {
            continue;
        }
        int32_t lim = ((bin >= 0) ? occ[JSC_N((((int64_t)bin * 160) + (X >> 1)), 756)] : 240);
        drawn += h;
        for (int32_t sy = 0; sy < h; sy++) {
            int32_t Y = (y0 + sy);
            if (Y < 0) {
                continue;
            }
            if (Y >= lim) {
                break;
            }
            int32_t v = d[JSC_N((((int64_t)sy * w) + sx), 762)];
            if (v == 0) {
                continue;
            }
            if ((fade > 0) && (tp_K_BAY.items[(JSC_SHL((Y & 3), 2) | (X & 3))] < fade)) {
                continue;
            }
            F[JSC_N((((int64_t)Y * 320) + X), 765)] = (uint8_t)(v);
        }
    }
}

/* topClouds, games/tax-patrol/game.js:1109 */
static void drawTop__topClouds(int32_t above)
{
    for (int32_t i = 0; i < drawTop__nLow; i++) {
        struct tpg_puffs *p = (&puffs[i]);
        int32_t x = drawTop__sx(p->x);
        int32_t y = drawTop__sy(p->y);
        int32_t r = (p->r >> 8);
        if (((x > 370) || (y > 290)) || ((p->z > jet.z) != above)) {
            continue;
        }
        sblit(puffSpr(pickSize(TAX_PATROL_ASSETS.puffR, 12, r), i, 0), x, y, (-1), 0);
    }
}

/* terrain, games/tax-patrol/game.js:833 */
static void terrain(void)
{
    fxq = cosA(cam.yaw);
    fyq = sinA(cam.yaw);
    rxq = (-fyq);
    ryq = fxq;
    horizon = (104 + (JSC_I32(((int64_t)(sinA(cam.pitch)) * 160)) >> 14));
    tanQ8 = (sinA(cam.bank) >> 6);
    int32_t yawC = (cam.yaw >> 6);
    for (int32_t i = 0; i < 160; i++) {
        ybuf[i] = 240;
        hc[i] = hcAt((JSC_SHL(i, 1) + 1));
        colAng[i] = ((yawC + TAX_PATROL_ASSETS.proj.ang[i]) & 1023);
        int32_t d = ((colAng[i] - 512) & 1023);
        if (d > 512) {
            d = (1024 - d);
        }
        int32_t k = 0;
        int32_t t = 0;
        while ((k < 3) && (d >= (tp_K_HAZE_EDGE.items[k] + 16))) {
            k++;
        }
        if ((k < 3) && (d > (tp_K_HAZE_EDGE.items[k] - 16))) {
            t = ((d - (tp_K_HAZE_EDGE.items[k] - 16)) >> 1);
        }
        hazeA[i] = (uint8_t)((38 + k));
        hazeB[i] = (uint8_t)((38 + ((k < 3) ? (k + 1) : 3)));
        hazeT[i] = (uint8_t)(t);
    }
    int32_t camZq = (cam.z >> 4);
    int32_t cx = cam.x;
    int32_t cy = cam.y;
    int32_t lfx = (fxq - rxq);
    int32_t lfy = (fyq - ryq);
    int32_t lv = 0;
    const uint8_t *hm = HM;
    const uint8_t *cm = CM;
    int32_t sh = 8;
    int32_t msk = 511;
    int32_t rsh = 9;
    for (int32_t k = 0; k < 152; k++) {
        if (((lv + 1) < LV_FROM_len) && (k == LV_FROM[(lv + 1)])) {
            lv++;
            hm = LV_H[lv];
            cm = LV_C[lv];
            sh = (8 + lv);
            msk = JSC_SHR(511, lv);
            rsh = (9 - lv);
        }
        if ((k & 7) == 0) {
            for (int32_t jsc_k6 = 0; jsc_k6 < (160) - (0); jsc_k6++) occ[(JSC_N(((int64_t)((k >> 3)) * 160), 856)) + jsc_k6] = (uint8_t)(ybuf[(0) + jsc_k6]);
        }
        int32_t z = TAX_PATROL_ASSETS.proj.z[k];
        int32_t inv = TAX_PATROL_ASSETS.proj.inv[k];
        int32_t zd = TAX_PATROL_ASSETS.proj.zd[k];
        int32_t f = (S.haze ? TAX_PATROL_ASSETS.proj.fog[k] : 0);
        int32_t ddx = (JSC_I32(((int64_t)rxq * zd)) >> 14);
        int32_t ddy = (JSC_I32(((int64_t)ryq * zd)) >> 14);
        int32_t px = ((cx + (JSC_I32(((int64_t)lfx * (z >> 2))) >> 12)) + (ddx >> 1));
        int32_t py = ((cy + (JSC_I32(((int64_t)lfy * (z >> 2))) >> 12)) + (ddy >> 1));
        for (int32_t i = 0; i < 160; i++, px += ddx, py += ddy) {
            int32_t yb = ybuf[i];
            if (yb <= 0) {
                continue;
            }
            int32_t mi = (JSC_SHL((JSC_SHR(py, sh) & msk), rsh) | (JSC_SHR(px, sh) & msk));
            int32_t y = (hc[i] + (JSC_I32(((int64_t)((camZq - JSC_SHL(hm[mi], 4))) * inv)) >> 12));
            samples++;
            if (y >= yb) {
                continue;
            }
            if (y < 0) {
                y = 0;
            }
            int32_t col = cm[mi];
            int32_t ha = hazeA[i];
            int32_t hb = hazeB[i];
            int32_t ht = hazeT[i];
            int32_t x0 = JSC_SHL(i, 1);
            ybuf[i] = y;
            if (f == 0) {
                for (int32_t r = y, o = JSC_N((((int64_t)y * 320) + x0), 871); r < yb; r++, o += 320) {
                    F[o] = (uint8_t)(col);
                    F[(o + 1)] = (uint8_t)(col);
                }
            } else {
                int32_t b0 = (x0 & 3);
                int32_t b1 = ((x0 + 1) & 3);
                for (int32_t r = y, o = JSC_N((((int64_t)y * 320) + x0), 874); r < yb; r++, o += 320) {
                    int32_t b = JSC_SHL((r & 3), 2);
                    F[o] = (uint8_t)(((tp_K_BAY.items[(b | b0)] < f) ? ((tp_K_BAY.items[((b | b0) ^ 5)] < ht) ? hb : ha) : col));
                    F[(o + 1)] = (uint8_t)(((tp_K_BAY.items[(b | b1)] < f) ? ((tp_K_BAY.items[((b | b1) ^ 5)] < ht) ? hb : ha) : col));
                }
            }
        }
    }
    for (int32_t jsc_k7 = 0; jsc_k7 < (160) - (0); jsc_k7++) occ[(3040) + jsc_k7] = (uint8_t)(ybuf[(0) + jsc_k7]);
}

/* sky, games/tax-patrol/game.js:884 */
static void sky(void)
{
    for (int32_t i = 0; i < 160; i++) {
        int32_t top = ybuf[i];
        int32_t h0 = hc[i];
        int32_t ha = hazeA[i];
        int32_t hb = hazeB[i];
        int32_t ht = hazeT[i];
        int32_t x0 = JSC_SHL(i, 1);
        int32_t ang = colAng[i];
        int32_t split = (11 - (JSC_I32(((int64_t)ht * 11)) >> 4));
        for (int32_t r = 0; r < top; r++) {
            int32_t d = (h0 - r);
            int32_t b = JSC_SHL((r & 3), 2);
            int32_t q0 = (b | (x0 & 3));
            int32_t q1 = (b | ((x0 + 1) & 3));
            if (!(S.haze)) {
                int32_t c = ((d < 11) ? ((d < split) ? ha : hb) : ((d < 16) ? 31 : (16 + ((((d - 16) >> 3) > 14) ? 0 : (15 - ((d - 16) >> 3))))));
                if (((((d == 70) || (d == 71)) || (d == 96)) && ((JSC_I32((((int64_t)(((ang + JSC_SHL(d, 3)) >> 6)) * 37) + d)) & 3) == 0)) && (tp_K_BAY.items[(b | (x0 & 3))] < 12)) {
                    c = (36 + (d & 1));
                }
                F[JSC_N((((int64_t)r * 320) + x0), 897)] = (uint8_t)(c);
                F[JSC_N(((((int64_t)r * 320) + x0) + 1), 897)] = (uint8_t)(c);
                continue;
            }
            int32_t c0 = ((tp_K_BAY.items[(q0 ^ 5)] < ht) ? hb : ha);
            int32_t c1 = ((tp_K_BAY.items[(q1 ^ 5)] < ht) ? hb : ha);
            if (d < 6) {
            } else if (d < 16) {
                int32_t th = ((d - 6) + 3);
                if (tp_K_BAY.items[q0] < th) {
                    c0 = 31;
                }
                if (tp_K_BAY.items[q1] < th) {
                    c1 = 31;
                }
            } else {
                int32_t band = ((d - 16) >> 3);
                int32_t frac = JSC_SHL(((d - 16) & 7), 1);
                int32_t lo = ((band > 14) ? 0 : (15 - band));
                int32_t hi = ((lo > 0) ? (lo - 1) : 0);
                c0 = ((tp_K_BAY.items[(b | (x0 & 3))] < frac) ? (16 + hi) : (16 + lo));
                c1 = ((tp_K_BAY.items[(b | ((x0 + 1) & 3))] < frac) ? (16 + hi) : (16 + lo));
                if (((((d == 70) || (d == 71)) || (d == 96)) && ((JSC_I32((((int64_t)(((ang + JSC_SHL(d, 3)) >> 6)) * 37) + d)) & 3) == 0)) && (tp_K_BAY.items[(b | (x0 & 3))] < 12)) {
                    c0 = (36 + (d & 1));
                    c1 = c0;
                }
            }
            F[JSC_N((((int64_t)r * 320) + x0), 911)] = (uint8_t)(c0);
            F[JSC_N(((((int64_t)r * 320) + x0) + 1), 911)] = (uint8_t)(c1);
        }
    }
    int32_t a = ((32768 - cam.yaw) & 65535);
    if (a >= 32768) {
        a -= 65536;
    }
    if ((a > (-12000)) && (a < 12000)) {
        int32_t c = cosA(a);
        if (c > 2000) {
            int32_t sx = (160 + (JSC_I32(((int64_t)(fx_div(sinA(a), c)) * 160)) >> 8));
            sblit((&TAX_PATROL_ASSETS.sun), sx, ((hcAt(sx) - sunElev) - 4), 19, 0);
        }
    }
}

/* highCloud, games/tax-patrol/game.js:806 */
static void highCloud(void)
{
    if (!(highOn())) {
        return;
    }
    for (int32_t i = 0; i < nHi; i++) {
        int32_t w = hiW[i];
        int32_t nf = (3 + (i % 3));
        for (int32_t f = 0; f < nf; f++) {
            int32_t hsh = JSC_N(((((int64_t)i * 131) + ((int64_t)f * 29)) % 97), 812);
            int32_t len = (JSC_I32(((int64_t)w * (60 + (hsh % 40)))) >> 7);
            int32_t off = JSC_N(((((int64_t)f * 5) - ((int64_t)nf * 2)) + (hsh % 3)), 813);
            int32_t x0 = ((hiX[i] - JSC_SHL((len >> 1), 8)) + JSC_SHL(JSC_I32(((((int64_t)hsh * 7) % 23) - 11)), 8));
            int32_t y0 = (hiY[i] + JSC_SHL(off, 8));
            int32_t droop = ((hsh & 1) ? 0 : 1);
            int32_t lx = 0;
            int32_t ly = 0;
            int32_t have = 0;
            for (int32_t q = 0; q <= 4; q++) {
                int32_t z = (120320 - ((droop && (q == 4)) ? 2560 : 0));
                if (!(project((x0 + JSC_SHL((JSC_I32(((int64_t)len * q)) >> 2), 8)), (y0 + ((droop && (q == 4)) ? 768 : 0)), z))) {
                    have = 0;
                    continue;
                }
                int32_t px = PX;
                int32_t py = PY;
                int32_t bin = binOf(PZ);
                if ((have && (fx_abs((px - lx)) < 320)) && (fx_abs((py - ly)) < 240)) {
                    int32_t c = (((q == 1) || (q == 4)) ? 97 : 98);
                    lineOcc(lx, ly, px, py, c, bin);
                    if (PZ < 23040) {
                        lineOcc(lx, (ly + 1), px, (py + 1), 96, bin);
                    }
                }
                lx = px;
                ly = py;
                have = 1;
            }
        }
    }
}

/* billboards, games/tax-patrol/game.js:942 */
static void billboards(void)
{
    nBB = 0;
    inCloud = 0;
    int32_t sa = ((32768 - cam.yaw) & 65535);
    if (sa >= 32768) {
        sa -= 65536;
    }
    int32_t lit = ((sa >= 0) ? 1 : 0);
    int32_t nLow = (lowOn() ? nPuffs : 0);
    for (int32_t i = 0; i < nLow; i++) {
        struct tpg_puffs *p = (&puffs[i]);
        int32_t dx = wrapDelta((p->x - cam.x));
        int32_t dy = wrapDelta((p->y - cam.y));
        int32_t dz = fx_abs((p->z - cam.z));
        if ((fx_dist(dx, dy) < p->r) && (dz < (JSC_I32(((int64_t)(p->r) * 3)) >> 2))) {
            inCloud = 1;
        } else if (project(p->x, p->y, p->z)) {
            addBB(1, i);
        }
    }
    const int32_t *MK = TAX_PATROL_ASSETS.worldMarks[worldNow];
    for (int32_t i = 0; i < ((int64_t)(TAX_PATROL_ASSETS.worldMarkN[worldNow]) * 4); i += 4) {
        if (project((JSC_SHL(MK[i], 8) + 128), (JSC_SHL(MK[(i + 1)], 8) + 128), JSC_SHL(MK[(i + 2)], 8))) {
            addBB(5, i);
        }
    }
    for (int32_t i = 0; i < S.need; i++) {
        struct tpg_rets *r = (&rets[i]);
        if (r->alive && project(r->x, r->y, (r->z + (JSC_I32(((int64_t)(sinA(JSC_N((((int64_t)(S.tick) * 400) + r->ph), 960))) * 3)) >> 6)))) {
            addBB(2, i);
        }
    }
    for (int32_t i = 0; i < 6; i++) {
        if (msl[i].alive && project(msl[i].x, msl[i].y, msl[i].z)) {
            addBB(3, i);
        }
    }
    for (int32_t i = 0; i < 72; i++) {
        if ((parts[i].life > 0) && project(parts[i].x, parts[i].y, parts[i].z)) {
            addBB(4, i);
        }
    }
    for (int32_t i = 1; i < nBB; i++) {
        int32_t z = BB_Z[i];
        int32_t x = BB_X[i];
        int32_t y = BB_Y[i];
        int32_t k = BB_K[i];
        int32_t o = BB_O[i];
        int32_t j = (i - 1);
        while ((j >= 0) && (BB_Z[j] < z)) {
            BB_Z[(j + 1)] = BB_Z[j];
            BB_X[(j + 1)] = BB_X[j];
            BB_Y[(j + 1)] = BB_Y[j];
            BB_K[(j + 1)] = BB_K[j];
            BB_O[(j + 1)] = BB_O[j];
            j--;
        }
        BB_Z[(j + 1)] = z;
        BB_X[(j + 1)] = x;
        BB_Y[(j + 1)] = y;
        BB_K[(j + 1)] = k;
        BB_O[(j + 1)] = o;
    }
    for (int32_t i = 0; i < nBB; i++) {
        int32_t z = BB_Z[i];
        int32_t bin = binOf(z);
        int32_t fog = (S.haze ? TAX_PATROL_ASSETS.proj.fog[JSC_N(((((int64_t)bin * 8) < 152) ? ((int64_t)bin * 8) : 151), 972)] : 0);
        int32_t k = BB_K[i];
        int32_t x = BB_X[i];
        int32_t y = BB_Y[i];
        if (k == 1) {
            int32_t px = pxSize(puffs[BB_O[i]].r, z);
            if (px > 60) {
                continue;
            }
            sblit(puffSpr(pickSize(TAX_PATROL_ASSETS.puffR, 12, px), BB_O[i], lit), x, y, bin, fog);
        } else if (k == 2) {
            int32_t px = pxSize(768, z);
            int32_t s = pickSize(TAX_PATROL_ASSETS.returnW, 12, px);
            sblit((&TAX_PATROL_ASSETS.returns[JSC_N((((int64_t)s * 2) + ((JSC_I32((S.tick + ((int64_t)(BB_O[i]) * 7))) >> 4) & 1)), 980)]), x, y, bin, ((fog > 6) ? 6 : fog));
            if ((JSC_I32((S.tick + ((int64_t)(BB_O[i]) * 5))) & 31) < 4) {
                sblit((&TAX_PATROL_ASSETS.spark[1]), ((x + (TAX_PATROL_ASSETS.returnW[s] >> 1)) + 2), (y - TAX_PATROL_ASSETS.returnW[s]), bin, 0);
            }
        } else if (k == 5) {
            const int32_t *MK = TAX_PATROL_ASSETS.worldMarks[worldNow];
            int32_t kind = MK[(BB_O[i] + 3)];
            int32_t px = pxSize(JSC_SHL(TAX_PATROL_ASSETS.markSpan[kind], 8), z);
            int32_t hd = (((cam.yaw + 2048) >> 12) & 15);
            if (px >= 2) {
                sblit((&TAX_PATROL_ASSETS.marks[JSC_N((((int64_t)((((int64_t)kind * 16) + hd)) * 10) + pickSize(TAX_PATROL_ASSETS.markW, 10, px)), 986)]), x, y, bin, fog);
            }
        } else if (k == 3) {
            sblit((&TAX_PATROL_ASSETS.missile), x, y, bin, 0);
            sblit((&TAX_PATROL_ASSETS.flame[(S.tick & 1)]), x, y, bin, 0);
        } else {
            struct tpg_parts *p = (&parts[BB_O[i]]);
            if (p->kind == 2) {
                sblit((&TAX_PATROL_ASSETS.spark[((p->life >> 2) & 3)]), x, y, bin, 0);
            } else {
                int32_t age = (p->max - p->life);
                int32_t size = pxSize((256 + JSC_SHL(age, 4)), z);
                int32_t r = ((size < 1) ? 0 : ((size > 4) ? 3 : (size - 1)));
                int32_t tone = ((p->kind == 3) ? 0 : ((age < (p->max >> 2)) ? 0 : ((age < (p->max >> 1)) ? 1 : 2)));
                sblit((&TAX_PATROL_ASSETS.smoke[JSC_N((((int64_t)tone * 4) + r), 996)]), x, y, bin, ((JSC_SHL(age, 4) > ((int64_t)(p->max) * 12)) ? 8 : fog));
            }
        }
    }
}

/* trails, games/tax-patrol/game.js:1001 */
static void trails(void)
{
    for (int32_t w = 0; w < 2; w++) {
        int32_t lx = 0;
        int32_t ly = 0;
        int32_t have = 0;
        for (int32_t n = 1; n <= 20; n++) {
            int32_t idx = (((trailHead - n) + 40) % 20);
            int32_t o = JSC_N(((int64_t)((((int64_t)w * 20) + idx)) * 4), 1005);
            if (!(trail[(o + 3)]) || !(project(trail[o], trail[(o + 1)], trail[(o + 2)]))) {
                have = 0;
                continue;
            }
            if ((have && (fx_abs((PX - lx)) < 120)) && (fx_abs((PY - ly)) < 120)) {
                line(lx, ly, PX, PY, ((n < 8) ? 2 : 98));
            }
            lx = PX;
            ly = PY;
            have = 1;
        }
    }
}

/* jetChase, games/tax-patrol/game.js:1012 */
static void jetChase(void)
{
    if (!(project(jet.x, jet.y, jet.z))) {
        return;
    }
    int32_t jx = PX;
    int32_t jy = PY;
    int32_t g = JSC_SHL(groundAt(HM, jet.x, jet.y), 8);
    if (project(jet.x, jet.y, g) && (PY < 240)) {
        sshade((&TAX_PATROL_ASSETS.shadow.jet), PX, PY);
    }
    int32_t rp = ((jet.pitch - cam.pitch) >> 8);
    if (rp < (-32)) {
        rp = (-32);
    } else if (rp > 32) {
        rp = 32;
    }
    int32_t pi = TAX_PATROL_ASSETS.jet.pitchIdx[(rp + 32)];
    int32_t rel = (((jet.bank - cam.bank) + jet.roll) & 65535);
    int32_t ri = TAX_PATROL_ASSETS.jet.rollIdx[(rel >> 8)];
    const struct tp_spr *spr = (&TAX_PATROL_ASSETS.jet.chase[JSC_N((((int64_t)pi * 40) + ri), 1025)]);
    sblit(spr, jx, jy, (-1), 0);
    const int32_t *P = spr->pts;
    int32_t burn = (jet.speed > 160);
    for (int32_t n = 0; n < 2; n++) {
        if (burn) {
            sblit((&TAX_PATROL_ASSETS.flame[((S.tick + n) & 1)]), (jx + P[JSC_N(((int64_t)n * 2), 1029)]), ((jy + P[JSC_N((((int64_t)n * 2) + 1), 1029)]) + 1), (-1), 0);
        } else {
            sblit((&TAX_PATROL_ASSETS.glow), (jx + P[JSC_N(((int64_t)n * 2), 1030)]), (jy + P[JSC_N((((int64_t)n * 2) + 1), 1030)]), (-1), 0);
        }
    }
}

/* cloudFog, games/tax-patrol/game.js:1033 */
static void cloudFog(void)
{
    if (!inCloud) {
        return;
    }
    for (int32_t y = 0; y < 240; y++) {
        int32_t b = JSC_SHL((y & 3), 2);
        for (int32_t x = 0; x < 320; x++) {
            int32_t t = tp_K_BAY.items[(b | (x & 3))];
            if (t < 9) {
                F[JSC_N((((int64_t)y * 320) + x), 1038)] = (uint8_t)(((t < 4) ? 97 : 98));
            }
        }
    }
}

/* flyOffset, games/tax-patrol/game.js:1131 */
static int32_t flyOffset(int32_t i_4, int32_t t_3)
{
    int32_t k = JSC_N((t_3 - (10 + ((int64_t)i_4 * 7))), 1132);
    if (k < 0) {
        return 400;
    }
    if (k < 18) {
        int32_t d = (18 - k);
        return (JSC_I32(((int64_t)(((int64_t)d * d)) * 205)) >> 8);
    }
    int32_t b = (k - 18);
    return ((b < 6) ? tp_K_BOUNCE.items[b] : 0);
}

/* logoBlit, games/tax-patrol/game.js:1140 */
static void logoBlit(const struct tp_spr *spr_4, int32_t x_6, int32_t y_6, int32_t flip, int32_t cut, int32_t ripple, int32_t t_4)
{
    int32_t w = spr_4->w;
    int32_t h = spr_4->h;
    const uint8_t *d = spr_4->data;
    int32_t sheen = JSC_N((((t_4 >= 123) && (((t_4 - 123) % 200) < 90)) ? (((int64_t)(((t_4 - 123) % 200)) * 4) - 60) : (-999)), 1142);
    int32_t glint = JSC_N((((t_4 >= 93) && (((t_4 - 93) % 150) < 80)) ? (((int64_t)(((t_4 - 93) % 150)) * 3) - 10) : (-999)), 1143);
    for (int32_t sy = 0; sy < h; sy++) {
        int32_t ry = (sy - spr_4->ay);
        int32_t Y = (y_6 + ry);
        if ((Y < 0) || (Y >= 240)) {
            continue;
        }
        int32_t shift = ((ripple && (ry > 20)) ? (JSC_I32(((int64_t)(sinA(JSC_N((((int64_t)t_4 * 900) + ((int64_t)ry * 5200)), 1147))) * 3)) >> 15) : 0);
        for (int32_t sx = 0; sx < w; sx++) {
            int32_t v = d[JSC_N((((int64_t)sy * w) + sx), 1149)];
            if (v == 0) {
                continue;
            }
            int32_t rx = (flip ? (spr_4->ax - sx) : (sx - spr_4->ax));
            if ((cut >= 0) && ((flip ? (-rx) : rx) > cut)) {
                continue;
            }
            int32_t X = ((x_6 + rx) + shift);
            if ((X < 0) || (X >= 320)) {
                continue;
            }
            int32_t lx = (X - 58);
            int32_t ly = (Y - 50);
            if ((v >= 178) && (v < 184)) {
                int32_t b = ((lx - (ly >> 1)) - sheen);
                if ((b >= 0) && (b < 5)) {
                    v = 177;
                }
            } else if (((v == 184) && (lx >= glint)) && (lx < (glint + 12))) {
                v = 2;
            }
            F[JSC_N((((int64_t)Y * 320) + X), 1158)] = (uint8_t)(v);
        }
    }
}

/* clockText, games/tax-patrol/game.js:1202 */
static const char *clockText(int32_t ticks)
{
    int32_t sec = (JSC_I32(((int64_t)ticks * 1093)) >> 16);
    int32_t min = (JSC_I32(((int64_t)sec * 1093)) >> 16);
    int32_t s = JSC_N((sec - ((int64_t)min * 60)), 1205);
    return jsc_fmt("%d:%s", (int)min, ((s < 10) ? jsc_fmt("0%d", (int)s) : jsc_fmt("%d", (int)s)));
}

/* textS, games/tax-patrol/game.js:1198 */
static void textS(const char *s, int32_t x_7, int32_t y_7, int32_t c, int32_t sc)
{
    con_text(jc, s, (x_7 + 1), (y_7 + 1), 1, sc);
    con_text(jc, s, x_7, y_7, c, sc);
}

/* pad3, games/tax-patrol/game.js:1201 */
static const char *pad3(int32_t n)
{
    return ((n < 10) ? jsc_fmt("00%d", (int)n) : ((n < 100) ? jsc_fmt("0%d", (int)n) : jsc_fmt("%d", (int)n)));
}

/* radar, games/tax-patrol/game.js:1208 */
static void radar(void)
{
    con_rect(jc, 250, 170, 49, 49, 6);
    con_frame(jc, 250, 170, 49, 49, 9);
    int32_t sw = (JSC_I32(((int64_t)(S.tick) * 1200)) & 65535);
    for (int32_t k = 0; k < 22; k += 2) {
        con_pixel(jc, (274 + (JSC_I32(((int64_t)(sinA(sw)) * k)) >> 14)), (194 - (JSC_I32(((int64_t)(cosA(sw)) * k)) >> 14)), 15);
    }
    con_pixel(jc, 274, 194, 2);
    con_pixel(jc, 274, 193, 2);
    int32_t c = cosA(jet.yaw);
    int32_t s = sinA(jet.yaw);
    for (int32_t i = 0; i < S.need; i++) {
        struct tpg_rets *r = (&rets[i]);
        if (!(r->alive)) {
            continue;
        }
        int32_t dx = wrapDelta((r->x - jet.x));
        int32_t dy = wrapDelta((r->y - jet.y));
        int32_t ahead = ((JSC_I32((((int64_t)dx * c) + ((int64_t)dy * s))) >> 14) >> 11);
        int32_t side = ((JSC_I32((((int64_t)dy * c) - ((int64_t)dx * s))) >> 14) >> 11);
        if (ahead > 22) {
            ahead = 22;
        }
        if (ahead < (-22)) {
            ahead = (-22);
        }
        if (side > 22) {
            side = 22;
        }
        if (side < (-22)) {
            side = (-22);
        }
        int32_t hiRet = (r->z > (jet.z + 5120));
        int32_t loRet = (r->z < (jet.z - 5120));
        con_rect(jc, (274 + side), (194 - ahead), 2, 2, (hiRet ? 14 : (loRet ? 10 : 15)));
    }
}

/* textRS, games/tax-patrol/game.js:1200 */
static void textRS(const char *s_2, int32_t x_8, int32_t y_8, int32_t c_2, int32_t sc_2)
{
    con_text_r(jc, s_2, (x_8 + 1), (y_8 + 1), 1, sc_2);
    con_text_r(jc, s_2, x_8, y_8, c_2, sc_2);
}

/* textCS, games/tax-patrol/game.js:1199 */
static void textCS(const char *s_3, int32_t x_9, int32_t y_9, int32_t c_3, int32_t sc_3)
{
    con_text_c(jc, s_3, (x_9 + 1), (y_9 + 1), 1, sc_3);
    con_text_c(jc, s_3, x_9, y_9, c_3, sc_3);
}

/* tri, games/tax-patrol/game.js:1262 */
static void tri(int32_t x_10, int32_t y_10, int32_t dir, int32_t c_4)
{
    for (int32_t k = 0; k < 3; k++) {
        con_rect(jc, JSC_I32((x_10 - ((int64_t)dir * k))), ((y_10 + 3) - k), 1, JSC_I32((((int64_t)k * 2) + 1)), c_4);
    }
}

/* bestOf, games/tax-patrol/game.js:353 */
static int32_t bestOf(int32_t d_4)
{
    uint8_t *b = jsc_save_read(jc);
    return ((b[0] == 167) ? (b[JSC_N((4 + ((int64_t)d_4 * 2)), 353)] | JSC_SHL(b[JSC_N(((4 + ((int64_t)d_4 * 2)) + 1), 353)], 8)) : 0);
}

/* settingsPanel, games/tax-patrol/game.js:1263 */
static void settingsPanel(void)
{
    panel(64, 104);
    con_text_c(jc, "SETTINGS", 160, 74, 10, 2);
    static const char *vals[3];
    int32_t vals_len = 3;
    vals[0] = tp_K_CLOUD_NAMES.items[S.clouds];
    vals[1] = (S.haze ? "ON" : "OFF");
    vals[2] = (S.invert ? "DIVES" : "CLIMBS");
    static const char *const names[3] = { "CLOUDS", "HAZE", "UP" };
    for (int32_t r = 0; r < 3; r++) {
        int32_t y = JSC_N((100 + ((int64_t)r * 16)), 1268);
        int32_t on = (r == S.setRow);
        if (on) {
            con_rect(jc, 28, (y - 4), 264, 15, 9);
            tri(36, y, 1, 10);
        }
        con_text(jc, names[r], 44, y, (on ? 2 : 5), 1);
        con_text_r(jc, vals[r], (on ? 270 : 280), y, (on ? 14 : 5), 1);
        if (on) {
            tri(276, y, 1, 10);
            tri(((270 - con_text_w(jc, vals[r], 1)) - 6), y, (-1), 10);
        }
    }
    con_text_c(jc, "B: DONE", 160, 154, 5, 1);
}

/* panel, games/tax-patrol/game.js:1276 */
static void panel(int32_t y0, int32_t h_2)
{
    con_rect(jc, 20, y0, 280, h_2, 6);
    con_frame(jc, 20, y0, 280, h_2, 9);
}

/* gradeOf, games/tax-patrol/game.js:189 */
static int32_t gradeOf(int32_t left, int32_t total_3)
{
    int32_t f = fx_div(left, total_3);
    return ((f >= 90) ? 0 : ((f >= 58) ? 1 : ((f >= 26) ? 2 : 3)));
}

/* hcAt, games/tax-patrol/game.js:733 */
static int32_t hcAt(int32_t x_11)
{
    return (horizon - (JSC_I32(((int64_t)((x_11 - 160)) * tanQ8)) >> 8));
}

/* highOn, games/tax-patrol/game.js:335 */
static int32_t highOn(void)
{
    return (S.clouds <= 1);
}

/* project, games/tax-patrol/game.js:734 */
static int32_t project(int32_t wx_2, int32_t wy_2, int32_t wz)
{
    int32_t dx = wrapDelta((wx_2 - cam.x));
    int32_t dy = wrapDelta((wy_2 - cam.y));
    int32_t zf = (JSC_I32((((int64_t)dx * fxq) + ((int64_t)dy * fyq))) >> 14);
    if (zf < 384) {
        return 0;
    }
    int32_t side = (JSC_I32((((int64_t)dx * rxq) + ((int64_t)dy * ryq))) >> 14);
    int32_t sx = (160 + (JSC_I32(((int64_t)(fx_div(side, zf)) * 160)) >> 8));
    if ((sx < (-80)) || (sx > 400)) {
        return 0;
    }
    PX = sx;
    PZ = zf;
    PY = (hcAt(sx) + (JSC_I32(((int64_t)(fx_div((cam.z - wz), zf)) * 32)) >> 8));
    return 1;
}

/* binOf, games/tax-patrol/game.js:745 */
static int32_t binOf(int32_t zf)
{
    int32_t b = 0;
    while (((b + 1) < 20) && (binZ[(b + 1)] <= zf)) {
        b++;
    }
    return b;
}

/* lineOcc, games/tax-patrol/game.js:796 */
static void lineOcc(int32_t x0, int32_t y0_2, int32_t x1, int32_t y1, int32_t c_5, int32_t bin_2)
{
    int32_t dx = fx_abs((x1 - x0));
    int32_t dy = (-(fx_abs((y1 - y0_2))));
    int32_t sx = ((x0 < x1) ? 1 : (-1));
    int32_t sy = ((y0_2 < y1) ? 1 : (-1));
    int32_t err = (dx + dy);
    int32_t n = 0;
    while (n++ < 400) {
        if ((((x0 >= 0) && (x0 < 320)) && (y0_2 >= 0)) && (y0_2 < occ[JSC_N((((int64_t)bin_2 * 160) + (x0 >> 1)), 799)])) {
            F[JSC_N((((int64_t)y0_2 * 320) + x0), 799)] = (uint8_t)(c_5);
        }
        if ((x0 == x1) && (y0_2 == y1)) {
            break;
        }
        int32_t e2 = JSC_SHL(err, 1);
        if (e2 >= dy) {
            err += dy;
            x0 += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y0_2 += sy;
        }
    }
}

/* addBB, games/tax-patrol/game.js:928 */
static void addBB(int32_t kind_2, int32_t obj)
{
    if (nBB >= 200) {
        return;
    }
    BB_Z[nBB] = PZ;
    BB_X[nBB] = PX;
    BB_Y[nBB] = PY;
    BB_K[nBB] = kind_2;
    BB_O[nBB] = obj;
    nBB++;
}

/* pxSize, games/tax-patrol/game.js:932 */
static int32_t pxSize(int32_t worldQ8, int32_t zf_2)
{
    return (JSC_I32(((int64_t)(fx_div(worldQ8, zf_2)) * 160)) >> 8);
}

/* line, games/tax-patrol/game.js:782 */
static void line(int32_t x0_2, int32_t y0_3, int32_t x1_2, int32_t y1_2, int32_t c_6)
{
    int32_t dx = fx_abs((x1_2 - x0_2));
    int32_t dy = (-(fx_abs((y1_2 - y0_3))));
    int32_t sx = ((x0_2 < x1_2) ? 1 : (-1));
    int32_t sy = ((y0_3 < y1_2) ? 1 : (-1));
    int32_t err = (dx + dy);
    int32_t n = 0;
    while (n++ < 400) {
        if ((((x0_2 >= 0) && (x0_2 < 320)) && (y0_3 >= 0)) && (y0_3 < 240)) {
            F[JSC_N((((int64_t)y0_3 * 320) + x0_2), 785)] = (uint8_t)(c_6);
        }
        if ((x0_2 == x1_2) && (y0_3 == y1_2)) {
            break;
        }
        int32_t e2 = JSC_SHL(err, 1);
        if (e2 >= dy) {
            err += dy;
            x0_2 += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y0_3 += sy;
        }
    }
}

static int jsc_module_ready;
static void jsc_module_init(void)
{
    if (jsc_module_ready) return;
    jsc_module_ready = 1;
    memset(COVER_MAP, 0, sizeof COVER_MAP);
    COVER_SRC_len = 0;
    memset(COVER_FOLD, 0, sizeof COVER_FOLD);
    for (int32_t i = 0; i < 256; i++) {
        COVER_FOLD[i] = (uint8_t)(i);
    }
    COVER_FOLD[104] = (uint8_t)(101);
    COVER_FOLD[105] = (uint8_t)(102);
    COVER_FOLD[106] = (uint8_t)(103);
    COVER_FOLD[108] = (uint8_t)(107);
    COVER_FOLD[111] = (uint8_t)(110);
    COVER_FOLD[113] = (uint8_t)(112);
    COVER_FOLD[117] = (uint8_t)(116);
    CV_SKY_len = 0;
    CV_WATER_len = 0;
    CV_WATER[0] = coverColour(44);
    CV_WATER_len = 1;
    CV_WATER[1] = coverColour(45);
    CV_WATER_len = 2;
    CV_WATER[2] = coverColour(46);
    CV_WATER_len = 3;
    for (int32_t k = 7; k < 16; k += 4) {
        (JSC_PUSH_CHECK(CV_SKY_len, 3, "CV_SKY (room 3; set capacity in tools/jsc/carts/tax-patrol.json)", 229), CV_SKY[CV_SKY_len] = coverColour((16 + k)), CV_SKY_len++);
    }
    CV_HAZE = coverColour(39);
    CV_GLINT = coverColour(51);
    CV_FOAM = coverColour(48);
    CV_HILL_len = 0;
    CV_HILL[0] = coverColour(70);
    CV_HILL_len = 1;
    CV_HILL[1] = coverColour(66);
    CV_HILL_len = 2;
    CV_HILL[2] = coverColour(77);
    CV_HILL_len = 3;
    CV_HILL[3] = coverColour(85);
    CV_HILL_len = 4;
    CV_SUN = *coverSprite((&TAX_PATROL_ASSETS.sun));
    CV_JET = *coverSprite((&TAX_PATROL_ASSETS.jet.cover));
    CV_RET_len = 0;
    CV_RET[0] = *coverSprite((&TAX_PATROL_ASSETS.returns[10]));
    CV_RET_len = 1;
    CV_RET[1] = *coverSprite((&TAX_PATROL_ASSETS.returns[11]));
    CV_RET_len = 2;
    CV_SPARK = *coverSprite((&TAX_PATROL_ASSETS.spark[1]));
    CV_FLAME = *coverSprite((&TAX_PATROL_ASSETS.flame[0]));
    CV_WHITE = coverColour(2);
}

static void jsc_init(con_t *c)
{
    jc = c;
    jsc_module_init();
    HM = TAX_PATROL_WORLDS.items[0].height;
    CM = TAX_PATROL_WORLDS.items[0].colour;
    worldNow = (-1);
    LV_H_len = 0;
    LV_C_len = 0;
    LV_FROM_len = 0;
    useWorld(0);
    loadPalette(TAX_PATROL_ASSETS.light[0]);
    S = (struct tpg_S){ .mode = 0, .view = 0, .nextView = 0, .viewT = 0, .tick = 0, .t = 0, .day = 0, .pickDay = 0, .elapsed = 0, .got = 0, .need = 0, .missiles = 4, .armT = 0, .autopilot = 1, .invert = 0, .clouds = 0, .setOpen = 0, .setRow = 0, .paused = 0, .god = 0, .over = 0, .fired = 0, .fetched = 0, .flown = 0, .result = 0, .grade = 0, .best = 0, .unlocked = 1, .allDone = 0, .lightKey = (-1), .flash = 0, .haze = 0 };
    jet = (struct tpg_jet){ .x = 0, .y = 0, .z = 0, .yaw = 0, .pitch = 0, .bank = 0, .speed = 140, .roll = 0, .rollT = 0, .rollDir = 1, .pulling = 0 };
    cam = (struct tpg_cam){ .x = 0, .y = 0, .z = 0, .yaw = 0, .pitch = 0, .bank = 0 };
    rets_len = 0;
    for (int32_t i = 0; i < 20; i++) {
        (JSC_PUSH_CHECK(rets_len, 20, "rets (room 20; set capacity in tools/jsc/carts/tax-patrol.json)", 328), rets[rets_len] = (struct tpg_rets){ .alive = 0, .x = 0, .y = 0, .z = 0, .ph = 0 }, rets_len++);
    }
    puffs_len = 0;
    for (int32_t i = 0; i < 160; i++) {
        (JSC_PUSH_CHECK(puffs_len, 160, "puffs (room 160; set capacity in tools/jsc/carts/tax-patrol.json)", 329), puffs[puffs_len] = (struct tpg_puffs){ .x = 0, .y = 0, .z = 0, .r = 0 }, puffs_len++);
    }
    nPuffs = 0;
    memset(hiX, 0, sizeof hiX);
    memset(hiY, 0, sizeof hiY);
    memset(hiW, 0, sizeof hiW);
    nHi = 0;
    msl_len = 0;
    for (int32_t i = 0; i < 6; i++) {
        (JSC_PUSH_CHECK(msl_len, 6, "msl (room 6; set capacity in tools/jsc/carts/tax-patrol.json)", 336), msl[msl_len] = (struct tpg_msl){ .alive = 0, .x = 0, .y = 0, .z = 0, .vx = 0, .vy = 0, .vz = 0, .tgt = (-1), .life = 0 }, msl_len++);
    }
    parts_len = 0;
    for (int32_t i = 0; i < 72; i++) {
        (JSC_PUSH_CHECK(parts_len, 72, "parts (room 72; set capacity in tools/jsc/carts/tax-patrol.json)", 337), parts[parts_len] = (struct tpg_parts){ .kind = 0, .x = 0, .y = 0, .z = 0, .life = 0, .max = 0 }, parts_len++);
    }
    if (!trail) trail = (int32_t *)jsc_alloc_zero(640);
    memset(trail, 0, 640);
    trailHead = 0;
    sunElev = TAX_PATROL_ASSETS.sunElev[0];
    playing = jsc_str("");
    partNext = 0;
    frame = jc->fb;
    F = frame;
    if (!ybuf) ybuf = (int32_t *)jsc_alloc_zero(640);
    memset(ybuf, 0, 640);
    if (!hc) hc = (int32_t *)jsc_alloc_zero(640);
    memset(hc, 0, 640);
    memset(hazeA, 0, sizeof hazeA);
    memset(hazeB, 0, sizeof hazeB);
    memset(hazeT, 0, sizeof hazeT);
    if (!colAng) colAng = (int32_t *)jsc_alloc_zero(640);
    memset(colAng, 0, 640);
    if (!occ) occ = (uint8_t *)jsc_alloc_zero(3200);
    memset(occ, 0, 3200);
    memset(binZ, 0, sizeof binZ);
    for (int32_t b = 0; b < 20; b++) {
        binZ[b] = TAX_PATROL_ASSETS.proj.z[JSC_N(((((int64_t)b * 8) < 152) ? ((int64_t)b * 8) : 151), 729)];
    }
    fxq = 0;
    fyq = 0;
    rxq = 0;
    ryq = 0;
    horizon = 104;
    tanQ8 = 0;
    samples = 0;
    drawn = 0;
    PX = 0;
    PY = 0;
    PZ = 0;
    if (!BB_Z) BB_Z = (int32_t *)jsc_alloc_zero(800);
    memset(BB_Z, 0, 800);
    if (!BB_X) BB_X = (int32_t *)jsc_alloc_zero(800);
    memset(BB_X, 0, 800);
    if (!BB_Y) BB_Y = (int32_t *)jsc_alloc_zero(800);
    memset(BB_Y, 0, 800);
    if (!BB_K) BB_K = (int32_t *)jsc_alloc_zero(800);
    memset(BB_K, 0, 800);
    if (!BB_O) BB_O = (int32_t *)jsc_alloc_zero(800);
    memset(BB_O, 0, 800);
    nBB = 0;
    inCloud = 0;
    loadSave();
    toTitle();
    applyLight(1125, 4500);
    if (con_dev()) {
        S.god = jsc_streq(con_arg("god"), "1");
        if (jsc_streq(con_arg("haze"), "1")) {
            S.haze = 1;
        }
        if (jsc_truthy_s(con_arg("clouds"))) {
            S.clouds = (argInt("clouds") & 3);
        }
        if (jsc_streq(con_arg("view"), "top")) {
            S.view = 1;
        }
        if (jsc_streq(con_arg("start"), "day")) {
            int32_t n = argInt("day");
            startDay((((n && (n >= 1)) && (n <= 5)) ? (n - 1) : 0));
            if (jsc_streq(con_arg("fly"), "1")) {
                S.mode = 2;
                S.t = 0;
            }
            int32_t at = argInt("at");
            if (at) {
                S.elapsed = at;
                applyLight(at, TAX_PATROL_ASSETS.days[S.day].ticks);
            }
        }
    }
    memset(DIGEST, 0, sizeof DIGEST);
}

static void jsc_update(con_t *c) { jc = c; update(); }
static void jsc_draw(con_t *c) { jc = c; draw(); }
static void jsc_cover(con_t *c, int x, int y, int w, int h)
{
    jc = c;
    jsc_module_init();
    jcx = x; jcy = y; jcw = w; jch = h;
    drawCover(w, h, (int32_t)c->tick);
    jcx = 0; jcy = 0;
}
static int jsc_digest(con_t *c, int32_t *out)
{
    jc = c;
    const int32_t *d = stateDigest();
    memcpy(out, d, 24 * sizeof(int32_t));
    return 24;
}

int tax_patrol_stats(const char *const **names, int32_t *out)
{
    static const char *const N[16] = { "mode", "day", "got", "need", "elapsed", "fired", "fetched", "view", "samples", "spritePx", "x", "y", "z", "ground", "ticks", "grade" };
    out[0] = S.mode;
    out[1] = (S.day + 1);
    out[2] = S.got;
    out[3] = S.need;
    out[4] = S.elapsed;
    out[5] = S.fired;
    out[6] = S.fetched;
    out[7] = S.view;
    out[8] = samples;
    out[9] = drawn;
    out[10] = (jet.x >> 8);
    out[11] = (jet.y >> 8);
    out[12] = (jet.z >> 8);
    out[13] = groundAt(HM, jet.x, jet.y);
    out[14] = S.tick;
    out[15] = S.grade;
    *names = N;
    return 16;
}

const cart_t TAX_PATROL_CART = {
    .id = "tax-patrol",
    .title = "TAX PATROL",
    .tagline = "EVERY RETURN IN BEFORE THE SUN GOES DOWN.",
    .blurb = "FLY THE PATROL JET OVER LAKE COUNTRY AT THE END OF JANUARY. RETURNS FLOAT OVER THE WATER AND IN THE CLOUDS: FLY THROUGH THEM OR SEND A MISSILE TO FETCH THEM, AND FILE THE DAY'S BATCH BEFORE SUNSET.",
    .init = jsc_init,
    .update = jsc_update,
    .draw = jsc_draw,
    .cover = jsc_cover,
    .digest = jsc_digest,
};
