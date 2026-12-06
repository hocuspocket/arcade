/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/ledger-on-sea/game.js.
   Change the JavaScript and run: npm run jsc -- ledger-on-sea; then the host replay. */
#include <stdint.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "jsc_rt.h"
#include "assets.h"
#include "ledger_on_sea.h"

#if defined(__GNUC__)
#pragma GCC diagnostic ignored "-Wunused-variable"
#pragma GCC diagnostic ignored "-Wunused-function"
#pragma GCC diagnostic ignored "-Wunused-parameter"
#pragma GCC diagnostic ignored "-Wunused-but-set-variable"
#pragma GCC diagnostic ignored "-Wunused-const-variable"
#endif

static con_t *jc;                     /* the console, set on every entry from the shell */
static int32_t jcx, jcy, jcw, jch;     /* the menu card, while the cover draws */

struct gag_S;
struct gag_me;
struct gag_cam;
struct gag_cars;
struct gag_peds;
struct gag_puffs;
struct gag_stats_ret;
struct gag_S {
    int32_t mode;
    int32_t tick;
    int32_t t;
    int32_t paused;
    int32_t over;
    int32_t car;
    int32_t msg;
    int32_t msgT;
    int32_t near;
    int32_t dives;
    int32_t taken;
    int32_t wrecks;
    int32_t cash;
    int32_t jx;
    int32_t jy;
    int32_t jt;
    int32_t jt0;
    int32_t jn;
    int32_t jd;
    int32_t jdmg;
    int32_t ji;
    int32_t di;
    int32_t seq;
    int32_t jph;
    int32_t jk;
    int32_t pat;
    int32_t fast;
    int32_t best;
    int32_t bestStreak;
    int32_t streak;
    int32_t done;
    int32_t jmsg;
    int32_t jmsgT;
    int32_t pay;
    int32_t shake;
    int32_t shave;
    int32_t hm;
    int32_t hmI;
    int32_t trailN;
    int32_t hmC;
    int32_t hmF;
    int32_t hmD;
    int32_t hmS;
    int32_t hmK;
    int32_t wet;
    int32_t rainT;
    int32_t rainIn;
    int32_t rainMsgT;
    int32_t hmG;
    int32_t hmY;
    int32_t yc;
    int32_t yd;
    int32_t end;
    int32_t mile;
    int32_t mileT;
    int32_t flX;
    int32_t flY;
    int32_t yr;
    int32_t hmB;
    int32_t hmN;
    int32_t yrT;
    int32_t h2;
};
struct gag_me {
    int32_t x;
    int32_t y;
    int32_t h;
    int32_t step;
    int32_t moving;
};
struct gag_cam {
    int32_t x;
    int32_t y;
    int32_t yaw;
    int32_t h;
};
struct gag_cars {
    int32_t on;
    int32_t x;
    int32_t y;
    int32_t vx;
    int32_t vy;
    int32_t h;
    int32_t speed;
    int32_t slide;
    int32_t veh;
    int32_t paint;
    int32_t ai;
    int32_t dir;
    int32_t want;
    int32_t inJ;
    int32_t dmg;
    int32_t shunt;
    int32_t wait;
    int32_t lost;
    int32_t keep;
    int32_t hm;
};
struct gag_peds {
    int32_t on;
    int32_t x;
    int32_t y;
    int32_t h;
    int32_t tx;
    int32_t ty;
    int32_t dir;
    int32_t st;
    int32_t t;
    int32_t coat;
    int32_t ph;
    int32_t vx;
    int32_t vy;
};
struct gag_puffs {
    int32_t on;
    int32_t x;
    int32_t y;
    int32_t z;
    int32_t t;
    int32_t dark;
};
struct gag_stats_ret {
    int32_t mode;
    int32_t x;
    int32_t y;
    int32_t h;
    int32_t speed;
    int32_t mph;
    int32_t onFoot;
    int32_t cars;
    int32_t people;
    int32_t dives;
    int32_t taken;
    int32_t wrecks;
    int32_t cash;
    int32_t jobs;
    int32_t phase;
    int32_t kind;
    int32_t tx;
    int32_t ty;
    int32_t streak;
    int32_t hm;
    int32_t hmD;
    int32_t hmC;
    int32_t hmS;
    int32_t wet;
    int32_t rainT;
    int32_t day;
    int32_t yr;
    int32_t yrT;
    int32_t hmB;
    int32_t debt;
    int32_t bestYr;
    int32_t bestDays;
    int32_t flX;
    int32_t flY;
    int32_t end;
    int32_t mile;
    int32_t hmG;
    int32_t hmY;
    int32_t jt;
    int32_t damage;
    int32_t wallPx;
    int32_t steps;
    int32_t floor;
    int32_t spritePx;
    int32_t floodPx;
    int32_t floodRows;
    int32_t sprites;
    int32_t ticks;
};

static const char * const ga_K_MANUAL_HEADS_a0[6] = {
    "LEDGER-ON-SEA",
    "CONTROLS",
    "THE STREETS",
    "THE TOWN",
    "ERRANDS",
    "THE DEBT"
};

const struct ga_K_MANUAL_HEADS_t ga_K_MANUAL_HEADS = { .items = ga_K_MANUAL_HEADS_a0, .items_len = 6 };

static const char * const ga_K_MANUAL_a0[65] = {
    "LEDGER-ON-SEA",
    "LEDGER-ON-SEA: RAIN, CHIPS, AND MORE REGISTERED",
    "COMPANIES THAN PEOPLE. YOU WERE AN ACCOUNTANT",
    "UNTIL THE INSTITUTE READ YOUR WORKINGS. NOW YOU",
    "DRIVE FOR CLIENTS WHO PAY IN CASH.",
    "CONTROLS",
    "D-PAD LEFT   STEER.",
    "D-PAD RIGHT",
    "A            ACCELERATE.",
    "B            BRAKE, THEN REVERSE.",
    "C            HANDBRAKE: THE BACK STEPS OUT.",
    "D            GET OUT, OR INTO THE NEAREST CAR.",
    "START        PAUSE.",
    "ON FOOT: LEFT AND RIGHT TURN YOU, UP WALKS,",
    "A RUNS, DOWN STEPS BACK.",
    "THE STREETS",
    "THE OLD QUAY IS THE FIRST DISTRICT: TERRACES TO",
    "THE NORTH, THE HIGH STREET AND ITS SHOPS ACROSS",
    "THE MIDDLE, LEDGER HOUSE IN ITS SQUARE, THE",
    "DOCKS AND THE PIER TO THE SOUTH. THE RADAR AT",
    "THE BOTTOM RIGHT TURNS WITH YOU: ROADS LIGHT,",
    "BUILDINGS DARK, THE SEA BLUE, OTHER CARS WHITE.",
    "THE TOWN",
    "TRAFFIC KEEPS LEFT AND WAITS BEHIND WHATEVER IS",
    "IN ITS WAY, INCLUDING YOU. PEOPLE DIVE CLEAR:",
    "NOBODY IS EVER HURT. ANY CAR CAN BE BORROWED",
    "FOR TAX PURPOSES. ITS DRIVER WILL GET OVER IT.",
    "A CAR CAN ONLY TAKE SO MUCH. THE BAR UNDER THE",
    "SPEED FILLS AS IT IS KNOCKED ABOUT, IT SMOKES,",
    "AND THEN IT IS WRITTEN OFF. FIND ANOTHER.",
    "ERRANDS",
    "CLIENTS PAY CASH FOR DELIVERIES AGAINST THE CLOCK.",
    "DRIVE INTO THE GREEN BEACON TO COLLECT, THEN INTO",
    "THE GOLD ONE TO DELIVER. AN ARROW AT THE SCREEN'S",
    "EDGE AND A BLIP ON THE RADAR SHOW THE WAY. A CLEAN",
    "CAR, TIME TO SPARE AND A STREAK OF DELIVERIES PAY",
    "MORE. A LATE ONE ENDS THE STREAK. EVERY THIRD JOB",
    "IS A PASSENGER: SKIDS AND CRASHES USE UP THEIR",
    "PATIENCE, AND AT NOTHING THEY GET OUT. PASSING",
    "TRAFFIC CLOSE AT SPEED PAYS A LITTLE. EVERY FIFTH",
    "JOB IS A GETAWAY: AFTER THE PICKUP A BLUE HMRC",
    "CAR CHASES YOU. LOSE HIM OR WRECK HIM. IF HE",
    "STAYS CLOSE ENOUGH, THE JOB IS BUSTED. RAIN",
    "SQUALLS CUT YOUR GRIP FOR HALF A MINUTE. THE",
    "SIREN RISES AS HE CLOSES. A HANDBRAKE TURN WITH",
    "HIM RIGHT BEHIND SPINS HIM OUT. THE GOODS YARD",
    "BETWEEN THE CONES IS CLOSED TO HIM: CUT THROUGH.",
    "A SQUALL CAN FLOOD THE ROAD TO YOUR CLIENT: THEY",
    "MOVE ON AND YOU GET TEN SECONDS. BEST RUN IS KEPT.",
    "THE DEBT",
    "THE INSTITUTE WANTS 8000 BEFORE THE TAX YEAR ENDS.",
    "THE CASH PANEL SHOWS WHAT IS OWED AND THE DAY.",
    "A QUARTER PAID GIVES YOU A LONGER CLOCK ON EACH",
    "JOB, HALF GETS YOU A SPORTS CAR LENT AHEAD ON",
    "YOUR ROAD, THREE QUARTERS ADDS A TIP TO EVERY JOB.",
    "CLEAR IT FOR THE INSTITUTE TO TAKE YOU BACK, OR",
    "LET THE YEAR RUN OUT AND YOU TRY IT AGAIN.",
    "A CLEARED YEAR LEADS TO A SECOND: A BIGGER DEBT,",
    "A FASTER COLLECTOR, AND A MOPED THAT TAKES THE",
    "CORNERS YOUR CAR CANNOT. BEAT IT WITH A HANDBRAKE",
    "TURN OR THE GOODS YARD. A FAST FIRST YEAR",
    "EARNS A MEDAL ON THE TITLE SCREEN.",
    "YEAR THREE IS THE WET YEAR: LONG SQUALLS AND ONLY",
    "MOPEDS. FROM YEAR FOUR A SECOND COLLECTOR DRIVES",
    "STRAIGHT AT YOU, THE FIRST FOLLOWS YOUR TRAIL."
};

const struct ga_K_MANUAL_t ga_K_MANUAL = { .items = ga_K_MANUAL_a0, .items_len = 65 };

static const int32_t ga_K_DX_d0[5] = {
    0,0,1,0,-1,
};

const struct ga_K_DX_t ga_K_DX = { .items = ga_K_DX_d0, .items_len = 5 };

static const int32_t ga_K_DY_d0[5] = {
    0,-1,0,1,0,
};

const struct ga_K_DY_t ga_K_DY = { .items = ga_K_DY_d0, .items_len = 5 };

static const int32_t ga_K_DIR_A_d0[5] = {
    0,49152,0,16384,32768,
};

const struct ga_K_DIR_A_t ga_K_DIR_A = { .items = ga_K_DIR_A_d0, .items_len = 5 };

static const char * const ga_K_MSGS_a0[4] = {
    "",
    "COMMANDEERED FOR TAX PURPOSES",
    "WRITTEN OFF",
    "YOUR OWN CAR. HOW NOVEL"
};

const struct ga_K_MSGS_t ga_K_MSGS = { .items = ga_K_MSGS_a0, .items_len = 4 };

static const char * const ga_K_FARES_a0[4] = {
    "A NERVOUS DIRECTOR",
    "AN AUDITOR IN DISGUISE",
    "A BRIDE, RUNNING LATE",
    "A VICAR WITH CASH"
};

const struct ga_K_FARES_t ga_K_FARES = { .items = ga_K_FARES_a0, .items_len = 4 };

static const char * const ga_K_CARGO_a0[6] = {
    "A SUSPICIOUS PARCEL",
    "SHREDDED RECEIPTS",
    "CASH IN A BISCUIT TIN",
    "THE OFFSHORE DEEDS",
    "A DAMP ENVELOPE",
    "FORGED P45S"
};

const struct ga_K_CARGO_t ga_K_CARGO = { .items = ga_K_CARGO_a0, .items_len = 6 };

static const char TITLE[] = "LEDGER-ON-SEA";
static const char TAGLINE[] = "Nothing to declare";
static const char BLURB[] = "Ledger-on-Sea thinks it is a tax haven. You are a struck-off accountant with a hatchback and clients who pay in cash. Drive the Old Quay, mind the brown envelopes.";
static const char PRE_STYLE[] = "margin:0 0 4px;font-family:\"IBM Plex Mono\",monospace;font-size:12.5px;line-height:1.55;color:var(--muted);white-space:pre-wrap;";
static const int32_t MSH = 8;
static const int32_t HMASK = 127;
static const int32_t wMask = 127;
static const int32_t TS = 12;
static const int32_t TILE = 4096;
static const int32_t K_LEFT = 1;
static const int32_t K_RIGHT = 2;
static const int32_t K_GAS = 4;
static const int32_t K_BRAKE = 8;
static const int32_t K_HAND = 16;
static const int32_t TURN_REF = 96;
static const int32_t DRAG = 253;
static const int32_t HAND_KEEP = 246;
static const int32_t HAND_TURN = 384;
static const int32_t REVERSE = 3;
static const int32_t BOUNCE = 2;
static const int32_t COVER_BASE = 96;
static const int32_t COVER_ROOM = 24;
static uint8_t COVER_MAP[256];
static int32_t COVER_SRC[24];
static int32_t COVER_SRC_len;
static uint8_t COVER_FOLD[256];
static int32_t CV_SKY[3];
static int32_t CV_SKY_len;
static int32_t CV_ROAD;
static int32_t CV_LINE;
static int32_t CV_PAVE;
static int32_t CV_BRICK;
static int32_t CV_STONE;
static int32_t CV_YEL;
static int32_t CV_WIN;
static int32_t CV_LIT;
static int32_t CV_ENV;
static int32_t CV_INK;
static int32_t CV_SEA;
static struct ga_spr CV_CAR;
static const int32_t W = 320;
static const int32_t H = 240;
static const int32_t COLS = 160;
static const int32_t HALF = 80;
static const int32_t HOR = 100;
static const int32_t FOC = 160;
static const int32_t VIEW = 18432;
static const int32_t CAM_BACK = 6400;
static const int32_t CAM_H = 150;
static const int32_t CAM_EASE = 3;
static const int32_t NEAR = 48;
static const int32_t CAM_BACK_FOOT = 3600;
static const int32_t CAM_H_FOOT = 130;
static const int32_t MODE_TITLE = 0;
static const int32_t MODE_DRIVE = 1;
static const int32_t SPR_MAX = 176;
static const int32_t CAR_MAX = 11;
static const int32_t PED_MAX = 14;
static const int32_t PUFF_MAX = 12;
static const int32_t HALF_T = 2048;
static const int32_t AI_AIM = 5200;
static const int32_t AI_TURN = 520;
static const int32_t AI_GAP = 7400;
static const int32_t AI_WIDE = 2300;
static const int32_t BUMP = 2500;
static const int32_t WALK = 44;
static const int32_t RUN = 78;
static const int32_t BACK = 24;
static const int32_t FOOT_TURN = 820;
static const int32_t REACH = 5200;
static const int32_t WRECK = 100;
static const int32_t MSG_NONE = 0;
static const int32_t MSG_TAKEN = 1;
static const int32_t MSG_WRECK = 2;
static const int32_t MSG_OWN = 3;
static const int32_t NJ = 25;
static const int32_t HM_PAINT = 1;
static const int32_t HM_PACE = 214;
static const int32_t HM_FAR = 18;
static const int32_t HM_CLAMP = 2600;
static const int32_t HM_CATCH = 150;
static const int32_t HM_BONUS = 60;
static const int32_t YD_X0 = 36;
static const int32_t YD_X1 = 56;
static const int32_t YD_Y0 = 88;
static const int32_t YD_Y1 = 93;
static const int32_t YD_BONUS = 40;
static const int32_t RAIN_LEN = 1200;
static const int32_t RAIN_GAP = 4200;
static const int32_t RAIN_WET = 30;
static const int32_t WET_LEN = 2400;
static const int32_t WET_GAP = 900;
static const int32_t J_NONE = 0;
static const int32_t J_PAID = 1;
static const int32_t J_LATE = 2;
static const int32_t J_SHAVE = 3;
static const int32_t J_GOT = 4;
static const int32_t J_BAIL = 5;
static const int32_t J_BUST = 6;
static const int32_t J_SHOOK = 7;
static const int32_t J_SPIN = 8;
static const int32_t J_YARD = 9;
static const int32_t J_FLOOD = 10;
static const int32_t DEBT = 8000;
static const int32_t DAY_T = 200;
static const int32_t YEAR_DAYS = 365;
static const int32_t DEBT_STEP = 3000;
static const int32_t BIKE_VEH = 5;
static const int32_t JOB_R = 12288;
static struct gag_S S;
static struct gag_me me;
static struct gag_cam cam;
static const int32_t NPAINT = 6;
static int32_t trailX[32];
static int32_t trailY[32];
static struct gag_cars cars[11];
static int32_t cars_len;
static struct gag_peds peds[14];
static int32_t peds_len;
static struct gag_puffs puffs[12];
static int32_t puffs_len;
static int32_t weightSum;
static uint8_t REMAP[1536];
static uint8_t *SAVE;
static uint8_t *frame;
static uint8_t *F;
static int32_t zcol[320];
static int32_t colK[320];
static int32_t rowD[240];
static int32_t rowS[240];
static uint8_t rowLv[240];
static uint8_t skyRow[240];
static uint16_t *seen;
static int32_t frameId;
static int32_t cxq;
static int32_t cyq;
static int32_t fxq;
static int32_t fyq;
static int32_t rxq;
static int32_t ryq;
static int32_t cWall;
static int32_t cFloor;
static int32_t cSteps;
static int32_t cSprite;
static int32_t cFlood;
static int32_t cFloodRows;
static int32_t hmSx;
static int32_t hmSy;
static int32_t hmSp;
static int32_t SP_X[176];
static int32_t SP_Y[176];
static int32_t SP_Z[176];
static int32_t SP_K[176];
static int32_t SP_O[176];
static const int32_t SK_PROP = 1;
static const int32_t SK_CAR = 2;
static const int32_t SK_PED = 3;
static const int32_t SK_ME = 4;
static const int32_t SK_PUFF = 5;
static int32_t PROP_OFF[16];
static int32_t PROP_FAR[16];
static int32_t nSp;
static const int32_t RAD = 46;
static const int32_t RAD_X = 268;
static const int32_t RAD_Y = 188;
static int32_t DIGEST[20];

static int32_t coverColour(int32_t i);
static struct ga_spr *coverSprite(const struct ga_spr *spr);
static void loadPalette(const uint8_t *p);
static void setCamHeight(int32_t h);
static void startTown(void);
static void startDrive(void);
static int32_t argInt(const char *name);
static void camPlace(void);
static void getOut(void);
static void update(void);
static void draw(void);
static int32_t *stateDigest(void);
static struct gag_stats_ret *stats(void);
static void drawCover(int32_t w, int32_t h_2, int32_t tick);
static void placeCar(int32_t k, int32_t tx, int32_t ty, int32_t ai);
static void traffic(void);
static void people(void);
static void nextJob(void);
static int32_t cosA(int32_t a);
static int32_t sinA(int32_t a_2);
static int32_t focusX(void);
static int32_t focusY(void);
static int32_t boxHits(int32_t x, int32_t y, int32_t r);
static void engineSound(void);
static void town(int32_t keys);
static int32_t playerKeys(void);
static void walk(void);
static int32_t nearestCar(void);
static void getIn(int32_t k_2);
static void camStep(void);
static void ground(void);
static void walls(void);
static void flood(void);
static void sprites(void);
static void hud(void);
static void screens(void);
static int32_t mphOf(int32_t speed);
static int32_t debtNow(void);
static int32_t bestDays(void);
static int32_t laneAt(int32_t tx_2, int32_t ty_2);
static int32_t carNear(int32_t x_2, int32_t y_2, int32_t range, int32_t skip);
static int32_t paveAt(int32_t tx_3, int32_t ty_3);
static void placePed(int32_t k_3, int32_t tx_4, int32_t ty_4);
static int32_t pickJ(int32_t ox, int32_t oy, int32_t lo, int32_t hi, int32_t not);
static void dropHm(void);
static int32_t solidAt(int32_t x_3, int32_t y_3);
static int32_t carStep(struct gag_cars *c, int32_t keys_2, const struct ga_vehicles *V, int32_t wet);
static void hurt(struct gag_cars *c_2, int32_t k_4, int32_t by);
static void hmStep(struct gag_cars *c_3);
static void aiCar(struct gag_cars *c_4, int32_t k_5);
static void smokeFrom(struct gag_cars *c_5);
static void bumps(void);
static void arcStep(void);
static void trailStep(void);
static void rainStep(void);
static void closeShave(void);
static void jobStep(void);
static void pedStep(struct gag_peds *p_2);
static void say(int32_t m);
static int32_t wrapA(int32_t a_3);
static void addSprite(int32_t kind, int32_t obj, int32_t wx, int32_t wy, int32_t far);
static void wallStrip(int32_t i_2, int32_t y0, int32_t y1, int32_t mi, int32_t t, int32_t face, int32_t u);
static int32_t pole(int32_t x_4, int32_t y_4, int32_t px8, int32_t zf, int32_t hgt);
static void sblit2(const struct ga_spr *spr_2, int32_t x_5, int32_t y_5, int32_t zf_2, int32_t flip);
static int32_t pickSize(const int32_t *table, int32_t table__len, int32_t px);
static void sblit(const struct ga_spr *spr_3, int32_t x_6, int32_t y_6, int32_t zf_3, int32_t flip_2, int32_t ro);
static void shadow(int32_t x_7, int32_t y_7, int32_t wpx, int32_t zf_4);
static void personAt(int32_t x_8, int32_t y_8, int32_t zf_5, int32_t px_2, int32_t h_3, int32_t ks, int32_t coat);
static void textCS(const char *s, int32_t x_9, int32_t y_9, int32_t c_6, int32_t sc);
static void beacon(void);
static void strip(const char *s_2, int32_t y_10, int32_t sc_2);
static void banner(const char *s_3, int32_t c_7, int32_t sc_3);
static void radar(void);
static int32_t bestCash(void);
static const char *nextTag(int32_t n);
static void dropH2(void);
static int32_t scale(int32_t v, int32_t k_6);
static int32_t hmEdge(void);
static int32_t leftOf(int32_t d);
static int32_t rightOf(int32_t d_2);
static int32_t canTurn(int32_t tx_5, int32_t ty_5, int32_t d_3);
static int32_t blocked(struct gag_cars *c_8, int32_t k_7);
static void nudge(struct gag_cars *c_9, int32_t dx, int32_t dy);
static void giftCar(void);
static void saveBest(void);
static void floodRoute(void);
static void jobMsg(int32_t m_2, int32_t pay);
static void hmWatch(void);
static void spawnHm(void);
static int32_t inPath(int32_t x_10, int32_t y_11, int32_t h_4, int32_t px_3, int32_t py, int32_t far_2, int32_t wide);
static void bar(int32_t x_11, int32_t w_2, int32_t ya, int32_t yb, int32_t zf_6);
static int32_t stateDigest__retlen;

/* coverColour, games/ledger-on-sea/game.js:236 */
static int32_t coverColour(int32_t i)
{
    if (i == 0) {
        return 0;
    }
    if (COVER_MAP[i] == 0) {
        if (COVER_SRC_len >= 24) {
            jsc_abort("ledger-on-sea: the menu cover draws with more than 24 colours");
        }
        COVER_MAP[i] = (uint8_t)((96 + COVER_SRC_len));
        (JSC_PUSH_CHECK(COVER_SRC_len, 24, "COVER_SRC (room 24; set capacity in tools/jsc/carts/ledger-on-sea.json)", 240), COVER_SRC[COVER_SRC_len] = i, COVER_SRC_len++);
    }
    return COVER_MAP[i];
}

/* coverSprite, games/ledger-on-sea/game.js:251 */
static struct ga_spr *coverSprite(const struct ga_spr *spr)
{
    int32_t d__len = spr->data_len;
    uint8_t *d = (uint8_t *)jsc_alloc_zero((size_t)d__len * 1);
    for (int32_t i = 0; i < d__len; i++) {
        d[i] = (uint8_t)(COVER_FOLD[spr->data[i]]);
        coverColour(d[i]);
    }
    static struct ga_spr *jsc_ret254;
    static int32_t jsc_ret254_i;
    if (!jsc_ret254) jsc_ret254 = (struct ga_spr *)jsc_alloc_zero(16 * sizeof(struct ga_spr));
    struct ga_spr *jsc_ret254_p = &jsc_ret254[jsc_ret254_i];
    jsc_ret254_i = (jsc_ret254_i + 1) % 16;
    *jsc_ret254_p = (struct ga_spr){ .w = spr->w, .h = spr->h, .ax = spr->ax, .ay = spr->ay, .data = d, .data_len = d__len };
    return jsc_ret254_p;
}

/* loadPalette, games/ledger-on-sea/game.js:128 */
static void loadPalette(const uint8_t *p)
{
    for (int32_t i = 0; i < 256; i++) {
        con_pal_set(jc, i, p[JSC_N(((int64_t)i * 3), 129)], p[JSC_N((((int64_t)i * 3) + 1), 129)], p[JSC_N((((int64_t)i * 3) + 2), 129)]);
    }
}

/* setCamHeight, games/ledger-on-sea/game.js:1060 */
static void setCamHeight(int32_t h)
{
    cam.h = h;
    for (int32_t y = 0; y < 240; y++) {
        if (y <= 100) {
            rowD[y] = 0;
            rowS[y] = 0;
            rowLv[y] = (uint8_t)(2);
            continue;
        }
        int32_t d = fx_div(JSC_I32(((int64_t)h * 160)), (y - 100));
        rowD[y] = d;
        rowS[y] = (fx_div(d, 80) >> 8);
        rowLv[y] = (uint8_t)(((rowS[y] < 6000) ? 0 : ((rowS[y] < 26000) ? 1 : 2)));
    }
}

/* startTown, games/ledger-on-sea/game.js:1614 */
static void startTown(void)
{
    con_seed(jc, (uint32_t)20261129);
    for (int32_t k = 0; k < 11; k++) {
        cars[k].on = 0;
    }
    for (int32_t k = 0; k < 14; k++) {
        peds[k].on = 0;
    }
    for (int32_t k = 0; k < 12; k++) {
        puffs[k].on = 0;
    }
    placeCar(0, LEDGER_ON_SEA_ASSETS.district.start[0], LEDGER_ON_SEA_ASSETS.district.start[1], 0);
    struct gag_cars *c = (&cars[0]);
    c->h = LEDGER_ON_SEA_ASSETS.district.start[2];
    c->veh = 0;
    c->paint = 0;
    c->keep = 1;
    S.car = 0;
    S.msg = 0;
    S.msgT = 0;
    S.near = (-1);
    S.dives = 0;
    S.taken = 0;
    S.wrecks = 0;
    S.cash = 0;
    S.streak = 0;
    S.done = 0;
    S.seq = 4;
    S.jph = 0;
    S.jk = 0;
    S.fast = 0;
    S.jmsg = 0;
    S.jmsgT = 0;
    S.shake = 0;
    S.shave = 0;
    S.jt = 0;
    S.hm = (-1);
    S.h2 = (-1);
    S.hmC = 0;
    S.hmF = 0;
    S.hmD = 0;
    S.hmS = 0;
    S.hmK = 0;
    S.trailN = 0;
    S.wet = 0;
    S.rainT = 0;
    S.rainIn = ((S.yr == 3) ? 600 : 3000);
    S.rainMsgT = 0;
    S.hmG = 0;
    S.hmY = 0;
    S.yc = 0;
    S.yd = 0;
    S.end = 0;
    S.mile = 0;
    S.mileT = 0;
    S.flX = 0;
    S.flY = 0;
    S.flX = 0;
    S.flY = 0;
    setCamHeight(150);
    cam.yaw = c->h;
    camPlace();
    for (int32_t n = 0; n < 160; n++) {
        S.tick++;
        traffic();
        people();
    }
}

/* startDrive, games/ledger-on-sea/game.js:1631 */
static void startDrive(void)
{
    S.mode = 1;
    S.t = 0;
    startTown();
    if (S.yr > SAVE[4]) {
        SAVE[4] = (uint8_t)(S.yr);
        jsc_save_write(jc, SAVE);
    }
    S.hmN = 0;
    S.yrT = ((S.yr > 1) ? 180 : 0);
    nextJob();
    S.jt = (S.jt + 900);
    S.jt0 = (S.jt0 + 900);
}

/* argInt, games/ledger-on-sea/game.js:1697 */
static int32_t argInt(const char *name)
{
    const char *v = con_arg(name);
    if (!(jsc_truthy_s(v))) {
        return (-1);
    }
    int32_t n = 0;
    for (int32_t i = 0; i < jsc_strlen(v); i++) {
        int32_t d = (jsc_char_code(v, i) - 48);
        if ((d < 0) || (d > 9)) {
            return (-1);
        }
        n = (JSC_I32((((int64_t)n * 10) + d)) | 0);
    }
    return n;
}

/* camPlace, games/ledger-on-sea/game.js:1013 */
static void camPlace(void)
{
    int32_t co = cosA(cam.yaw);
    int32_t s = sinA(cam.yaw);
    int32_t bx = focusX();
    int32_t by = focusY();
    int32_t full = ((S.car >= 0) ? 6400 : 3600);
    int32_t back = full;
    for (int32_t k = 1; k <= 8; k++) {
        int32_t d = (JSC_I32(((int64_t)full * k)) >> 3);
        if (boxHits((bx - (JSC_I32(((int64_t)co * d)) >> 14)), (by - (JSC_I32(((int64_t)s * d)) >> 14)), 500)) {
            back = (JSC_I32(((int64_t)full * (k - 1))) >> 3);
            break;
        }
    }
    if (back < 1200) {
        back = 1200;
    }
    cam.x = (bx - (JSC_I32(((int64_t)co * back)) >> 14));
    cam.y = (by - (JSC_I32(((int64_t)s * back)) >> 14));
}

/* getOut, games/ledger-on-sea/game.js:993 */
static void getOut(void)
{
    struct gag_cars *c = (&cars[S.car]);
    if ((c->speed > 60) || (c->speed < (-60))) {
        return;
    }
    int32_t rx = (-(sinA(c->h)));
    int32_t ry = cosA(c->h);
    int32_t x = (c->x + (JSC_I32(((int64_t)rx * 2500)) >> 14));
    int32_t y = (c->y + (JSC_I32(((int64_t)ry * 2500)) >> 14));
    if (boxHits(x, y, 360)) {
        x = (c->x - (JSC_I32(((int64_t)rx * 2500)) >> 14));
        y = (c->y - (JSC_I32(((int64_t)ry * 2500)) >> 14));
    }
    if (boxHits(x, y, 360)) {
        x = (c->x - (JSC_I32(((int64_t)(cosA(c->h)) * 3600)) >> 14));
        y = (c->y - (JSC_I32(((int64_t)(sinA(c->h)) * 3600)) >> 14));
    }
    if (boxHits(x, y, 360)) {
        return;
    }
    me.x = x;
    me.y = y;
    me.h = c->h;
    me.step = 0;
    me.moving = 0;
    c->vx = 0;
    c->vy = 0;
    c->speed = 0;
    S.car = (-1);
    setCamHeight(130);
    snd_note(1, 262, 6, 40, 1);
}

/* update, games/ledger-on-sea/game.js:1639 */
static void update(void)
{
    S.tick++;
    S.t++;
    if (S.end != 0) {
        if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
            if (S.end == 1) {
                S.yr++;
            }
            startDrive();
        }
        engineSound();
        return;
    }
    if ((S.mode == 1) && con_take(jc, BTN_START)) {
        S.paused = (S.paused ^ 1);
    }
    if (S.paused) {
        engineSound();
        return;
    }
    if (S.msgT > 0) {
        S.msgT--;
    }
    if (S.mode == 0) {
        town(0);
        cam.yaw = ((cam.yaw + 40) & 65535);
        camPlace();
        if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
            startDrive();
        }
    } else {
        int32_t out = con_take(jc, BTN_D);
        if (S.car >= 0) {
            town(playerKeys());
            if (out) {
                getOut();
            }
        } else {
            town(0);
            walk();
            S.near = nearestCar();
            if ((out && (S.near >= 0)) && (cars[S.near].dmg < 100)) {
                getIn(S.near);
            }
        }
        camStep();
    }
    engineSound();
}

/* draw, games/ledger-on-sea/game.js:1675 */
static void draw(void)
{
    int32_t yaw0 = cam.yaw;
    if (S.shake > 0) {
        cam.yaw = (JSC_I32((cam.yaw + ((int64_t)(((int64_t)((((S.tick & 1) == 0) ? 1 : (-1))) * S.shake)) * 28))) & 65535);
    }
    ground();
    walls();
    if (S.flX != 0) {
        flood();
    }
    sprites();
    cam.yaw = yaw0;
    ((void)0);
    if (S.mode == 1) {
        hud();
    }
    screens();
    if (S.over && con_dev()) {
        con_rect(jc, 0, 14, 150, 39, 6);
        con_text(jc, jsc_fmt("WALL PX %d STEPS %d", (int)cWall, (int)cSteps), 2, 16, 3, 1);
        con_text(jc, jsc_fmt("FLOOR %d", (int)cFloor), 2, 25, 3, 1);
        con_text(jc, jsc_fmt("SPRITE PX %d N %d", (int)cSprite, (int)nSp), 2, 34, 3, 1);
        con_text(jc, jsc_fmt("TILE %d %d", (int)((focusX() >> 12)), (int)((focusY() >> 12))), 2, 43, 3, 1);
    }
}

/* stateDigest, games/ledger-on-sea/game.js:1719 */
static int32_t *stateDigest(void)
{
    struct gag_cars *c = (&cars[((S.car >= 0) ? S.car : 0)]);
    int32_t hc = 0;
    int32_t hp = 0;
    int32_t nc = 0;
    int32_t np = 0;
    for (int32_t k = 0; k < 11; k++) {
        struct gag_cars *o = (&cars[k]);
        if (o->on) {
            nc++;
            hc = (JSC_I32((((((((int64_t)hc * 31) + o->x) + ((int64_t)(o->y) * 7)) + o->h) + ((int64_t)(o->dmg) * 13)) + o->speed)) | 0);
        }
    }
    for (int32_t k = 0; k < 14; k++) {
        struct gag_peds *p = (&peds[k]);
        if (p->on) {
            np++;
            hp = (JSC_I32((((((int64_t)hp * 31) + p->x) + ((int64_t)(p->y) * 7)) + p->st)) | 0);
        }
    }
    DIGEST[0] = c->x;
    DIGEST[1] = c->y;
    DIGEST[2] = c->vx;
    DIGEST[3] = c->vy;
    DIGEST[4] = c->h;
    DIGEST[5] = c->speed;
    DIGEST[6] = cam.x;
    DIGEST[7] = cam.y;
    DIGEST[8] = cam.yaw;
    DIGEST[9] = S.mode;
    DIGEST[10] = S.paused;
    DIGEST[11] = c->slide;
    DIGEST[12] = S.car;
    DIGEST[13] = me.x;
    DIGEST[14] = me.y;
    DIGEST[15] = me.h;
    DIGEST[16] = hc;
    DIGEST[17] = hp;
    DIGEST[18] = JSC_I32((((int64_t)nc * 256) + np));
    DIGEST[19] = JSC_I32(((((int64_t)(S.dives) * 65536) + ((int64_t)(S.taken) * 256)) + S.wrecks));
    DIGEST[16] = (JSC_I32((((DIGEST[16] + ((int64_t)(S.cash) * 31)) + ((int64_t)(S.jt) * 7)) + S.streak)) | 0);
    stateDigest__retlen = 20;
    return DIGEST;
}

/* drawCover, games/ledger-on-sea/game.js:261 */
static void drawCover(int32_t w, int32_t h_2, int32_t tick)
{
    int32_t t = (tick | 0);
    for (int32_t k = 0; k < COVER_SRC_len; k++) {
        int32_t i = JSC_N(((int64_t)(COVER_SRC[k]) * 3), 263);
        con_pal_set(jc, (96 + k), LEDGER_ON_SEA_ASSETS.palette[i], LEDGER_ON_SEA_ASSETS.palette[(i + 1)], LEDGER_ON_SEA_ASSETS.palette[(i + 2)]);
    }
    for (int32_t y = 0; y < 24; y++) {
        con_hline(jc, jcx + (0), jcy + (y), w, CV_SKY[((y < 8) ? 0 : ((y < 16) ? 1 : 2))]);
    }
    con_rect(jc, jcx + (0), jcy + (12), 12, 12, CV_BRICK);
    con_rect(jc, jcx + (12), jcy + (15), 9, 9, CV_YEL);
    con_rect(jc, jcx + (21), jcy + (3), 9, 21, CV_STONE);
    con_rect(jc, jcx + (30), jcy + (13), 16, 11, CV_BRICK);
    for (int32_t y = 5; y < 22; y += 3) {
        for (int32_t x = 22; x < 29; x += 2) {
            con_pixel(jc, jcx + (x), jcy + (y), CV_WIN);
        }
    }
    con_pixel(jc, jcx + (JSC_I32((22 + (((int64_t)((t >> 5)) * 2) % 8)))), jcy + (JSC_I32((5 + ((int64_t)(((t >> 6) % 6)) * 3)))), CV_LIT);
    for (int32_t x = 2; x < 11; x += 3) {
        con_rect(jc, jcx + (x), jcy + (15), 2, 3, CV_WIN);
    }
    for (int32_t x = 32; x < 45; x += 4) {
        con_rect(jc, jcx + (x), jcy + (16), 2, 3, CV_WIN);
    }
    con_hline(jc, jcx + (0), jcy + (24), w, CV_PAVE);
    con_hline(jc, jcx + (0), jcy + (25), w, CV_PAVE);
    con_rect(jc, jcx + (0), jcy + (26), w, 14, CV_ROAD);
    for (int32_t k = 0; k < 4; k++) {
        con_rect(jc, jcx + (JSC_I32((((((int64_t)k * 14) - ((t >> 1) % 14)) + 46) % 46))), jcy + (32), 6, 1, CV_LINE);
    }
    int32_t ex = (36 - ((t >> 4) & 1));
    int32_t ey = (4 + ((t >> 5) & 1));
    con_rect(jc, jcx + (ex), jcy + (ey), 8, 5, CV_ENV);
    con_frame(jc, jcx + (ex), jcy + (ey), 8, 5, CV_INK);
    con_pixel(jc, jcx + ((ex + 3)), jcy + ((ey + 2)), CV_INK);
    con_pixel(jc, jcx + ((ex + 4)), jcy + ((ey + 2)), CV_INK);
    con_hline(jc, jcx + (0), jcy + (39), w, CV_SEA);
    con_blit(jc, (const con_sprite_t *)((&CV_CAR)), jcx + (20), jcy + ((36 + ((((t >> 3) & 3) == 0) ? 1 : 0))), 0, COVER_MAP);
}

/* placeCar, games/ledger-on-sea/game.js:381 */
static void placeCar(int32_t k, int32_t tx, int32_t ty, int32_t ai)
{
    struct gag_cars *c = (&cars[k]);
    int32_t d = laneAt(tx, ty);
    c->on = 1;
    c->x = (JSC_SHL(tx, 12) + 2048);
    c->y = (JSC_SHL(ty, 12) + 2048);
    c->dir = (((d >= 1) && (d <= 4)) ? d : 2);
    c->want = c->dir;
    c->h = ga_K_DIR_A.items[c->dir];
    c->vx = 0;
    c->vy = 0;
    c->speed = 0;
    c->slide = 0;
    c->ai = ai;
    c->inJ = 0;
    c->dmg = 0;
    c->shunt = 0;
    c->wait = 0;
    c->lost = 0;
    c->keep = 0;
    c->hm = 0;
    int32_t r = con_range(jc, weightSum);
    int32_t v = 0;
    while (((v + 1) < 6) && (r >= LEDGER_ON_SEA_ASSETS.vehicles[v].weight)) {
        r -= LEDGER_ON_SEA_ASSETS.vehicles[v].weight;
        v++;
    }
    c->veh = v;
    c->paint = con_range(jc, 6);
    if (v == 4) {
        c->paint = 3;
    }
}

/* traffic, games/ledger-on-sea/game.js:402 */
static void traffic(void)
{
    int32_t fxt = (focusX() >> 12);
    int32_t fyt = (focusY() >> 12);
    for (int32_t k = 0; k < 11; k++) {
        struct gag_cars *c = (&cars[k]);
        if (!(c->on) || (k == S.car)) {
            continue;
        }
        int32_t far = (fx_abs(((c->x >> 12) - fxt)) + fx_abs(((c->y >> 12) - fyt)));
        if ((far > (c->keep ? 60 : 44)) || (c->ai && (c->lost > 120))) {
            c->on = 0;
        }
    }
    if ((S.tick & 7) != 0) {
        return;
    }
    int32_t free_ = (-1);
    for (int32_t k = 0; k < 11; k++) {
        if (!(cars[k].on) && (k != S.car)) {
            free_ = k;
            break;
        }
    }
    if (free_ < 0) {
        return;
    }
    for (int32_t n = 0; n < 4; n++) {
        int32_t dx = (con_range(jc, 57) - 28);
        int32_t dy = (con_range(jc, 57) - 28);
        if ((fx_abs(dx) < 11) && (fx_abs(dy) < 11)) {
            continue;
        }
        int32_t tx = (fxt + dx);
        int32_t ty = (fyt + dy);
        int32_t l = laneAt(tx, ty);
        if ((l < 1) || (l > 4)) {
            continue;
        }
        if (carNear((JSC_SHL(tx, 12) + 2048), (JSC_SHL(ty, 12) + 2048), 12288, (-1))) {
            continue;
        }
        placeCar(free_, tx, ty, 1);
        return;
    }
}

/* people, games/ledger-on-sea/game.js:562 */
static void people(void)
{
    int32_t fxt = (focusX() >> 12);
    int32_t fyt = (focusY() >> 12);
    for (int32_t k = 0; k < 14; k++) {
        struct gag_peds *p = (&peds[k]);
        if (p->on && ((fx_abs(((p->x >> 12) - fxt)) + fx_abs(((p->y >> 12) - fyt))) > 40)) {
            p->on = 0;
        }
    }
    if ((S.tick & 7) != 4) {
        return;
    }
    int32_t free_ = (-1);
    for (int32_t k = 0; k < 14; k++) {
        if (!(peds[k].on)) {
            free_ = k;
            break;
        }
    }
    if (free_ < 0) {
        return;
    }
    for (int32_t n = 0; n < 4; n++) {
        int32_t dx = (con_range(jc, 45) - 22);
        int32_t dy = (con_range(jc, 45) - 22);
        if ((fx_abs(dx) < 7) && (fx_abs(dy) < 7)) {
            continue;
        }
        if (!(paveAt((fxt + dx), (fyt + dy)))) {
            continue;
        }
        placePed(free_, (fxt + dx), (fyt + dy));
        return;
    }
}

/* nextJob, games/ledger-on-sea/game.js:684 */
static void nextJob(void)
{
    int32_t fx0 = (focusX() >> 12);
    int32_t fy0 = (focusY() >> 12);
    int32_t pi = pickJ(fx0, fy0, 6, 30, (-1));
    int32_t d1 = (fx_abs((LEDGER_ON_SEA_ASSETS.district.jx[pi] - fx0)) + fx_abs((LEDGER_ON_SEA_ASSETS.district.jy[pi] - fy0)));
    int32_t di = pickJ(LEDGER_ON_SEA_ASSETS.district.jx[pi], LEDGER_ON_SEA_ASSETS.district.jy[pi], 16, 64, pi);
    int32_t d2 = (fx_abs((LEDGER_ON_SEA_ASSETS.district.jx[di] - LEDGER_ON_SEA_ASSETS.district.jx[pi])) + fx_abs((LEDGER_ON_SEA_ASSETS.district.jy[di] - LEDGER_ON_SEA_ASSETS.district.jy[pi])));
    S.di = di;
    S.ji = pi;
    S.jx = LEDGER_ON_SEA_ASSETS.district.jx[pi];
    S.jy = LEDGER_ON_SEA_ASSETS.district.jy[pi];
    S.jd = d2;
    S.jph = 0;
    int32_t sk = ((S.streak > 6) ? 6 : S.streak);
    int32_t dd = (d1 + d2);
    S.jt = JSC_N(((600 + ((int64_t)dd * 34)) - (JSC_I32(((int64_t)(((int64_t)sk * dd)) * 3)) >> 1)), 692);
    if (S.mile >= 1) {
        S.jt = (S.jt + (S.jt >> 3));
    }
    S.jt0 = S.jt;
    S.jk = (((S.done % 3) == 2) ? 1 : (((S.done % 5) == 4) ? 2 : 0));
    dropHm();
    S.jn = (pi % 6);
    S.pat = 1000;
    S.jdmg = ((S.car >= 0) ? cars[S.car].dmg : 0);
}

/* cosA, games/ledger-on-sea/game.js:141 */
static int32_t cosA(int32_t a)
{
    return LEDGER_ON_SEA_ASSETS.sin[(((a >> 6) + 256) & 1023)];
}

/* sinA, games/ledger-on-sea/game.js:140 */
static int32_t sinA(int32_t a_2)
{
    return LEDGER_ON_SEA_ASSETS.sin[((a_2 >> 6) & 1023)];
}

/* focusX, games/ledger-on-sea/game.js:374 */
static int32_t focusX(void)
{
    return ((S.car >= 0) ? cars[S.car].x : me.x);
}

/* focusY, games/ledger-on-sea/game.js:375 */
static int32_t focusY(void)
{
    return ((S.car >= 0) ? cars[S.car].y : me.y);
}

/* boxHits, games/ledger-on-sea/game.js:150 */
static int32_t boxHits(int32_t x, int32_t y, int32_t r)
{
    return (((solidAt((x - r), (y - r)) ? solidAt((x - r), (y - r)) : solidAt((x + r), (y - r))) ? (solidAt((x - r), (y - r)) ? solidAt((x - r), (y - r)) : solidAt((x + r), (y - r))) : solidAt((x - r), (y + r))) ? ((solidAt((x - r), (y - r)) ? solidAt((x - r), (y - r)) : solidAt((x + r), (y - r))) ? (solidAt((x - r), (y - r)) ? solidAt((x - r), (y - r)) : solidAt((x + r), (y - r))) : solidAt((x - r), (y + r))) : solidAt((x + r), (y + r)));
}

/* engineSound, games/ledger-on-sea/game.js:1582 */
static void engineSound(void)
{
    if (((((S.mode != 1) || S.paused) || (S.end != 0)) || (S.car < 0)) || (cars[S.car].dmg >= 100)) {
        snd_silence(0);
        snd_silence(3);
        return;
    }
    struct gag_cars *c = (&cars[S.car]);
    int32_t sp = ((c->speed < 0) ? (-(c->speed)) : c->speed);
    snd_engine(0, (46 + (sp >> 2)), 30, 2);
    if ((c->slide > 60) && (sp > 120)) {
        snd_engine(3, (900 + JSC_SHL(c->slide, 1)), 16, 0);
    } else {
        snd_silence(3);
    }
}

/* town, games/ledger-on-sea/game.js:1589 */
static void town(int32_t keys)
{
    traffic();
    people();
    for (int32_t k = 0; k < 11; k++) {
        struct gag_cars *c = (&cars[k]);
        if (!(c->on)) {
            continue;
        }
        if (k == S.car) {
            int32_t dead = (c->dmg >= 100);
            int32_t hit = carStep(c, (dead ? (keys & 19) : keys), (&LEDGER_ON_SEA_ASSETS.vehicles[c->veh]), S.wet);
            if (hit > 90) {
                snd_note(3, 140, 6, 40, 1);
                hurt(c, k, (hit >> 5));
            }
        } else if (c->hm) {
            hmStep(c);
        } else if (c->ai) {
            aiCar(c, k);
        } else {
            carStep(c, 0, (&LEDGER_ON_SEA_ASSETS.vehicles[c->veh]), 0);
        }
        smokeFrom(c);
    }
    bumps();
    if (S.mode == 1) {
        arcStep();
        trailStep();
        rainStep();
        closeShave();
        jobStep();
    }
    for (int32_t k = 0; k < 14; k++) {
        if (peds[k].on) {
            pedStep((&peds[k]));
        }
    }
    for (int32_t k = 0; k < 12; k++) {
        struct gag_puffs *p = (&puffs[k]);
        if (!(p->on)) {
            continue;
        }
        p->z = (p->z + 5);
        p->t++;
        if (p->t > 44) {
            p->on = 0;
        }
    }
}

/* playerKeys, games/ledger-on-sea/game.js:1572 */
static int32_t playerKeys(void)
{
    int32_t k = 0;
    if ((jc->held & BTN_BIT(BTN_LEFT)) != 0) {
        k |= 1;
    }
    if ((jc->held & BTN_BIT(BTN_RIGHT)) != 0) {
        k |= 2;
    }
    if (((jc->held & BTN_BIT(BTN_A)) != 0) || ((jc->held & BTN_BIT(BTN_UP)) != 0)) {
        k |= 4;
    }
    if (((jc->held & BTN_BIT(BTN_B)) != 0) || ((jc->held & BTN_BIT(BTN_DOWN)) != 0)) {
        k |= 8;
    }
    if ((jc->held & BTN_BIT(BTN_C)) != 0) {
        k |= 16;
    }
    return k;
}

/* walk, games/ledger-on-sea/game.js:632 */
static void walk(void)
{
    if ((jc->held & BTN_BIT(BTN_LEFT)) != 0) {
        me.h = ((me.h - 820) & 65535);
    }
    if ((jc->held & BTN_BIT(BTN_RIGHT)) != 0) {
        me.h = ((me.h + 820) & 65535);
    }
    int32_t v = 0;
    if (((jc->held & BTN_BIT(BTN_UP)) != 0) || ((jc->held & BTN_BIT(BTN_A)) != 0)) {
        v = (((jc->held & BTN_BIT(BTN_A)) != 0) ? 78 : 44);
    } else if (((jc->held & BTN_BIT(BTN_DOWN)) != 0) || ((jc->held & BTN_BIT(BTN_B)) != 0)) {
        v = (-24);
    }
    me.moving = ((v != 0) ? 1 : 0);
    if (v != 0) {
        me.step = (me.step + ((v > 0) ? v : (-v)));
        int32_t dx = (JSC_I32(((int64_t)(cosA(me.h)) * v)) >> 14);
        int32_t dy = (JSC_I32(((int64_t)(sinA(me.h)) * v)) >> 14);
        if (!(boxHits((me.x + dx), me.y, 360))) {
            me.x = (me.x + dx);
        }
        if (!(boxHits(me.x, (me.y + dy), 360))) {
            me.y = (me.y + dy);
        }
    }
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *c = (&cars[j]);
        if (!(c->on)) {
            continue;
        }
        int32_t dx = (me.x - c->x);
        int32_t dy = (me.y - c->y);
        if ((((dx > 1500) || (dx < (-1500))) || (dy > 1500)) || (dy < (-1500))) {
            continue;
        }
        int32_t d = fx_dist(dx, dy);
        if ((d >= 1500) || (d == 0)) {
            continue;
        }
        int32_t px = (JSC_I32(((int64_t)(fx_div(dx, d)) * (1500 - d))) >> 8);
        int32_t py = (JSC_I32(((int64_t)(fx_div(dy, d)) * (1500 - d))) >> 8);
        if (!(boxHits((me.x + px), me.y, 360))) {
            me.x = (me.x + px);
        }
        if (!(boxHits(me.x, (me.y + py), 360))) {
            me.y = (me.y + py);
        }
    }
}

/* nearestCar, games/ledger-on-sea/game.js:659 */
static int32_t nearestCar(void)
{
    int32_t best = (-1);
    int32_t bd = 5200;
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *c = (&cars[j]);
        if (!(c->on) || c->hm) {
            continue;
        }
        int32_t d = fx_dist((c->x - me.x), (c->y - me.y));
        if (d < bd) {
            bd = d;
            best = j;
        }
    }
    return best;
}

/* getIn, games/ledger-on-sea/game.js:971 */
static void getIn(int32_t k_2)
{
    struct gag_cars *c = (&cars[k_2]);
    if (c->ai) {
        int32_t slot = 0;
        int32_t far = (-1);
        for (int32_t j = 0; j < 14; j++) {
            struct gag_peds *p = (&peds[j]);
            if (!(p->on)) {
                slot = j;
                break;
            }
            int32_t d = (fx_abs((p->x - me.x)) + fx_abs((p->y - me.y)));
            if (d > far) {
                far = d;
                slot = j;
            }
        }
        struct gag_peds *dr = (&peds[slot]);
        placePed(slot, (me.x >> 12), (me.y >> 12));
        dr->x = me.x;
        dr->y = me.y;
        dr->st = 2;
        dr->t = 70;
        S.taken++;
        say(1);
    } else if ((c->dmg < 100) && (S.taken == 0)) {
        say(3);
    }
    c->ai = 0;
    c->keep = 1;
    c->shunt = 0;
    c->wait = 0;
    S.car = k_2;
    setCamHeight(150);
    snd_note(1, 330, 6, 40, 1);
}

/* camStep, games/ledger-on-sea/game.js:1025 */
static void camStep(void)
{
    int32_t want = ((S.car >= 0) ? cars[S.car].h : me.h);
    cam.yaw = ((cam.yaw + (wrapA((want - cam.yaw)) >> 3)) & 65535);
    camPlace();
}

/* ground, games/ledger-on-sea/game.js:1165 */
static void ground(void)
{
    cFloor = 0;
    cFlood = 0;
    cFloodRows = 0;
    cxq = (cam.x >> 4);
    cyq = (cam.y >> 4);
    fxq = cosA(cam.yaw);
    fyq = sinA(cam.yaw);
    rxq = (-fyq);
    ryq = fxq;
    int32_t cx16 = JSC_SHL(cam.x, 4);
    int32_t cy16 = JSC_SHL(cam.y, 4);
    int32_t VOID = LEDGER_ON_SEA_ASSETS.floors.flat[16];
    for (int32_t y = 0, o = 0; y <= 100; y++) {
        int32_t c = skyRow[y];
        for (int32_t x = 0; x < 320; x++, o++) {
            F[o] = (uint8_t)(c);
        }
    }
    for (int32_t y = 101; y < 240; y++) {
        int32_t d = rowD[y];
        int32_t st = rowS[y];
        int32_t lv = rowLv[y];
        int32_t sx = (JSC_I32(((int64_t)rxq * st)) >> 14);
        int32_t sy = (JSC_I32(((int64_t)ryq * st)) >> 14);
        int32_t px = JSC_N((((cx16 + (JSC_I32(((int64_t)((fxq >> 2)) * (d >> 4))) >> 8)) - ((int64_t)sx * 80)) + (sx >> 1)), 1175);
        int32_t py = JSC_N((((cy16 + (JSC_I32(((int64_t)((fyq >> 2)) * (d >> 4))) >> 8)) - ((int64_t)sy * 80)) + (sy >> 1)), 1176);
        int32_t o = JSC_N(((int64_t)y * 320), 1177);
        cFloor += 160;
        if (lv == 0) {
            for (int32_t i = 0; i < 160; i++, px += sx, py += sy, o += 2) {
                int32_t tx = (px >> 16);
                int32_t ty = (py >> 16);
                int32_t c = ((((tx & (-128)) | (ty & (-128))) == 0) ? LEDGER_ON_SEA_ASSETS.floors.full[((JSC_SHL(LEDGER_ON_SEA_ASSETS.district.floor[(JSC_SHL(ty, 8) | tx)], 8) | ((py >> 8) & 240)) | ((px >> 12) & 15))] : VOID);
                F[o] = (uint8_t)(c);
                F[(o + 1)] = (uint8_t)(c);
            }
        } else if (lv == 1) {
            for (int32_t i = 0; i < 160; i++, px += sx, py += sy, o += 2) {
                int32_t tx = (px >> 16);
                int32_t ty = (py >> 16);
                int32_t c = ((((tx & (-128)) | (ty & (-128))) == 0) ? LEDGER_ON_SEA_ASSETS.floors.mid[((JSC_SHL(LEDGER_ON_SEA_ASSETS.district.floor[(JSC_SHL(ty, 8) | tx)], 4) | ((py >> 12) & 12)) | ((px >> 14) & 3))] : VOID);
                F[o] = (uint8_t)(c);
                F[(o + 1)] = (uint8_t)(c);
            }
        } else {
            for (int32_t i = 0; i < 160; i++, px += sx, py += sy, o += 2) {
                int32_t tx = (px >> 16);
                int32_t ty = (py >> 16);
                int32_t c = ((((tx & (-128)) | (ty & (-128))) == 0) ? LEDGER_ON_SEA_ASSETS.floors.flat[LEDGER_ON_SEA_ASSETS.district.floor[(JSC_SHL(ty, 8) | tx)]] : VOID);
                F[o] = (uint8_t)(c);
                F[(o + 1)] = (uint8_t)(c);
            }
        }
    }
}

/* walls, games/ledger-on-sea/game.js:1110 */
static void walls(void)
{
    frameId = ((frameId + 1) & 65535);
    if (frameId == 0) {
        for (int32_t jsc_k3 = 0; jsc_k3 < 16384; jsc_k3++) seen[jsc_k3] = (uint16_t)(0);
        frameId = 1;
    }
    nSp = 0;
    cWall = 0;
    cSteps = 0;
    hmSx = (-1);
    for (int32_t i = 0; i < 320; i++) {
        int32_t rdx = (fxq + (JSC_I32(((int64_t)rxq * colK[i])) >> 8));
        int32_t rdy = (fyq + (JSC_I32(((int64_t)ryq * colK[i])) >> 8));
        int32_t adx = ((rdx < 0) ? (-rdx) : rdx);
        int32_t ady = ((rdy < 0) ? (-rdy) : rdy);
        int32_t ddx = ((adx < 12) ? 268435456 : fx_div(16384, adx));
        int32_t ddy = ((ady < 12) ? 268435456 : fx_div(16384, ady));
        int32_t stepX = ((rdx < 0) ? (-1) : 1);
        int32_t stepY = ((rdy < 0) ? (-1) : 1);
        int32_t mapX = (cxq >> 8);
        int32_t mapY = (cyq >> 8);
        int32_t sideX = ((adx < 12) ? 268435456 : (JSC_I32(((int64_t)(((rdx < 0) ? (cxq & 255) : (256 - (cxq & 255)))) * ddx)) >> 8));
        int32_t sideY = ((ady < 12) ? 268435456 : (JSC_I32(((int64_t)(((rdy < 0) ? (cyq & 255) : (256 - (cyq & 255)))) * ddy)) >> 8));
        int32_t yt = 240;
        int32_t first = 1;
        int32_t n = 0;
        zcol[i] = 268435456;
        while (n++ < 220) {
            int32_t t = 0;
            int32_t side = 0;
            if (sideX < sideY) {
                t = sideX;
                sideX += ddx;
                mapX += stepX;
            } else {
                t = sideY;
                sideY += ddy;
                mapY += stepY;
                side = 1;
            }
            if ((t > 18432) || (((mapX & (-128)) | (mapY & (-128))) != 0)) {
                break;
            }
            int32_t mi = (JSC_SHL(mapY, 8) | mapX);
            cSteps++;
            int32_t si = (JSC_SHL((mapY & 127), 7) | (mapX & 127));
            if ((LEDGER_ON_SEA_ASSETS.district.prop[mi] != 0) && (seen[si] != frameId)) {
                int32_t pv = LEDGER_ON_SEA_ASSETS.district.prop[mi];
                int32_t pk = ((pv & 63) - 1);
                int32_t pf = ((pv >> 6) + 1);
                seen[si] = (uint16_t)(frameId);
                addSprite(1, pv, JSC_N(((JSC_SHL(mapX, 12) + 2048) + ((int64_t)(ga_K_DX.items[pf]) * PROP_OFF[pk])), 1137), JSC_N(((JSC_SHL(mapY, 12) + 2048) + ((int64_t)(ga_K_DY.items[pf]) * PROP_OFF[pk])), 1137), PROP_FAR[pk]);
            }
            int32_t hgt = LEDGER_ON_SEA_ASSETS.district.bh[mi];
            if (hgt == 0) {
                continue;
            }
            int32_t tt = ((t < 48) ? 48 : t);
            int32_t inv = fx_div(40960, tt);
            int32_t yT = (100 - (JSC_I32(((int64_t)((JSC_SHL(hgt, 8) - cam.h)) * inv)) >> 16));
            int32_t y1 = yt;
            if (first) {
                int32_t yB = (100 + (JSC_I32(((int64_t)(cam.h) * inv)) >> 16));
                zcol[i] = t;
                y1 = ((yB < 240) ? yB : 240);
                first = 0;
            }
            int32_t y0 = ((yT < 0) ? 0 : yT);
            if (y0 < y1) {
                int32_t face = 0;
                int32_t u = 0;
                if (side == 0) {
                    u = (((cyq + (JSC_I32(((int64_t)rdy * tt)) >> 14)) & 255) >> 3);
                    face = ((stepX > 0) ? 3 : 1);
                    if (face == 1) {
                        u = (31 - u);
                    }
                } else {
                    u = (((cxq + (JSC_I32(((int64_t)rdx * tt)) >> 14)) & 255) >> 3);
                    face = ((stepY > 0) ? 0 : 2);
                    if (face == 0) {
                        u = (31 - u);
                    }
                }
                wallStrip(i, y0, y1, mi, tt, face, u);
                if (yT >= 0) {
                    F[JSC_N((((int64_t)y0 * 320) + i), 1155)] = (uint8_t)(1);
                }
                yt = y0;
                if (yt <= 0) {
                    break;
                }
            }
        }
    }
}

/* flood, games/ledger-on-sea/game.js:1294 */
static void flood(void)
{
    int32_t cx = (((JSC_SHL(S.flX, 12) + 2048) - cam.x) >> 4);
    int32_t cy = (((JSC_SHL(S.flY, 12) + 2048) - cam.y) >> 4);
    int32_t zc = (JSC_I32((((int64_t)cx * fxq) + ((int64_t)cy * fyq))) >> 14);
    int32_t zlo = (zc - 768);
    int32_t zhi = (zc + 768);
    if ((zhi < 48) || (zlo > 9000)) {
        return;
    }
    if (zlo < 160) {
        zlo = 160;
    }
    if (zhi > 9000) {
        zhi = 9000;
    }
    int32_t y0 = (100 + (JSC_I32(((int64_t)(fx_div(cam.h, zhi)) * 160)) >> 8));
    int32_t y1 = ((100 + (JSC_I32(((int64_t)(fx_div(cam.h, zlo)) * 160)) >> 8)) + 1);
    if (y0 <= 100) {
        y0 = 101;
    }
    if (y1 > 240) {
        y1 = 240;
    }
    int32_t loX = JSC_SHL((cx - 384), 14);
    int32_t hiX = JSC_SHL((cx + 384), 14);
    int32_t loY = JSC_SHL((cy - 384), 14);
    int32_t hiY = JSC_SHL((cy + 384), 14);
    cFloodRows = JSC_N(((int64_t)((y1 - y0)) * 160), 1306);
    for (int32_t Y = y0; Y < y1; Y++) {
        int32_t zf = fx_div(JSC_I32(((int64_t)(cam.h) * 160)), JSC_SHL((Y - 100), 8));
        int32_t bx = (JSC_I32(((int64_t)((JSC_I32(((int64_t)rxq * zf)) >> 8)) * 205)) >> 7);
        int32_t by = (JSC_I32(((int64_t)((JSC_I32(((int64_t)ryq * zf)) >> 8)) * 205)) >> 7);
        int32_t dx = JSC_N((((int64_t)fxq * zf) - ((int64_t)bx * 160)), 1310);
        int32_t dy = JSC_N((((int64_t)fyq * zf) - ((int64_t)by * 160)), 1310);
        int32_t inside = 0;
        for (int32_t X = 0; X < 320; X += 2) {
            if ((((dx > loX) && (dx < hiX)) && (dy > loY)) && (dy < hiY)) {
                inside = 1;
                if ((((X >> 1) + Y) & 1) != 0) {
                    int32_t o = JSC_N((((int64_t)Y * 320) + X), 1316);
                    int32_t g = ((((((X >> 3) + (Y >> 1)) + (S.t >> 3)) & 7) == 0) ? 51 : 49);
                    if (zf <= zcol[X]) {
                        F[o] = (uint8_t)(g);
                        cFlood++;
                    }
                    if (zf <= zcol[(X + 1)]) {
                        F[(o + 1)] = (uint8_t)(g);
                        cFlood++;
                    }
                }
            } else if (inside) {
                break;
            }
            dx = JSC_N((dx + ((int64_t)bx * 2)), 1321);
            dy = JSC_N((dy + ((int64_t)by * 2)), 1321);
        }
    }
}

/* sprites, games/ledger-on-sea/game.js:1339 */
static void sprites(void)
{
    cSprite = 0;
    for (int32_t k = 0; k < 11; k++) {
        if (cars[k].on) {
            addSprite(2, k, cars[k].x, cars[k].y, 18432);
        }
    }
    for (int32_t k = 0; k < 14; k++) {
        if (peds[k].on) {
            addSprite(3, k, peds[k].x, peds[k].y, 18432);
        }
    }
    for (int32_t k = 0; k < 12; k++) {
        if (puffs[k].on) {
            addSprite(5, k, puffs[k].x, puffs[k].y, 18432);
        }
    }
    if (S.car < 0) {
        addSprite(4, 0, me.x, me.y, 18432);
    }
    if (S.flX != 0) {
        int32_t fxp = (JSC_SHL(S.flX, 12) + 2048);
        int32_t fyp = (JSC_SHL(S.flY, 12) + 2048);
        addSprite(1, 80, (fxp - 8192), fyp, 18432);
        addSprite(1, 80, (fxp + 8192), fyp, 18432);
        addSprite(1, 16, fxp, (fyp - 8192), 18432);
        addSprite(1, 16, fxp, (fyp + 8192), 18432);
    }
    for (int32_t i = 1; i < nSp; i++) {
        int32_t z = SP_Z[i];
        int32_t x = SP_X[i];
        int32_t y = SP_Y[i];
        int32_t k = SP_K[i];
        int32_t ob = SP_O[i];
        int32_t j = (i - 1);
        while ((j >= 0) && (SP_Z[j] < z)) {
            SP_Z[(j + 1)] = SP_Z[j];
            SP_X[(j + 1)] = SP_X[j];
            SP_Y[(j + 1)] = SP_Y[j];
            SP_K[(j + 1)] = SP_K[j];
            SP_O[(j + 1)] = SP_O[j];
            j--;
        }
        SP_Z[(j + 1)] = z;
        SP_X[(j + 1)] = x;
        SP_Y[(j + 1)] = y;
        SP_K[(j + 1)] = k;
        SP_O[(j + 1)] = ob;
    }
    for (int32_t i = 0; i < nSp; i++) {
        int32_t zf = SP_Z[i];
        int32_t px = fx_div(160, zf);
        int32_t k = SP_K[i];
        int32_t x = SP_X[i];
        int32_t y = SP_Y[i];
        if (k == 1) {
            int32_t pv = SP_O[i];
            const struct ga_props *P = (&LEDGER_ON_SEA_ASSETS.props[((pv & 63) - 1)]);
            int32_t top = P->sizes[(P->sizes_len - 1)];
            int32_t hi = 0;
            if (P->turn != 0) {
                int32_t r = (fx_div((x - 160), 160) >> 2);
                r = ((r < (-128)) ? (-128) : ((r > 128) ? 128 : r));
                int32_t rel = (((JSC_SHL(((pv >> 6) + 3), 14) - cam.yaw) - LEDGER_ON_SEA_ASSETS.atan[(r + 128)]) & 65535);
                hi = LEDGER_ON_SEA_ASSETS.turnIdx[(JSC_SHL(P->turn, 8) | (rel >> 8))];
            }
            int32_t py = y;
            if (P->pole != 0) {
                py = pole(x, y, fx_div(40960, zf), zf, P->pole);
            }
            if ((P->dbl != 0) && (px > (top + (top >> 1)))) {
                if (px > ((int64_t)top * 4)) {
                    continue;
                }
                sblit2((&P->sprites[JSC_N((((int64_t)((hi & 127)) * P->nsz) + pickSize(P->sizes, P->sizes_len, (px >> 1))), 1376)]), x, py, zf, ((hi & 128) != 0));
            } else {
                if (px > ((int64_t)top * 2)) {
                    continue;
                }
                sblit((&P->sprites[JSC_N((((int64_t)((hi & 127)) * P->nsz) + pickSize(P->sizes, P->sizes_len, px)), 1379)]), x, py, zf, ((hi & 128) != 0), 0);
            }
        } else if (k == 2) {
            struct gag_cars *c = (&cars[SP_O[i]]);
            int32_t hi = LEDGER_ON_SEA_ASSETS.headIdx[(((c->h - cam.yaw) & 65535) >> 8)];
            shadow(x, y, (JSC_I32(((int64_t)px * 3)) >> 2), zf);
            sblit((&LEDGER_ON_SEA_ASSETS.vehicles[c->veh].sprites[JSC_N((((int64_t)((hi & 127)) * 9) + pickSize(LEDGER_ON_SEA_ASSETS.carSizes, 9, px)), 1385)]), x, y, zf, ((hi & 128) != 0), JSC_SHL(((c->dmg >= 100) ? 3 : c->paint), 8));
            if (c->hm && (c->dmg < 100)) {
                hmSx = x;
                hmSy = y;
                hmSp = px;
            }
        } else if (k == 3) {
            struct gag_peds *p = (&peds[SP_O[i]]);
            personAt(x, y, zf, px, p->h, ((p->st == 0) ? (((S.tick + p->ph) >> 3) & 1) : 2), p->coat);
        } else if (k == 4) {
            personAt(x, y, zf, px, me.h, (me.moving ? ((me.step >> 9) & 1) : 0), 4);
        } else {
            struct gag_puffs *p = (&puffs[SP_O[i]]);
            int32_t rp = (JSC_I32(((int64_t)px * (70 + ((int64_t)(p->t) * 5)))) >> 10);
            sblit((&LEDGER_ON_SEA_ASSETS.smoke.sprites[JSC_N((((int64_t)(p->dark) * 8) + pickSize(LEDGER_ON_SEA_ASSETS.smoke.radii, 8, ((rp < 1) ? 1 : rp))), 1395)]), x, (y - (JSC_I32(((int64_t)(p->z) * px)) >> 8)), zf, 0, 0);
        }
    }
}

/* hud, games/ledger-on-sea/game.js:1448 */
static void hud(void)
{
    con_rect(jc, 0, 0, 320, 12, 6);
    con_text(jc, "THE OLD QUAY", 4, 3, 14, 1);
    if (S.car >= 0) {
        struct gag_cars *c = (&cars[S.car]);
        con_text_c(jc, LEDGER_ON_SEA_ASSETS.vehicles[c->veh].name, 160, 3, 5, 1);
        con_text_r(jc, jsc_fmt("%d MPH", (int)(mphOf(c->speed))), 316, 3, 4, 1);
        con_rect(jc, 274, 14, 42, 5, 6);
        con_rect(jc, 275, 15, (JSC_I32(((int64_t)(c->dmg) * 26214)) >> 16), 3, ((c->dmg > 75) ? 7 : ((c->dmg > 45) ? 4 : 8)));
        if ((c->dmg >= 100) && ((S.tick & 32) == 0)) {
            textCS("D: GET OUT", 160, 200, 2, 1);
        }
    } else {
        con_text_r(jc, "ON FOOT", 316, 3, 4, 1);
        if (S.near >= 0) {
            textCS(jsc_fmt("D: %s", ((cars[S.near].dmg >= 100) ? "IT IS A WRITE-OFF" : "GET IN")), 160, 200, 2, 1);
        }
    }
    if (hmSx >= 0) {
        int32_t lw = ((hmSp >> 4) + 1);
        int32_t ly = ((hmSy - (hmSp >> 2)) + 4);
        int32_t lh = ((hmSp >> 6) + 2);
        con_rect(jc, (hmSx - lw), ly, lw, lh, (((S.tick & 8) == 0) ? 7 : 14));
        con_rect(jc, hmSx, ly, lw, lh, (((S.tick & 8) == 0) ? 14 : 50));
    }
    int32_t oy = (26 + ((S.streak > 1) ? 10 : 0));
    con_rect(jc, 0, 12, 62, ((26 + ((S.streak > 1) ? 10 : 0)) + ((S.rainT > 0) ? 10 : 0)), 6);
    con_text(jc, jsc_fmt("OWE £%d", (int)(((S.cash < debtNow()) ? (debtNow() - S.cash) : 0))), 4, 14, 8, 1);
    con_rect(jc, 4, 24, 54, 3, 12);
    con_rect(jc, 4, 24, (JSC_I32(((int64_t)(fx_div(((S.cash < debtNow()) ? S.cash : debtNow()), debtNow())) * 54)) >> 8), 3, 10);
    for (int32_t i = 1; i < 4; i++) {
        con_rect(jc, (4 + (JSC_I32(((int64_t)i * 54)) >> 2)), 23, 1, 5, ((S.mile >= i) ? 8 : 14));
    }
    con_text(jc, jsc_fmt("%s%d", ((S.yr > 1) ? jsc_fmt("Y%d D", (int)(S.yr)) : "DAY "), (int)(S.yd)), 4, 30, ((S.yd > 300) ? 7 : 14), 1);
    if (S.streak > 1) {
        con_text(jc, jsc_fmt("X%d STREAK", (int)(((S.streak > 9) ? 9 : S.streak))), 4, 40, 4, 1);
    }
    if (S.rainT > 0) {
        for (int32_t i = 0; i < 28; i++) {
            int32_t ry = (JSC_I32((((int64_t)(S.tick) * 7) + ((int64_t)i * 61))) & 255);
            if (ry < 224) {
                con_rect(jc, JSC_I32(((((int64_t)i * 47) + (JSC_I32(((int64_t)(S.tick) * 3)) & 63)) % 320)), ry, 1, 4, 14);
            }
        }
        con_text(jc, jsc_fmt("WET %dS", (int)((fx_div(S.rainT, 60) >> 8))), 4, (oy + 14), 49, 1);
    }
    if (S.jt > 0) {
        int32_t sec = (fx_div(S.jt, 60) >> 8);
        int32_t bar = (((S.jk == 1) && (S.jph == 1)) || (((S.jk == 2) && (S.jph == 1)) && (S.hm >= 0)));
        con_rect(jc, 64, 14, 192, (bar ? 34 : 22), 6);
        con_frame(jc, 64, 14, 192, (bar ? 34 : 22), 9);
        con_text_c(jc, ((S.jk == 2) ? ((S.jph == 0) ? "COLLECT THE UNFILED BOOKS" : "RUN THE BOOKS OUT") : ((S.jph == 0) ? jsc_fmt("COLLECT %s", ((S.jk == 1) ? ga_K_FARES.items[(S.jn & 3)] : ga_K_CARGO.items[S.jn])) : ((S.jk == 1) ? jsc_fmt("DRIVE %s", ga_K_FARES.items[(S.jn & 3)]) : jsc_fmt("TAKE %s", ga_K_CARGO.items[S.jn])))), 160, 17, 14, 1);
        con_text_c(jc, jsc_fmt("%s + %s", LEDGER_ON_SEA_ASSETS.district.jyn[S.ji], LEDGER_ON_SEA_ASSETS.district.jxn[S.ji]), 160, 26, 10, 1);
        con_text_r(jc, jsc_fmt("%dS", (int)sec), 252, 17, (((S.jt < 900) && ((S.tick & 8) == 0)) ? 7 : 2), 1);
        if ((S.jk == 1) && (S.jph == 1)) {
            con_text(jc, "PATIENCE", 68, 37, 5, 1);
            con_rect(jc, 120, 37, 132, 7, 12);
            con_rect(jc, 121, 38, (JSC_I32(((int64_t)(S.pat) * 130)) >> 10), 5, ((S.pat < 300) ? 7 : ((S.pat < 600) ? 4 : 8)));
        }
        if (((S.jk == 2) && (S.jph == 1)) && (S.hm >= 0)) {
            con_text(jc, jsc_fmt("HMRC %d", (int)(S.hmD)), 68, 37, ((((S.tick & 8) == 0) && (S.hmD < 14)) ? 7 : 5), 1);
            con_rect(jc, 120, 37, 132, 7, 12);
            con_rect(jc, 121, 38, (fx_div(JSC_I32(((int64_t)(S.hmC) * 130)), 150) >> 8), 5, ((S.hmF > 0) ? 8 : 7));
            if ((S.hmD < 14) && ((S.tick & 8) == 0)) {
                con_rect(jc, 0, 80, 3, 50, 7);
                con_rect(jc, 317, 80, 3, 50, 7);
            } else if (S.hmD < 14) {
                con_rect(jc, 0, 80, 3, 50, 14);
                con_rect(jc, 317, 80, 3, 50, 14);
            }
        }
        beacon();
    }
    if ((S.jmsgT > 0) && (S.jmsg != 0)) {
        if (S.jmsg == 1) {
            strip((S.fast ? "DELIVERED. FAST!" : "DELIVERED"), 54, 2);
            strip(jsc_fmt("THE CLIENT PAYS £%d", (int)(S.pay)), 72, 1);
            textCS((S.fast ? "DELIVERED. FAST!" : "DELIVERED"), 160, 54, 8, 2);
            textCS(jsc_fmt("THE CLIENT PAYS £%d", (int)(S.pay)), 160, 72, 10, 1);
        } else if (S.jmsg == 4) {
            banner(((S.jk == 2) ? "HMRC SAW YOU. GO GO GO" : ((S.jk == 1) ? "ABOARD. DRIVE GENTLY" : "COLLECTED. NOW DELIVER IT")), 8, 1);
        } else if (S.jmsg == 6) {
            banner("HMRC HAS YOU. ASSESSED", 7, 1);
        } else if (S.jmsg == 8) {
            banner("SPUN HIM OUT. GO", 8, 1);
        } else if (S.jmsg == 9) {
            banner(jsc_fmt("THE YARD GATE STOPPED HIM  £%d", (int)(S.pay)), 10, 1);
        } else if (S.jmsg == 10) {
            banner("RAIN. FLOODED. CLIENT MOVED  +10 SECONDS", 14, 1);
        } else if (S.jmsg == 7) {
            banner(jsc_fmt("SHOOK OFF THE COLLECTOR  £%d", (int)(S.pay)), 8, 1);
        } else if (S.jmsg == 5) {
            banner("THE PASSENGER BAILED OUT", 7, 1);
        } else if (S.jmsg == 2) {
            banner("TOO LATE. THE CLIENT WENT ELSEWHERE", 7, 1);
        } else {
            banner(jsc_fmt("CLOSE SHAVE  £%d", (int)(S.pay)), 4, 1);
        }
    } else if (S.msgT > 0) {
        banner(ga_K_MSGS.items[S.msg], ((S.msg == 2) ? 7 : 10), ((S.msg == 2) ? 2 : 1));
    } else if ((S.rainMsgT > 0) && (S.rainT > 0)) {
        banner("RAIN. THE ROADS ARE SLICK", 14, 1);
    }
    if ((S.yrT > 0) && (S.end == 0)) {
        const char *m = jsc_fmt("YEAR %d. OWE £%d%s", (int)(S.yr), (int)(debtNow()), ((S.yr == 2) ? ", COLLECTOR ON YOUR TAIL" : ((S.yr == 3) ? ". THE WET YEAR" : ". TWO COLLECTORS")));
        strip(m, 72, 1);
        textCS(m, 160, 72, (((S.yrT & 16) == 0) ? 4 : 14), 1);
    }
    if ((S.mileT > 0) && (S.end == 0)) {
        const char *m = ((S.mile == 1) ? "QUARTER CLEARED. CLOCKS RUN LONGER" : ((S.mile == 2) ? "HALF CLEARED. A SPORTS CAR WAITS AHEAD" : "THREE QUARTERS. CLIENTS TIP £15"));
        strip(m, 72, 1);
        textCS(m, 160, 72, 10, 1);
    }
    radar();
}

/* screens, games/ledger-on-sea/game.js:1526 */
static void screens(void)
{
    if (S.mode == 0) {
        textCS("LEDGER-ON-SEA", 160, 44, 14, 3);
        strip("NOTHING TO DECLARE", 76, 1);
        textCS("NOTHING TO DECLARE", 160, 76, 14, 1);
        if (bestCash() > 0) {
            const char *b = jsc_fmt("BEST £%d  STREAK %d", (int)(bestCash()), (int)(SAVE[5]));
            strip(b, 110, 1);
        }
        if (bestCash() > 0) {
            textCS(jsc_fmt("BEST £%d  STREAK %d", (int)(bestCash()), (int)(SAVE[5])), 160, 110, 10, 1);
        }
        if (bestDays() > 0) {
            int32_t bdy = (bestDays() - 1);
            int32_t mc = ((bdy < 120) ? 10 : ((bdy < 200) ? 2 : 4));
            strip(jsc_fmt("YEAR ONE CLEARED IN %d DAYS", (int)bdy), 124, 1);
            textCS(jsc_fmt("YEAR ONE CLEARED IN %d DAYS", (int)bdy), 160, 124, 8, 1);
            con_rect(jc, 104, 136, 100, 11, 6);
            con_rect(jc, 110, 138, 7, 7, mc);
            con_frame(jc, 110, 138, 7, 7, 12);
            textCS(jsc_fmt("%s MEDAL", ((bdy < 120) ? "GOLD" : ((bdy < 200) ? "SILVER" : "BRONZE"))), 164, 138, mc, 1);
        }
        if (SAVE[4] > 1) {
            strip(jsc_fmt("FURTHEST: YEAR %d", (int)(SAVE[4])), 152, 1);
        }
        if (SAVE[4] > 1) {
            textCS(jsc_fmt("FURTHEST: YEAR %d", (int)(SAVE[4])), 160, 152, 4, 1);
        }
        strip("PRESS START", 196, 2);
        if ((S.t & 32) == 0) {
            textCS("PRESS START", 160, 196, 2, 2);
        }
    }
    if (S.end != 0) {
        con_rect(jc, 40, 40, 240, 132, 6);
        con_frame(jc, 40, 40, 240, 132, 9);
        if (S.end == 1) {
            con_text_c(jc, "DEBT CLEARED", 160, 50, 10, 2);
            con_text_c(jc, ((S.yr == 1) ? "THE INSTITUTE TAKES YOU BACK" : jsc_fmt("YEAR %d CLEARED. THEY WANT MORE", (int)(S.yr))), 160, 72, 8, 1);
        } else {
            con_text_c(jc, "THE YEAR IS UP", 160, 50, 7, 2);
            con_text_c(jc, jsc_fmt("YOU STILL OWE £%d", (int)((debtNow() - S.cash))), 160, 72, 7, 1);
        }
        con_text_c(jc, jsc_fmt("DAYS USED %d OF 365", (int)(S.yd)), 160, 92, 14, 1);
        con_text_c(jc, jsc_fmt("ERRANDS %d  BEST STREAK %d", (int)(S.done), (int)(S.bestStreak)), 160, 104, 14, 1);
        con_text_c(jc, jsc_fmt("EARNED £%d OF £%d", (int)(S.cash), (int)(debtNow())), 160, 116, 10, 1);
        if ((S.end == 1) && (S.yr > 1)) {
            con_text_c(jc, jsc_fmt("YEAR %d OWES £%d%s", (int)((S.yr + 1)), (int)((debtNow() + ((S.yr > 3) ? 0 : 3000))), nextTag((S.yr + 1))), 160, 134, 2, 1);
        } else if (S.end == 1) {
            con_text_c(jc, jsc_fmt("%s%s", (((S.yd + 1) <= bestDays()) ? "A NEW BEST YEAR. " : jsc_fmt("BEST YEAR %d DAYS. ", (int)((bestDays() - 1)))), ((S.yd < 200) ? "CLEAN BOOKS" : "NO QUESTIONS")), 160, 134, 2, 1);
        }
        if ((S.end == 1) && (S.yr == 1)) {
            con_text_c(jc, jsc_fmt("YEAR 2 OWES £11000%s", nextTag(2)), 160, 146, 4, 1);
        }
        if (S.end == 2) {
            int32_t left = (debtNow() - S.cash);
            con_text_c(jc, jsc_fmt("%d PERCENT PAID", (int)((fx_div(JSC_I32(((int64_t)(S.cash) * 100)), debtNow()) >> 8))), 160, 134, 2, 1);
            con_text_c(jc, ((left <= 500) ? "SO CLOSE. ONE JOB SHORT" : ((left <= 2000) ? "A BAD WEEK AWAY" : "NEXT YEAR, THEN")), 160, 146, 4, 1);
        }
        if ((S.t & 32) == 0) {
            con_text_c(jc, ((S.end == 1) ? jsc_fmt("START: YEAR %d", (int)((S.yr + 1))) : jsc_fmt("START: YEAR %d AGAIN", (int)(S.yr))), 160, 158, 2, 1);
        }
    }
    if (S.paused) {
        con_rect(jc, 70, 82, 180, 66, 6);
        con_frame(jc, 70, 82, 180, 66, 9);
        con_text_c(jc, ((S.yr > 1) ? jsc_fmt("PAUSED  YEAR %d", (int)(S.yr)) : "PAUSED"), 160, 87, 2, 2);
        con_text_c(jc, jsc_fmt("OWE £%d BY DAY 365 (DAY %d)", (int)(((S.cash < debtNow()) ? (debtNow() - S.cash) : 0)), (int)(S.yd)), 160, 105, 4, 1);
        con_text_c(jc, jsc_fmt("THIS RUN £%d  X%d", (int)(S.cash), (int)(S.streak)), 160, 119, 14, 1);
        con_text_c(jc, jsc_fmt("BEST £%d  STREAK %d", (int)(((S.cash > bestCash()) ? S.cash : bestCash())), (int)(((S.bestStreak > SAVE[5]) ? S.bestStreak : SAVE[5]))), 160, 132, 10, 1);
    }
}

/* mphOf, games/ledger-on-sea/game.js:199 */
static int32_t mphOf(int32_t speed)
{
    return (JSC_I32(((int64_t)(((speed < 0) ? (-speed) : speed)) * 134)) >> 10);
}

/* debtNow, games/ledger-on-sea/game.js:371 */
static int32_t debtNow(void)
{
    return JSC_N((8000 + ((int64_t)(((S.yr > 4) ? 3 : (S.yr - 1))) * 3000)), 371);
}

/* bestDays, games/ledger-on-sea/game.js:372 */
static int32_t bestDays(void)
{
    return (SAVE[6] | JSC_SHL(SAVE[7], 8));
}

/* laneAt, games/ledger-on-sea/game.js:204 */
static int32_t laneAt(int32_t tx_2, int32_t ty_2)
{
    return ((((tx_2 & (-128)) | (ty_2 & (-128))) != 0) ? 0 : LEDGER_ON_SEA_ASSETS.district.lane[(JSC_SHL(ty_2, 8) | tx_2)]);
}

/* carNear, games/ledger-on-sea/game.js:392 */
static int32_t carNear(int32_t x_2, int32_t y_2, int32_t range, int32_t skip)
{
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *o = (&cars[j]);
        if (!(o->on) || (j == skip)) {
            continue;
        }
        if ((fx_abs((o->x - x_2)) < range) && (fx_abs((o->y - y_2)) < range)) {
            return 1;
        }
    }
    return 0;
}

/* paveAt, games/ledger-on-sea/game.js:216 */
static int32_t paveAt(int32_t tx_3, int32_t ty_3)
{
    if (((tx_3 & (-128)) | (ty_3 & (-128))) != 0) {
        return 0;
    }
    int32_t f = LEDGER_ON_SEA_ASSETS.district.floor[(JSC_SHL(ty_3, 8) | tx_3)];
    return (((f >= 10) && (f <= 14)) || (f == 19));
}

/* placePed, games/ledger-on-sea/game.js:557 */
static void placePed(int32_t k_3, int32_t tx_4, int32_t ty_4)
{
    struct gag_peds *p = (&peds[k_3]);
    p->on = 1;
    p->x = (JSC_SHL(tx_4, 12) + 2048);
    p->y = (JSC_SHL(ty_4, 12) + 2048);
    p->tx = tx_4;
    p->ty = ty_4;
    p->dir = (1 + con_range(jc, 4));
    p->h = ga_K_DIR_A.items[p->dir];
    p->st = 0;
    p->t = 0;
    p->coat = con_range(jc, 6);
    p->ph = con_range(jc, 256);
    p->vx = 0;
    p->vy = 0;
}

/* pickJ, games/ledger-on-sea/game.js:674 */
static int32_t pickJ(int32_t ox, int32_t oy, int32_t lo, int32_t hi, int32_t not)
{
    int32_t ix = S.seq;
    int32_t d = 0;
    for (int32_t n = 0; n < 25; n++) {
        ix = JSC_N(((((int64_t)ix * 11) + 7) % 25), 677);
        d = (fx_abs((LEDGER_ON_SEA_ASSETS.district.jx[ix] - ox)) + fx_abs((LEDGER_ON_SEA_ASSETS.district.jy[ix] - oy)));
        if (((d >= lo) && (d <= hi)) && (ix != not)) {
            break;
        }
    }
    S.seq = ix;
    return ix;
}

/* dropHm, games/ledger-on-sea/game.js:754 */
static void dropHm(void)
{
    if (S.hm >= 0) {
        cars[S.hm].on = 0;
    }
    dropH2();
    S.hm = (-1);
    S.hmC = 0;
    S.hmF = 0;
    S.hmD = 0;
}

/* solidAt, games/ledger-on-sea/game.js:144 */
static int32_t solidAt(int32_t x_3, int32_t y_3)
{
    int32_t tx = (x_3 >> 12);
    int32_t ty = (y_3 >> 12);
    if (((tx & (-128)) | (ty & (-128))) != 0) {
        return 1;
    }
    int32_t i = (JSC_SHL(ty, 8) | tx);
    return ((LEDGER_ON_SEA_ASSETS.district.bh[i] != 0) || (LEDGER_ON_SEA_ASSETS.district.floor[i] == 16));
}

/* carStep, games/ledger-on-sea/game.js:161 */
static int32_t carStep(struct gag_cars *c, int32_t keys_2, const struct ga_vehicles *V, int32_t wet)
{
    int32_t speed = fx_abs(c->speed);
    int32_t turn = ((speed < 96) ? (JSC_I32(((int64_t)(V->turn) * speed)) >> 7) : (JSC_I32(((int64_t)(V->turn) * 3)) >> 2));
    if (speed > 288) {
        turn = (fx_div(JSC_I32(((int64_t)(((int64_t)(V->turn) * 96)) * 9)), JSC_SHL(speed, 2)) >> 8);
    }
    int32_t keep = (V->keep + wet);
    if (keys_2 & 16) {
        turn = (JSC_I32(((int64_t)turn * 384)) >> 8);
        keep = 246;
    }
    if (keep > 250) {
        keep = 250;
    }
    if (c->speed < 0) {
        turn = (-turn);
    }
    if (keys_2 & 1) {
        c->h = ((c->h - turn) & 65535);
    }
    if (keys_2 & 2) {
        c->h = ((c->h + turn) & 65535);
    }
    int32_t s = sinA(c->h);
    int32_t co = cosA(c->h);
    int32_t fwd = (JSC_I32((((int64_t)(c->vx) * co) + ((int64_t)(c->vy) * s))) >> 14);
    int32_t lat = (JSC_I32((((int64_t)(c->vy) * co) - ((int64_t)(c->vx) * s))) >> 14);
    if (keys_2 & 4) {
        fwd += ((fwd < 0) ? V->brake : (JSC_I32(((int64_t)(V->accel) * ((V->top + (V->top >> 2)) - fwd))) >> 9));
    }
    if (keys_2 & 8) {
        if (fwd > 8) {
            fwd -= V->brake;
        } else if (fwd > (-(fx_div(V->top, 768)))) {
            fwd -= (V->accel >> 1);
        }
    }
    if (keys_2 & 16) {
        fwd = scale(fwd, 250);
    }
    if (!((keys_2 & 12))) {
        fwd = scale(fwd, 253);
    }
    if (fwd > V->top) {
        fwd = V->top;
    }
    lat = scale(lat, keep);
    c->slide = fx_abs(lat);
    int32_t s2 = s;
    int32_t c2 = co;
    c->vx = (JSC_I32((((int64_t)fwd * c2) - ((int64_t)lat * s2))) >> 14);
    c->vy = (JSC_I32((((int64_t)fwd * s2) + ((int64_t)lat * c2))) >> 14);
    int32_t hit = 0;
    int32_t ox = c->x;
    int32_t oy = c->y;
    c->x = (c->x + c->vx);
    if (boxHits(c->x, c->y, V->radius)) {
        c->x = ox;
        hit += fx_abs(c->vx);
        c->vx = (-((c->vx >> 2)));
    }
    c->y = (c->y + c->vy);
    if (boxHits(c->x, c->y, V->radius)) {
        c->y = oy;
        hit += fx_abs(c->vy);
        c->vy = (-((c->vy >> 2)));
    }
    c->speed = (JSC_I32((((int64_t)(c->vx) * c2) + ((int64_t)(c->vy) * s2))) >> 14);
    return hit;
}

/* hurt, games/ledger-on-sea/game.js:498 */
static void hurt(struct gag_cars *c_2, int32_t k_4, int32_t by)
{
    if ((by <= 0) || (c_2->dmg >= 100)) {
        return;
    }
    c_2->dmg = (c_2->dmg + by);
    if (k_4 == S.car) {
        S.shake = (8 + ((by > 8) ? 8 : by));
        if ((S.jk == 1) && (S.jph == 1)) {
            S.pat = JSC_N((S.pat - ((int64_t)by * 40)), 501);
        }
    }
    if (c_2->dmg >= 100) {
        c_2->dmg = 100;
        c_2->ai = 0;
        S.wrecks++;
        snd_note(3, 90, 22, 60, 1);
        if (k_4 == S.car) {
            say(2);
        }
    }
}

/* hmStep, games/ledger-on-sea/game.js:810 */
static void hmStep(struct gag_cars *c_3)
{
    struct gag_cars *pc = (&cars[S.car]);
    const struct ga_vehicles *V = (&LEDGER_ON_SEA_ASSETS.vehicles[c_3->veh]);
    if (c_3->dmg >= 100) {
        carStep(c_3, 0, V, S.wet);
        return;
    }
    if (S.hmS > 0) {
        carStep(c_3, 25, V, S.wet);
        return;
    }
    int32_t ax = pc->x;
    int32_t ay = pc->y;
    int32_t flank = (c_3->hm == 2);
    int32_t bike = (c_3->veh == 5);
    if (!flank && ((fx_abs((c_3->x - pc->x)) + fx_abs((c_3->y - pc->y))) > ((int64_t)((bike ? 4 : 6)) * 4096))) {
        int32_t reach = (bike ? 16384 : 8192);
        while ((S.hmI < (S.trailN - 2)) && ((fx_abs((c_3->x - trailX[(S.hmI & 31)])) + fx_abs((c_3->y - trailY[(S.hmI & 31)]))) < reach)) {
            S.hmI++;
        }
        if (S.hmI < (S.trailN - 31)) {
            S.hmI = (S.trailN - 31);
        }
        int32_t ti = ((bike && ((S.hmI + 2) < S.trailN)) ? (S.hmI + 2) : S.hmI);
        ax = trailX[(ti & 31)];
        ay = trailY[(ti & 31)];
    }
    int32_t wx = (ax - c_3->x);
    int32_t wy = (ay - c_3->y);
    int32_t co = cosA(c_3->h);
    int32_t s = sinA(c_3->h);
    int32_t cross = (JSC_I32((((int64_t)co * wy) - ((int64_t)s * wx))) >> 14);
    int32_t dot = (JSC_I32((((int64_t)co * wx) + ((int64_t)s * wy))) >> 14);
    int32_t keys = 4;
    if (dot < 0) {
        keys |= ((cross < 0) ? 1 : 2);
    } else if (cross > 600) {
        keys |= 2;
    } else if (cross < (-600)) {
        keys |= 1;
    }
    int32_t ox = c_3->x;
    int32_t oy = c_3->y;
    carStep(c_3, keys, V, S.wet);
    int32_t gx = (c_3->x >> 12);
    int32_t gy = (c_3->y >> 12);
    if ((((gx >= 36) && (gx <= 56)) && (gy >= 88)) && (gy <= 93)) {
        c_3->x = ox;
        c_3->y = oy;
        c_3->vx = 0;
        c_3->vy = 0;
        c_3->speed = 0;
        S.hmG = 300;
    }
    int32_t cap = (JSC_I32(((int64_t)(LEDGER_ON_SEA_ASSETS.vehicles[pc->veh].top) * (flank ? 204 : ((c_3->veh == 5) ? 244 : (214 + hmEdge()))))) >> 8);
    if (c_3->speed > cap) {
        int32_t f = fx_div(cap, c_3->speed);
        c_3->vx = scale(c_3->vx, f);
        c_3->vy = scale(c_3->vy, f);
        c_3->speed = cap;
    }
}

/* aiCar, games/ledger-on-sea/game.js:444 */
static void aiCar(struct gag_cars *c_4, int32_t k_5)
{
    const struct ga_vehicles *V = (&LEDGER_ON_SEA_ASSETS.vehicles[c_4->veh]);
    if (c_4->dmg >= 100) {
        carStep(c_4, 0, V, 0);
        return;
    }
    if (c_4->shunt > 0) {
        c_4->shunt--;
        carStep(c_4, 0, V, 0);
        return;
    }
    int32_t tx = (c_4->x >> 12);
    int32_t ty = (c_4->y >> 12);
    int32_t ln = laneAt(tx, ty);
    if ((ln >= 1) && (ln <= 4)) {
        c_4->dir = ln;
        c_4->inJ = 0;
        c_4->lost = 0;
    } else if (ln == 5) {
        c_4->lost = 0;
        if (c_4->inJ == 0) {
            c_4->inJ = 1;
            int32_t r = con_range(jc, 4);
            c_4->want = ((r == 0) ? leftOf(c_4->dir) : ((r == 1) ? rightOf(c_4->dir) : c_4->dir));
        }
        int32_t ahead = laneAt((tx + ga_K_DX.items[c_4->dir]), (ty + ga_K_DY.items[c_4->dir]));
        if ((c_4->want != c_4->dir) && canTurn(tx, ty, c_4->want)) {
            c_4->dir = c_4->want;
        } else if ((ahead != 5) && (ahead != c_4->dir)) {
            if (canTurn(tx, ty, leftOf(c_4->dir))) {
                c_4->dir = leftOf(c_4->dir);
            } else if (canTurn(tx, ty, rightOf(c_4->dir))) {
                c_4->dir = rightOf(c_4->dir);
            }
        }
    } else {
        c_4->lost++;
    }
    int32_t d = c_4->dir;
    int32_t ax = (JSC_SHL(tx, 12) + 2048);
    int32_t ay = (JSC_SHL(ty, 12) + 2048);
    if ((d == 2) || (d == 4)) {
        ax = JSC_N((c_4->x + ((int64_t)(ga_K_DX.items[d]) * 5200)), 467);
    } else {
        ay = JSC_N((c_4->y + ((int64_t)(ga_K_DY.items[d]) * 5200)), 467);
    }
    int32_t co = cosA(c_4->h);
    int32_t s = sinA(c_4->h);
    int32_t wx = (ax - c_4->x);
    int32_t wy = (ay - c_4->y);
    int32_t cross = (JSC_I32((((int64_t)co * wy) - ((int64_t)s * wx))) >> 14);
    int32_t dot = (JSC_I32((((int64_t)co * wx) + ((int64_t)s * wy))) >> 14);
    int32_t turn = (cross >> 3);
    if (dot < 0) {
        turn = ((cross < 0) ? (-520) : 520);
    }
    if (turn > 520) {
        turn = 520;
    } else if (turn < (-520)) {
        turn = (-520);
    }
    if (c_4->speed < 32) {
        turn = (JSC_I32(((int64_t)turn * c_4->speed)) >> 5);
    }
    c_4->h = ((c_4->h + turn) & 65535);
    int32_t tgt = (JSC_I32(((int64_t)(V->top) * 108)) >> 8);
    if ((cross > 1800) || (cross < (-1800))) {
        tgt = (tgt >> 1);
    }
    int32_t by = blocked(c_4, k_5);
    if (by == 2) {
        tgt = 0;
        c_4->wait++;
        if (((c_4->wait % 150) == 70) && ((fx_abs((c_4->x - focusX())) + fx_abs((c_4->y - focusY()))) < 49152)) {
            snd_note(1, JSC_I32((392 + ((int64_t)((k_5 & 3)) * 30))), 12, 26, 0);
        }
    } else if (by == 1) {
        c_4->wait++;
        if (c_4->wait < 200) {
            tgt = 0;
        } else if (c_4->wait > 260) {
            c_4->wait = 0;
        }
    } else {
        c_4->wait = 0;
    }
    int32_t dv = (tgt - c_4->speed);
    c_4->speed = (c_4->speed + ((dv > 5) ? 5 : ((dv < (-12)) ? (-12) : dv)));
    int32_t c2 = cosA(c_4->h);
    int32_t s2 = sinA(c_4->h);
    c_4->vx = (JSC_I32(((int64_t)c2 * c_4->speed)) >> 14);
    c_4->vy = (JSC_I32(((int64_t)s2 * c_4->speed)) >> 14);
    if (boxHits((c_4->x + c_4->vx), (c_4->y + c_4->vy), 900)) {
        c_4->speed = 0;
        c_4->vx = 0;
        c_4->vy = 0;
        c_4->lost = (c_4->lost + 3);
    } else {
        c_4->x = (c_4->x + c_4->vx);
        c_4->y = (c_4->y + c_4->vy);
    }
    c_4->slide = 0;
}

/* smokeFrom, games/ledger-on-sea/game.js:541 */
static void smokeFrom(struct gag_cars *c_5)
{
    if ((c_5->dmg < 45) || (((S.tick + (c_5->x >> 6)) & 7) != 0)) {
        return;
    }
    for (int32_t i = 0; i < 12; i++) {
        struct gag_puffs *p = (&puffs[i]);
        if (p->on) {
            continue;
        }
        p->on = 1;
        p->x = (c_5->x + (JSC_I32(((int64_t)(cosA(c_5->h)) * 1500)) >> 14));
        p->y = (c_5->y + (JSC_I32(((int64_t)(sinA(c_5->h)) * 1500)) >> 14));
        p->z = 60;
        p->t = 0;
        p->dark = ((c_5->dmg > 75) ? 1 : 0);
        return;
    }
}

/* bumps, games/ledger-on-sea/game.js:510 */
static void bumps(void)
{
    for (int32_t i = 0; i < 11; i++) {
        struct gag_cars *a = (&cars[i]);
        if (!(a->on)) {
            continue;
        }
        for (int32_t j = (i + 1); j < 11; j++) {
            struct gag_cars *b = (&cars[j]);
            if (!(b->on)) {
                continue;
            }
            int32_t dx = (b->x - a->x);
            int32_t dy = (b->y - a->y);
            if ((((dx > 2500) || (dx < (-2500))) || (dy > 2500)) || (dy < (-2500))) {
                continue;
            }
            int32_t d = fx_dist(dx, dy);
            if ((d >= 2500) || (d == 0)) {
                continue;
            }
            int32_t nx = fx_div(dx, d);
            int32_t ny = fx_div(dy, d);
            int32_t ma = LEDGER_ON_SEA_ASSETS.vehicles[a->veh].mass;
            int32_t mb = LEDGER_ON_SEA_ASSETS.vehicles[b->veh].mass;
            int32_t sa = fx_div(mb, (ma + mb));
            int32_t sb = (256 - sa);
            int32_t gap = (2500 - d);
            nudge(a, (-((JSC_I32(((int64_t)(((int64_t)nx * gap)) * sa)) >> 16))), (-((JSC_I32(((int64_t)(((int64_t)ny * gap)) * sa)) >> 16))));
            nudge(b, (JSC_I32(((int64_t)(((int64_t)nx * gap)) * sb)) >> 16), (JSC_I32(((int64_t)(((int64_t)ny * gap)) * sb)) >> 16));
            int32_t rv = (JSC_I32((((int64_t)((b->vx - a->vx)) * nx) + ((int64_t)((b->vy - a->vy)) * ny))) >> 8);
            if (rv >= 0) {
                continue;
            }
            int32_t hit = (-rv);
            a->vx = (a->vx - (JSC_I32(((int64_t)(((int64_t)nx * hit)) * sa)) >> 16));
            a->vy = (a->vy - (JSC_I32(((int64_t)(((int64_t)ny * hit)) * sa)) >> 16));
            b->vx = (b->vx + (JSC_I32(((int64_t)(((int64_t)nx * hit)) * sb)) >> 16));
            b->vy = (b->vy + (JSC_I32(((int64_t)(((int64_t)ny * hit)) * sb)) >> 16));
            if (a->ai && (hit > 24)) {
                a->shunt = 26;
            }
            if (b->ai && (hit > 24)) {
                b->shunt = 26;
            }
            if (hit > 70) {
                hurt(a, i, (hit >> 5));
                hurt(b, j, (hit >> 5));
                if ((i == S.car) || (j == S.car)) {
                    snd_note(3, 160, 8, 50, 1);
                }
            }
        }
    }
}

/* arcStep, games/ledger-on-sea/game.js:728 */
static void arcStep(void)
{
    if (S.end != 0) {
        return;
    }
    S.yc++;
    if (S.yc >= 200) {
        S.yc = 0;
        S.yd++;
    }
    if (S.mileT > 0) {
        S.mileT--;
    }
    if (S.yrT > 0) {
        S.yrT--;
    }
    int32_t q = (debtNow() >> 2);
    if ((S.mile < 3) && (S.cash >= ((int64_t)q * (S.mile + 1)))) {
        S.mile++;
        S.mileT = 200;
        if (S.mile == 2) {
            giftCar();
        }
        snd_note(1, 523, 6, 50, 0);
        snd_note(2, 784, 14, 50, 0);
    }
    if (S.cash >= debtNow()) {
        S.end = 1;
        saveBest();
        snd_note(1, 659, 10, 50, 0);
        snd_note(2, 988, 20, 50, 0);
    } else if (S.yd >= 365) {
        S.end = 2;
        saveBest();
        snd_note(3, 120, 20, 40, 1);
    }
}

/* trailStep, games/ledger-on-sea/game.js:763 */
static void trailStep(void)
{
    if ((S.car < 0) || ((S.tick & 3) != 0)) {
        return;
    }
    trailX[(S.trailN & 31)] = cars[S.car].x;
    trailY[(S.trailN & 31)] = cars[S.car].y;
    S.trailN++;
}

/* rainStep, games/ledger-on-sea/game.js:702 */
static void rainStep(void)
{
    if (S.rainMsgT > 0) {
        S.rainMsgT--;
    }
    if (S.rainT > 0) {
        S.rainT--;
        if (S.rainT == 0) {
            S.wet = 0;
            S.rainIn = ((S.yr == 3) ? 900 : 4200);
            S.flX = 0;
            S.flY = 0;
        }
    } else if (S.rainIn > 0) {
        S.rainIn--;
        if (S.rainIn == 0) {
            S.rainT = ((S.yr == 3) ? 2400 : 1200);
            S.wet = 30;
            S.rainMsgT = 120;
            snd_note(3, 200, 30, 30, 1);
            floodRoute();
        }
    }
}

/* closeShave, games/ledger-on-sea/game.js:926 */
static void closeShave(void)
{
    if ((S.car < 0) || (S.shave > 0)) {
        return;
    }
    struct gag_cars *c = (&cars[S.car]);
    if ((mphOf(c->speed) < 22) || (c->speed < 0)) {
        return;
    }
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *o = (&cars[j]);
        if (!(o->on) || (j == S.car)) {
            continue;
        }
        int32_t dx = (o->x - c->x);
        int32_t dy = (o->y - c->y);
        if ((((dx > 3700) || (dx < (-3700))) || (dy > 3700)) || (dy < (-3700))) {
            continue;
        }
        int32_t d = fx_dist(dx, dy);
        if ((d < 2650) || (d > 3500)) {
            continue;
        }
        int32_t ahead = (JSC_I32((((int64_t)dx * cosA(c->h)) + ((int64_t)dy * sinA(c->h)))) >> 14);
        if ((ahead > 1800) || (ahead < (-1800))) {
            continue;
        }
        S.shave = 90;
        S.cash = (S.cash + 15);
        jobMsg(3, 15);
        snd_note(2, 880, 4, 40, 0);
        return;
    }
}

/* jobStep, games/ledger-on-sea/game.js:881 */
static void jobStep(void)
{
    if (S.jt <= 0) {
        return;
    }
    S.jt--;
    if (((S.jk == 2) && (S.jph == 1)) && (S.car >= 0)) {
        hmWatch();
        if (S.jt <= 0) {
            return;
        }
    }
    if ((S.jk == 1) && (S.jph == 1)) {
        if (((S.car >= 0) && (cars[S.car].slide > 60)) && (mphOf(cars[S.car].speed) > 15)) {
            S.pat = (S.pat - 2);
        }
        if (S.pat <= 0) {
            S.pat = 0;
            S.streak = 0;
            jobMsg(5, 0);
            snd_note(3, 120, 14, 40, 1);
            nextJob();
            return;
        }
    }
    int32_t dx = (focusX() - (JSC_SHL(S.jx, 12) + 2048));
    int32_t dy = (focusY() - (JSC_SHL(S.jy, 12) + 2048));
    if (S.jt == 0) {
        S.streak = 0;
        jobMsg(2, 0);
        snd_note(3, 120, 14, 40, 1);
        nextJob();
    } else if ((((dx > (-12288)) && (dx < 12288)) && (dy > (-12288))) && (dy < 12288)) {
        if (S.jph == 0) {
            S.jph = 1;
            S.ji = S.di;
            S.jx = LEDGER_ON_SEA_ASSETS.district.jx[S.di];
            S.jy = LEDGER_ON_SEA_ASSETS.district.jy[S.di];
            S.jdmg = ((S.car >= 0) ? cars[S.car].dmg : 0);
            jobMsg(4, 0);
            if ((S.jk == 2) && (S.car >= 0)) {
                spawnHm();
            }
            snd_note(1, 440, 5, 50, 0);
            snd_note(2, 587, 8, 50, 0);
        } else {
            int32_t sk = ((S.streak > 8) ? 8 : S.streak);
            int32_t pay = JSC_N(((50 + ((int64_t)(S.jd) * 3)) + (S.jt >> 5)), 903);
            if ((S.car >= 0) && ((cars[S.car].dmg - S.jdmg) < 10)) {
                pay += 40;
            }
            if (S.jk == 2) {
                pay += (pay >> 1);
            }
            if (S.jk == 1) {
                pay += (pay >> 1);
                pay = (fx_div(JSC_I32(((int64_t)pay * (500 + (S.pat >> 1)))), 1000) >> 8);
            }
            S.fast = ((((int64_t)(S.jt) * 2) > S.jt0) ? 1 : 0);
            if (S.fast) {
                pay += (pay >> 2);
            }
            pay = (fx_div(JSC_I32(((int64_t)pay * (10 + sk))), 10) >> 8);
            if (S.mile >= 3) {
                pay += 15;
            }
            S.cash = (S.cash + pay);
            S.streak++;
            S.done++;
            if (S.cash > S.best) {
                S.best = S.cash;
            }
            if (S.streak > S.bestStreak) {
                S.bestStreak = S.streak;
            }
            saveBest();
            jobMsg(1, pay);
            dropHm();
            snd_note(1, 523, 5, 50, 0);
            snd_note(2, 784, 10, 50, 0);
            nextJob();
        }
    }
    if (S.jmsgT > 0) {
        S.jmsgT--;
    }
    if (S.shake > 0) {
        S.shake--;
    }
    if (S.shave > 0) {
        S.shave--;
    }
}

/* pedStep, games/ledger-on-sea/game.js:580 */
static void pedStep(struct gag_peds *p_2)
{
    if (p_2->st == 1) {
        if (!(solidAt((p_2->x + p_2->vx), (p_2->y + p_2->vy)))) {
            p_2->x = (p_2->x + p_2->vx);
            p_2->y = (p_2->y + p_2->vy);
        }
        if (--p_2->t <= 0) {
            p_2->st = 2;
            p_2->t = 50;
        }
        return;
    }
    if (p_2->st == 2) {
        if (--p_2->t <= 0) {
            p_2->st = 0;
        }
        return;
    }
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *c = (&cars[j]);
        if (!(c->on) || ((c->speed < 50) && (c->speed > (-50)))) {
            continue;
        }
        int32_t ch = ((c->speed < 0) ? ((c->h + 32768) & 65535) : c->h);
        if (!(inPath(c->x, c->y, ch, p_2->x, p_2->y, 9000, 2000))) {
            continue;
        }
        int32_t co = cosA(ch);
        int32_t s = sinA(ch);
        int32_t l = (JSC_I32((((int64_t)((p_2->y - c->y)) * co) - ((int64_t)((p_2->x - c->x)) * s))) >> 14);
        int32_t side = (((l > 0) || ((l == 0) && ((p_2->ph & 1) == 1))) ? 1 : (-1));
        p_2->vx = (JSC_I32(((int64_t)(((int64_t)((-s)) * side)) * 170)) >> 14);
        p_2->vy = (JSC_I32(((int64_t)(((int64_t)co * side)) * 170)) >> 14);
        p_2->st = 1;
        p_2->t = 14;
        S.dives++;
        if (j == S.car) {
            snd_note(1, 880, 5, 34, 1);
        }
        return;
    }
    int32_t gx = JSC_N(((JSC_SHL(p_2->tx, 12) + 2048) + ((int64_t)(((p_2->ph & 15) - 8)) * 70)), 601);
    int32_t gy = JSC_N(((JSC_SHL(p_2->ty, 12) + 2048) + ((int64_t)((((p_2->ph >> 4) & 15) - 8)) * 70)), 601);
    int32_t dx = (gx - p_2->x);
    int32_t dy = (gy - p_2->y);
    if ((((dx < 40) && (dx > (-40))) && (dy < 40)) && (dy > (-40))) {
        if (!(paveAt(p_2->tx, p_2->ty))) {
            for (int32_t r = 1; r <= 4; r++) {
                for (int32_t q = 1; q <= 4; q++) {
                    if (paveAt(JSC_N((p_2->tx + ((int64_t)(ga_K_DX.items[q]) * r)), 607), JSC_N((p_2->ty + ((int64_t)(ga_K_DY.items[q]) * r)), 607))) {
                        p_2->dir = q;
                        p_2->tx = JSC_N((p_2->tx + ((int64_t)(ga_K_DX.items[q]) * r)), 607);
                        p_2->ty = JSC_N((p_2->ty + ((int64_t)(ga_K_DY.items[q]) * r)), 607);
                        return;
                    }
                }
            }
            p_2->on = 0;
            return;
        }
        int32_t r = con_range(jc, 8);
        int32_t a = ((r == 0) ? leftOf(p_2->dir) : ((r == 1) ? rightOf(p_2->dir) : p_2->dir));
        int32_t b = ((r == 0) ? p_2->dir : leftOf(p_2->dir));
        int32_t c3 = rightOf(p_2->dir);
        int32_t back = leftOf(leftOf(p_2->dir));
        int32_t nd = back;
        if (paveAt((p_2->tx + ga_K_DX.items[a]), (p_2->ty + ga_K_DY.items[a]))) {
            nd = a;
        } else if (paveAt((p_2->tx + ga_K_DX.items[b]), (p_2->ty + ga_K_DY.items[b]))) {
            nd = b;
        } else if (paveAt((p_2->tx + ga_K_DX.items[c3]), (p_2->ty + ga_K_DY.items[c3]))) {
            nd = c3;
        }
        if (paveAt((p_2->tx + ga_K_DX.items[nd]), (p_2->ty + ga_K_DY.items[nd]))) {
            p_2->dir = nd;
            p_2->tx = (p_2->tx + ga_K_DX.items[nd]);
            p_2->ty = (p_2->ty + ga_K_DY.items[nd]);
        }
        return;
    }
    p_2->x = (p_2->x + ((dx > 22) ? 22 : ((dx < (-22)) ? (-22) : dx)));
    p_2->y = (p_2->y + ((dy > 22) ? 22 : ((dy < (-22)) ? (-22) : dy)));
    int32_t adx = ((dx < 0) ? (-dx) : dx);
    int32_t ady = ((dy < 0) ? (-dy) : dy);
    p_2->h = ((adx > ady) ? ((dx > 0) ? 0 : 32768) : ((dy > 0) ? 16384 : 49152));
}

/* say, games/ledger-on-sea/game.js:376 */
static void say(int32_t m)
{
    S.msg = m;
    S.msgT = 110;
}

/* wrapA, games/ledger-on-sea/game.js:142 */
static int32_t wrapA(int32_t a_3)
{
    a_3 &= 65535;
    return ((a_3 >= 32768) ? (a_3 - 65536) : a_3);
}

/* addSprite, games/ledger-on-sea/game.js:1072 */
static void addSprite(int32_t kind, int32_t obj, int32_t wx, int32_t wy, int32_t far)
{
    if (nSp >= 176) {
        return;
    }
    int32_t dx = ((wx - cam.x) >> 4);
    int32_t dy = ((wy - cam.y) >> 4);
    int32_t zf = (JSC_I32((((int64_t)dx * fxq) + ((int64_t)dy * fyq))) >> 14);
    if ((zf < 48) || (zf > far)) {
        return;
    }
    int32_t side = (JSC_I32((((int64_t)dx * rxq) + ((int64_t)dy * ryq))) >> 14);
    int32_t sx = (160 + (JSC_I32(((int64_t)(fx_div(side, zf)) * 160)) >> 8));
    if ((sx < (-120)) || (sx > 440)) {
        return;
    }
    SP_X[nSp] = sx;
    SP_Z[nSp] = zf;
    SP_K[nSp] = kind;
    SP_O[nSp] = obj;
    SP_Y[nSp] = (100 + (JSC_I32(((int64_t)(fx_div(cam.h, zf)) * 160)) >> 8));
    nSp++;
}

/* wallStrip, games/ledger-on-sea/game.js:1086 */
static void wallStrip(int32_t i_2, int32_t y0, int32_t y1, int32_t mi, int32_t t, int32_t face, int32_t u)
{
    int32_t up = LEDGER_ON_SEA_ASSETS.district.bt[mi];
    int32_t gr = (((LEDGER_ON_SEA_ASSETS.district.gt[mi] != 0) && (LEDGER_ON_SEA_ASSETS.district.fd[mi] == face)) ? LEDGER_ON_SEA_ASSETS.district.gt[mi] : (up + 1));
    int32_t dark = ((face == 0) || (face == 1));
    int32_t vstep = (JSC_I32(((int64_t)t * 819)) >> 4);
    int32_t vf = JSC_N(((JSC_SHL(cam.h, 13) + ((int64_t)((100 - y0)) * vstep)) - (vstep >> 1)), 1090);
    int32_t o = JSC_N((((int64_t)y0 * 320) + i_2), 1091);
    int32_t y = y0;
    cWall += (y1 - y0);
    if (vstep > 655360) {
        const uint8_t *TF = (dark ? LEDGER_ON_SEA_ASSETS.walls.flatDark : LEDGER_ON_SEA_ASSETS.walls.flat);
        int32_t cu = TF[up];
        int32_t cg = TF[gr];
        for (; (y < y1) && (vf >= 2097152); y++, o += 320, vf -= vstep) {
            F[o] = (uint8_t)(cu);
        }
        for (; y < y1; y++, o += 320) {
            F[o] = (uint8_t)(cg);
        }
    } else if (vstep > 163840) {
        const uint8_t *TM = (dark ? LEDGER_ON_SEA_ASSETS.walls.midDark : LEDGER_ON_SEA_ASSETS.walls.mid);
        int32_t um = (u >> 2);
        int32_t bu = (JSC_SHL(up, 6) | um);
        int32_t bg = (JSC_SHL(gr, 6) | um);
        for (; (y < y1) && (vf >= 2097152); y++, o += 320, vf -= vstep) {
            F[o] = (uint8_t)(TM[(bu | JSC_SHL((7 - ((vf >> 18) & 7)), 3))]);
        }
        for (; y < y1; y++, o += 320, vf -= vstep) {
            F[o] = (uint8_t)(TM[(bg | JSC_SHL((7 - ((vf < 0) ? 0 : ((vf >> 18) & 7))), 3))]);
        }
    } else {
        const uint8_t *TX = (dark ? LEDGER_ON_SEA_ASSETS.walls.fullDark : LEDGER_ON_SEA_ASSETS.walls.full);
        int32_t bu = (JSC_SHL(up, 10) | u);
        int32_t bg = (JSC_SHL(gr, 10) | u);
        for (; (y < y1) && (vf >= 2097152); y++, o += 320, vf -= vstep) {
            F[o] = (uint8_t)(TX[(bu | JSC_SHL((31 - ((vf >> 16) & 31)), 5))]);
        }
        for (; y < y1; y++, o += 320, vf -= vstep) {
            F[o] = (uint8_t)(TX[(bg | JSC_SHL((31 - ((vf < 0) ? 0 : ((vf >> 16) & 31))), 5))]);
        }
    }
}

/* pole, games/ledger-on-sea/game.js:1272 */
static int32_t pole(int32_t x_4, int32_t y_4, int32_t px8, int32_t zf, int32_t hgt)
{
    int32_t top = (y_4 - (JSC_I32(((int64_t)px8 * hgt)) >> 16));
    int32_t ph = (JSC_I32(((int64_t)px8 * 56)) >> 16);
    int32_t w = (JSC_I32(((int64_t)px8 * 9)) >> 16);
    int32_t pw = (JSC_I32(((int64_t)px8 * 17)) >> 16);
    if (w < 1) {
        w = 1;
    }
    if (pw <= w) {
        bar(x_4, w, top, y_4, zf);
        return top;
    }
    bar(x_4, w, top, (y_4 - ph), zf);
    bar(x_4, pw, (y_4 - ph), y_4, zf);
    return top;
}

/* sblit2, games/ledger-on-sea/game.js:1222 */
static void sblit2(const struct ga_spr *spr_2, int32_t x_5, int32_t y_5, int32_t zf_2, int32_t flip)
{
    int32_t w = spr_2->w;
    int32_t h = spr_2->h;
    const uint8_t *d = spr_2->data;
    int32_t x0 = JSC_N((x_5 - ((int64_t)((flip ? ((w - 1) - spr_2->ax) : spr_2->ax)) * 2)), 1223);
    int32_t y0 = JSC_N((y_5 - ((int64_t)(spr_2->ay) * 2)), 1223);
    for (int32_t c = 0; c < w; c++) {
        int32_t X = JSC_N((x0 + ((int64_t)c * 2)), 1225);
        if (((X + 1) < 0) || (X >= 320)) {
            continue;
        }
        int32_t okL = ((X >= 0) && (zf_2 <= zcol[X]));
        int32_t okR = (((X + 1) < 320) && (zf_2 <= zcol[(X + 1)]));
        if (!okL && !okR) {
            continue;
        }
        int32_t u = (flip ? ((w - 1) - c) : c);
        int32_t ul = (flip ? (u + 1) : (u - 1));
        int32_t ur = (flip ? (u - 1) : (u + 1));
        int32_t hasL = ((ul >= 0) && (ul < w));
        int32_t hasR = ((ur >= 0) && (ur < w));
        cSprite = JSC_N((cSprite + ((int64_t)h * 2)), 1231);
        for (int32_t v = 0; v < h; v++) {
            int32_t Y = JSC_N((y0 + ((int64_t)v * 2)), 1233);
            if ((Y + 1) < 0) {
                continue;
            }
            if (Y >= 240) {
                break;
            }
            int32_t o = JSC_N(((int64_t)v * w), 1236);
            int32_t e = d[(o + u)];
            int32_t up = ((v > 0) ? d[((o - w) + u)] : 0);
            int32_t dn = (((v + 1) < h) ? d[((o + w) + u)] : 0);
            int32_t lf = (hasL ? d[(o + ul)] : 0);
            int32_t rt = (hasR ? d[(o + ur)] : 0);
            int32_t e0 = e;
            int32_t e1 = e;
            int32_t e2 = e;
            int32_t e3 = e;
            if ((up != dn) && (lf != rt)) {
                if (lf == up) {
                    e0 = lf;
                }
                if (up == rt) {
                    e1 = rt;
                }
                if (lf == dn) {
                    e2 = lf;
                }
                if (dn == rt) {
                    e3 = rt;
                }
            }
            if (Y >= 0) {
                int32_t q = JSC_N((((int64_t)Y * 320) + X), 1246);
                if (okL && (e0 != 0)) {
                    F[q] = (uint8_t)(e0);
                }
                if (okR && (e1 != 0)) {
                    F[(q + 1)] = (uint8_t)(e1);
                }
            }
            if ((Y + 1) < 240) {
                int32_t q = JSC_N((((int64_t)((Y + 1)) * 320) + X), 1251);
                if (okL && (e2 != 0)) {
                    F[q] = (uint8_t)(e2);
                }
                if (okR && (e3 != 0)) {
                    F[(q + 1)] = (uint8_t)(e3);
                }
            }
        }
    }
}

/* pickSize, games/ledger-on-sea/game.js:1325 */
static int32_t pickSize(const int32_t *table, int32_t table__len, int32_t px)
{
    int32_t k = 0;
    while (((k + 1) < table__len) && (table[(k + 1)] <= (px + (px >> 3)))) {
        k++;
    }
    return k;
}

/* sblit, games/ledger-on-sea/game.js:1202 */
static void sblit(const struct ga_spr *spr_3, int32_t x_6, int32_t y_6, int32_t zf_3, int32_t flip_2, int32_t ro)
{
    int32_t w = spr_3->w;
    int32_t h = spr_3->h;
    const uint8_t *d = spr_3->data;
    int32_t x0 = (x_6 - (flip_2 ? ((w - 1) - spr_3->ax) : spr_3->ax));
    int32_t y0 = (y_6 - spr_3->ay);
    for (int32_t sx = 0; sx < w; sx++) {
        int32_t X = (x0 + sx);
        if (((X < 0) || (X >= 320)) || (zf_3 > zcol[X])) {
            continue;
        }
        int32_t u = (flip_2 ? ((w - 1) - sx) : sx);
        cSprite += h;
        for (int32_t sy = 0; sy < h; sy++) {
            int32_t Y = (y0 + sy);
            if (Y < 0) {
                continue;
            }
            if (Y >= 240) {
                break;
            }
            int32_t v = d[JSC_N((((int64_t)sy * w) + u), 1213)];
            if (v != 0) {
                F[JSC_N((((int64_t)Y * 320) + X), 1214)] = (uint8_t)(REMAP[(ro + v)]);
            }
        }
    }
}

/* shadow, games/ledger-on-sea/game.js:1282 */
static void shadow(int32_t x_7, int32_t y_7, int32_t wpx, int32_t zf_4)
{
    int32_t rx = (wpx >> 1);
    int32_t ry = ((wpx >> 3) + 1);
    int32_t rr = JSC_N(((int64_t)ry * ry), 1283);
    for (int32_t dy = (-ry); dy <= ry; dy++) {
        int32_t Y = (y_7 + dy);
        if ((Y < 0) || (Y >= 240)) {
            continue;
        }
        int32_t hw = (fx_div(JSC_I32(((int64_t)rx * (rr - ((int64_t)dy * dy)))), rr) >> 8);
        for (int32_t X = (x_7 - hw); X <= (x_7 + hw); X++) {
            if (((X >= 0) && (X < 320)) && (zf_4 <= zcol[X])) {
                F[JSC_N((((int64_t)Y * 320) + X), 1288)] = (uint8_t)(LEDGER_ON_SEA_ASSETS.shade[F[JSC_N((((int64_t)Y * 320) + X), 1288)]]);
            }
        }
    }
}

/* personAt, games/ledger-on-sea/game.js:1332 */
static void personAt(int32_t x_8, int32_t y_8, int32_t zf_5, int32_t px_2, int32_t h_3, int32_t ks, int32_t coat)
{
    int32_t base = JSC_N(((int64_t)(pickSize(LEDGER_ON_SEA_ASSETS.people.sizes, 9, px_2)) * 7), 1333);
    if (ks == 2) {
        sblit((&LEDGER_ON_SEA_ASSETS.people.sprites[(base + 6)]), x_8, y_8, zf_5, 0, JSC_SHL(coat, 8));
        return;
    }
    int32_t r = ((((h_3 - cam.yaw) + 4096) & 65535) >> 13);
    int32_t view = ((r == 0) ? 0 : ((r == 4) ? 1 : 2));
    sblit((&LEDGER_ON_SEA_ASSETS.people.sprites[JSC_N(((base + ((int64_t)view * 2)) + ks), 1337)]), x_8, y_8, zf_5, ((view == 2) && (r > 4)), JSC_SHL(coat, 8));
}

/* textCS, games/ledger-on-sea/game.js:1407 */
static void textCS(const char *s, int32_t x_9, int32_t y_9, int32_t c_6, int32_t sc)
{
    con_text_c(jc, s, (x_9 + 1), (y_9 + 1), 12, sc);
    con_text_c(jc, s, x_9, y_9, c_6, sc);
}

/* beacon, games/ledger-on-sea/game.js:946 */
static void beacon(void)
{
    if (S.jt <= 0) {
        return;
    }
    int32_t dx = (((JSC_SHL(S.jx, 12) + 2048) - cam.x) >> 4);
    int32_t dy = (((JSC_SHL(S.jy, 12) + 2048) - cam.y) >> 4);
    int32_t zf = (JSC_I32((((int64_t)dx * fxq) + ((int64_t)dy * fyq))) >> 14);
    int32_t side = (JSC_I32((((int64_t)dx * rxq) + ((int64_t)dy * ryq))) >> 14);
    int32_t col = (((S.tick & 16) == 0) ? ((S.jph == 0) ? 8 : 10) : 14);
    if (zf < 96) {
        con_rect(jc, ((side < 0) ? 4 : 306), 60, 10, 14, col);
        con_text(jc, ((side < 0) ? "<" : ">"), ((side < 0) ? 6 : 308), 63, 1, 1);
        return;
    }
    int32_t sx = (160 + (JSC_I32(((int64_t)(fx_div(side, zf)) * 160)) >> 8));
    if ((sx < 8) || (sx > 312)) {
        con_rect(jc, ((sx < 8) ? 4 : 306), 60, 10, 14, col);
        con_text(jc, ((sx < 8) ? "<" : ">"), ((sx < 8) ? 6 : 308), 63, 1, 1);
        return;
    }
    int32_t by = (100 + (JSC_I32(((int64_t)(fx_div(cam.h, zf)) * 160)) >> 8));
    int32_t px = fx_div(160, zf);
    int32_t top = JSC_N((by - ((int64_t)px * 7)), 963);
    if (top < 14) {
        top = 14;
    }
    int32_t w = ((px >> 4) + 2);
    con_rect(jc, (sx - (w >> 1)), top, w, (by - top), col);
    con_rect(jc, (sx - px), (by - 1), JSC_I32(((int64_t)px * 2)), 2, col);
    con_rect(jc, (sx - 4), (top - 5), 9, 5, col);
}

/* strip, games/ledger-on-sea/game.js:1405 */
static void strip(const char *s_2, int32_t y_10, int32_t sc_2)
{
    int32_t w = (con_text_w(jc, s_2, sc_2) + 10);
    con_rect(jc, (160 - (w >> 1)), (y_10 - 2), w, JSC_I32((((int64_t)7 * sc_2) + 4)), 6);
}

/* banner, games/ledger-on-sea/game.js:1406 */
static void banner(const char *s_3, int32_t c_7, int32_t sc_3)
{
    strip(s_3, 54, sc_3);
    textCS(s_3, 160, 54, c_7, sc_3);
}

/* radar, games/ledger-on-sea/game.js:1410 */
static void radar(void)
{
    int32_t co = cosA(cam.yaw);
    int32_t s = sinA(cam.yaw);
    int32_t bx = focusX();
    int32_t by = focusY();
    con_rect(jc, 266, 186, 50, 50, 6);
    for (int32_t ry = 0; ry < 46; ry++) {
        for (int32_t rx = 0; rx < 46; rx++) {
            int32_t ax = JSC_N(((int64_t)((rx - 23)) * 3072), 1415);
            int32_t ay = JSC_N(((int64_t)((23 - ry)) * 3072), 1415);
            int32_t wx = (bx + (JSC_I32((((int64_t)co * ay) - ((int64_t)s * ax))) >> 14));
            int32_t wy = (by + (JSC_I32((((int64_t)s * ay) + ((int64_t)co * ax))) >> 14));
            int32_t tx = (wx >> 12);
            int32_t ty = (wy >> 12);
            int32_t c = 48;
            if (((tx & (-128)) | (ty & (-128))) == 0) {
                int32_t mi = (JSC_SHL(ty, 8) | tx);
                int32_t f = LEDGER_ON_SEA_ASSETS.district.floor[mi];
                c = ((LEDGER_ON_SEA_ASSETS.district.bh[mi] != 0) ? 9 : ((f == 16) ? 49 : ((f == 15) ? 40 : (((f <= 9) && (f >= 1)) ? 11 : 5))));
            }
            if (((((tx >= 35) && (tx <= 57)) && (ty >= 88)) && (ty <= 93)) && (c == 5)) {
                c = ((((S.jk == 2) && (S.jph == 1)) && ((S.tick & 16) == 0)) ? 10 : 4);
            }
            con_pixel(jc, (268 + rx), (188 + ry), c);
        }
    }
    for (int32_t k = 0; k < 11; k++) {
        struct gag_cars *c = (&cars[k]);
        if (!(c->on) || (k == S.car)) {
            continue;
        }
        int32_t dx = (c->x - bx);
        int32_t dy = (c->y - by);
        int32_t ahead = (JSC_I32((((int64_t)dx * co) + ((int64_t)dy * s))) >> 14);
        int32_t across = (JSC_I32((((int64_t)dy * co) - ((int64_t)dx * s))) >> 14);
        int32_t rx = (23 + fx_div(across, 786432));
        int32_t ry = (23 - fx_div(ahead, 786432));
        if ((((rx >= 0) && (rx < 45)) && (ry >= 0)) && (ry < 45)) {
            con_rect(jc, (268 + rx), (188 + ry), 2, 2, ((c->dmg >= 100) ? 1 : (c->hm ? (((S.tick & 8) == 0) ? 7 : 14) : 2)));
        }
    }
    if (S.jt > 0) {
        int32_t dx = ((JSC_SHL(S.jx, 12) + 2048) - bx);
        int32_t dy = ((JSC_SHL(S.jy, 12) + 2048) - by);
        int32_t ahead = (JSC_I32((((int64_t)dx * co) + ((int64_t)dy * s))) >> 14);
        int32_t across = (JSC_I32((((int64_t)dy * co) - ((int64_t)dx * s))) >> 14);
        int32_t rx = (23 + fx_div(across, 786432));
        int32_t ry = (23 - fx_div(ahead, 786432));
        rx = ((rx < 1) ? 1 : ((rx > 42) ? 42 : rx));
        ry = ((ry < 1) ? 1 : ((ry > 42) ? 42 : ry));
        con_rect(jc, (268 + rx), (188 + ry), 3, 3, (((S.tick & 8) == 0) ? 10 : 14));
    }
    con_frame(jc, 266, 186, 50, 50, 9);
    con_rect(jc, 290, 209, 3, 5, 15);
    con_pixel(jc, 291, 208, 2);
}

/* bestCash, games/ledger-on-sea/game.js:373 */
static int32_t bestCash(void)
{
    return ((SAVE[1] | JSC_SHL(SAVE[2], 8)) | JSC_SHL(SAVE[3], 16));
}

/* nextTag, games/ledger-on-sea/game.js:1404 */
static const char *nextTag(int32_t n)
{
    return ((n == 2) ? ", ON A FASTER COLLECTOR" : ((n == 3) ? ", AND A WET YEAR" : ", AND TWO COLLECTORS"));
}

/* dropH2, games/ledger-on-sea/game.js:759 */
static void dropH2(void)
{
    if (S.h2 >= 0) {
        cars[S.h2].on = 0;
    }
    S.h2 = (-1);
}

/* scale, games/ledger-on-sea/game.js:155 */
static int32_t scale(int32_t v, int32_t k_6)
{
    return ((v < 0) ? (-((JSC_I32(((int64_t)((-v)) * k_6)) >> 8))) : (JSC_I32(((int64_t)v * k_6)) >> 8));
}

/* hmEdge, games/ledger-on-sea/game.js:768 */
static int32_t hmEdge(void)
{
    return JSC_N(((S.yr > 4) ? 24 : ((int64_t)((S.yr - 1)) * 8)), 768);
}

/* leftOf, games/ledger-on-sea/game.js:205 */
static int32_t leftOf(int32_t d)
{
    return ((d == 1) ? 4 : (d - 1));
}

/* rightOf, games/ledger-on-sea/game.js:206 */
static int32_t rightOf(int32_t d_2)
{
    return ((d_2 == 4) ? 1 : (d_2 + 1));
}

/* canTurn, games/ledger-on-sea/game.js:208 */
static int32_t canTurn(int32_t tx_5, int32_t ty_5, int32_t d_3)
{
    for (int32_t k = 1; k <= 8; k++) {
        int32_t l = laneAt(JSC_N((tx_5 + ((int64_t)(ga_K_DX.items[d_3]) * k)), 210), JSC_N((ty_5 + ((int64_t)(ga_K_DY.items[d_3]) * k)), 210));
        if (l != 5) {
            return (l == d_3);
        }
    }
    return 0;
}

/* blocked, games/ledger-on-sea/game.js:426 */
static int32_t blocked(struct gag_cars *c_8, int32_t k_7)
{
    int32_t by = 0;
    for (int32_t j = 0; j < 11; j++) {
        struct gag_cars *o = (&cars[j]);
        if ((!(o->on) || (j == k_7)) || !(inPath(c_8->x, c_8->y, c_8->h, o->x, o->y, 7400, 2300))) {
            continue;
        }
        if (!(o->ai)) {
            return 2;
        }
        by = 1;
    }
    for (int32_t j = 0; j < 14; j++) {
        struct gag_peds *p = (&peds[j]);
        if (p->on && inPath(c_8->x, c_8->y, c_8->h, p->x, p->y, 6000, 1700)) {
            return 2;
        }
    }
    if ((S.car < 0) && inPath(c_8->x, c_8->y, c_8->h, me.x, me.y, 6000, 1700)) {
        return 2;
    }
    return by;
}

/* nudge, games/ledger-on-sea/game.js:494 */
static void nudge(struct gag_cars *c_9, int32_t dx, int32_t dy)
{
    if (!(boxHits((c_9->x + dx), c_9->y, 900))) {
        c_9->x = (c_9->x + dx);
    }
    if (!(boxHits(c_9->x, (c_9->y + dy), 900))) {
        c_9->y = (c_9->y + dy);
    }
}

/* giftCar, games/ledger-on-sea/game.js:714 */
static void giftCar(void)
{
    int32_t free_ = (-1);
    for (int32_t k = 0; (k < 11) && (free_ < 0); k++) {
        if ((k != S.car) && !(cars[k].on)) {
            free_ = k;
        }
    }
    for (int32_t k = 0; (k < 11) && (free_ < 0); k++) {
        if ((k != S.car) && !(cars[k].hm)) {
            free_ = k;
        }
    }
    if ((free_ < 0) || (S.car < 0)) {
        return;
    }
    struct gag_cars *pc = (&cars[S.car]);
    int32_t co = cosA(pc->h);
    int32_t sn = sinA(pc->h);
    for (int32_t n = 9; n < 24; n++) {
        int32_t tx = ((pc->x + (JSC_I32(((int64_t)co * n)) >> 2)) >> 12);
        int32_t ty = ((pc->y + (JSC_I32(((int64_t)sn * n)) >> 2)) >> 12);
        int32_t l = laneAt(tx, ty);
        if (((l < 1) || (l > 5)) || carNear((JSC_SHL(tx, 12) + 2048), (JSC_SHL(ty, 12) + 2048), 12288, free_)) {
            continue;
        }
        placeCar(free_, tx, ty, 0);
        cars[free_].veh = 2;
        cars[free_].paint = 4;
        cars[free_].keep = 1;
        return;
    }
}

/* saveBest, games/ledger-on-sea/game.js:359 */
static void saveBest(void)
{
    int32_t o = ((SAVE[1] | JSC_SHL(SAVE[2], 8)) | JSC_SHL(SAVE[3], 16));
    int32_t ch = 0;
    if (S.cash > o) {
        SAVE[1] = (uint8_t)((S.cash & 255));
        SAVE[2] = (uint8_t)(((S.cash >> 8) & 255));
        SAVE[3] = (uint8_t)(((S.cash >> 16) & 255));
        ch = 1;
    }
    if (S.bestStreak > SAVE[5]) {
        SAVE[5] = (uint8_t)(((S.bestStreak > 255) ? 255 : S.bestStreak));
        ch = 1;
    }
    if ((S.end == 1) && (S.yr == 1)) {
        int32_t bd = bestDays();
        if ((bd == 0) || ((S.yd + 1) < bd)) {
            SAVE[6] = (uint8_t)(((S.yd + 1) & 255));
            SAVE[7] = (uint8_t)(((S.yd + 1) >> 8));
            ch = 1;
        }
    }
    if (ch == 1) {
        jsc_save_write(jc, SAVE);
    }
}

/* floodRoute, games/ledger-on-sea/game.js:741 */
static void floodRoute(void)
{
    if ((S.jt <= 0) || (S.jk == 2)) {
        return;
    }
    S.flX = S.jx;
    S.flY = S.jy;
    int32_t ix = pickJ(S.jx, S.jy, 8, 40, ((S.jph == 0) ? S.ji : S.di));
    S.jx = LEDGER_ON_SEA_ASSETS.district.jx[ix];
    S.jy = LEDGER_ON_SEA_ASSETS.district.jy[ix];
    if (S.jph == 0) {
        S.ji = ix;
        S.jd = (fx_abs((LEDGER_ON_SEA_ASSETS.district.jx[S.di] - S.jx)) + fx_abs((LEDGER_ON_SEA_ASSETS.district.jy[S.di] - S.jy)));
    } else {
        S.di = ix;
    }
    S.jt = (S.jt + 600);
    S.jt0 = (S.jt0 + 600);
    jobMsg(10, 0);
    S.rainMsgT = 0;
}

/* jobMsg, games/ledger-on-sea/game.js:672 */
static void jobMsg(int32_t m_2, int32_t pay)
{
    S.jmsg = m_2;
    S.jmsgT = 110;
    S.pay = pay;
}

/* hmWatch, games/ledger-on-sea/game.js:841 */
static void hmWatch(void)
{
    if (S.hm < 0) {
        return;
    }
    struct gag_cars *c = (&cars[S.hm]);
    struct gag_cars *pc = (&cars[S.car]);
    if (!(c->on) || (c->hm == 0)) {
        S.hmF = 151;
    }
    int32_t dx = (c->x - pc->x);
    int32_t dy = (c->y - pc->y);
    int32_t d = fx_dist(dx, dy);
    S.hmD = (d >> 12);
    int32_t out = ((c->dmg >= 100) || (S.hmD > 18));
    if (S.hmF <= 150) {
        S.hmF = (out ? (S.hmF + 1) : 0);
    }
    if (out) {
        S.hmC = 0;
    } else if (d < 2600) {
        S.hmC++;
    } else if (S.hmC > 0) {
        S.hmC = (S.hmC - 2);
    }
    if (S.hmC < 0) {
        S.hmC = 0;
    }
    if (S.h2 >= 0) {
        struct gag_cars *e = (&cars[S.h2]);
        if (!(e->on)) {
            S.h2 = (-1);
        } else if (((e->dmg < 100) && (S.hmS == 0)) && (fx_dist((e->x - pc->x), (e->y - pc->y)) < 2600)) {
            S.hmC++;
        }
    }
    if (S.hmG > 0) {
        S.hmG--;
    }
    if (S.hmS > 0) {
        S.hmS--;
        S.hmC = (S.hmC - 3);
        if (S.hmC < 0) {
            S.hmC = 0;
        }
    } else if (S.hmK > 0) {
        S.hmK--;
    } else if (((((((jc->held & BTN_BIT(BTN_C)) != 0) && (pc->slide > 40)) && (mphOf(pc->speed) > 20)) && (S.hmD >= 2)) && (S.hmD <= 10)) && !out) {
        S.hmS = 80;
        S.hmK = 300;
        jobMsg(8, 0);
        snd_note(3, 300, 10, 40, 1);
    }
    if (S.hmC > (150 - ((S.hmB == 1) ? 40 : ((int64_t)(hmEdge()) * 2)))) {
        S.streak = 0;
        jobMsg(6, 0);
        snd_note(3, 120, 14, 40, 1);
        nextJob();
        return;
    }
    if (S.hmF > 150) {
        if ((S.hmG > 0) && (S.hmY == 0)) {
            S.hmY = 1;
            S.cash = (S.cash + 100);
            jobMsg(9, 100);
            snd_note(1, 784, 6, 50, 0);
            snd_note(2, 1175, 14, 50, 0);
        } else {
            S.cash = (S.cash + 60);
            jobMsg(7, 60);
            snd_note(1, 659, 6, 50, 0);
            snd_note(2, 988, 12, 50, 0);
        }
        if ((c->dmg < 100) && (c->hm != 0)) {
            c->on = 0;
        }
        dropH2();
        S.hm = (-1);
        S.hmC = 0;
        S.hmF = 0;
        return;
    }
    if ((S.hmD < 20) && (S.hmS == 0)) {
        int32_t per = ((S.hmD < 8) ? 8 : 16);
        if ((S.tick & (per - 1)) == 0) {
            snd_note(2, JSC_I32(((420 + ((int64_t)((20 - S.hmD)) * 18)) + (((S.tick & per) == 0) ? 0 : 220))), per, JSC_I32((14 + ((int64_t)((20 - S.hmD)) * 2))), 0);
        }
    }
}

/* spawnHm, games/ledger-on-sea/game.js:769 */
static void spawnHm(void)
{
    int32_t free_ = (-1);
    int32_t far = (-1);
    int32_t fxt = (focusX() >> 12);
    int32_t fyt = (focusY() >> 12);
    for (int32_t k = 0; k < 11; k++) {
        if (k == S.car) {
            continue;
        }
        if (!(cars[k].on)) {
            free_ = k;
            break;
        }
        int32_t d = (fx_abs(((cars[k].x >> 12) - fxt)) + fx_abs(((cars[k].y >> 12) - fyt)));
        if (d > far) {
            far = d;
            free_ = k;
        }
    }
    if ((free_ < 0) || (S.trailN < 32)) {
        return;
    }
    S.hmI = (S.trailN - 31);
    while (S.hmI < (S.trailN - 2)) {
        int32_t l = laneAt((trailX[(S.hmI & 31)] >> 12), (trailY[(S.hmI & 31)] >> 12));
        if ((l >= 1) && (l <= 5)) {
            break;
        }
        S.hmI++;
    }
    if (S.hmI >= (S.trailN - 2)) {
        return;
    }
    int32_t tx = (trailX[(S.hmI & 31)] >> 12);
    int32_t ty = (trailY[(S.hmI & 31)] >> 12);
    placeCar(free_, tx, ty, 0);
    struct gag_cars *c = (&cars[free_]);
    c->x = trailX[(S.hmI & 31)];
    c->y = trailY[(S.hmI & 31)];
    S.hmN++;
    S.hmB = (((S.yr >= 2) && ((S.yr >= 3) || ((S.hmN & 1) == 0))) ? 1 : 0);
    c->veh = ((S.hmB == 1) ? 5 : 1);
    c->paint = 1;
    c->keep = 1;
    c->hm = 1;
    int32_t nx = (trailX[((S.hmI + 1) & 31)] - c->x);
    int32_t ny = (trailY[((S.hmI + 1) & 31)] - c->y);
    if (fx_abs(nx) >= fx_abs(ny)) {
        c->h = ((nx < 0) ? 32768 : 0);
    } else {
        c->h = ((ny < 0) ? 49152 : 16384);
    }
    S.hm = free_;
    S.hmC = 0;
    S.hmF = 0;
    S.hmG = 0;
    S.h2 = (-1);
    if ((S.yr >= 4) && ((S.hmI + 3) < (S.trailN - 2))) {
        int32_t f2 = (-1);
        for (int32_t k = 0; k < 11; k++) {
            if (((k != S.car) && (k != free_)) && !(cars[k].on)) {
                f2 = k;
                break;
            }
        }
        if (f2 >= 0) {
            placeCar(f2, (trailX[((S.hmI + 3) & 31)] >> 12), (trailY[((S.hmI + 3) & 31)] >> 12), 0);
            struct gag_cars *d = (&cars[f2]);
            d->x = trailX[((S.hmI + 3) & 31)];
            d->y = trailY[((S.hmI + 3) & 31)];
            d->h = c->h;
            d->veh = ((S.hmB == 1) ? 1 : 5);
            d->paint = 1;
            d->keep = 1;
            d->hm = 2;
            S.h2 = f2;
        }
    }
}

/* inPath, games/ledger-on-sea/game.js:222 */
static int32_t inPath(int32_t x_10, int32_t y_11, int32_t h_4, int32_t px_3, int32_t py, int32_t far_2, int32_t wide)
{
    int32_t dx = (px_3 - x_10);
    int32_t dy = (py - y_11);
    if ((((dx > 12000) || (dx < (-12000))) || (dy > 12000)) || (dy < (-12000))) {
        return 0;
    }
    int32_t co = cosA(h_4);
    int32_t s = sinA(h_4);
    int32_t a = (JSC_I32((((int64_t)dx * co) + ((int64_t)dy * s))) >> 14);
    int32_t l = (JSC_I32((((int64_t)dy * co) - ((int64_t)dx * s))) >> 14);
    return ((((a > 0) && (a < far_2)) && (l > (-wide))) && (l < wide));
}

/* bar, games/ledger-on-sea/game.js:1260 */
static void bar(int32_t x_11, int32_t w_2, int32_t ya, int32_t yb, int32_t zf_6)
{
    int32_t xl = (x_11 - (w_2 >> 1));
    int32_t a = ((ya < 0) ? 0 : ya);
    int32_t b = ((yb > 240) ? 240 : yb);
    if (b <= a) {
        return;
    }
    for (int32_t k = ((w_2 >= 2) ? (-1) : 0); k <= ((w_2 >= 2) ? w_2 : (w_2 - 1)); k++) {
        int32_t X = (xl + k);
        if (((X < 0) || (X >= 320)) || (zf_6 > zcol[X])) {
            continue;
        }
        int32_t col = (((k < 0) || (k >= w_2)) ? 1 : ((w_2 == 1) ? 82 : ((((int64_t)k * 3) < w_2) ? 83 : ((((int64_t)k * 3) >= ((int64_t)w_2 * 2)) ? 81 : 82))));
        cSprite += (b - a);
        for (int32_t Y = a, o = JSC_N((((int64_t)a * 320) + X), 1268); Y < b; Y++, o += 320) {
            F[o] = (uint8_t)(col);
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
    COVER_FOLD[120] = (uint8_t)(121);
    COVER_FOLD[123] = (uint8_t)(122);
    COVER_FOLD[145] = (uint8_t)(144);
    COVER_FOLD[76] = (uint8_t)(77);
    COVER_FOLD[79] = (uint8_t)(78);
    for (int32_t i = 0; i < 4; i++) {
        COVER_FOLD[(172 + i)] = (uint8_t)(144);
    }
    COVER_FOLD[148] = (uint8_t)(149);
    COVER_FOLD[152] = (uint8_t)(150);
    CV_SKY_len = 0;
    CV_SKY[0] = coverColour(19);
    CV_SKY_len = 1;
    CV_SKY[1] = coverColour(25);
    CV_SKY_len = 2;
    CV_SKY[2] = coverColour(30);
    CV_SKY_len = 3;
    CV_ROAD = coverColour(33);
    CV_LINE = coverColour(35);
    CV_PAVE = coverColour(39);
    CV_BRICK = coverColour(58);
    CV_STONE = coverColour(70);
    CV_YEL = coverColour(62);
    CV_WIN = coverColour(85);
    CV_LIT = coverColour(86);
    CV_ENV = coverColour(13);
    CV_INK = coverColour(1);
    CV_SEA = coverColour(49);
    CV_CAR = *coverSprite((&LEDGER_ON_SEA_ASSETS.vehicles[0].sprites[58]));
}

static void jsc_init(con_t *c)
{
    jc = c;
    jsc_module_init();
    loadPalette(LEDGER_ON_SEA_ASSETS.palette);
    S = (struct gag_S){ .mode = 0, .tick = 0, .t = 0, .paused = 0, .over = 0, .car = 0, .msg = 0, .msgT = 0, .near = (-1), .dives = 0, .taken = 0, .wrecks = 0, .cash = 0, .jx = 0, .jy = 0, .jt = 0, .jt0 = 0, .jn = 0, .jd = 0, .jdmg = 0, .ji = 0, .di = 0, .seq = 0, .jph = 0, .jk = 0, .pat = 0, .fast = 0, .best = 0, .bestStreak = 0, .streak = 0, .done = 0, .jmsg = 0, .jmsgT = 0, .pay = 0, .shake = 0, .shave = 0, .hm = (-1), .hmI = 0, .trailN = 0, .hmC = 0, .hmF = 0, .hmD = 0, .hmS = 0, .hmK = 0, .wet = 0, .rainT = 0, .rainIn = 0, .rainMsgT = 0, .hmG = 0, .hmY = 0, .yc = 0, .yd = 0, .end = 0, .mile = 0, .mileT = 0, .flX = 0, .flY = 0, .yr = 1, .hmB = 0, .hmN = 0, .yrT = 0, .h2 = (-1) };
    me = (struct gag_me){ .x = 0, .y = 0, .h = 0, .step = 0, .moving = 0 };
    cam = (struct gag_cam){ .x = 0, .y = 0, .yaw = 0, .h = 150 };
    memset(trailX, 0, sizeof trailX);
    memset(trailY, 0, sizeof trailY);
    cars_len = 0;
    for (int32_t i = 0; i < 11; i++) {
        (JSC_PUSH_CHECK(cars_len, 11, "cars (room 11; set capacity in tools/jsc/carts/ledger-on-sea.json)", 345), cars[cars_len] = (struct gag_cars){ .on = 0, .x = 0, .y = 0, .vx = 0, .vy = 0, .h = 0, .speed = 0, .slide = 0, .veh = 0, .paint = 0, .ai = 0, .dir = 0, .want = 0, .inJ = 0, .dmg = 0, .shunt = 0, .wait = 0, .lost = 0, .keep = 0, .hm = 0 }, cars_len++);
    }
    peds_len = 0;
    for (int32_t i = 0; i < 14; i++) {
        (JSC_PUSH_CHECK(peds_len, 14, "peds (room 14; set capacity in tools/jsc/carts/ledger-on-sea.json)", 347), peds[peds_len] = (struct gag_peds){ .on = 0, .x = 0, .y = 0, .h = 0, .tx = 0, .ty = 0, .dir = 1, .st = 0, .t = 0, .coat = 0, .ph = 0, .vx = 0, .vy = 0 }, peds_len++);
    }
    puffs_len = 0;
    for (int32_t i = 0; i < 12; i++) {
        (JSC_PUSH_CHECK(puffs_len, 12, "puffs (room 12; set capacity in tools/jsc/carts/ledger-on-sea.json)", 349), puffs[puffs_len] = (struct gag_puffs){ .on = 0, .x = 0, .y = 0, .z = 0, .t = 0, .dark = 0 }, puffs_len++);
    }
    weightSum = 0;
    for (int32_t i = 0; i < 6; i++) {
        weightSum += LEDGER_ON_SEA_ASSETS.vehicles[i].weight;
    }
    memset(REMAP, 0, sizeof REMAP);
    for (int32_t p = 0; p < 6; p++) {
        for (int32_t i = 0; i < 256; i++) {
            REMAP[JSC_N((((int64_t)p * 256) + i), 354)] = (uint8_t)(JSC_I32((((i >= 120) && (i < 124)) ? (i + ((int64_t)p * 4)) : i)));
        }
    }
    SAVE = jsc_save_read(jc);
    if (SAVE[0] != 76) {
        SAVE[0] = (uint8_t)(76);
        for (int32_t i = 1; i < 8; i++) {
            SAVE[i] = (uint8_t)(0);
        }
    }
    frame = jc->fb;
    F = frame;
    memset(zcol, 0, sizeof zcol);
    memset(colK, 0, sizeof colK);
    memset(rowD, 0, sizeof rowD);
    memset(rowS, 0, sizeof rowS);
    memset(rowLv, 0, sizeof rowLv);
    memset(skyRow, 0, sizeof skyRow);
    if (!seen) seen = (uint16_t *)jsc_alloc_zero(32768);
    memset(seen, 0, 32768);
    frameId = 0;
    cxq = 0;
    cyq = 0;
    fxq = 0;
    fyq = 0;
    rxq = 0;
    ryq = 0;
    cWall = 0;
    cFloor = 0;
    cSteps = 0;
    cSprite = 0;
    cFlood = 0;
    cFloodRows = 0;
    hmSx = (-1);
    hmSy = 0;
    hmSp = 0;
    memset(SP_X, 0, sizeof SP_X);
    memset(SP_Y, 0, sizeof SP_Y);
    memset(SP_Z, 0, sizeof SP_Z);
    memset(SP_K, 0, sizeof SP_K);
    memset(SP_O, 0, sizeof SP_O);
    memset(PROP_OFF, 0, sizeof PROP_OFF);
    memset(PROP_FAR, 0, sizeof PROP_FAR);
    for (int32_t k = 0; k < 16; k++) {
        PROP_OFF[k] = JSC_I32(((int64_t)(LEDGER_ON_SEA_ASSETS.props[k].off) * 512));
        PROP_FAR[k] = ((LEDGER_ON_SEA_ASSETS.props[k].far > 0) ? fx_div(160, LEDGER_ON_SEA_ASSETS.props[k].far) : 18432);
        if (PROP_FAR[k] > 18432) {
            PROP_FAR[k] = 18432;
        }
    }
    nSp = 0;
    for (int32_t i = 0; i < 320; i++) {
        colK[i] = fx_div(JSC_I32(((((int64_t)i * 2) + 1) - 320)), 320);
    }
    for (int32_t y = 0; y < 240; y++) {
        int32_t b = (JSC_I32(((int64_t)y * 5191)) >> 15);
        skyRow[y] = (uint8_t)((16 + ((b > 15) ? 15 : b)));
    }
    setCamHeight(150);
    startTown();
    if (con_dev()) {
        if (jsc_streq(con_arg("start"), "drive")) {
            startDrive();
            struct gag_cars *c = (&cars[0]);
            int32_t ax = argInt("x");
            int32_t ay = argInt("y");
            int32_t ah = argInt("h");
            if ((ax >= 0) && (ay >= 0)) {
                c->x = (JSC_SHL(ax, 12) + 2048);
                c->y = (JSC_SHL(ay, 12) + 2048);
            }
            if (ah >= 0) {
                c->h = (ah & 65535);
            }
            cam.yaw = c->h;
            camPlace();
            if (jsc_streq(con_arg("foot"), "1")) {
                getOut();
                cam.yaw = me.h;
                camPlace();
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
    memcpy(out, d, 20 * sizeof(int32_t));
    return 20;
}

int ledger_on_sea_stats(const char *const **names, int32_t *out)
{
    static const char *const N[42] = { "mode", "x", "y", "onFoot", "dives", "taken", "wrecks", "cash", "jobs", "phase", "kind", "tx", "ty", "streak", "hm", "hmD", "hmC", "hmS", "wet", "rainT", "day", "yr", "yrT", "hmB", "debt", "bestYr", "bestDays", "flX", "flY", "end", "mile", "hmG", "hmY", "jt", "wallPx", "steps", "floor", "spritePx", "floodPx", "floodRows", "sprites", "ticks" };
    out[0] = S.mode;
    out[1] = (focusX() >> 12);
    out[2] = (focusY() >> 12);
    out[3] = ((S.car < 0) ? 1 : 0);
    out[4] = S.dives;
    out[5] = S.taken;
    out[6] = S.wrecks;
    out[7] = S.cash;
    out[8] = S.done;
    out[9] = S.jph;
    out[10] = S.jk;
    out[11] = S.jx;
    out[12] = S.jy;
    out[13] = S.streak;
    out[14] = S.hm;
    out[15] = S.hmD;
    out[16] = S.hmC;
    out[17] = S.hmS;
    out[18] = S.wet;
    out[19] = S.rainT;
    out[20] = S.yd;
    out[21] = S.yr;
    out[22] = S.yrT;
    out[23] = S.hmB;
    out[24] = debtNow();
    out[25] = SAVE[4];
    out[26] = bestDays();
    out[27] = S.flX;
    out[28] = S.flY;
    out[29] = S.end;
    out[30] = S.mile;
    out[31] = S.hmG;
    out[32] = S.hmY;
    out[33] = S.jt;
    out[34] = cWall;
    out[35] = cSteps;
    out[36] = cFloor;
    out[37] = cSprite;
    out[38] = cFlood;
    out[39] = cFloodRows;
    out[40] = nSp;
    out[41] = S.tick;
    *names = N;
    return 42;
}

const cart_t LEDGER_ON_SEA_CART = {
    .id = "ledger-on-sea",
    .title = "LEDGER-ON-SEA",
    .tagline = "NOTHING TO DECLARE",
    .blurb = "LEDGER-ON-SEA THINKS IT IS A TAX HAVEN. YOU ARE A STRUCK-OFF ACCOUNTANT WITH A HATCHBACK AND CLIENTS WHO PAY IN CASH. DRIVE THE OLD QUAY, MIND THE BROWN ENVELOPES.",
    .init = jsc_init,
    .update = jsc_update,
    .draw = jsc_draw,
    .cover = jsc_cover,
    .digest = jsc_digest,
};
