/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/mileage/game.js.
   Change the JavaScript and run: npm run jsc -- mileage; then the host replay. */
#include <stdint.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "jsc_rt.h"
#include "assets.h"
#include "mileage.h"

#if defined(__GNUC__)
#pragma GCC diagnostic ignored "-Wunused-variable"
#pragma GCC diagnostic ignored "-Wunused-function"
#pragma GCC diagnostic ignored "-Wunused-parameter"
#pragma GCC diagnostic ignored "-Wunused-but-set-variable"
#pragma GCC diagnostic ignored "-Wunused-const-variable"
#endif

static con_t *jc;                     /* the console, set on every entry from the shell */
static int32_t jcx, jcy, jcw, jch;     /* the menu card, while the cover draws */

struct mag_S;
struct mag_TR;
struct mag_cam;
struct mag_PARTS;
struct mag_FAIR;
struct mag_race;
struct mag_CTL;
struct mag_stats_ret;
struct mag_loadTrack_ret;
struct mag_makeCar_ret;
struct mag_aiFor_ret;
struct mag_pickups;
struct mag_computation_ret;
struct mag_EVENT_ROWS;
struct mag_bestClaim_ret;
struct mag_S {
    int32_t tick;
    int32_t mode;
    int32_t presses;
    int32_t paused;
    int32_t line;
    jsc_str_t banText;
    int32_t banT;
    int32_t idle;
    int32_t demo;
    int32_t over;
    int32_t seed;
    int32_t pence;
    int32_t modeRow;
    int32_t veh;
    int32_t track;
    int32_t gp;
    int32_t events;
    int32_t event;
    int32_t gpTicks;
    int32_t assess;
    int32_t rival;
    int32_t lights;
    int32_t miles;
    int32_t penalty;
    int32_t gantry;
    int32_t zone;
    int32_t stampT;
    int32_t demoBack;
    int32_t lastLap;
    int32_t lapShowT;
    int32_t lapBest;
    int32_t raceBest;
    int32_t posShown;
    int32_t posCand;
    int32_t posHold;
    int32_t posT;
    int32_t posUp;
    int32_t ovShown;
    int32_t ovCand;
    int32_t ovHold;
    int32_t skStart;
    int32_t skDrift;
    int32_t skClean;
    int32_t flashT;
    int32_t assessEnd;
    int32_t auto_;
    int32_t profile;
};
struct mag_loadTrack_ret {
    jsc_str_t key;
    jsc_str_t name;
    jsc_str_t date;
    jsc_str_t event;
    jsc_str_t surface;
    int32_t laps;
    const uint8_t *map;
    int32_t map_len;
    const uint8_t *attr;
    int32_t attr_len;
    const int32_t *path;
    int32_t path_len;
    const uint8_t *head;
    int32_t head_len;
    const int32_t *len;
    int32_t len_len;
    const int32_t *recip;
    int32_t recip_len;
    int32_t segs;
    int32_t pathLen;
    int16_t *checkOf;
    int32_t checkOf_len;
    const int32_t *checkProg;
    int32_t checkProg_len;
    int32_t checkCount;
    const int32_t *spawn;
    int32_t spawn_len;
    const struct ma_tracks_props *props;
    int32_t props_len;
    const uint16_t *spawnTiles;
    int32_t spawnTiles_len;
};
struct mag_TR {
    struct mag_loadTrack_ret *t;
};
struct mag_cam {
    int32_t x;
    int32_t y;
};
struct mag_PARTS {
    int32_t kind;
    int32_t x;
    int32_t y;
    int32_t vx;
    int32_t vy;
    int32_t t;
};
struct mag_FAIR {
    int32_t edgeTicks;
    int32_t unfairRespawns;
    int32_t trailTicks;
    int32_t respawns;
    int32_t carries;
    int32_t deniedCarried;
    int32_t deniedShort;
    int32_t deniedYou;
    int32_t carry1;
    int32_t carry2;
    int32_t carryMore;
    int32_t partialLaps;
    int32_t pickTaken;
    int32_t pickYou;
    int32_t pickUsed;
    int32_t rule2;
    int32_t stalls;
    int32_t leadChanges;
    int32_t leadBlips;
    int32_t leadFar;
    int32_t leadFarRuled;
    int32_t leadFarBack;
    int32_t leadFarJump;
    int32_t lastLead;
    int32_t prevLead;
    int32_t leadTick;
    int32_t lastLeadProg;
};
struct mag_race {
    int32_t state;
    int32_t count;
    int32_t tick;
    int32_t order[16];
    int32_t order_len;
    int32_t done;
    int32_t hold;
    int32_t limit;
    int32_t closeT;
    int32_t closeNow;
    int32_t gasAt;
};
struct mag_CTL {
    int32_t steer;
    int32_t throttle;
    int32_t brake;
};
struct mag_stats_ret {
    int32_t edgeTicks;
    int32_t unfairRespawns;
    int32_t trailTicks;
    int32_t respawns;
    int32_t carries;
    int32_t deniedCarried;
    int32_t deniedShort;
    int32_t deniedYou;
    int32_t banked;
    int32_t zeroLaps;
    jsc_str_t lapsEach;
    int32_t place;
    int32_t carry1;
    int32_t carry2;
    int32_t carryMore;
    int32_t partialLaps;
    int32_t pickTaken;
    int32_t pickYou;
    int32_t pickUsed;
    int32_t leadChanges;
    int32_t leadBlips;
    int32_t leadFar;
    int32_t leadFarRuled;
    int32_t leadFarBack;
    int32_t leadFarJump;
    int32_t stuck;
    int32_t stalls;
    int32_t maxStalls;
    int32_t rule2;
    int32_t maxStill;
    int32_t finished;
    int32_t crossed;
    int32_t cars;
    int32_t laps;
    int32_t gpDone;
    int32_t gpTicks;
    int32_t money;
    int32_t placing;
    int32_t rank;
    int32_t lights;
    int32_t assess;
    int32_t assessDone;
    int32_t raceTick;
    int32_t assessEnd;
};
struct mag_aiFor_ret {
    const struct ma_items *k;
    int32_t kind;
    int32_t misT;
    int32_t misDir;
    int32_t avoidT;
    int32_t avoidDir;
    int32_t shuntT;
    int32_t aheadPrev;
    int32_t stillT;
    int32_t lastProg;
    int32_t backT;
    int32_t backDir;
    int32_t pickT;
};
struct mag_makeCar_ret {
    int32_t veh;
    int32_t perf;
    int32_t x;
    int32_t y;
    int32_t vx;
    int32_t vy;
    int32_t h;
    int32_t z;
    int32_t vz;
    int32_t mass;
    int32_t slickT;
    int32_t boostT;
    int32_t shield;
    int32_t driftT;
    int32_t draftT;
    int32_t lap;
    int32_t cp;
    int32_t cpRun;
    int32_t seg;
    int32_t prog;
    int32_t miles;
    int32_t state;
    int32_t stateT;
    int32_t offT;
    int32_t lastCell;
    int32_t band;
    int32_t held;
    int32_t place;
    struct mag_aiFor_ret *ai;
    int32_t corner;
    int32_t lat;
    int32_t fwd;
    int32_t slowT;
    int32_t spinT;
    int32_t hazT;
    int32_t safeT;
    int32_t markT;
    int32_t pickCool;
    int32_t propMask;
    int32_t lastWithin;
    int32_t back;
    int32_t ahead;
    int32_t moved;
    int32_t carriedLen;
    int32_t far;
    int32_t whole;
    int32_t lastProg;
    int32_t prevProg;
    int32_t lapStart;
    int32_t still;
    int32_t stillMax;
    int32_t stuck;
    int32_t winT;
    int32_t winProg;
    int32_t bestProg;
    int32_t stallT;
    int32_t ported;
    int32_t winPorted;
    int32_t carried;
};
struct mag_pickups {
    int32_t cell;
    int32_t x;
    int32_t y;
    int32_t kind;
    int32_t backT;
};
struct mag_computation_ret {
    int32_t gross;
    int32_t bik;
    int32_t ded;
    int32_t net;
    int32_t place;
    int32_t rank;
    const struct ma_vehicles *V;
};
struct mag_EVENT_ROWS {
    int32_t track;
    int32_t place;
    int32_t pts;
    int32_t claim;
};
struct mag_bestClaim_ret {
    int32_t net;
    int32_t veh;
    int32_t rank;
};

static int32_t jsc_index_mag_makeCar_ret(const struct mag_makeCar_ret *a, int32_t n, const struct mag_makeCar_ret *v) { for (int32_t i = 0; i < n; i++) if (&a[i] == v) return i; return -1; }
static const char * const ma_K_MANUAL_HEADS_a0[7] = {
    "MILEAGE ALLOWANCE",
    "CONTROLS",
    "THE CLAIM",
    "THE PICKUPS",
    "FALLING OFF",
    "THE RIVALS",
    "THE ASSESSMENT"
};

const struct ma_K_MANUAL_HEADS_t ma_K_MANUAL_HEADS = { .items = ma_K_MANUAL_HEADS_a0, .items_len = 7 };

static const char * const ma_K_MANUAL_a0[53] = {
    "MILEAGE ALLOWANCE",
    "THE CAMERA FOLLOWS THE LEADER. IF YOU ARE NOT ON",
    "THE SCREEN, YOU ARE NOT IN THE RACE.",
    "CONTROLS",
    "LEFT RIGHT   STEER. TURNS TIGHTEN WITH SPEED.",
    "UP OR A      ACCELERATE. PRESS IT IN THE LAST SECOND",
    "             BEFORE GO FOR A GOOD START. SIT IN A",
    "             CAR'S WAKE TO BE PULLED ALONG.",
    "DOWN OR B    BRAKE, THEN REVERSE. HOLD IT INTO A",
    "             TURN FOR THE HANDBRAKE. SPARKS MEAN A",
    "             TURBO WHEN YOU LET GO.",
    "C            USE THE PICKUP YOU ARE HOLDING.",
    "SELECT       SHOW OR HIDE THE RACING LINE.",
    "THE CLAIM",
    "EVERY LAP IS 600 BUSINESS MILES. A CAR CLAIMS THE",
    "FIRST 10,000 MILES AT 45P AND THE REST AT 25P, SO",
    "THE FIRST EVENTS OF THE YEAR ARE WORTH THE MOST.",
    "THE MOPED AND THE BICYCLE CLAIM 24P AND 20P FLAT",
    "WITH NO STEP. THEY WIN RACES AND LOSE MONEY.",
    "BENEFIT IN KIND IS CHARGED ON YOUR VEHICLE AT THE",
    "END OF THE GRAND PRIX. THE FAST CAR IS THE",
    "EXPENSIVE ONE. A SPEED CAMERA COSTS 10000P, WHICH",
    "IS A THIRD OF A LAP. ITS LENS BLINKS RED WHILE YOU",
    "ARE OVER ITS LIMIT. LIFT OFF OR PAY.",
    "THE PICKUPS",
    "SIX ON EVERY TRACK, BACK FIVE SECONDS AFTER THEY",
    "ARE TAKEN. HOLD ONE AT A TIME. C USES IT.",
    "FUEL CARD, VAT RECEIPT   A BURST OF SPEED.",
    "TAX DISC                 IGNORES ONE HAZARD.",
    "MILEAGE LOG              300 MILES ON THE SPOT.",
    "BROWN ENVELOPE           OPEN IT AND SEE. A LAP OF",
    "                         MILES, A 4000P PENALTY, A",
    "                         SLOW FIELD, A SLOW YOU, A",
    "                         BOOST OR A DISC.",
    "THE RIVALS PICK UP AND USE THEIRS TOO.",
    "FALLING OFF",
    "OFF THE EDGE AND YOU RESTART AT THE LAST",
    "CHECKPOINT. OFF THE SCREEN AND YOU ARE PUT DOWN",
    "BEHIND THE LEADER, AND THE STRETCH YOU SKIPPED",
    "COMES OFF THAT LAP'S MILES. YOU KEEP EVERY LAP",
    "AND MILE ALREADY BANKED. NOBODY CRASHES. THIS IS",
    "PAPERWORK.",
    "THE RIVALS",
    "AUDITOR              BEST LINE, NO MISTAKES.",
    "FIELD OFFICER        SLOW AND IMMOVABLE.",
    "INFORMATION NOTICE   FASTEST, LEAST CONTROLLED.",
    "COMPLIANCE OFFICER   AIMS AT YOU.",
    "THE ASSESSMENT",
    "ONE RIVAL, ONE TRACK, NO LAPS. EIGHT LIGHTS START",
    "LEVEL. PUT THE RIVAL OFF THE SCREEN AND A LIGHT",
    "GOES YOUR WAY. GO OFF IT AND ONE GOES THEIRS.",
    "THE RIVAL DRIVES A CAR AS GOOD AS YOURS. BEAT IT",
    "IN A GRAND PRIX EVENT TO OPEN THE GRUDGE MATCH."
};

const struct ma_K_MANUAL_t ma_K_MANUAL = { .items = ma_K_MANUAL_a0, .items_len = 53 };

static const char * const ma_K_PU_LETTER_a0[6] = {
    " ",
    "F",
    "M",
    "T",
    "V",
    "E"
};

const struct ma_K_PU_LETTER_t ma_K_PU_LETTER = { .items = ma_K_PU_LETTER_a0, .items_len = 6 };

static const char * const ma_K_PU_NAME_a0[6] = {
    "",
    "FUEL CARD",
    "MILEAGE LOG",
    "TAX DISC",
    "VAT RECEIPT",
    "BROWN ENVELOPE"
};

const struct ma_K_PU_NAME_t ma_K_PU_NAME = { .items = ma_K_PU_NAME_a0, .items_len = 6 };

static const int32_t ma_K_POINTS_d0[4] = {
    4,3,2,1,
};

const struct ma_K_POINTS_t ma_K_POINTS = { .items = ma_K_POINTS_d0, .items_len = 4 };

static const char * const ma_K_RANKS_a0[4] = {
    "CLEAN CLAIM",
    "ACCEPTED AS FILED",
    "ENQUIRY OPENED",
    "DISCOVERY ASSESSMENT"
};

const struct ma_K_RANKS_t ma_K_RANKS = { .items = ma_K_RANKS_a0, .items_len = 4 };

static const char * const ma_K_MODE_ROWS_a0[3] = {
    "GRAND PRIX",
    "SINGLE RACE",
    "ASSESSMENT"
};

const struct ma_K_MODE_ROWS_t ma_K_MODE_ROWS = { .items = ma_K_MODE_ROWS_a0, .items_len = 3 };

static const int32_t ma_K_RIVAL_ORDER_d0[4] = {
    1,4,7,5,
};

const struct ma_K_RIVAL_ORDER_t ma_K_RIVAL_ORDER = { .items = ma_K_RIVAL_ORDER_d0, .items_len = 4 };

static const int32_t ma_K_SFX_d1[6] = {
    0,1,220,8,120,1,
};
static const int32_t * const ma_K_SFX_a0[1] = {
    ma_K_SFX_d1
};
static const int32_t ma_K_SFX_d3[6] = {
    0,1,440,14,150,1,
};
static const int32_t * const ma_K_SFX_a2[1] = {
    ma_K_SFX_d3
};
static const int32_t ma_K_SFX_d5[6] = {
    0,2,523,8,130,1,
};
static const int32_t ma_K_SFX_d6[6] = {
    6,2,698,10,130,1,
};
static const int32_t * const ma_K_SFX_a4[2] = {
    ma_K_SFX_d5,
    ma_K_SFX_d6
};
static const int32_t ma_K_SFX_d8[6] = {
    0,2,523,6,130,1,
};
static const int32_t ma_K_SFX_d9[6] = {
    5,2,587,6,130,1,
};
static const int32_t ma_K_SFX_d10[6] = {
    5,2,659,6,130,1,
};
static const int32_t ma_K_SFX_d11[6] = {
    5,2,784,12,140,1,
};
static const int32_t * const ma_K_SFX_a7[4] = {
    ma_K_SFX_d8,
    ma_K_SFX_d9,
    ma_K_SFX_d10,
    ma_K_SFX_d11
};
static const int32_t ma_K_SFX_d13[6] = {
    0,2,784,6,110,1,
};
static const int32_t * const ma_K_SFX_a12[1] = {
    ma_K_SFX_d13
};
static const int32_t ma_K_SFX_d15[6] = {
    0,1,880,4,120,1,
};
static const int32_t ma_K_SFX_d16[6] = {
    4,1,1174,4,120,1,
};
static const int32_t ma_K_SFX_d17[6] = {
    4,1,1568,6,130,1,
};
static const int32_t * const ma_K_SFX_a14[3] = {
    ma_K_SFX_d15,
    ma_K_SFX_d16,
    ma_K_SFX_d17
};
static const int32_t ma_K_SFX_d19[6] = {
    0,0,330,4,120,0,
};
static const int32_t ma_K_SFX_d20[6] = {
    0,1,494,4,100,0,
};
static const int32_t ma_K_SFX_d21[6] = {
    4,0,392,4,120,0,
};
static const int32_t ma_K_SFX_d22[6] = {
    0,1,587,4,100,0,
};
static const int32_t ma_K_SFX_d23[6] = {
    4,0,466,4,120,0,
};
static const int32_t ma_K_SFX_d24[6] = {
    0,1,698,4,100,0,
};
static const int32_t ma_K_SFX_d25[6] = {
    4,0,554,4,120,0,
};
static const int32_t ma_K_SFX_d26[6] = {
    0,1,831,4,100,0,
};
static const int32_t ma_K_SFX_d27[6] = {
    4,0,659,8,130,0,
};
static const int32_t ma_K_SFX_d28[6] = {
    0,1,988,8,110,0,
};
static const int32_t * const ma_K_SFX_a18[10] = {
    ma_K_SFX_d19,
    ma_K_SFX_d20,
    ma_K_SFX_d21,
    ma_K_SFX_d22,
    ma_K_SFX_d23,
    ma_K_SFX_d24,
    ma_K_SFX_d25,
    ma_K_SFX_d26,
    ma_K_SFX_d27,
    ma_K_SFX_d28
};
static const int32_t ma_K_SFX_d30[6] = {
    0,1,110,12,150,0,
};
static const int32_t ma_K_SFX_d31[6] = {
    12,1,104,12,150,0,
};
static const int32_t * const ma_K_SFX_a29[2] = {
    ma_K_SFX_d30,
    ma_K_SFX_d31
};
static const int32_t ma_K_SFX_d33[6] = {
    0,1,147,8,120,0,
};
static const int32_t ma_K_SFX_d34[6] = {
    8,1,139,10,120,0,
};
static const int32_t * const ma_K_SFX_a32[2] = {
    ma_K_SFX_d33,
    ma_K_SFX_d34
};
static const int32_t ma_K_SFX_d36[6] = {
    0,3,90,2,120,1,
};
static const int32_t ma_K_SFX_d37[6] = {
    0,1,196,3,140,1,
};
static const int32_t ma_K_SFX_d38[6] = {
    3,1,147,3,140,1,
};
static const int32_t * const ma_K_SFX_a35[3] = {
    ma_K_SFX_d36,
    ma_K_SFX_d37,
    ma_K_SFX_d38
};
static const int32_t ma_K_SFX_d40[6] = {
    0,3,120,4,110,1,
};
static const int32_t * const ma_K_SFX_a39[1] = {
    ma_K_SFX_d40
};
static const int32_t ma_K_SFX_d42[6] = {
    0,1,659,6,130,1,
};
static const int32_t ma_K_SFX_d43[6] = {
    8,1,622,8,130,1,
};
static const int32_t * const ma_K_SFX_a41[2] = {
    ma_K_SFX_d42,
    ma_K_SFX_d43
};
static const int32_t ma_K_SFX_d45[6] = {
    0,0,523,6,140,1,
};
static const int32_t ma_K_SFX_d46[6] = {
    6,1,659,6,140,1,
};
static const int32_t ma_K_SFX_d47[6] = {
    6,0,784,6,140,1,
};
static const int32_t ma_K_SFX_d48[6] = {
    6,1,1047,6,140,1,
};
static const int32_t ma_K_SFX_d49[6] = {
    6,2,880,8,140,1,
};
static const int32_t ma_K_SFX_d50[6] = {
    8,0,1047,20,150,1,
};
static const int32_t * const ma_K_SFX_a44[6] = {
    ma_K_SFX_d45,
    ma_K_SFX_d46,
    ma_K_SFX_d47,
    ma_K_SFX_d48,
    ma_K_SFX_d49,
    ma_K_SFX_d50
};
static const int32_t ma_K_SFX_d52[6] = {
    0,1,1047,3,110,1,
};
static const int32_t ma_K_SFX_d53[6] = {
    3,1,1319,4,110,1,
};
static const int32_t * const ma_K_SFX_a51[2] = {
    ma_K_SFX_d52,
    ma_K_SFX_d53
};
static const int32_t ma_K_SFX_d55[6] = {
    0,0,330,4,120,0,
};
static const int32_t ma_K_SFX_d56[6] = {
    0,1,659,4,110,0,
};
static const int32_t ma_K_SFX_d57[6] = {
    4,0,494,4,120,0,
};
static const int32_t ma_K_SFX_d58[6] = {
    0,1,988,6,110,0,
};
static const int32_t * const ma_K_SFX_a54[4] = {
    ma_K_SFX_d55,
    ma_K_SFX_d56,
    ma_K_SFX_d57,
    ma_K_SFX_d58
};
static const int32_t ma_K_SFX_d60[6] = {
    0,0,523,10,130,1,
};
static const int32_t ma_K_SFX_d61[6] = {
    0,0,784,10,130,1,
};
static const int32_t * const ma_K_SFX_a59[2] = {
    ma_K_SFX_d60,
    ma_K_SFX_d61
};
static const int32_t ma_K_SFX_d63[6] = {
    0,0,784,10,130,1,
};
static const int32_t ma_K_SFX_d64[6] = {
    0,0,523,10,130,1,
};
static const int32_t * const ma_K_SFX_a62[2] = {
    ma_K_SFX_d63,
    ma_K_SFX_d64
};
static const int32_t ma_K_SFX_d66[6] = {
    0,1,784,3,120,1,
};
static const int32_t ma_K_SFX_d67[6] = {
    3,1,1047,3,120,1,
};
static const int32_t ma_K_SFX_d68[6] = {
    3,1,1568,5,130,1,
};
static const int32_t * const ma_K_SFX_a65[3] = {
    ma_K_SFX_d66,
    ma_K_SFX_d67,
    ma_K_SFX_d68
};
static const int32_t ma_K_SFX_d70[6] = {
    0,1,392,4,120,0,
};
static const int32_t ma_K_SFX_d71[6] = {
    4,1,294,6,120,0,
};
static const int32_t * const ma_K_SFX_a69[2] = {
    ma_K_SFX_d70,
    ma_K_SFX_d71
};
static const int32_t ma_K_SFX_d73[6] = {
    0,0,523,6,130,1,
};
static const int32_t ma_K_SFX_d74[6] = {
    6,1,659,6,130,1,
};
static const int32_t ma_K_SFX_d75[6] = {
    6,0,784,6,130,1,
};
static const int32_t ma_K_SFX_d76[6] = {
    6,1,1047,10,140,1,
};
static const int32_t ma_K_SFX_d77[6] = {
    10,2,1319,16,140,1,
};
static const int32_t * const ma_K_SFX_a72[5] = {
    ma_K_SFX_d73,
    ma_K_SFX_d74,
    ma_K_SFX_d75,
    ma_K_SFX_d76,
    ma_K_SFX_d77
};
static const int32_t ma_K_SFX_d79[6] = {
    0,1,330,8,140,0,
};
static const int32_t ma_K_SFX_d80[6] = {
    8,1,311,8,140,0,
};
static const int32_t ma_K_SFX_d81[6] = {
    8,1,294,8,140,0,
};
static const int32_t ma_K_SFX_d82[6] = {
    8,0,220,18,150,0,
};
static const int32_t ma_K_SFX_d83[6] = {
    0,3,80,6,110,1,
};
static const int32_t * const ma_K_SFX_a78[5] = {
    ma_K_SFX_d79,
    ma_K_SFX_d80,
    ma_K_SFX_d81,
    ma_K_SFX_d82,
    ma_K_SFX_d83
};
static const int32_t ma_K_SFX_d85[6] = {
    0,1,660,3,80,1,
};
static const int32_t * const ma_K_SFX_a84[1] = {
    ma_K_SFX_d85
};
static const int32_t ma_K_SFX_d87[6] = {
    0,1,880,3,100,1,
};
static const int32_t ma_K_SFX_d88[6] = {
    4,1,1320,5,110,1,
};
static const int32_t * const ma_K_SFX_a86[2] = {
    ma_K_SFX_d87,
    ma_K_SFX_d88
};

const struct ma_root_2 ma_K_SFX = { .count = ma_K_SFX_a0, .count_len = 1, .go = ma_K_SFX_a2, .go_len = 1, .lap = ma_K_SFX_a4, .lap_len = 2, .final = ma_K_SFX_a7, .final_len = 4, .miles = ma_K_SFX_a12, .miles_len = 1, .pickup = ma_K_SFX_a14, .pickup_len = 3, .boost = ma_K_SFX_a18, .boost_len = 10, .penalty = ma_K_SFX_a29, .penalty_len = 2, .charge = ma_K_SFX_a32, .charge_len = 2, .collide = ma_K_SFX_a35, .collide_len = 3, .bump = ma_K_SFX_a39, .bump_len = 1, .rate = ma_K_SFX_a41, .rate_len = 2, .finish = ma_K_SFX_a44, .finish_len = 6, .ready = ma_K_SFX_a51, .ready_len = 2, .turbo = ma_K_SFX_a54, .turbo_len = 4, .light = ma_K_SFX_a59, .light_len = 2, .lost = ma_K_SFX_a62, .lost_len = 2, .pass = ma_K_SFX_a65, .pass_len = 3, .passed = ma_K_SFX_a69, .passed_len = 2, .refund = ma_K_SFX_a72, .refund_len = 5, .payable = ma_K_SFX_a78, .payable_len = 5, .move = ma_K_SFX_a84, .move_len = 1, .confirm = ma_K_SFX_a86, .confirm_len = 2 };

static const int32_t ma_K_MUS_BASS_d1[5] = {
    0,110,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d2[5] = {
    2,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d3[5] = {
    4,165,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d4[5] = {
    6,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d5[5] = {
    8,110,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d6[5] = {
    10,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d7[5] = {
    12,165,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d8[5] = {
    14,196,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d9[5] = {
    16,110,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d10[5] = {
    18,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d11[5] = {
    20,165,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d12[5] = {
    22,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d13[5] = {
    24,110,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d14[5] = {
    26,220,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d15[5] = {
    28,165,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d16[5] = {
    30,196,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d17[5] = {
    32,87,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d18[5] = {
    34,175,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d19[5] = {
    36,131,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d20[5] = {
    38,175,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d21[5] = {
    40,87,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d22[5] = {
    42,175,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d23[5] = {
    44,131,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d24[5] = {
    46,165,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d25[5] = {
    48,98,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d26[5] = {
    50,196,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d27[5] = {
    52,147,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d28[5] = {
    54,196,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d29[5] = {
    56,98,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d30[5] = {
    58,196,1,72,0,
};
static const int32_t ma_K_MUS_BASS_d31[5] = {
    60,147,1,84,0,
};
static const int32_t ma_K_MUS_BASS_d32[5] = {
    62,247,1,72,0,
};
static const int32_t * const ma_K_MUS_BASS_a0[64] = {
    ma_K_MUS_BASS_d1,
    0,
    ma_K_MUS_BASS_d2,
    0,
    ma_K_MUS_BASS_d3,
    0,
    ma_K_MUS_BASS_d4,
    0,
    ma_K_MUS_BASS_d5,
    0,
    ma_K_MUS_BASS_d6,
    0,
    ma_K_MUS_BASS_d7,
    0,
    ma_K_MUS_BASS_d8,
    0,
    ma_K_MUS_BASS_d9,
    0,
    ma_K_MUS_BASS_d10,
    0,
    ma_K_MUS_BASS_d11,
    0,
    ma_K_MUS_BASS_d12,
    0,
    ma_K_MUS_BASS_d13,
    0,
    ma_K_MUS_BASS_d14,
    0,
    ma_K_MUS_BASS_d15,
    0,
    ma_K_MUS_BASS_d16,
    0,
    ma_K_MUS_BASS_d17,
    0,
    ma_K_MUS_BASS_d18,
    0,
    ma_K_MUS_BASS_d19,
    0,
    ma_K_MUS_BASS_d20,
    0,
    ma_K_MUS_BASS_d21,
    0,
    ma_K_MUS_BASS_d22,
    0,
    ma_K_MUS_BASS_d23,
    0,
    ma_K_MUS_BASS_d24,
    0,
    ma_K_MUS_BASS_d25,
    0,
    ma_K_MUS_BASS_d26,
    0,
    ma_K_MUS_BASS_d27,
    0,
    ma_K_MUS_BASS_d28,
    0,
    ma_K_MUS_BASS_d29,
    0,
    ma_K_MUS_BASS_d30,
    0,
    ma_K_MUS_BASS_d31,
    0,
    ma_K_MUS_BASS_d32,
    0
};

const struct ma_K_MUS_BASS_t ma_K_MUS_BASS = { .items = ma_K_MUS_BASS_a0, .items_len = 64 };

static const int32_t ma_K_MUS_LEAD_d1[5] = {
    0,330,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d2[5] = {
    2,440,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d3[5] = {
    6,330,1,56,2,
};
static const int32_t ma_K_MUS_LEAD_d4[5] = {
    7,392,1,56,2,
};
static const int32_t ma_K_MUS_LEAD_d5[5] = {
    8,440,4,62,2,
};
static const int32_t ma_K_MUS_LEAD_d6[5] = {
    13,392,1,50,2,
};
static const int32_t ma_K_MUS_LEAD_d7[5] = {
    14,330,2,56,2,
};
static const int32_t ma_K_MUS_LEAD_d8[5] = {
    16,523,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d9[5] = {
    18,494,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d10[5] = {
    20,440,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d11[5] = {
    22,392,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d12[5] = {
    24,330,6,62,2,
};
static const int32_t ma_K_MUS_LEAD_d13[5] = {
    32,294,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d14[5] = {
    34,392,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d15[5] = {
    38,294,1,56,2,
};
static const int32_t ma_K_MUS_LEAD_d16[5] = {
    39,349,1,56,2,
};
static const int32_t ma_K_MUS_LEAD_d17[5] = {
    40,392,4,62,2,
};
static const int32_t ma_K_MUS_LEAD_d18[5] = {
    45,349,1,50,2,
};
static const int32_t ma_K_MUS_LEAD_d19[5] = {
    46,294,2,56,2,
};
static const int32_t ma_K_MUS_LEAD_d20[5] = {
    48,440,2,62,2,
};
static const int32_t ma_K_MUS_LEAD_d21[5] = {
    50,392,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d22[5] = {
    52,349,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d23[5] = {
    54,330,2,58,2,
};
static const int32_t ma_K_MUS_LEAD_d24[5] = {
    56,294,4,62,2,
};
static const int32_t ma_K_MUS_LEAD_d25[5] = {
    60,330,2,56,2,
};
static const int32_t ma_K_MUS_LEAD_d26[5] = {
    62,392,2,56,2,
};
static const int32_t * const ma_K_MUS_LEAD_a0[64] = {
    ma_K_MUS_LEAD_d1,
    0,
    ma_K_MUS_LEAD_d2,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d3,
    ma_K_MUS_LEAD_d4,
    ma_K_MUS_LEAD_d5,
    0,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d6,
    ma_K_MUS_LEAD_d7,
    0,
    ma_K_MUS_LEAD_d8,
    0,
    ma_K_MUS_LEAD_d9,
    0,
    ma_K_MUS_LEAD_d10,
    0,
    ma_K_MUS_LEAD_d11,
    0,
    ma_K_MUS_LEAD_d12,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d13,
    0,
    ma_K_MUS_LEAD_d14,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d15,
    ma_K_MUS_LEAD_d16,
    ma_K_MUS_LEAD_d17,
    0,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d18,
    ma_K_MUS_LEAD_d19,
    0,
    ma_K_MUS_LEAD_d20,
    0,
    ma_K_MUS_LEAD_d21,
    0,
    ma_K_MUS_LEAD_d22,
    0,
    ma_K_MUS_LEAD_d23,
    0,
    ma_K_MUS_LEAD_d24,
    0,
    0,
    0,
    ma_K_MUS_LEAD_d25,
    0,
    ma_K_MUS_LEAD_d26,
    0
};

const struct ma_K_MUS_LEAD_t ma_K_MUS_LEAD = { .items = ma_K_MUS_LEAD_a0, .items_len = 64 };

static const int32_t ma_K_MUS_STAB_d1[5] = {
    2,440,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d2[5] = {
    6,523,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d3[5] = {
    10,659,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d4[5] = {
    14,523,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d5[5] = {
    18,440,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d6[5] = {
    22,523,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d7[5] = {
    26,659,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d8[5] = {
    30,523,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d9[5] = {
    34,349,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d10[5] = {
    38,440,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d11[5] = {
    42,523,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d12[5] = {
    46,440,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d13[5] = {
    50,392,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d14[5] = {
    54,494,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d15[5] = {
    58,588,1,40,1,
};
static const int32_t ma_K_MUS_STAB_d16[5] = {
    62,494,1,40,1,
};
static const int32_t * const ma_K_MUS_STAB_a0[64] = {
    0,
    0,
    ma_K_MUS_STAB_d1,
    0,
    0,
    0,
    ma_K_MUS_STAB_d2,
    0,
    0,
    0,
    ma_K_MUS_STAB_d3,
    0,
    0,
    0,
    ma_K_MUS_STAB_d4,
    0,
    0,
    0,
    ma_K_MUS_STAB_d5,
    0,
    0,
    0,
    ma_K_MUS_STAB_d6,
    0,
    0,
    0,
    ma_K_MUS_STAB_d7,
    0,
    0,
    0,
    ma_K_MUS_STAB_d8,
    0,
    0,
    0,
    ma_K_MUS_STAB_d9,
    0,
    0,
    0,
    ma_K_MUS_STAB_d10,
    0,
    0,
    0,
    ma_K_MUS_STAB_d11,
    0,
    0,
    0,
    ma_K_MUS_STAB_d12,
    0,
    0,
    0,
    ma_K_MUS_STAB_d13,
    0,
    0,
    0,
    ma_K_MUS_STAB_d14,
    0,
    0,
    0,
    ma_K_MUS_STAB_d15,
    0,
    0,
    0,
    ma_K_MUS_STAB_d16,
    0
};

const struct ma_K_MUS_STAB_t ma_K_MUS_STAB = { .items = ma_K_MUS_STAB_a0, .items_len = 64 };

static const int32_t ma_K_MUS_HAT_d1[5] = {
    0,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d2[5] = {
    2,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d3[5] = {
    4,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d4[5] = {
    6,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d5[5] = {
    8,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d6[5] = {
    10,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d7[5] = {
    12,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d8[5] = {
    14,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d9[5] = {
    16,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d10[5] = {
    18,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d11[5] = {
    20,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d12[5] = {
    22,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d13[5] = {
    24,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d14[5] = {
    26,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d15[5] = {
    28,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d16[5] = {
    30,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d17[5] = {
    32,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d18[5] = {
    34,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d19[5] = {
    36,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d20[5] = {
    38,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d21[5] = {
    40,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d22[5] = {
    42,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d23[5] = {
    44,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d24[5] = {
    46,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d25[5] = {
    48,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d26[5] = {
    50,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d27[5] = {
    52,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d28[5] = {
    54,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d29[5] = {
    56,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d30[5] = {
    58,900,1,30,1,
};
static const int32_t ma_K_MUS_HAT_d31[5] = {
    60,90,1,70,1,
};
static const int32_t ma_K_MUS_HAT_d32[5] = {
    62,900,1,30,1,
};
static const int32_t * const ma_K_MUS_HAT_a0[64] = {
    ma_K_MUS_HAT_d1,
    0,
    ma_K_MUS_HAT_d2,
    0,
    ma_K_MUS_HAT_d3,
    0,
    ma_K_MUS_HAT_d4,
    0,
    ma_K_MUS_HAT_d5,
    0,
    ma_K_MUS_HAT_d6,
    0,
    ma_K_MUS_HAT_d7,
    0,
    ma_K_MUS_HAT_d8,
    0,
    ma_K_MUS_HAT_d9,
    0,
    ma_K_MUS_HAT_d10,
    0,
    ma_K_MUS_HAT_d11,
    0,
    ma_K_MUS_HAT_d12,
    0,
    ma_K_MUS_HAT_d13,
    0,
    ma_K_MUS_HAT_d14,
    0,
    ma_K_MUS_HAT_d15,
    0,
    ma_K_MUS_HAT_d16,
    0,
    ma_K_MUS_HAT_d17,
    0,
    ma_K_MUS_HAT_d18,
    0,
    ma_K_MUS_HAT_d19,
    0,
    ma_K_MUS_HAT_d20,
    0,
    ma_K_MUS_HAT_d21,
    0,
    ma_K_MUS_HAT_d22,
    0,
    ma_K_MUS_HAT_d23,
    0,
    ma_K_MUS_HAT_d24,
    0,
    ma_K_MUS_HAT_d25,
    0,
    ma_K_MUS_HAT_d26,
    0,
    ma_K_MUS_HAT_d27,
    0,
    ma_K_MUS_HAT_d28,
    0,
    ma_K_MUS_HAT_d29,
    0,
    ma_K_MUS_HAT_d30,
    0,
    ma_K_MUS_HAT_d31,
    0,
    ma_K_MUS_HAT_d32,
    0
};

const struct ma_K_MUS_HAT_t ma_K_MUS_HAT = { .items = ma_K_MUS_HAT_a0, .items_len = 64 };

static const struct ma_items ma_K_AI_KIND_a0[4] = {
    { .name = "AUDITOR", .short_ = "AUDITOR", .look = 3, .cap = 250, .gain = 34, .avoid = 32, .mistake = 2, .bias = -1536, .shunt = 0, .drift = 0, .tag = "CLEAN LINE, NO MISTAKES" },
    { .name = "COMPLIANCE OFFICER", .short_ = "COMPLIANCE", .look = 2, .cap = 244, .gain = 30, .avoid = 24, .mistake = 6, .bias = 1536, .shunt = 1, .drift = 0, .tag = "HITS BACK WHEN YOU PASS" },
    { .name = "FIELD OFFICER", .short_ = "FIELD OFFICER", .look = 2, .cap = 224, .gain = 24, .avoid = 30, .mistake = 4, .bias = -2560, .shunt = 0, .drift = 0, .tag = "SLOW AND IMMOVABLE" },
    { .name = "INFORMATION NOTICE", .short_ = "INFO NOTICE", .look = 1, .cap = 250, .gain = 40, .avoid = 16, .mistake = 14, .bias = 2560, .shunt = 0, .drift = 1, .tag = "DRIFTS THE BENDS" }
};

const struct ma_K_AI_KIND_t ma_K_AI_KIND = { .items = ma_K_AI_KIND_a0, .items_len = 4 };

static const uint8_t ma_K_ATLAS_d0[16128] = {
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,23,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,23,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,23,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,23,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,18,18,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,18,18,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,18,18,16,16,16,16,16,
    16,16,17,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,18,18,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,18,18,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,18,18,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,18,18,16,16,16,16,16,
    16,16,17,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,18,18,16,16,16,16,16,16,16,16,16,16,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,
    21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,
    23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,
    23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,
    21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,
    21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,
    23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,
    23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,23,23,23,23,21,21,21,21,
    20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,
    20,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,
    21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,46,46,46,46,21,21,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,46,46,46,46,46,21,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,46,46,21,21,21,21,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,46,46,46,46,46,46,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,21,21,21,21,21,21,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,46,46,46,46,46,46,46,46,46,46,21,21,21,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,23,29,29,29,29,29,29,29,29,29,28,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,23,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,23,29,29,29,29,29,28,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,23,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,28,29,29,29,29,29,29,23,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,23,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,21,22,22,22,22,22,22,22,22,22,22,22,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,21,22,22,22,22,22,
    22,22,17,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,17,22,22,22,22,22,22,21,22,22,22,22,22,22,22,22,22,22,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,21,22,22,22,22,22,22,22,
    22,22,17,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,
    22,22,22,22,22,22,22,22,22,22,22,22,21,22,22,22,22,22,22,22,21,22,22,22,22,22,22,22,22,22,22,22,
    22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,17,22,22,22,22,22,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,22,22,25,25,22,22,25,25,22,22,25,25,22,22,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,22,22,25,25,22,22,25,25,22,22,25,25,22,22,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,22,22,25,25,22,22,25,25,22,22,25,25,22,22,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,26,26,26,26,26,26,26,26,26,26,26,16,16,16,26,26,26,26,26,26,26,26,26,26,26,26,26,26,16,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,18,18,26,26,26,26,26,26,26,26,17,26,
    26,26,26,18,18,18,26,26,26,26,26,26,26,26,17,26,26,26,26,26,18,18,26,26,26,26,26,26,26,26,17,26,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    26,17,26,26,26,26,26,26,26,26,18,18,18,26,17,26,26,17,26,26,26,26,26,26,26,26,18,18,18,26,17,26,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    26,26,17,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    16,26,26,26,26,26,26,26,26,26,26,26,26,26,26,16,16,16,16,26,26,26,26,26,26,26,26,26,26,26,16,16,
    16,16,16,27,16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,16,16,16,27,27,16,16,16,16,16,27,16,
    16,27,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,27,16,16,17,16,
    16,16,27,16,16,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,17,27,16,16,16,16,16,16,16,
    16,27,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,16,27,16,
    16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,16,16,16,17,27,16,16,16,16,
    16,16,16,16,27,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,27,16,16,16,16,27,16,16,
    16,27,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,27,16,16,27,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,27,16,16,16,16,16,27,16,16,16,16,16,27,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,
    16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,
    16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,
    16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,
    16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,
    16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,
    16,22,21,21,21,21,21,21,21,21,21,21,21,21,22,16,16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,
    16,22,22,22,22,22,22,22,22,22,22,22,22,22,22,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,16,16,16,16,
    16,16,17,17,23,23,23,23,23,23,23,17,17,16,16,16,16,17,17,17,23,23,23,23,23,23,23,23,23,17,17,16,
    16,17,17,23,23,23,23,23,23,23,23,23,23,23,17,16,16,17,17,23,23,23,23,23,23,23,23,23,23,23,17,16,
    16,17,23,23,23,23,23,23,23,23,23,23,23,23,17,16,16,17,23,23,23,23,23,23,23,23,23,23,23,23,17,16,
    16,17,23,23,23,23,23,23,23,23,23,23,23,23,17,16,16,17,23,23,23,23,23,23,23,23,23,23,23,23,17,16,
    16,17,17,23,23,23,23,23,23,23,23,23,23,23,17,16,16,17,17,23,23,23,23,23,23,23,23,23,23,23,17,16,
    16,17,17,17,23,23,23,23,23,23,23,23,23,17,17,16,16,16,17,17,23,23,23,23,23,23,23,17,17,16,16,16,
    16,16,16,17,17,17,17,17,17,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    45,33,33,33,33,33,33,33,45,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    45,44,44,44,44,44,44,44,45,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    45,33,33,33,33,33,33,33,45,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    45,44,44,44,44,44,44,44,45,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    33,33,21,21,21,21,21,21,21,21,33,33,33,33,33,33,33,33,21,46,46,46,46,46,21,22,33,33,33,33,33,33,
    33,33,21,21,21,21,21,21,21,21,33,33,33,21,21,21,33,33,21,46,46,46,21,21,21,22,33,33,21,21,46,46,
    33,33,21,21,21,21,21,21,21,21,33,33,21,21,46,21,33,33,22,22,22,22,22,22,22,22,33,33,21,21,21,21,
    33,33,33,33,33,33,33,33,33,33,33,33,22,22,22,22,21,21,21,21,21,21,33,33,33,33,33,33,33,33,33,33,
    21,46,46,46,46,21,33,33,33,33,33,33,33,33,33,33,21,21,21,21,21,21,33,33,33,21,21,21,21,21,33,33,
    21,46,46,21,21,21,33,33,33,21,46,46,46,21,21,33,21,21,21,21,21,21,33,33,33,21,21,21,21,21,21,33,
    22,22,22,22,22,22,33,33,33,21,46,46,21,21,21,33,33,33,33,33,33,33,33,33,33,21,21,21,21,21,21,33,
    33,33,33,33,33,33,33,33,33,22,22,22,22,22,22,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,
    33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,
    48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,
    48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,
    33,33,33,26,26,26,26,26,26,26,26,26,26,26,33,33,33,26,26,26,26,26,26,26,26,26,26,26,26,18,26,33,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,18,18,26,26,26,26,26,26,26,26,17,26,
    26,26,26,18,18,18,26,26,26,26,26,26,26,26,17,26,26,26,26,26,18,18,26,26,26,26,26,26,26,26,17,26,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    26,17,26,26,26,26,26,26,26,26,18,18,18,26,17,26,26,17,26,26,26,26,26,26,26,26,18,18,18,26,17,26,
    26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    26,26,17,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,
    33,26,26,26,26,26,26,26,26,26,26,26,26,26,26,33,33,33,33,26,26,26,26,26,26,26,26,26,26,26,33,33,
    33,33,33,47,33,33,33,33,44,44,44,47,44,44,44,44,33,33,33,33,33,33,47,47,44,44,44,44,44,44,47,44,
    33,47,33,33,33,33,33,33,44,44,44,44,44,44,44,44,33,33,33,33,33,47,33,33,33,44,44,47,44,44,17,44,
    33,33,47,33,33,33,33,33,44,44,44,44,44,44,47,44,33,33,33,33,33,33,33,17,47,44,44,44,44,44,44,44,
    33,47,33,33,33,33,33,33,44,44,44,47,44,44,44,44,33,33,33,33,47,33,33,33,44,44,44,44,44,44,47,44,
    44,44,44,44,44,44,44,47,33,33,33,33,33,33,33,33,44,47,44,44,44,44,44,44,33,33,17,47,33,33,33,33,
    44,44,44,44,47,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,44,44,47,33,33,33,33,47,33,33,33,
    44,47,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,44,44,44,47,44,44,33,33,33,47,33,33,47,33,
    44,44,44,44,44,44,44,44,33,33,33,33,33,33,33,33,44,44,47,44,44,44,44,44,33,47,33,33,33,33,47,33,
    33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,22,21,21,21,21,21,21,21,21,21,21,21,21,22,33,33,22,22,22,22,22,22,22,22,22,22,22,22,22,22,33,
    33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,
    23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,
    23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,
    23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,31,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,31,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,31,32,32,32,32,29,29,29,29,29,29,32,32,32,32,32,
    31,32,32,32,29,32,32,32,32,32,29,32,32,32,32,32,31,32,32,32,29,32,32,32,32,32,29,32,32,32,32,32,
    31,32,32,32,29,32,32,32,32,32,29,32,32,32,32,32,31,32,32,32,29,29,29,29,29,29,32,32,32,32,32,32,
    31,32,32,32,29,32,32,32,32,32,32,32,32,32,32,32,31,32,32,32,29,32,32,32,32,32,32,32,32,32,32,32,
    31,32,32,32,29,32,32,32,32,32,32,32,32,32,32,32,31,32,32,32,29,32,32,32,32,32,32,32,32,32,32,32,
    31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,
    31,43,30,30,43,43,43,43,43,43,43,43,30,30,43,43,31,43,43,30,30,43,43,43,43,43,43,30,30,43,43,43,
    31,43,43,43,30,30,43,43,43,43,30,30,43,43,43,43,31,43,43,43,43,30,30,43,43,30,30,43,43,43,43,43,
    31,43,43,43,43,43,30,30,30,30,43,43,43,43,43,43,31,43,43,43,43,43,43,30,30,43,43,43,43,43,43,43,
    31,43,43,43,43,43,30,30,30,30,43,43,43,43,43,43,31,43,43,43,43,30,30,43,43,30,30,43,43,43,43,43,
    31,43,43,43,30,30,43,43,43,43,30,30,43,43,43,43,31,43,43,30,30,43,43,43,43,43,43,30,30,43,43,43,
    31,43,30,30,43,43,43,43,43,43,43,43,30,30,43,43,31,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,
    31,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,31,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,50,50,30,30,30,30,30,30,30,30,30,30,50,50,50,31,50,30,30,17,17,17,17,17,17,17,17,30,30,50,50,
    31,50,30,17,17,30,30,30,30,30,30,17,17,30,50,50,31,50,30,17,30,30,30,30,30,30,30,30,17,30,50,50,
    31,50,30,17,30,30,30,17,17,30,30,30,17,30,50,50,31,50,30,17,30,30,17,17,17,17,30,30,17,30,50,50,
    31,50,30,17,30,30,17,17,17,17,30,30,17,30,50,50,31,50,30,17,30,30,30,17,17,30,30,30,17,30,50,50,
    31,50,30,17,30,30,30,30,30,30,30,30,17,30,50,50,31,50,30,30,17,17,30,30,30,30,17,17,30,30,50,50,
    31,50,50,30,30,17,17,17,17,17,17,30,30,50,50,50,31,50,50,50,30,30,30,30,30,30,30,30,50,50,50,50,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,31,51,51,51,51,51,51,51,51,51,51,51,51,51,51,51,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,50,50,17,50,50,50,50,50,50,50,17,50,50,50,50,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,50,17,50,50,50,50,50,50,17,50,50,50,50,17,50,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,50,50,50,50,17,50,50,50,50,50,50,50,50,50,50,31,50,50,50,50,50,50,50,50,50,17,50,50,50,50,50,
    31,50,17,50,50,50,50,50,50,50,50,50,50,50,17,50,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    31,50,50,50,50,50,50,17,50,50,50,50,50,50,50,50,31,50,50,50,17,50,50,50,50,50,50,50,50,50,17,50,
    31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,31,50,50,50,50,50,50,50,50,17,50,50,50,50,50,50,
    31,50,17,50,50,50,50,50,50,50,50,50,50,50,17,50,31,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,53,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,52,52,52,52,52,52,52,52,52,52,52,52,52,52,52,52,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,
    50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,
    50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,
    50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,
    46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,
    53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,29,29,29,29,29,29,29,29,29,29,29,29,29,29,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,29,36,36,29,57,29,29,29,29,29,29,29,29,29,29,29,57,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,57,36,36,29,57,29,29,29,29,29,29,29,29,29,29,29,57,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,57,36,36,29,57,29,29,29,29,29,29,29,29,29,29,29,57,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,57,36,36,29,57,29,29,29,29,29,29,29,29,29,29,29,57,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,57,36,36,29,57,29,29,29,29,29,29,29,29,29,29,29,57,36,
    36,29,57,57,57,57,57,57,57,57,57,57,57,57,57,36,36,29,57,57,57,57,57,57,57,57,57,57,57,57,29,36,
    36,29,29,29,29,29,29,29,29,29,29,29,29,29,29,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,
    37,37,37,37,56,37,37,37,37,37,56,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,
    37,37,56,56,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,56,37,37,37,37,
    37,56,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,
    37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,56,37,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,56,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,56,37,37,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,56,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,56,37,37,
    37,37,37,56,56,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,56,37,37,37,37,37,37,
    37,37,37,37,56,37,37,37,37,37,56,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,
    37,37,56,56,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,56,37,37,37,37,
    37,56,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,
    37,37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,56,37,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,37,56,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,37,37,37,37,37,37,37,37,56,37,37,37,37,56,37,37,37,37,37,56,37,37,37,37,37,37,37,37,
    37,56,37,37,56,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,56,37,37,
    37,37,37,56,56,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,56,37,37,37,56,37,37,37,37,37,37,
    38,38,38,38,17,38,38,38,38,38,17,38,17,38,38,38,38,17,17,17,38,38,38,38,38,38,38,38,38,38,38,38,
    38,17,38,38,38,38,17,38,38,38,38,17,38,38,38,38,38,17,17,38,38,38,38,38,38,38,38,38,38,17,38,38,
    38,38,17,38,38,38,38,17,38,38,38,38,38,17,38,38,38,17,17,38,38,38,38,38,38,38,38,38,38,17,38,38,
    38,17,38,17,38,38,38,17,38,38,38,38,38,38,38,38,38,17,38,38,38,38,38,17,38,38,38,38,17,38,38,38,
    38,17,38,38,17,38,38,38,38,17,38,38,38,38,38,38,38,38,38,17,17,38,38,38,38,38,38,38,38,17,38,38,
    38,38,38,17,38,17,38,38,38,17,38,38,38,38,38,38,38,38,38,17,38,38,17,38,38,38,38,17,38,38,38,38,
    38,17,17,38,38,38,17,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,17,38,38,17,38,17,
    38,38,38,38,38,38,38,38,38,38,38,17,38,38,17,38,38,38,38,38,38,17,38,17,38,17,38,38,38,38,38,38,
    37,37,55,55,55,55,55,55,55,55,55,55,55,55,37,37,37,55,55,55,55,55,55,55,55,55,55,55,55,55,30,37,
    55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,30,30,55,55,55,55,55,55,55,55,55,55,
    55,55,55,30,30,30,55,55,55,55,55,55,55,55,55,55,55,55,55,55,30,30,55,55,55,55,55,55,55,55,55,55,
    55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,
    55,55,55,55,55,55,55,55,55,30,30,30,55,55,55,55,55,55,55,55,55,55,55,55,55,30,30,30,55,55,55,55,
    55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,
    55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,55,
    37,55,55,55,55,55,55,55,55,55,55,55,55,55,30,37,37,37,55,55,55,55,55,55,55,55,55,55,55,55,37,37,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,
    37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,
    38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,
    38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,
    38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,
    38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,
    32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,
    49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    28,38,28,28,38,28,28,28,28,28,38,28,38,28,28,28,28,38,38,38,28,28,28,28,28,28,28,38,28,28,28,28,
    28,38,38,28,28,28,38,28,28,28,28,28,28,38,28,28,28,28,38,28,28,28,28,38,28,28,28,28,28,38,28,28,
    28,38,28,38,28,28,28,38,28,28,28,28,28,38,28,28,28,38,28,28,28,28,28,38,28,28,28,28,38,28,28,28,
    28,38,28,28,38,28,28,28,28,38,28,28,28,38,28,28,28,28,28,38,38,38,28,28,28,38,28,28,28,28,28,28,
    28,28,28,38,28,28,38,28,28,28,28,38,28,28,28,28,28,38,38,28,28,28,38,28,28,28,28,28,28,28,28,38,
    28,28,28,28,28,28,28,28,28,28,38,28,28,38,38,28,28,28,28,28,28,38,28,38,28,38,28,38,28,28,28,28,
    28,28,38,28,28,28,28,38,28,38,28,28,28,28,28,38,28,28,38,28,28,28,28,28,28,38,38,28,28,28,38,28,
    28,28,28,38,28,38,28,28,28,28,38,28,28,38,28,28,28,38,28,28,38,28,28,28,28,28,28,28,28,38,28,38,
    35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,22,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    35,35,40,40,40,40,40,40,40,40,40,40,40,40,35,35,35,40,40,40,40,40,40,40,40,40,40,40,40,40,40,35,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,50,50,40,40,40,40,40,40,40,40,40,40,40,
    40,40,50,50,50,50,40,40,40,40,40,40,40,40,40,40,40,40,40,50,50,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,50,50,40,40,40,40,40,40,40,40,40,40,40,40,40,50,50,50,50,40,40,40,40,
    40,40,40,40,40,40,40,40,40,50,50,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    35,40,40,40,40,40,40,40,40,40,40,40,40,40,40,35,35,35,40,40,40,40,40,40,40,40,40,40,40,40,35,35,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,
    17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,
    39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,
    39,39,39,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,
    39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,40,39,39,39,39,39,39,39,39,39,39,39,39,39,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,58,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,58,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,58,40,40,40,40,40,40,40,40,40,40,40,40,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,58,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,58,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,40,40,40,40,40,58,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,58,40,40,40,40,40,40,40,40,40,40,40,40,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    40,40,40,40,40,58,58,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    39,39,39,39,54,54,54,54,54,54,54,54,39,39,39,39,39,39,54,54,54,54,54,54,54,54,54,54,54,54,39,39,
    39,54,54,54,54,54,54,54,54,54,54,54,54,54,54,39,54,54,54,54,17,17,54,54,54,54,54,54,54,54,54,54,
    54,54,54,54,17,17,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,
    54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,59,59,59,59,59,54,54,
    54,54,54,54,54,54,54,54,54,59,59,59,59,59,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,
    54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,54,
    39,54,54,54,54,54,54,54,54,54,54,54,54,54,54,39,39,54,54,54,54,54,54,54,54,54,54,54,54,54,54,39,
    39,39,54,54,54,54,54,54,54,54,54,54,54,54,39,39,39,39,39,39,54,54,54,54,54,54,54,54,39,39,39,39,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,28,28,28,28,28,28,40,40,40,40,40,
    40,40,40,28,28,57,57,57,57,57,57,28,28,40,40,40,40,40,28,28,57,57,57,57,57,57,57,57,28,28,40,40,
    40,28,28,57,57,57,57,57,57,57,57,57,57,28,28,40,40,28,57,57,57,57,28,28,28,28,57,57,57,57,28,40,
    40,28,57,57,57,57,28,28,28,28,57,57,57,57,28,40,40,28,57,57,57,28,28,28,28,28,28,57,57,57,28,40,
    40,28,57,57,57,28,28,28,28,28,28,57,57,57,28,40,40,28,57,57,57,57,28,28,28,28,57,57,57,57,28,40,
    40,28,57,57,57,57,28,28,28,28,57,57,57,57,28,40,40,28,28,57,57,57,57,57,57,57,57,57,57,28,28,40,
    40,40,28,28,57,57,57,57,57,57,57,57,28,28,40,40,40,40,40,28,28,57,57,57,57,57,57,28,28,40,40,40,
    40,40,40,40,40,28,28,28,28,28,28,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,
    39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,
    29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,
};

const struct ma_root_3 ma_K_ATLAS = { .w = 16, .h = 1008, .data = ma_K_ATLAS_d0, .data_len = 16128 };

static const int32_t ma_K_PU_COL_d0[6] = {
    0,13,8,12,2,7,
};

const struct ma_K_PU_COL_t ma_K_PU_COL = { .items = ma_K_PU_COL_d0, .items_len = 6 };

static const uint8_t ma_K_PU_SPR_d1[256] = {
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,161,161,161,161,161,161,161,161,161,161,161,161,161,161,1,
    1,161,160,160,160,160,160,160,160,160,160,160,160,160,161,1,1,161,160,11,11,11,11,11,11,11,11,11,11,160,161,1,
    1,161,160,11,11,11,11,11,11,11,11,11,11,160,161,1,1,161,160,160,160,160,160,160,160,160,160,160,160,160,161,1,
    1,161,160,2,2,2,2,160,160,160,160,160,160,160,161,1,1,161,160,2,2,2,2,160,160,160,2,2,2,160,161,1,
    1,161,160,160,160,160,160,160,160,160,160,160,160,160,161,1,1,161,161,161,161,161,161,161,161,161,161,161,161,161,161,1,
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
};
static const uint8_t ma_K_PU_SPR_d2[256] = {
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,163,163,163,163,163,163,163,163,163,163,163,163,163,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,2,12,12,12,12,12,12,12,12,12,12,2,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,2,12,12,12,12,12,12,12,2,2,2,2,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,2,12,12,12,12,12,12,12,12,12,12,2,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,2,12,12,12,12,12,12,2,2,2,2,2,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,2,12,12,12,12,12,12,12,12,12,12,2,163,1,
    1,163,2,2,2,2,2,2,2,2,2,2,2,2,163,1,1,163,162,162,162,162,162,162,162,162,162,162,162,162,163,1,
    1,163,163,163,163,163,163,163,163,163,163,163,163,163,163,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,
};
static const uint8_t ma_K_PU_SPR_d3[256] = {
    0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,165,165,165,165,165,165,1,1,0,0,0,
    0,0,1,165,165,164,164,164,164,164,164,165,165,1,0,0,0,1,165,164,164,164,164,164,164,164,164,164,164,165,1,0,
    1,165,164,164,164,164,2,2,2,2,164,164,164,164,165,1,1,165,164,164,164,2,2,2,2,2,2,164,164,164,165,1,
    1,165,164,164,2,2,164,164,164,164,2,2,164,164,165,1,1,165,164,164,2,2,164,164,164,164,2,2,164,164,165,1,
    1,165,164,164,2,2,164,164,164,164,2,2,164,164,165,1,1,165,164,164,2,2,164,164,164,164,2,2,164,164,165,1,
    1,165,164,164,164,2,2,2,2,2,2,164,164,164,165,1,1,165,164,164,164,164,2,2,2,2,164,164,164,164,165,1,
    0,1,165,164,164,164,164,164,164,164,164,164,164,165,1,0,0,0,1,165,165,164,164,164,164,164,164,165,165,1,0,0,
    0,0,0,1,1,165,165,165,165,165,165,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,
};
static const uint8_t ma_K_PU_SPR_d4[256] = {
    0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,1,167,166,166,166,166,166,166,166,166,167,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,11,11,11,11,11,11,11,11,166,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,11,11,11,11,11,166,166,166,166,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,11,11,11,11,11,11,11,11,166,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,11,11,11,11,166,166,166,166,166,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,7,7,7,7,166,166,166,166,166,1,0,0,
    0,0,1,166,166,166,166,166,166,166,166,166,166,1,0,0,0,0,1,166,167,166,167,166,167,166,167,166,167,166,1,0,
    0,0,1,167,166,166,166,166,166,166,166,166,167,1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,
};
static const uint8_t ma_K_PU_SPR_d5[256] = {
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,169,169,169,169,169,169,169,169,169,169,169,169,169,169,1,
    1,169,168,168,168,168,168,168,168,168,168,168,168,168,169,1,1,169,168,169,168,168,168,168,168,168,168,168,169,168,169,1,
    1,169,168,168,169,168,168,168,168,168,168,169,168,168,169,1,1,169,168,168,168,169,168,168,168,168,169,168,168,168,169,1,
    1,169,168,168,168,168,169,168,168,169,168,168,168,168,169,1,1,169,168,168,168,168,168,169,169,168,168,168,168,168,169,1,
    1,169,168,168,168,168,168,168,168,168,168,168,168,168,169,1,1,169,168,2,2,168,168,168,168,168,168,168,168,168,169,1,
    1,169,168,168,168,168,168,168,168,168,168,168,168,168,169,1,1,169,169,169,169,169,169,169,169,169,169,169,169,169,169,1,
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
};
static const struct ma_spr ma_K_PU_SPR_a0_1 = { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PU_SPR_d1, .data_len = 256 };
static const struct ma_spr ma_K_PU_SPR_a0_2 = { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PU_SPR_d2, .data_len = 256 };
static const struct ma_spr ma_K_PU_SPR_a0_3 = { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PU_SPR_d3, .data_len = 256 };
static const struct ma_spr ma_K_PU_SPR_a0_4 = { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PU_SPR_d4, .data_len = 256 };
static const struct ma_spr ma_K_PU_SPR_a0_5 = { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PU_SPR_d5, .data_len = 256 };
static const struct ma_spr *const ma_K_PU_SPR_a0[6] = { NULL, &ma_K_PU_SPR_a0_1, &ma_K_PU_SPR_a0_2, &ma_K_PU_SPR_a0_3, &ma_K_PU_SPR_a0_4, &ma_K_PU_SPR_a0_5 };

const struct ma_K_PU_SPR_t ma_K_PU_SPR = { .items = ma_K_PU_SPR_a0, .items_len = 6 };

static const uint8_t ma_K_PROP_SPR_d1[256] = {
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,
    0,0,0,1,170,170,170,170,170,170,1,0,0,0,0,0,0,0,1,170,171,171,171,171,171,171,170,1,0,0,0,0,
    0,0,1,170,171,171,171,171,171,171,170,172,1,0,0,0,0,0,1,170,171,171,171,171,171,171,170,172,172,1,0,0,
    0,0,1,170,171,171,171,171,171,171,170,172,1,0,0,0,0,0,1,170,170,170,170,170,170,170,170,1,0,0,0,0,
    0,0,0,1,1,170,11,11,170,1,1,0,0,0,0,0,0,0,0,0,1,170,11,11,1,0,0,0,0,0,0,0,
    0,0,0,0,1,170,11,11,1,0,0,0,0,0,0,0,0,0,0,0,1,170,11,11,1,0,0,0,0,0,0,0,
    0,0,0,0,1,170,11,11,1,0,0,0,0,0,0,0,0,0,0,1,170,11,11,11,170,1,0,0,0,0,0,0,
    0,0,1,170,170,11,11,11,170,170,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,
};
static const uint8_t ma_K_PROP_SPR_d2[256] = {
    0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,173,173,173,173,173,173,173,173,173,173,173,173,173,173,1,
    1,173,174,174,174,174,174,174,174,174,174,174,174,174,173,1,1,173,174,175,175,2,2,2,2,175,175,2,2,174,173,1,
    1,173,174,175,175,175,175,175,175,175,175,175,175,174,173,1,1,173,174,174,174,174,174,174,174,174,174,174,174,174,173,1,
    1,173,173,173,173,173,173,173,173,173,173,173,173,173,173,1,0,1,173,174,1,1,1,1,1,1,1,1,174,173,1,0,
    0,1,173,174,1,0,0,0,0,0,0,1,174,173,1,0,0,1,173,174,1,0,0,0,0,0,0,1,174,173,1,0,
    0,1,173,174,1,0,0,0,0,0,0,1,174,173,1,0,0,1,173,174,1,0,0,0,0,0,0,1,174,173,1,0,
    0,1,173,174,1,0,0,0,0,0,0,1,174,173,1,0,1,173,173,174,1,0,0,0,0,0,0,1,174,173,173,1,
    1,173,173,174,1,0,0,0,0,0,0,1,174,173,173,1,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,0,
};
static const uint8_t ma_K_PROP_SPR_d3[256] = {
    0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,178,178,178,178,178,178,1,1,0,0,0,
    0,0,1,178,178,177,177,177,177,177,177,178,178,1,0,0,0,1,178,178,177,177,176,176,176,176,177,177,178,178,1,0,
    0,1,178,177,177,176,176,1,1,176,176,177,177,178,1,0,1,178,178,177,176,176,1,0,0,1,176,176,177,178,178,1,
    1,178,177,177,176,1,0,0,0,0,1,176,177,177,178,1,1,178,177,176,1,0,0,0,0,0,0,1,176,177,178,1,
    1,178,177,176,1,0,0,0,0,0,0,1,176,177,178,1,1,178,177,177,176,1,0,0,0,0,1,176,177,177,178,1,
    1,178,178,177,176,176,1,0,0,1,176,176,177,178,178,1,0,1,178,177,177,176,176,1,1,176,176,177,177,178,1,0,
    0,1,178,178,177,177,176,176,176,176,177,177,178,178,1,0,0,0,1,178,178,177,177,177,177,177,177,178,178,1,0,0,
    0,0,0,1,1,178,178,178,178,178,178,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,
};
static const struct ma_spr ma_K_PROP_SPR_a0[3] = {
    { .w = 16, .h = 16, .ax = 8, .ay = 14, .data = ma_K_PROP_SPR_d1, .data_len = 256 },
    { .w = 16, .h = 16, .ax = 8, .ay = 14, .data = ma_K_PROP_SPR_d2, .data_len = 256 },
    { .w = 16, .h = 16, .ax = 8, .ay = 8, .data = ma_K_PROP_SPR_d3, .data_len = 256 }
};

const struct ma_K_PROP_SPR_t ma_K_PROP_SPR = { .items = ma_K_PROP_SPR_a0, .items_len = 3 };

static const char TITLE[] = "MILEAGE ALLOWANCE";
static const char TAGLINE[] = "45p a mile for the first ten thousand";
static const char BLURB[] = "Race the HMRC fleet across the desk, the kitchen table and a spreadsheet. Stay on screen, bank your miles and fill the meter toward a refund before it fills toward a penalty.";
static const char PRE_STYLE[] = "margin:0 0 4px;font-family:\"IBM Plex Mono\",monospace;font-size:12.5px;line-height:1.55;color:var(--muted);white-space:pre-wrap;";
static int32_t palDone;
static const int32_t R_FIRST = 45;
static const int32_t R_AFTER = 25;
static const int32_t R_STEP = 10000;
static const int32_t R_BIK = 400;
static const int32_t COVER_LOOP = 90;
static const int32_t COVER_YOU = 64;
static const int32_t COVER_THEM = 76;
static const int32_t ONE = 256;
static const int32_t TILE = 16;
static const int32_t MAP_W = 64;
static const int32_t MAP_H = 48;
static const int32_t WORLD_W = 1024;
static const int32_t WORLD_H = 768;
static const int32_t SCR_W = 320;
static const int32_t SCR_H = 240;
static const int32_t F_WALL = 1;
static const int32_t F_FALL = 2;
static const int32_t F_JUMP = 4;
static const int32_t F_ROUGH = 8;
static const int32_t F_SLICK = 16;
static const int32_t F_HAZARD = 32;
static const int32_t F_SPAWN = 64;
static const int32_t F_CHECK = 128;
static const int32_t TURN_SHIFT = 10;
static const int32_t TURN_REF = 1024;
static const int32_t HANDBRAKE_TURN = 427;
static const int32_t HANDBRAKE_GRIP = 85;
static const int32_t REVERSE_CAP = 85;
static const int32_t CORNER_KICK = 128;
static const int32_t GRAV = 24;
static const int32_t JUMP_SPAN = 22528;
static const int32_t JUMP_V_MIN = 300;
static const int32_t JUMP_V_MAX = 900;
static const int32_t JUMP_MIN = 320;
static const int32_t WALL_BOUNCE_SHIFT = 2;
static const int32_t CAR_RADIUS = 3072;
static const int32_t KNOCK_MIN = 60;
static const int32_t BOOST_TOP = 333;
static const int32_t BOOST_ACC = 384;
static const int32_t BOOST_TICKS = 90;
static const int32_t DRIFT_MIN = 128;
static const int32_t DRIFT_CHARGE = 36;
static const int32_t DRIFT_BOOST = 54;
static const int32_t START_WINDOW = 40;
static const int32_t START_BOOST = 70;
static const int32_t SK_START = 50;
static const int32_t SK_DRIFT = 10;
static const int32_t SK_DRIFT_MAX = 5;
static const int32_t SK_CLEAN = 50;
static const int32_t DRAFT_RANGE = 16384;
static const int32_t DRAFT_WIDTH = 2304;
static const int32_t DRAFT_TOP = 288;
static const int32_t DRAFT_ACC = 320;
static const int32_t DRAFT_HOLD = 8;
static const int32_t ROUGH_DRAG = 384;
static const int32_t ROUGH_TOP = 205;
static const int32_t RED_TAPE_DRAG = 512;
static const int32_t SLICK_KEEP = 252;
static const int32_t SLICK_TICKS = 30;
static const int32_t ST_RACE = 0;
static const int32_t ST_FALL = 1;
static const int32_t ST_DONE = 2;
static const int32_t CAM_LERP_SHIFT = 3;
static const int32_t BIAS_SHIFT = 1;
static const int32_t BIAS_X_MAX = 12288;
static const int32_t BIAS_Y_MAX = 9216;
static const int32_t CAM_X_MAX = 180224;
static const int32_t CAM_Y_MAX = 135168;
static const int32_t OFFSCREEN_TICKS = 12;
static const int32_t FALL_TICKS = 45;
static const int32_t SAFE_TICKS = 20;
static const int32_t MARK_TICKS = 90;
static const int32_t POS_HOLD = 12;
static const int32_t POS_FLASH = 40;
static const int32_t CAMERA_FLASH = 3;
static const int32_t CAMERA_WARN = 96;
static const int32_t MARK_START = 120;
static const int32_t STALL_TICKS = 150;
static const int32_t STUCK_WINDOW = 300;
static const int32_t CLOSE_TICKS = 1800;
static const int32_t EDGE_MARGIN = 16;
static const int32_t OFF_MARGIN = 8;
static const int32_t SEG_SHIFT = 12;
static const int32_t SEG = 4096;
static const int32_t RECIP_SHIFT = 16;
static const int32_t BAND_LO = 241;
static const int32_t BAND_HI = 271;
static const int32_t STEER_DEAD = 12;
static const int32_t AVOID_TICKS = 8;
static const int32_t MISTAKE_TICKS = 8;
static const int32_t AI_STUCK = 20;
static const int32_t AI_BACK = 40;
static const int32_t AI_CREEP = 48;
static const int32_t CAR_LOOK = 7680;
static const int32_t CAR_CLOSE = 4608;
static const int32_t SHUNT_RANGE = 6144;
static const int32_t SHUNT_TICKS = 12;
static const int32_t AI_DRIFT_BEND = 30;
static const int32_t AI_PICK_HOLD = 45;
static const int32_t AI_PICK_BEND = 16;
static const int32_t CORNER_SCALE = 4;
static const int32_t CORNER_MIN = 96;
static const int32_t BAND_SHIFT = 9;
static const int32_t AGILE_MAX = 384;
static const int32_t TURN_BASE = 1024;
static const int32_t PU_NONE = 0;
static const int32_t PU_FUEL = 1;
static const int32_t PU_LOG = 2;
static const int32_t PU_DISC = 3;
static const int32_t PU_VAT = 4;
static const int32_t PU_ENV = 5;
static const int32_t PICKUPS_ON_TRACK = 6;
static const int32_t PICKUP_BACK = 300;
static const int32_t PICKUP_R = 2560;
static const int32_t PICKUP_COOL = 45;
static const int32_t ENV_MILES = 0;
static const int32_t ENV_PENALTY = 1;
static const int32_t ENV_RIVALS = 2;
static const int32_t ENV_YOU = 3;
static const int32_t ENV_BOOST = 4;
static const int32_t ENV_DISC = 5;
static const int32_t ENV_MILES_WON = 600;
static const int32_t SLOW_MUL = 205;
static const int32_t SLOW_TICKS = 120;
static const int32_t HAZ_STOP = 1;
static const int32_t HAZ_SPIN = 2;
static const int32_t HAZARD_COOLDOWN = 45;
static const int32_t SPIN_TICKS = 40;
static const int32_t SPIN_RATE = 1024;
static const int32_t STOP_KICK = 192;
static const int32_t EX_ULEZ = 1;
static const int32_t EX_ZONE = 2;
static const int32_t PROP_CAMERA = 0;
static const int32_t PROP_GANTRY = 1;
static const int32_t PROP_ZONE = 2;
static const int32_t ZONE_R = 6144;
static const int32_t RS_COUNT = 0;
static const int32_t RS_RACE = 1;
static const int32_t RS_DONE = 2;
static const int32_t COUNT_TICKS = 180;
static const int32_t FINISH_HOLD = 150;
static const int32_t STAMP_TICKS = 30;
static const int32_t ENG_LO = 60;
static const int32_t ENG_HI = 320;
static const int32_t ENG_VOL = 52;
static const int32_t SKID_MIN = 90;
static const int32_t SKID_HZ = 240;
static const int32_t SKID_VOL = 90;
static const int32_t PART_MAX = 32;
static const int32_t PART_DRAG = 236;
static const int32_t SKID_LIFE = 90;
static const int32_t DUST_LIFE = 40;
static const int32_t SPARK_LIFE = 18;
static const int32_t FLUTTER_LIFE = 70;
static const int32_t FLUTTER_RISE = 40;
static const int32_t DUST_MIN = 128;
static const int32_t DEMO_RESULT_HOLD = 420;
static const int32_t MUSIC_FADE = 30;
static const int32_t IDLE_ATTRACT = 720;
static const int32_t STUCK_MIN = 512;
static const int32_t STUCK_HALF = 256;
static const int32_t MODE_TITLE = 0;
static const int32_t MODE_RACE = 1;
static const int32_t MODE_RESULT = 2;
static const int32_t MODE_MODE = 3;
static const int32_t MODE_VEH = 4;
static const int32_t MODE_TRACK = 5;
static const int32_t MODE_EVENT = 6;
static const int32_t MODE_TABLE = 7;
static const int32_t MODE_COMP = 8;
static const int32_t MODE_RIVAL = 9;
static const int32_t LIGHTS = 8;
static const int32_t LIGHTS_START = 4;
static const int32_t SAVE_MARK = 77;
static const int32_t SV_MARK = 0;
static const int32_t SV_RIVALS = 1;
static const int32_t SV_TRACKS = 2;
static const int32_t SV_BEST = 3;
static const int32_t SV_BESTV = 7;
static const int32_t SV_BESTR = 8;
static const int32_t SV_LAPS = 9;
static const int32_t LAP_SHOW = 150;
static const int32_t RACE_GP = 0;
static const int32_t RACE_SINGLE = 1;
static const int32_t RACE_ASSESS = 2;
static struct ma_spr TILE_SPR[63];
static int32_t TILE_SPR_len;
static struct mag_S S;
static uint8_t *SAVE;
static int32_t PTS[5];
static int32_t PTS_len;
static const int32_t YOU = 4;
static struct mag_EVENT_ROWS EVENT_ROWS[8];
static int32_t EVENT_ROWS_len;
static int32_t PICKABLE[8];
static int32_t PICKABLE_len;
static struct mag_TR TR;
static const int32_t MUS_STEP = 7;
static const int32_t MUS_STEPS = 64;
static const int32_t G2 = 98;
static const int32_t A2 = 110;
static const int32_t C3 = 131;
static const int32_t D3 = 147;
static const int32_t E3 = 165;
static const int32_t F3 = 175;
static const int32_t G3 = 196;
static const int32_t A3 = 220;
static const int32_t B3 = 247;
static const int32_t D4 = 294;
static const int32_t E4 = 330;
static const int32_t F4 = 349;
static const int32_t G4 = 392;
static const int32_t A4 = 440;
static const int32_t B4 = 494;
static const int32_t C5 = 523;
static const int32_t E5 = 659;
static const int32_t F2 = 87;
static int32_t MUS_ROW[6];
static int32_t MUS_ROW_len;
static const int32_t MUS_STEP_LAST = 6;
static int32_t musTick;
static int32_t musStep;
static int32_t musLen;
static struct mag_cam cam;
static const int32_t P_DUST = 0;
static const int32_t P_SKID = 1;
static const int32_t P_SPLASH = 2;
static const int32_t P_SPARK = 3;
static const int32_t P_FLUTTER = 4;
static struct mag_PARTS PARTS[32];
static int32_t PARTS_len;
static int32_t partNext;
static struct mag_FAIR FAIR;
static struct mag_makeCar_ret cars[8];
static int32_t cars_len;
static struct mag_pickups pickups[8];
static int32_t pickups_len;
static struct mag_race race;
static struct mag_CTL CTL;
static int32_t musicOn;
static int32_t engineOn;
static int32_t DIGEST[40];

static void loadPalette(void);
static int32_t argInt(const char *name);
static void startRaceNow(int32_t demo, int32_t idx, int32_t seedArg);
static int32_t argTrack(void);
static int32_t argSeed(void);
static void startAssessNow(int32_t rival, int32_t idx_2, int32_t seedArg_2);
static void update(void);
static void draw(void);
static int32_t *stateDigest(void);
static struct mag_stats_ret *stats(void);
static void drawCover(int32_t w, int32_t h, int32_t tick);
static int32_t startRace(const char *key, int32_t vehIdx, const int32_t *rivalKinds, int32_t seed, int32_t headToHead);
static int32_t *rivalsFor(int32_t veh);
static void startPressed(void);
static void backPressed(void);
static void usePickup(struct mag_makeCar_ret *c);
static void updateRace(void);
static void showResults(void);
static void play(const int32_t *const *rows, int32_t rows__len);
static void wantMusic(int32_t on);
static void engineVoice(void);
static void chipMusic(int32_t on_2, int32_t full);
static void drawTiles(void);
static void drawProps(void);
static void drawParts(int32_t ground);
static void drawLine(void);
static void drawPickups(void);
static void drawCars(void);
static void drawMarker(void);
static void drawHud(void);
static void drawResults(void);
static void drawModeSelect(void);
static void drawVehSelect(void);
static void drawTrackSelect(void);
static void drawRivalSelect(void);
static void drawEventCard(void);
static void drawTable(void);
static void drawComputation(void);
static void drawTitle(void);
static void drawBanner(void);
static void drawDev(void);
static int32_t gpMoney(void);
static int32_t gpPlacing(void);
static int32_t gpRank(void);
static void coverCar(int32_t x, int32_t y, int32_t base, int32_t lamps);
static struct mag_loadTrack_ret *loadTrack(const char *key_2);
static struct mag_makeCar_ret *makeCar(int32_t vi, int32_t x_2, int32_t y_2, int32_t h_2);
static struct mag_aiFor_ret *aiFor(int32_t i);
static int32_t cellOf(int32_t x_3, int32_t y_3);
static void updateProgress(struct mag_makeCar_ret *c_2);
static int32_t pathLen(void);
static void spawnPickups(void);
static void snapCamera(void);
static int32_t anyRivalBeaten(void);
static void startGrandPrix(void);
static int32_t rivalBeaten(int32_t k);
static int32_t trackSeen(int32_t i_2);
static void startAssessment(void);
static void startEvent(void);
static void recordBest(void);
static struct mag_computation_ret *computation(void);
static void openEnvelope(struct mag_makeCar_ret *c_3);
static void banner(const char *text, int32_t ticks);
static void bankMiles(struct mag_makeCar_ret *c_4, int32_t n);
static void stepCamera(void);
static void stepCar(struct mag_makeCar_ret *c_5, struct mag_CTL *ctl);
static struct mag_CTL *aiStep(struct mag_makeCar_ret *c_6);
static struct mag_CTL *playerCtl(void);
static void bumpCars(void);
static void stepPickups(void);
static void stepProps(void);
static void checkStalled(void);
static void stepParts(void);
static void carParts(struct mag_makeCar_ret *c_7);
static void trackStuck(void);
static void sortOrder(void);
static void watchOvertakes(void);
static void closeTrack(void);
static void checkOffScreen(void);
static void fairness(void);
static void closeEvent(void);
static void saveNow(void);
static int32_t placeOf(struct mag_makeCar_ret *c_8);
static void markRivalBeaten(int32_t k_2);
static void musVoice(const int32_t *const *table, int32_t ch);
static int32_t segCount(void);
static int32_t segX(int32_t i_3);
static int32_t segY(int32_t i_4);
static int32_t segH(int32_t i_5);
static int32_t segL(int32_t i_6);
static void drawPickup(int32_t kind, int32_t x_4, int32_t y_4);
static void drawCar(struct mag_makeCar_ret *c_9);
static void drawWake(struct mag_makeCar_ret *c_10);
static void drawMeter(void);
static int32_t liveRate(const struct ma_vehicles *V, int32_t miles_2);
static const char *miles(int32_t n_2);
static void underBar(const char *text_2, int32_t colour);
static const char *lapTime(int32_t ticks_2);
static struct mag_makeCar_ret *leaderCar(void);
static void drawAssessResult(void);
static void drawCarIcon(int32_t vi_2, int32_t x_5, int32_t y_5);
static int32_t claim(int32_t miles_3, int32_t rate);
static void row(int32_t y_6, const char *label, const char *value, int32_t col);
static const char *pence(int32_t n_3);
static void blit2x(const struct ma_spr *spr, int32_t x_6, int32_t y_7);
static void arrow(int32_t x_7, int32_t y_8, int32_t dir);
static int32_t bestLap(int32_t i_7);
static int32_t *eventRivals(int32_t e, int32_t veh_2);
static const char *driverName(int32_t i_8);
static const char *shortName(const char *name_2, int32_t n_4);
static struct mag_bestClaim_ret *bestClaim(void);
static int32_t rollPickup(void);
static int32_t charge(const struct ma_vehicles *V_2, int32_t events);
static int32_t rankOf(int32_t net, const struct ma_vehicles *veh_3, int32_t champion);
static void stepFall(struct mag_makeCar_ret *c_11);
static int32_t idAt(int32_t cell);
static int32_t aFlags(int32_t id);
static int32_t aGrip(int32_t id_2);
static int32_t aDrag(int32_t id_3);
static int32_t scaleDrag(int32_t keep, int32_t k_3);
static int32_t scaleGrip(int32_t keep_2, int32_t k_4);
static void spawnPart(int32_t kind_2, int32_t x_8, int32_t y_9, int32_t vx, int32_t vy, int32_t life);
static int32_t boxWall(struct mag_makeCar_ret *c_12, const struct ma_vehicles *V_3);
static int32_t boxFall(struct mag_makeCar_ret *c_13, const struct ma_vehicles *V_4);
static void placeAtCheckpoint(struct mag_makeCar_ret *c_14, int32_t k_5);
static void enterCell(struct mag_makeCar_ret *c_15, int32_t cell_2);
static int32_t freeSide(struct mag_makeCar_ret *c_16);
static int32_t steerToward(struct mag_makeCar_ret *c_17, int32_t tx, int32_t ty, int32_t gain);
static int32_t flagsAt(int32_t x_9, int32_t y_10);
static struct mag_makeCar_ret *nearestAhead(struct mag_makeCar_ret *c_18, int32_t range);
static int32_t bandFor(struct mag_makeCar_ret *c_19);
static void takePickup(struct mag_makeCar_ret *c_20, int32_t kind_3);
static void fireProp(struct mag_makeCar_ret *c_21, const struct ma_tracks_props *p);
static int32_t wrapped(void);
static int32_t ranksAhead(int32_t aPlace, int32_t aProg, int32_t bPlace, int32_t bProg);
static int32_t offScreen(struct mag_makeCar_ret *c_22);
static void moveLight(int32_t d);
static int32_t aheadOfAny(struct mag_makeCar_ret *c_23);
static void placeAtProgress(struct mag_makeCar_ret *c_24, int32_t p0);
static int32_t respawnProg(int32_t lap, int32_t leaderProg, int32_t pathLen_2);
static void crossCheck(struct mag_makeCar_ret *c_25, int32_t cell_3);
static void hitHazard(struct mag_makeCar_ret *c_26, int32_t id_4);
static int32_t aAux(int32_t id_5);
static int32_t rubberBand(int32_t progGap);
static int32_t solidProgress(int32_t p_2);
static int32_t checkBefore(int32_t p_3);
static int32_t carryPast(int32_t far, int32_t p_4);
static void lineByHand(struct mag_makeCar_ret *c_27, int32_t cpHere);
static int32_t lapStep(struct mag_makeCar_ret *state, int32_t cpIndex, int32_t cpCount, int32_t forward);
static void completeLap(struct mag_makeCar_ret *c_28, int32_t carried);
static void lineHold(struct mag_makeCar_ret *c_29, int32_t ruled, int32_t atLine, int32_t segHigh, int32_t len);
static int32_t asr(int32_t a, int32_t n_5);
static int32_t solidAt(int32_t x_10, int32_t y_11);
static void setBestLap(int32_t i_9, int32_t ticks_3);
static int32_t carryMiles(int32_t lapMiles, int32_t keep_3);
static int32_t poolVoid(int32_t position);
static void finishCar(struct mag_makeCar_ret *c_30);
static int32_t stateDigest__retlen;
static int32_t rivalsFor__retlen;
static int32_t eventRivals__retlen;

/* loadPalette, games/mileage/game.js:130 */
static void loadPalette(void)
{
    int32_t idx = 0;
    for (int32_t i = 0; ((i + 2) < 768) && (idx < 256); i += 3) {
        con_pal_set(jc, idx, MILEAGE_ASSETS.palette[i], MILEAGE_ASSETS.palette[(i + 1)], MILEAGE_ASSETS.palette[(i + 2)]);
        idx++;
    }
    palDone = 1;
}

/* argInt, games/mileage/game.js:3557 */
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

/* startRaceNow, games/mileage/game.js:2695 */
static void startRaceNow(int32_t demo, int32_t idx, int32_t seedArg)
{
    S.paused = 0;
    if (!(S.gp)) {
        S.miles = 0;
        S.penalty = 0;
        S.gantry = 0;
        S.zone = 0;
        S.events = 1;
    }
    S.demo = !(!demo);
    S.assess = 0;
    S.track = (((idx == 0) ? S.track : idx) % 8);
    S.gp = (S.gp ? !(S.demo) : S.gp);
    int32_t veh = (PICKABLE_len ? PICKABLE[S.veh] : 0);
    int32_t seed = ((seedArg == 0) ? (((JSC_I32(((int64_t)(((int32_t)jc->tick)) * INT64_C(2654435761))) ^ JSC_SHL(veh, 13)) ^ S.presses) | 0) : (seedArg | 0));
    S.seed = seed;
    const char *key = MILEAGE_ASSETS.tracks[S.track].key;
    int32_t *jsc_t13 = rivalsFor(veh);
    int32_t jsc_t13__len = rivalsFor__retlen;
    if (!(startRace(key, veh, jsc_t13, seed, 0))) {
        return;
    }
}

/* argTrack, games/mileage/game.js:3540 */
static int32_t argTrack(void)
{
    const char *key = con_arg("track");
    if (!(jsc_truthy_s(key))) {
        return 0;
    }
    for (int32_t i = 0; i < 8; i++) {
        if (jsc_streq(MILEAGE_ASSETS.tracks[i].key, key)) {
            return i;
        }
    }
    return 0;
}

/* argSeed, games/mileage/game.js:3546 */
static int32_t argSeed(void)
{
    const char *v = con_arg("seed");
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

/* startAssessNow, games/mileage/game.js:1873 */
static void startAssessNow(int32_t rival, int32_t idx_2, int32_t seedArg_2)
{
    S.assess = 1;
    S.gp = 0;
    S.demo = 0;
    S.paused = 0;
    if (rival != 0) {
        S.rival = (rival % 4);
    }
    if (idx_2 != 0) {
        S.track = (idx_2 % 8);
    }
    int32_t veh = (PICKABLE_len ? PICKABLE[S.veh] : 0);
    int32_t seed = ((seedArg_2 == 0) ? (((JSC_I32(((int64_t)(((int32_t)jc->tick)) * INT64_C(2654435761))) ^ JSC_SHL(veh, 13)) ^ S.presses) | 0) : (seedArg_2 | 0));
    S.seed = seed;
    S.lights = 4;
    S.assessEnd = 0;
    S.miles = 0;
    S.penalty = 0;
    S.gantry = 0;
    S.zone = 0;
    S.events = 1;
    if (!(startRace(MILEAGE_ASSETS.tracks[S.track].key, veh, ((const int32_t[1]){ S.rival }), seed, 1))) {
        return;
    }
}

/* update, games/mileage/game.js:2520 */
static void update(void)
{
    S.tick++;
    if (S.gp) {
        S.gpTicks++;
    }
    if (con_take(jc, BTN_START)) {
        startPressed();
    }
    if (con_take(jc, BTN_B)) {
        backPressed();
    }
    if (con_take(jc, BTN_SELECT)) {
        S.line = !(S.line);
    }
    if ((((con_take(jc, BTN_C) && (S.mode == 1)) && !(S.paused)) && cars_len) && (cars[0].state == 0)) {
        usePickup((&cars[0]));
    }
    if (S.mode == 1) {
        if (!(S.paused)) {
            updateRace();
        }
        if ((race.state == 2) && (++race.hold > 150)) {
            showResults();
        }
    } else if (S.mode == 0) {
        if (++S.idle > 720) {
            startRaceNow(1, 0, 0);
        }
    } else if ((S.mode == 2) && S.demo) {
        if (--S.demoBack <= 0) {
            S.demo = 0;
            S.mode = 0;
            S.idle = 0;
        }
    } else if (S.mode == 3) {
        if (con_take(jc, BTN_UP)) {
            S.modeRow = ((S.modeRow == 0) ? 2 : (S.modeRow - 1));
            play(ma_K_SFX.move, 1);
        }
        if (con_take(jc, BTN_DOWN)) {
            S.modeRow = (((S.modeRow + 1) >= 3) ? 0 : (S.modeRow + 1));
            play(ma_K_SFX.move, 1);
        }
    } else if (S.mode == 4) {
        if (con_take(jc, BTN_LEFT)) {
            S.veh = ((S.veh == 0) ? (PICKABLE_len - 1) : (S.veh - 1));
            play(ma_K_SFX.move, 1);
        }
        if (con_take(jc, BTN_RIGHT)) {
            S.veh = (((S.veh + 1) >= PICKABLE_len) ? 0 : (S.veh + 1));
            play(ma_K_SFX.move, 1);
        }
    } else if (S.mode == 5) {
        if (con_take(jc, BTN_UP)) {
            S.track = ((S.track == 0) ? 7 : (S.track - 1));
            play(ma_K_SFX.move, 1);
        }
        if (con_take(jc, BTN_DOWN)) {
            S.track = (((S.track + 1) >= 8) ? 0 : (S.track + 1));
            play(ma_K_SFX.move, 1);
        }
    } else if (S.mode == 9) {
        if (con_take(jc, BTN_UP)) {
            S.rival = ((S.rival == 0) ? 3 : (S.rival - 1));
            play(ma_K_SFX.move, 1);
        }
        if (con_take(jc, BTN_DOWN)) {
            S.rival = (((S.rival + 1) >= 4) ? 0 : (S.rival + 1));
            play(ma_K_SFX.move, 1);
        }
    }
    wantMusic(((S.mode == 0) || (S.mode == 1)));
    int32_t racing = ((S.mode == 1) && !(S.paused));
    if (racing) {
        engineVoice();
        engineOn = 1;
    } else if (engineOn) {
        snd_silence(0);
        snd_silence(3);
        engineOn = 0;
    }
    int32_t quiet = (((S.mode == 2) || (S.mode == 7)) || (S.mode == 8));
    chipMusic((!quiet && !(S.paused)), (S.mode != 1));
}

/* draw, games/mileage/game.js:3487 */
static void draw(void)
{
    if (S.mode == 1) {
        drawTiles();
        drawProps();
        drawParts(1);
        if (S.line) {
            drawLine();
        }
        drawPickups();
        drawCars();
        drawParts(0);
        drawMarker();
        if (S.flashT > 0) {
            S.flashT--;
            con_rect(jc, 0, 16, 320, 224, 2);
        }
        drawHud();
        if (S.paused) {
            int32_t w1 = con_text_w(jc, "PAUSED", 2);
            int32_t w2 = con_text_w(jc, "START TO RESUME", 1);
            int32_t w = (((w1 > w2) ? w1 : w2) + 16);
            con_rect(jc, (160 - (w >> 1)), 140, w, 32, 1);
            con_text_c(jc, "PAUSED", 160, 145, 2, 2);
            con_text_c(jc, "START TO RESUME", 160, 162, 9, 1);
        }
    } else if (S.mode == 2) {
        drawResults();
    } else if (S.mode == 3) {
        drawModeSelect();
    } else if (S.mode == 4) {
        drawVehSelect();
    } else if (S.mode == 5) {
        drawTrackSelect();
    } else if (S.mode == 9) {
        drawRivalSelect();
    } else if (S.mode == 6) {
        drawEventCard();
    } else if (S.mode == 7) {
        drawTable();
    } else if (S.mode == 8) {
        drawComputation();
    } else {
        drawTitle();
    }
    if (S.mode == 1) {
        drawBanner();
    }
    if (con_dev() && S.over) {
        drawDev();
    }
}

/* stateDigest, games/mileage/game.js:3205 */
static int32_t *stateDigest(void)
{
    int32_t n = 0;
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        DIGEST[n++] = c->x;
        DIGEST[n++] = c->y;
        DIGEST[n++] = c->h;
        DIGEST[n++] = c->vx;
        DIGEST[n++] = c->vy;
        DIGEST[n++] = c->prog;
        DIGEST[n++] = c->lap;
    }
    while (n < 28) {
        DIGEST[n++] = 0;
    }
    DIGEST[28] = cam.x;
    DIGEST[29] = cam.y;
    DIGEST[30] = S.miles;
    DIGEST[31] = S.penalty;
    DIGEST[32] = S.gantry;
    DIGEST[33] = S.zone;
    DIGEST[34] = (cars_len ? cars[0].held : 0);
    DIGEST[35] = (cars_len ? cars[0].boostT : 0);
    DIGEST[36] = (cars_len ? cars[0].veh : (-1));
    DIGEST[37] = S.mode;
    DIGEST[38] = (S.demo ? 1 : 0);
    DIGEST[39] = S.lights;
    stateDigest__retlen = 40;
    return DIGEST;
}

/* drawCover, games/mileage/game.js:340 */
static void drawCover(int32_t w, int32_t h, int32_t tick)
{
    if (!palDone) {
        loadPalette();
    }
    int32_t t = (tick | 0);
    con_rect(jc, jcx, jcy, jcw, jch, 15);
    int32_t midX = (w >> 1);
    for (int32_t y = 0; y < 14; y++) {
        int32_t spread = (y + 1);
        con_pixel(jc, jcx + ((midX - spread)), jcy + (y), 11);
        con_pixel(jc, jcx + (((midX + spread) - 1)), jcy + (y), 11);
    }
    con_rect(jc, jcx + (0), jcy + (15), w, 13, 11);
    con_hline(jc, jcx + (0), jcy + (15), w, 10);
    con_hline(jc, jcx + (0), jcy + (27), w, 10);
    for (int32_t c = 0; c < 4; c++) {
        for (int32_t r = 0; r < 2; r++) {
            con_rect(jc, jcx + (((w - 8) + JSC_SHL((c & 1), 2))), jcy + (JSC_I32((16 + ((int64_t)r * 6)))), 4, 6, (((c + r) & 1) ? 2 : 1));
        }
    }
    int32_t loop = (t % 90);
    int32_t lead = ((-10) + (JSC_I32(((int64_t)loop * (w + 16))) >> 6));
    coverCar(lead, 17, 64, 0);
    coverCar((lead - 11), 21, 76, (((t % 20) < 10) ? 1 : 0));
    for (int32_t i = 0; i < 8; i++) {
        int32_t col = ((i < 5) ? 8 : 7);
        if ((i == 4) && ((t >> 4) & 1)) {
            col = 2;
        }
        con_rect(jc, jcx + (JSC_I32((3 + ((int64_t)i * 5)))), jcy + ((h - 5)), 4, 3, col);
    }
}

/* startRace, games/mileage/game.js:1889 */
static int32_t startRace(const char *key, int32_t vehIdx, const int32_t *rivalKinds, int32_t seed, int32_t headToHead)
{
    struct mag_loadTrack_ret *t = loadTrack(key);
    if (!((t != NULL))) {
        return 0;
    }
    TR.t = t;
    con_seed(jc, (uint32_t)((seed | 0)));
    cars_len = 0;
    FAIR.edgeTicks = 0;
    FAIR.unfairRespawns = 0;
    FAIR.trailTicks = 0;
    FAIR.respawns = 0;
    FAIR.carries = 0;
    FAIR.deniedCarried = 0;
    FAIR.deniedShort = 0;
    FAIR.deniedYou = 0;
    FAIR.carry1 = 0;
    FAIR.carry2 = 0;
    FAIR.carryMore = 0;
    FAIR.partialLaps = 0;
    FAIR.pickTaken = 0;
    FAIR.pickYou = 0;
    FAIR.pickUsed = 0;
    FAIR.rule2 = 0;
    FAIR.stalls = 0;
    FAIR.leadChanges = 0;
    FAIR.leadBlips = 0;
    FAIR.leadFar = 0;
    FAIR.leadFarRuled = 0;
    FAIR.leadFarBack = 0;
    FAIR.leadFarJump = 0;
    FAIR.lastLead = (-1);
    FAIR.prevLead = (-1);
    FAIR.leadTick = 0;
    FAIR.lastLeadProg = 0;
    int32_t grid = (headToHead ? 2 : 4);
    for (int32_t i = 0; i < grid; i++) {
        int32_t sl = JSC_N(((int64_t)i * 3), 1903);
        int32_t kind = ((i == 0) ? (-1) : rivalKinds[(i - 1)]);
        int32_t vi = ((i == 0) ? vehIdx : ma_K_RIVAL_ORDER.items[kind]);
        struct mag_makeCar_ret *c = makeCar(vi, t->spawn[sl], t->spawn[(sl + 1)], JSC_SHL(t->spawn[(sl + 2)], 8));
        if (headToHead && (i > 0)) {
            c->perf = vehIdx;
        }
        c->lap = (-1);
        c->cp = (t->checkCount - 1);
        c->seg = (t->segs - 1);
        c->ai = (((i == 0) && !((S.demo || S.auto_))) ? NULL : aiFor(((i == 0) ? S.profile : kind)));
        c->lastCell = cellOf(c->x, c->y);
        (JSC_PUSH_CHECK(cars_len, 8, "cars (room 8)", 1931), cars[cars_len] = *c, c = &cars[cars_len], cars_len++);
        updateProgress(c);
        c->lastWithin = JSC_N((c->prog - ((int64_t)(c->lap) * pathLen())), 1933);
    }
    spawnPickups();
    race.state = 0;
    race.count = 180;
    race.tick = 0;
    race.done = 0;
    race.hold = 0;
    race.closeT = 0;
    race.closeNow = 0;
    race.gasAt = 0;
    race.limit = (headToHead ? 0 : TR.t->laps);
    S.raceBest = 0;
    S.lapShowT = 0;
    S.lapBest = 0;
    S.posShown = 0;
    S.posCand = 0;
    S.posHold = 0;
    S.posT = 0;
    S.posUp = 0;
    S.flashT = 0;
    S.ovShown = 0;
    S.ovCand = 0;
    S.ovHold = 0;
    S.skStart = 0;
    S.skDrift = 0;
    S.skClean = 0;
    race.order_len = 0;
    for (int32_t i = 0; i < grid; i++) {
        (JSC_PUSH_GUARD(race.order_len, 16, "mag_race.order (room 16; set capacity in tools/jsc/carts/mileage.json)", 1943), race.order[race.order_len] = i, race.order_len++);
    }
    snapCamera();
    S.banT = 0;
    S.mode = 1;
    return 1;
}

/* rivalsFor, games/mileage/game.js:2723 */
static int32_t *rivalsFor(int32_t veh)
{
    static int32_t out[16];
    int32_t out_len = 0;
    for (int32_t k = 0; (k < 4) && (out_len < 3); k++) {
        if (ma_K_RIVAL_ORDER.items[k] == veh) {
            continue;
        }
        (JSC_PUSH_GUARD(out_len, 16, "out (room 16; set capacity in tools/jsc/carts/mileage.json)", 2727), out[out_len] = k, out_len++);
    }
    while (out_len < 3) {
        (JSC_PUSH_GUARD(out_len, 16, "out (room 16; set capacity in tools/jsc/carts/mileage.json)", 2729), out[out_len] = out_len, out_len++);
    }
    rivalsFor__retlen = out_len;
    return out;
}

/* startPressed, games/mileage/game.js:2565 */
static void startPressed(void)
{
    S.presses++;
    if (S.mode != 1) {
        play(ma_K_SFX.confirm, 2);
    }
    if (S.demo) {
        S.demo = 0;
        S.mode = 0;
        S.idle = 0;
        return;
    }
    if (S.mode == 0) {
        S.mode = 3;
        return;
    }
    if (S.mode == 3) {
        if ((S.modeRow == 2) && !(anyRivalBeaten())) {
            return;
        }
        S.gp = (S.modeRow == 0);
        S.assess = (S.modeRow == 2);
        S.mode = 4;
        return;
    }
    if (S.mode == 4) {
        if (S.gp) {
            startGrandPrix();
            return;
        }
        S.mode = (S.assess ? 9 : 5);
        return;
    }
    if (S.mode == 9) {
        if (!(rivalBeaten(S.rival))) {
            return;
        }
        S.mode = 5;
        return;
    }
    if (S.mode == 5) {
        if (!(trackSeen(S.track))) {
            return;
        }
        if (S.assess) {
            startAssessment();
            return;
        }
        startRaceNow(0, 0, 0);
        return;
    }
    if (S.mode == 6) {
        startEvent();
        return;
    }
    if (S.mode == 2) {
        if (!(S.gp)) {
            S.mode = 3;
            return;
        }
        S.mode = 7;
        return;
    }
    if (S.mode == 7) {
        S.mode = ((S.event >= S.events) ? 8 : 6);
        if (S.mode == 8) {
            recordBest();
            play(((computation()->net < 0) ? ma_K_SFX.payable : ma_K_SFX.refund), 5);
        }
        return;
    }
    if (S.mode == 8) {
        S.gp = 0;
        S.mode = 0;
        S.idle = 0;
        return;
    }
    S.paused = !(S.paused);
    if (S.paused) {
        snd_music_pause();
    } else {
        snd_music_resume();
    }
}

/* backPressed, games/mileage/game.js:2686 */
static void backPressed(void)
{
    if (S.mode == 3) {
        S.mode = 0;
        S.idle = 0;
    } else if (S.mode == 4) {
        S.mode = 3;
    } else if (S.mode == 9) {
        S.mode = 4;
    } else if (S.mode == 5) {
        S.mode = (S.assess ? 9 : 4);
    }
}

/* usePickup, games/mileage/game.js:2006 */
static void usePickup(struct mag_makeCar_ret *c)
{
    int32_t k = c->held;
    if (!k) {
        return;
    }
    c->held = 0;
    if (k == 1) {
        c->boostT = 90;
        if (c == (&cars[0])) {
            play(ma_K_SFX.boost, 10);
        }
        return;
    }
    if (k == 3) {
        c->shield = 1;
        return;
    }
    if (k == 4) {
        c->boostT = 90;
        if (c == (&cars[0])) {
            play(ma_K_SFX.boost, 10);
        }
        return;
    }
    if (k == 5) {
        openEnvelope(c);
    }
}

/* updateRace, games/mileage/game.js:2459 */
static void updateRace(void)
{
    race.tick++;
    if (race.state == 0) {
        if (((jc->held & BTN_BIT(BTN_UP)) != 0) || ((jc->held & BTN_BIT(BTN_A)) != 0)) {
            if (race.gasAt == 0) {
                race.gasAt = race.count;
            }
        } else {
            race.gasAt = 0;
        }
        if (--race.count <= 0) {
            race.state = 1;
            banner("GO", 40);
            play(ma_K_SFX.go, 1);
            if ((!((cars[0].ai != NULL)) && (race.gasAt > 0)) && (race.gasAt <= 40)) {
                cars[0].boostT = 70;
                play(ma_K_SFX.turbo, 4);
                if (!(S.demo) && !(S.assess)) {
                    S.skStart = 1;
                    bankMiles((&cars[0]), 50);
                    banner("GOOD START +50", 50);
                } else {
                    banner("GOOD START", 50);
                }
            }
        } else if ((race.count % 60) == 0) {
            banner(((race.count >= 120) ? "3" : ((race.count >= 60) ? "2" : "1")), 50);
            play(ma_K_SFX.count, 1);
        }
        stepCamera();
        return;
    }
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        if (c->state == 2) {
            stepCar(c, aiStep(c));
            continue;
        }
        stepCar(c, ((c->ai != NULL) ? aiStep(c) : playerCtl()));
    }
    bumpCars();
    for (int32_t i = 0; i < cars_len; i++) {
        updateProgress((&cars[i]));
    }
    stepPickups();
    stepProps();
    checkStalled();
    stepParts();
    for (int32_t i = 0; i < cars_len; i++) {
        carParts((&cars[i]));
    }
    if (con_dev()) {
        trackStuck();
    }
    sortOrder();
    watchOvertakes();
    if (race.closeNow) {
        race.closeNow = 0;
        closeTrack();
    } else if ((race.closeT > 0) && (--race.closeT == 0)) {
        closeTrack();
    }
    stepCamera();
    checkOffScreen();
    if (con_dev()) {
        fairness();
    }
    if (S.banT > 0) {
        S.banT--;
    }
    if (S.lapShowT > 0) {
        S.lapShowT--;
    }
}

/* showResults, games/mileage/game.js:2733 */
static void showResults(void)
{
    S.banT = 0;
    for (int32_t i = 0; i < race.order_len; i++) {
        struct mag_makeCar_ret *c = (&cars[race.order[i]]);
        if (!(c->place)) {
            c->place = (i + 1);
        }
    }
    if (S.gp && !(S.demo)) {
        closeEvent();
    }
    if (!(S.demo) && 1) {
        SAVE[2] = (uint8_t)((SAVE[2] | JSC_SHL(1, S.track)));
        saveNow();
    }
    if (S.gp && !(S.demo)) {
        for (int32_t i = 1; i < cars_len; i++) {
            struct mag_makeCar_ret *c = (&cars[i]);
            if ((c->ai != NULL) && (placeOf((&cars[0])) < placeOf(c))) {
                markRivalBeaten(c->ai->kind);
            }
        }
    }
    S.mode = 2;
    S.tick = 0;
    if (S.assess) {
        play(((S.lights >= 8) ? ma_K_SFX.refund : ma_K_SFX.payable), 5);
    }
    if (S.demo) {
        S.demoBack = 420;
    }
}

/* play, games/mileage/game.js:1113 */
static void play(const int32_t *const *rows, int32_t rows__len)
{
    jsc_seq(rows, rows__len);
}

/* wantMusic, games/mileage/game.js:2514 */
static void wantMusic(int32_t on)
{
    if (!0 || (on == musicOn)) {
        return;
    }
    musicOn = on;
    if (on) {
        snd_music(NULL);
    } else {
        snd_music_stop(30);
    }
}

/* engineVoice, games/mileage/game.js:1118 */
static void engineVoice(void)
{
    struct mag_makeCar_ret *you = (cars_len ? (&cars[0]) : NULL);
    const struct ma_vehicles *V = ((you != NULL) ? (&MILEAGE_ASSETS.vehicles[you->veh]) : NULL);
    if (((!((you != NULL)) || !((V != NULL))) || S.paused) || (S.mode != 1)) {
        snd_silence(0);
        snd_silence(3);
        return;
    }
    int32_t sp = fx_dist(you->vx, you->vy);
    int32_t hz = (60 + (fx_div(JSC_I32(((int64_t)260 * sp)), V->top) >> 8));
    int32_t q = (V->top >> 2);
    int32_t duty = ((sp > ((int64_t)q * 3)) ? 3 : ((sp > ((int64_t)q * 2)) ? 2 : ((sp > q) ? 1 : 0)));
    snd_engine(0, hz, 52, duty);
    int32_t lat = fx_abs(you->lat);
    if ((lat < 90) || (you->z > 0)) {
        snd_silence(3);
        return;
    }
    int32_t over = fx_clamp(((lat - 90) >> 2), 0, 90);
    snd_engine(3, (240 + JSC_SHL(over, 2)), over, 0);
}

/* chipMusic, games/mileage/game.js:1201 */
static void chipMusic(int32_t on_2, int32_t full)
{
    if (0 || !on_2) {
        musTick = 0;
        musStep = 0;
        musLen = 7;
        return;
    }
    if (musTick == 0) {
        int32_t last = ((((S.mode == 1) && (race.limit > 0)) ? cars_len : ((S.mode == 1) && (race.limit > 0))) ? ((cars[0].lap + 1) >= race.limit) : (((S.mode == 1) && (race.limit > 0)) ? cars_len : ((S.mode == 1) && (race.limit > 0))));
        musLen = (last ? 6 : 7);
        musVoice(ma_K_MUS_BASS.items, 2);
        musVoice(ma_K_MUS_LEAD.items, 1);
        if (full) {
            musVoice(ma_K_MUS_STAB.items, 0);
            musVoice(ma_K_MUS_HAT.items, 3);
        }
    }
    if (++musTick >= musLen) {
        musTick = 0;
        if (++musStep >= 64) {
            musStep = 0;
        }
    }
}

/* drawTiles, games/mileage/game.js:2767 */
static void drawTiles(void)
{
    int32_t cx = (cam.x >> 8);
    int32_t cy = (cam.y >> 8);
    int32_t ox = (cx & 15);
    int32_t oy = (cy & 15);
    int32_t tx0 = (cx >> 4);
    int32_t ty0 = (cy >> 4);
    for (int32_t ty = 0; ty < 16; ty++) {
        int32_t my = (ty0 + ty);
        int32_t row = JSC_N(((int64_t)my * 64), 2772);
        for (int32_t tx = 0; tx < 21; tx++) {
            int32_t mx = (tx0 + tx);
            int32_t id = (((((mx < 0) || (my < 0)) || (mx >= 64)) || (my >= 48)) ? 0 : TR.t->map[(row + mx)]);
            con_layer(jc, &(con_surface_t){ (int16_t)(ma_K_ATLAS.w), (int16_t)(ma_K_ATLAS.h), ma_K_ATLAS.data }, 0, JSC_SHL(id, 4), JSC_I32((((int64_t)tx * 16) - ox)), JSC_I32((((int64_t)ty * 16) - oy)), 16, 16);
        }
    }
}

/* drawProps, games/mileage/game.js:2903 */
static void drawProps(void)
{
    const struct ma_tracks_props *props = TR.t->props;
    int32_t props__len = TR.t->props_len;
    for (int32_t i = 0; i < props__len; i++) {
        const struct ma_tracks_props *p = (&props[i]);
        int32_t x = ((JSC_SHL(p->x, 4) + 8) - (cam.x >> (8 & 31)));
        int32_t y = ((JSC_SHL(p->y, 4) + 8) - (cam.y >> (8 & 31)));
        if ((((x < (-40)) || (x > 360)) || (y < (-40))) || (y > 280)) {
            continue;
        }
        const struct ma_spr *spr = (&ma_K_PROP_SPR.items[p->type]);
        if (spr != NULL) {
            con_blit(jc, (const con_sprite_t *)(spr), x, y, 0, NULL);
        } else {
            con_rect(jc, (x - 4), (y - 4), 8, 8, ((p->type == 0) ? 4 : ((p->type == 1) ? 8 : 7)));
        }
        if (((((p->type == 0) && !(S.assess)) && cars_len) && (cars[0].state == 0)) && ((S.tick >> 2) & 1)) {
            struct mag_makeCar_ret *you = (&cars[0]);
            int32_t ahead = JSC_N((p->prog - (you->prog - ((int64_t)(((you->lap + you->ahead) - you->back)) * pathLen()))), 2925);
            if ((!((you->propMask & JSC_SHL(1, i))) && (ahead >= 0)) && (ahead < 12288)) {
                int32_t dx = ((you->x >> (8 & 31)) - (JSC_SHL(p->x, 4) + 8));
                int32_t dy = ((you->y >> (8 & 31)) - (JSC_SHL(p->y, 4) + 8));
                if (((((int64_t)dx * dx) + ((int64_t)dy * dy)) < 9216) && (fx_dist(you->vx, you->vy) > p->speed)) {
                    con_rect(jc, (x + 3), (y - 10), 2, 3, 7);
                }
            }
        }
        if ((p->type == 2) && !(S.assess)) {
            for (int32_t k = 0; k < 16; k++) {
                int32_t h = JSC_SHL(k, 4);
                int32_t dx = (JSC_I32(((int64_t)(fx_cos(h)) * 6144)) >> (16 & 31));
                int32_t dy = (JSC_I32(((int64_t)(fx_sin(h)) * 6144)) >> (16 & 31));
                con_rect(jc, ((x + dx) - 1), ((y + dy) - 1), 2, 2, 7);
            }
        }
    }
}

/* drawParts, games/mileage/game.js:1750 */
static void drawParts(int32_t ground)
{
    for (int32_t i = 0; i < PARTS_len; i++) {
        struct mag_PARTS *p = (&PARTS[i]);
        if (p->t <= 0) {
            continue;
        }
        if ((p->kind == 1) != ground) {
            continue;
        }
        const struct ma_spr *spr = (&MILEAGE_ASSETS.sprites.particles[p->kind]);
        if (!((spr != NULL))) {
            continue;
        }
        int32_t x = ((p->x - cam.x) >> (8 & 31));
        int32_t y = ((p->y - cam.y) >> (8 & 31));
        if ((((x < (-8)) || (x > 328)) || (y < (-8))) || (y > 248)) {
            continue;
        }
        con_blit(jc, (const con_sprite_t *)(spr), x, y, 0, NULL);
    }
}

/* drawLine, games/mileage/game.js:2788 */
static void drawLine(void)
{
    int32_t n = segCount();
    for (int32_t i = 0; i < n; i++) {
        int32_t x0 = (segX(i) - cam.x);
        int32_t y0 = (segY(i) - cam.y);
        int32_t h = segH(i);
        int32_t dx = JSC_SHL(fx_cos(h), 3);
        int32_t dy = JSC_SHL(fx_sin(h), 3);
        int32_t steps = (segL(i) >> 11);
        for (int32_t k = 0; k <= steps; k++) {
            int32_t x = (JSC_I32((x0 + ((int64_t)dx * k))) >> (8 & 31));
            int32_t y = (JSC_I32((y0 + ((int64_t)dy * k))) >> (8 & 31));
            if ((((x < (-2)) || (x >= 322)) || (y < (-2))) || (y >= 242)) {
                continue;
            }
            con_rect(jc, (x - 1), (y - 1), 3, 3, ((k == 0) ? 2 : 3));
        }
    }
}

/* drawPickups, games/mileage/game.js:2956 */
static void drawPickups(void)
{
    for (int32_t i = 0; i < pickups_len; i++) {
        struct mag_pickups *p = (&pickups[i]);
        if (p->backT > 0) {
            continue;
        }
        int32_t x = ((p->x - cam.x) >> (8 & 31));
        int32_t y = ((p->y - cam.y) >> (8 & 31));
        if ((((x < (-12)) || (x > 332)) || (y < (-12))) || (y > 252)) {
            continue;
        }
        drawPickup(p->kind, x, (y - ((JSC_I32((S.tick + ((int64_t)i * 7))) >> 3) & 1)));
    }
}

/* drawCars, games/mileage/game.js:2966 */
static void drawCars(void)
{
    static struct mag_makeCar_ret *o[16];
    int32_t o_len = 0;
    for (int32_t i = 0; i < cars_len; i++) {
        (JSC_PUSH_GUARD(o_len, 16, "o (room 16; set capacity in tools/jsc/carts/mileage.json)", 2968), o[o_len] = (&cars[i]), o_len++);
    }
    for (int32_t i = 1; i < o_len; i++) {
        struct mag_makeCar_ret *v = o[i];
        int32_t j = (i - 1);
        while ((j >= 0) && (o[j]->y > v->y)) {
            o[(j + 1)] = o[j];
            j--;
        }
        o[(j + 1)] = v;
    }
    for (int32_t i = 0; i < o_len; i++) {
        if (o[i]->z == 0) {
            drawCar(o[i]);
        }
    }
    for (int32_t i = 0; i < o_len; i++) {
        if (o[i]->z > 0) {
            drawCar(o[i]);
        }
    }
    for (int32_t i = 0; i < o_len; i++) {
        if ((o[i]->draftT > 0) && (o[i]->state == 0)) {
            drawWake(o[i]);
        }
    }
}

/* drawMarker, games/mileage/game.js:2831 */
static void drawMarker(void)
{
    struct mag_makeCar_ret *you = (&cars[0]);
    if ((S.demo || S.auto_) || (you->state != 0)) {
        return;
    }
    if ((race.tick >= 300) && (you->markT <= 0)) {
        return;
    }
    int32_t bob = ((S.tick >> 3) & 1);
    int32_t sx = ((you->x - cam.x) >> (8 & 31));
    int32_t sy = (((you->y - cam.y) >> (8 & 31)) - (you->z >> 8));
    int32_t w = (con_text_w(jc, "YOU", 1) + 6);
    int32_t x0 = (sx - (w >> 1));
    int32_t y0 = ((sy - 27) - bob);
    con_rect(jc, x0, y0, w, 11, 1);
    con_rect(jc, (x0 + 1), (y0 + 1), (w - 2), 9, 15);
    con_text(jc, "YOU", (x0 + 3), (y0 + 2), 2, 1);
    con_rect(jc, (sx - 3), (y0 + 11), 7, 1, 1);
    con_rect(jc, (sx - 2), (y0 + 12), 5, 1, 2);
    con_rect(jc, (sx - 1), (y0 + 13), 3, 1, 2);
    con_rect(jc, sx, (y0 + 14), 1, 1, 2);
}

/* drawHud, games/mileage/game.js:3010 */
static void drawHud(void)
{
    struct mag_makeCar_ret *you = (&cars[0]);
    con_rect(jc, 0, 0, 320, 16, 15);
    con_hline(jc, 0, 16, 320, 1);
    if (S.assess) {
        drawMeter();
    } else {
        int32_t shown = fx_clamp((you->lap + 1), 1, race.limit);
        con_text(jc, jsc_fmt("LAP %d/%d", (int)shown, (int)(race.limit)), 6, 5, 2, 1);
        int32_t place = placeOf(you);
        if (place != S.posCand) {
            S.posCand = place;
            S.posHold = 0;
        } else if (S.posHold < 12) {
            S.posHold++;
        }
        if ((S.posHold >= 12) && (place != S.posShown)) {
            if (((S.posShown > 0) && (race.state == 1)) && (race.tick > 240)) {
                S.posT = 40;
                S.posUp = ((place < S.posShown) ? 1 : 0);
            }
            S.posShown = place;
        }
        int32_t flash = ((S.posT > 0) ? ((S.posT >> 2) & 1) : (S.posT > 0));
        if (S.posT > 0) {
            S.posT--;
        }
        con_text(jc, jsc_fmt("POS %d/%d", (int)((S.posShown ? S.posShown : place)), (int)cars_len), 74, 5, (flash ? (S.posUp ? 2 : 7) : 3), 1);
    }
    if (!(S.assess)) {
        const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[you->veh]);
        int32_t rate = liveRate(V, S.miles);
        int32_t stamp = ((S.stampT > 0) ? ((S.stampT >> 2) & 1) : (S.stampT > 0));
        con_text_r(jc, jsc_fmt("%dP", (int)rate), 314, 5, (stamp ? 2 : 5), 1);
        con_text_r(jc, jsc_fmt("%s MI", miles(S.miles)), 290, 5, 4, 1);
        if (S.stampT > 0) {
            S.stampT--;
        }
    }
    con_frame(jc, 152, 1, 14, 14, 11);
    if (you->held) {
        con_clip(jc, 153, 2, 12, 12);
        drawPickup(you->held, 159, 8);
        con_clip_off(jc);
        con_text(jc, "C", 169, 5, 5, 1);
    }
    if ((race.closeT > 0) && (you->state == 0)) {
        int32_t secs = fx_floor(fx_div((race.closeT + 59), 60));
        int32_t late = (race.closeT < 600);
        if (!late || ((S.tick >> 3) & 1)) {
            underBar(jsc_fmt("DEADLINE 0:%s%d", ((secs < 10) ? "0" : ""), (int)secs), (late ? 7 : 4));
        }
    } else if (S.lapShowT > 0) {
        underBar(jsc_fmt("%s%s", (S.lapBest ? "BEST LAP " : "LAP "), lapTime(S.lastLap)), (S.lapBest ? 8 : 9));
    } else if (S.demo) {
        underBar("DEMONSTRATION", 9);
    } else if (S.auto_) {
        underBar("AUTO", 9);
    } else if (S.assess) {
        underBar(jsc_fmt("VS %s", ma_K_AI_KIND.items[S.rival].name), 9);
    } else if ((race.state == 1) && (you->state == 0)) {
        struct mag_makeCar_ret *lead = leaderCar();
        if (((lead != NULL) && (lead != you)) && (lead->ai != NULL)) {
            underBar(jsc_fmt("CAMERA ON %s", lead->ai->k->short_), 9);
        }
    }
    int32_t segs = fx_floor(fx_div(JSC_I32(((int64_t)(you->boostT) * 6)), 90));
    for (int32_t i = 0; i < 6; i++) {
        con_rect(jc, JSC_I32((264 + ((int64_t)i * 9))), 230, 7, 6, ((i < segs) ? 13 : 11));
    }
    if (you->shield) {
        con_text(jc, "DISC", 6, 229, 12, 1);
    }
}

/* drawResults, games/mileage/game.js:3138 */
static void drawResults(void)
{
    if (S.assess) {
        drawAssessResult();
        return;
    }
    con_clear(jc, 6);
    con_text_c(jc, "RESULT", 160, 10, 3, 2);
    con_text_c(jc, jsc_sval(&TR.t->name), 160, 30, 5, 1);
    for (int32_t i = 0; i < race.order_len; i++) {
        struct mag_makeCar_ret *c = (&cars[race.order[i]]);
        int32_t y = JSC_N((48 + ((int64_t)i * 12)), 3145);
        int32_t you = (c == (&cars[0]));
        con_text(jc, jsc_fmt("%d", (int)((i + 1))), 40, y, 4, 1);
        drawCarIcon(c->veh, 50, y);
        con_text(jc, (you ? "TALLY MARSH" : c->ai->k->name), 70, y, (you ? 2 : 5), 1);
        con_text_r(jc, jsc_fmt("%s MI", miles(c->miles)), 280, y, (you ? 8 : 10), 1);
    }
    struct mag_makeCar_ret *you = (&cars[0]);
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[you->veh]);
    int32_t at45 = ((S.miles < 10000) ? S.miles : 10000);
    int32_t at25 = (S.miles - at45);
    int32_t gross = claim(S.miles, ((V != NULL) ? V->rate : 0));
    int32_t ded = ((S.penalty + S.gantry) + S.zone);
    con_hline(jc, 30, 100, 260, 11);
    int32_t y = 105;
    if (S.skStart) {
        row(y, "GOOD START", "+50 MI", 3);
        y += 11;
    }
    if (S.skClean) {
        row(y, jsc_fmt("%d%s", (int)(S.skClean), ((S.skClean == 1) ? " CLEAN LAP" : " CLEAN LAPS")), jsc_fmt("+%lld MI", (long long)(((int64_t)(S.skClean) * 50))), 3);
        y += 11;
    }
    if (S.skDrift) {
        row(y, jsc_fmt("%d%s", (int)(S.skDrift), ((S.skDrift == 1) ? " DRIFT TURBO" : " DRIFT TURBOS")), jsc_fmt("+%lld MI", (long long)(((int64_t)(S.skDrift) * 10))), 3);
        y += 11;
    }
    if ((V != NULL) && V->rate) {
        row(y, jsc_fmt("%s MILES AT %dP", miles(S.miles), (int)(V->rate)), pence(gross), 0);
        y += 11;
    } else {
        row(y, jsc_fmt("%s MILES AT 45P", miles(at45)), pence(JSC_N(((int64_t)at45 * 45), 3169)), 0);
        y += 11;
        if (at25 > 0) {
            row(y, jsc_fmt("%s MILES AT 25P", miles(at25)), pence(JSC_N(((int64_t)at25 * 25), 3170)), 0);
            y += 11;
        }
    }
    row(y, "MILEAGE CLAIM", pence(gross), 0);
    y += 13;
    if (S.gantry) {
        row(y, "LESS ULEZ GANTRIES", pence(S.gantry), 0);
        y += 11;
    }
    if (S.penalty) {
        row(y, "LESS SPEED CAMERAS", pence(S.penalty), 0);
        y += 11;
    }
    if (S.zone) {
        row(y, "LESS CONGESTION CHARGE", pence(S.zone), 0);
        y += 11;
    }
    con_hline(jc, 30, (y - 3), 260, 11);
    row((y + 1), "CLAIM SO FAR", pence((gross - ded)), 0);
    if (S.raceBest) {
        row((y + 13), "BEST LAP", lapTime(S.raceBest), 0);
    }
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, "PRESS START", 160, 231, 2, 1);
    }
}

/* drawModeSelect, games/mileage/game.js:3376 */
static void drawModeSelect(void)
{
    con_clear(jc, 6);
    con_text_c(jc, "CHOOSE A MODE", 160, 30, 3, 2);
    int32_t open = anyRivalBeaten();
    for (int32_t i = 0; i < 3; i++) {
        int32_t on = (i == S.modeRow);
        int32_t live = ((i != 2) ? (i != 2) : open);
        int32_t y = JSC_N((80 + ((int64_t)i * 34)), 3382);
        if (on) {
            con_frame(jc, 60, (y - 8), 200, 26, (live ? 3 : 11));
        }
        con_text_c(jc, ma_K_MODE_ROWS.items[i], 160, y, (live ? (on ? 2 : 5) : 11), 2);
    }
    if (open) {
        con_text_c(jc, "ASSESSMENT: ONE RIVAL, EIGHT LIGHTS", 160, 200, 10, 1);
    } else {
        con_text_c(jc, "BEAT A RIVAL IN A GRAND PRIX TO OPEN ASSESSMENT", 160, 200, 10, 1);
    }
    con_text_c(jc, "START TO CHOOSE", 160, 216, 5, 1);
}

/* drawVehSelect, games/mileage/game.js:3393 */
static void drawVehSelect(void)
{
    con_clear(jc, 6);
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[PICKABLE[S.veh]]);
    if (!((V != NULL))) {
        return;
    }
    con_text_c(jc, "CHOOSE A VEHICLE", 160, 12, 3, 1);
    con_text_c(jc, V->name, 160, 30, 2, 2);
    con_frame(jc, 16, 52, 288, 132, 11);
    const struct ma_spr *set = MILEAGE_ASSETS.sprites.veh[PICKABLE[S.veh]];
    const struct ma_spr *spr = ((set != NULL) ? (&set[((S.tick >> 3) & 15)]) : NULL);
    if (spr != NULL) {
        blit2x((&MILEAGE_ASSETS.sprites.shadow), 64, 112);
        blit2x(spr, 64, 110);
    } else {
        int32_t b = V->palBase;
        int32_t bw = JSC_SHL(V->colW, 1);
        int32_t bh = JSC_SHL(V->colH, 1);
        int32_t bx = (64 - (bw >> 1));
        int32_t by = (110 - (bh >> 1));
        con_rect(jc, (bx - 2), (by - 2), (bw + 4), (bh + 4), 1);
        con_rect(jc, bx, by, bw, bh, (b + 1));
        con_rect(jc, (bx + 3), (by + 4), (bw - 6), (bh - 10), (b + 4));
        con_rect(jc, ((bx + (bw >> 1)) - 2), (by - 2), 4, 3, (b + 8));
    }
    static const char *const BARS[4] = { "TOP", "ACC", "GRIP", "TURN" };
    for (int32_t i = 0; i < 4; i++) {
        int32_t y = JSC_N((66 + ((int64_t)i * 16)), 3420);
        con_text(jc, BARS[i], 124, y, 5, 1);
        for (int32_t c = 0; c < 10; c++) {
            con_rect(jc, JSC_I32((158 + ((int64_t)c * 12))), y, 10, 7, ((c < V->bars[i]) ? 3 : 11));
        }
    }
    con_text(jc, V->taxRef, 24, 138, 5, 1);
    con_text(jc, V->chargeLine, 24, 152, 4, 1);
    con_text(jc, jsc_fmt("CLAIMS %s", (V->rate ? jsc_fmt("%dP FLAT", (int)(V->rate)) : "45P THEN 25P")), 24, 166, 8, 1);
    arrow(24, 104, (-1));
    arrow(296, 104, 1);
    con_text_c(jc, jsc_fmt("%d OF %d", (int)((S.veh + 1)), (int)PICKABLE_len), 160, 192, 5, 1);
    con_text_c(jc, "START TO CONFIRM   B TO GO BACK", 160, 216, 5, 1);
}

/* drawTrackSelect, games/mileage/game.js:3467 */
static void drawTrackSelect(void)
{
    con_clear(jc, 6);
    con_text_c(jc, "CHOOSE A TRACK", 160, 12, 3, 1);
    for (int32_t i = 0; i < 8; i++) {
        const struct ma_tracks *t = (&MILEAGE_ASSETS.tracks[i]);
        int32_t on = (i == S.track);
        int32_t y = JSC_N((32 + ((int64_t)i * 21)), 3471);
        int32_t seen = trackSeen(i);
        if (on) {
            con_rect(jc, 10, (y - 4), 300, 20, 15);
        }
        con_text(jc, t->name, 18, y, (seen ? (on ? 2 : 5) : 11), 1);
        con_text(jc, t->date, 186, y, (seen ? (on ? 4 : 10) : 11), 1);
        if (seen) {
            con_text_r(jc, jsc_fmt("%d LAPS", (int)(t->laps)), 302, y, (on ? 8 : 10), 1);
        }
        con_text(jc, (seen ? t->surface : "RACE IT IN A GRAND PRIX TO OPEN IT"), 18, (y + 9), (seen ? (on ? 9 : 11) : 11), 1);
        if (seen && bestLap(i)) {
            con_text_r(jc, jsc_fmt("BEST LAP %s", lapTime(bestLap(i))), 302, (y + 9), (on ? 8 : 10), 1);
        }
    }
    con_text_c(jc, "START TO RACE   B TO GO BACK", 160, 216, 5, 1);
}

/* drawRivalSelect, games/mileage/game.js:3445 */
static void drawRivalSelect(void)
{
    con_clear(jc, 6);
    con_text_c(jc, "CHOOSE A RIVAL", 160, 12, 3, 1);
    for (int32_t i = 0; i < 4; i++) {
        int32_t on = (i == S.rival);
        int32_t open = rivalBeaten(i);
        int32_t y = JSC_N((44 + ((int64_t)i * 30)), 3449);
        if (on) {
            con_frame(jc, 30, (y - 8), 260, 26, (open ? 3 : 11));
        }
        if (open) {
            drawCarIcon(ma_K_RIVAL_ORDER.items[i], 40, y);
        }
        con_text(jc, ma_K_AI_KIND.items[i].name, (open ? 60 : 44), y, (open ? (on ? 2 : 5) : 11), 1);
        if (open) {
            con_text_r(jc, MILEAGE_ASSETS.vehicles[ma_K_RIVAL_ORDER.items[i]].name, 276, y, 10, 1);
        } else {
            con_text(jc, "BEAT IT IN A GRAND PRIX EVENT", 44, (y + 10), 11, 1);
        }
    }
    con_text_c(jc, "EIGHT LIGHTS. PUT IT OFF THE SCREEN, OR GO OFF IT", 160, 196, 10, 1);
    con_text_c(jc, "START TO CHOOSE   B TO GO BACK", 160, 216, 5, 1);
}

/* drawEventCard, games/mileage/game.js:3229 */
static void drawEventCard(void)
{
    con_clear(jc, 6);
    const struct ma_tracks *t = (&MILEAGE_ASSETS.tracks[(S.event % 8)]);
    con_text(jc, jsc_fmt("EVENT %d OF %d", (int)((S.event + 1)), (int)(S.events)), 14, 12, 5, 1);
    con_text(jc, t->date, 14, 30, 4, 2);
    con_text(jc, t->name, 14, 56, 2, 1);
    con_text(jc, t->event, 14, 70, 3, 1);
    con_text(jc, jsc_fmt("%s, %d LAPS", t->surface, (int)(t->laps)), 14, 84, 10, 1);
    int32_t veh = (PICKABLE_len ? PICKABLE[S.veh] : 0);
    int32_t *jsc_t14 = eventRivals(S.event, veh);
    int32_t jsc_t14__len = eventRivals__retlen;
    int32_t *riv = jsc_t14;
    int32_t riv__len = jsc_t14__len;
    con_text(jc, "IN THIS EVENT", 14, 108, 5, 1);
    for (int32_t i = 0; i < riv__len; i++) {
        drawCarIcon(ma_K_RIVAL_ORDER.items[riv[i]], 14, JSC_N((122 + ((int64_t)i * 20)), 3242));
        con_text(jc, ma_K_AI_KIND.items[riv[i]].name, 34, JSC_I32((122 + ((int64_t)i * 20))), 9, 1);
        con_text(jc, ma_K_AI_KIND.items[riv[i]].tag, 34, JSC_I32((131 + ((int64_t)i * 20))), 5, 1);
    }
    con_vline(jc, 178, 100, 96, 11);
    con_text(jc, "STANDINGS", 190, 108, 5, 1);
    static int32_t order[5];
    int32_t order_len = 5;
    order[0] = 0;
    order[1] = 1;
    order[2] = 2;
    order[3] = 3;
    order[4] = 4;
    for (int32_t i = 1; i < order_len; i++) {
        int32_t v = order[i];
        int32_t j = (i - 1);
        while ((j >= 0) && (PTS[order[j]] < PTS[v])) {
            order[(j + 1)] = order[j];
            j--;
        }
        order[(j + 1)] = v;
    }
    for (int32_t i = 0; i < order_len; i++) {
        int32_t k = order[i];
        int32_t y = JSC_N((122 + ((int64_t)i * 13)), 3257);
        drawCarIcon(((k == 4) ? veh : ma_K_RIVAL_ORDER.items[k]), 184, y);
        con_text(jc, driverName(k), 204, y, ((k == 4) ? 2 : 5), 1);
        con_text_r(jc, jsc_fmt("%d", (int)(PTS[k])), 306, y, ((k == 4) ? 4 : 10), 1);
    }
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, "PRESS START", 160, 210, 2, 1);
    }
}

/* drawTable, games/mileage/game.js:3275 */
static void drawTable(void)
{
    con_clear(jc, 6);
    con_text_c(jc, "THE TAX YEAR", 160, 10, 3, 2);
    con_text(jc, "DATE", 14, 32, 5, 1);
    con_text(jc, "EVENT", 74, 32, 5, 1);
    con_text(jc, "POS", 196, 32, 5, 1);
    con_text(jc, "PTS", 232, 32, 5, 1);
    con_text_r(jc, "CLAIM", 306, 32, 5, 1);
    con_hline(jc, 14, 42, 292, 11);
    for (int32_t i = 0; i < 8; i++) {
        int32_t y = JSC_N((48 + ((int64_t)i * 20)), 3285);
        int32_t done = (i < EVENT_ROWS_len);
        const struct ma_tracks *t = (&MILEAGE_ASSETS.tracks[i]);
        struct mag_EVENT_ROWS *r = (done ? (&EVENT_ROWS[i]) : NULL);
        con_text(jc, t->date, 14, y, (done ? 4 : 11), 1);
        con_text(jc, shortName(t->name, 19), 74, y, (done ? 2 : 11), 1);
        if (!done) {
            continue;
        }
        con_text(jc, jsc_fmt("%d", (int)(r->place)), 202, y, 3, 1);
        con_text(jc, jsc_fmt("%d", (int)(r->pts)), 238, y, 3, 1);
        con_text_r(jc, pence(r->claim), 306, y, 8, 1);
    }
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, ((S.event >= S.events) ? "PRESS START FOR THE COMPUTATION" : "PRESS START"), 160, 222, 2, 1);
    }
}

/* drawComputation, games/mileage/game.js:3301 */
static void drawComputation(void)
{
    con_clear(jc, 6);
    struct mag_computation_ret *c = computation();
    con_text_c(jc, "TAX COMPUTATION", 160, 8, 3, 2);
    con_text(jc, c->V->name, 14, 30, 5, 1);
    con_hline(jc, 14, 40, 292, 11);
    int32_t at45 = ((S.miles < 10000) ? S.miles : 10000);
    int32_t at25 = (S.miles - at45);
    int32_t y = 48;
    row(y, "BUSINESS MILES", miles(S.miles), 0);
    y += 12;
    if (c->V->rate) {
        row(y, jsc_fmt("%s MILES AT %dP", miles(S.miles), (int)(c->V->rate)), pence(c->gross), 0);
        y += 12;
    } else {
        row(y, jsc_fmt("%s AT 45P", miles(at45)), pence(JSC_N(((int64_t)at45 * 45), 3315)), 0);
        y += 12;
        row(y, jsc_fmt("%s AT 25P", miles(at25)), pence(JSC_N(((int64_t)at25 * 25), 3316)), 0);
        y += 12;
    }
    row(y, "MILEAGE CLAIM", pence(c->gross), 0);
    y += 14;
    row(y, (c->V->flat ? "LESS VAN BENEFIT CHARGE" : "LESS BENEFIT IN KIND"), pence(c->bik), 0);
    y += 12;
    row(y, "LESS CHARGES AND PENALTIES", pence(c->ded), 0);
    y += 12;
    con_hline(jc, 14, (y - 3), 292, 11);
    int32_t payable = (c->net < 0);
    row((y + 2), (payable ? "PAYABLE BY 31 JANUARY" : "REFUND DUE"), pence((payable ? (-(c->net)) : c->net)), 0);
    y += 22;
    con_text(jc, "CHAMPIONSHIP", 14, y, 5, 1);
    con_text_r(jc, ((c->place == 1) ? "CHAMPION" : jsc_fmt("PLACED %d", (int)(c->place))), 306, y, 2, 1);
    y += 14;
    con_text(jc, "THE CLAIM", 14, y, 5, 1);
    con_text_r(jc, ma_K_RANKS.items[c->rank], 306, y, ((c->rank == 0) ? 8 : ((c->rank == 3) ? 7 : 4)), 1);
    y += 14;
    if (c->rank == 1) {
        con_text(jc, ((c->place == 1) ? jsc_fmt("CLEAN CLAIM FROM %s", pence(c->V->rankClean)) : jsc_fmt("CLEAN CLAIM NEEDS THE CHAMPIONSHIP AND %s", pence(c->V->rankClean))), 14, y, 10, 1);
    } else if (c->rank == 2) {
        con_text(jc, jsc_fmt("ACCEPTED AS FILED FROM %s", pence(c->V->rankAccepted)), 14, y, 10, 1);
    } else if (c->rank == 3) {
        con_text(jc, jsc_fmt("ENQUIRY OPENED FROM %s", pence(c->V->rankEnquiry)), 14, y, 10, 1);
    }
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, "PRESS START", 160, 228, 5, 1);
    }
}

/* drawTitle, games/mileage/game.js:3344 */
static void drawTitle(void)
{
    con_clear(jc, 6);
    con_text_c(jc, "MILEAGE ALLOWANCE", 160, 88, 3, 2);
    con_text_c(jc, "45P A MILE FOR THE FIRST TEN THOUSAND", 160, 112, 4, 1);
    for (int32_t i = 0; i < PICKABLE_len; i++) {
        int32_t x = JSC_N(((((S.tick >> 1) + ((int64_t)i * 44)) % 440) - 60), 3351);
        const struct ma_spr *set = MILEAGE_ASSETS.sprites.veh[PICKABLE[i]];
        const struct ma_spr *spr = ((set != NULL) ? (&set[0]) : NULL);
        if (!((spr != NULL))) {
            con_rect(jc, (x - 7), 140, 14, 10, 4);
            continue;
        }
        con_blit(jc, (const con_sprite_t *)((&MILEAGE_ASSETS.sprites.shadow)), x, 147, 0, NULL);
        con_blit(jc, (const con_sprite_t *)(spr), x, 146, 0, NULL);
    }
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, "PRESS START", 160, 180, 2, 1);
    }
    struct mag_bestClaim_ret *best = bestClaim();
    if ((best != NULL) && 1) {
        int32_t payable = (best->net < 0);
        con_text_c(jc, jsc_fmt("BEST CLAIM %s%s", (payable ? "PAYABLE " : ""), pence((payable ? (-(best->net)) : best->net))), 160, 199, 5, 1);
        con_text_c(jc, MILEAGE_ASSETS.vehicles[best->veh].name, 160, 211, 5, 1);
        con_text_c(jc, ma_K_RANKS.items[best->rank], 160, 223, ((best->rank == 0) ? 8 : ((best->rank == 3) ? 7 : 4)), 1);
    }
}

/* drawBanner, games/mileage/game.js:3113 */
static void drawBanner(void)
{
    if ((S.banT <= 0) || !(jsc_truthy_s(jsc_sval(&S.banText)))) {
        return;
    }
    int32_t w = (con_text_w(jc, jsc_sval(&S.banText), 2) + 16);
    con_rect(jc, (160 - (w >> 1)), 30, w, 20, 1);
    con_text_c(jc, jsc_sval(&S.banText), 160, 35, 2, 2);
}

/* drawDev, games/mileage/game.js:3189 */
static void drawDev(void)
{
    con_rect(jc, 0, 176, 320, 64, 1);
    con_text(jc, jsc_fmt("SEED %d%s", (int)(S.seed), (S.demo ? "  DEMO" : "")), 4, 180, 4, 1);
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        int32_t y = JSC_N((192 + ((int64_t)i * 10)), 3193);
        con_text(jc, jsc_fmt("%d L%d P%d STILL %d/%d STUCK %d", (int)((i + 1)), (int)(c->lap), (int)((c->prog >> 12)), (int)(c->still), (int)(c->stillMax), (int)(c->stuck)), 4, y, ((i == 0) ? 2 : 5), 1);
    }
}

/* gpMoney, games/mileage/game.js:3582 */
static int32_t gpMoney(void)
{
    return ((cars_len && (S.mode == 8)) ? computation()->net : 0);
}

/* gpPlacing, games/mileage/game.js:3583 */
static int32_t gpPlacing(void)
{
    return ((cars_len && (S.mode == 8)) ? computation()->place : 0);
}

/* gpRank, games/mileage/game.js:3584 */
static int32_t gpRank(void)
{
    return ((cars_len && (S.mode == 8)) ? computation()->rank : 0);
}

/* coverCar, games/mileage/game.js:377 */
static void coverCar(int32_t x, int32_t y, int32_t base, int32_t lamps)
{
    if ((x < (-10)) || (x > 60)) {
        return;
    }
    con_rect(jc, jcx + (x), jcy + (y), 8, 6, 1);
    con_rect(jc, jcx + ((x + 1)), jcy + ((y + 1)), 6, 4, (base + 1));
    con_rect(jc, jcx + ((x + 2)), jcy + ((y + 2)), 3, 2, (base + 4));
    if (lamps) {
        con_pixel(jc, jcx + ((x + 7)), jcy + ((y + 1)), (base + 8));
        con_pixel(jc, jcx + ((x + 7)), jcy + ((y + 4)), (base + 8));
    }
}

/* loadTrack, games/mileage/game.js:646 */
static struct mag_loadTrack_ret *loadTrack(const char *key_2)
{
    const struct ma_tracks *t = NULL;
    for (int32_t i = 0; i < 8; i++) {
        if (jsc_streq(MILEAGE_ASSETS.tracks[i].key, key_2)) {
            t = (&MILEAGE_ASSETS.tracks[i]);
        }
    }
    if (!((t != NULL))) {
        return NULL;
    }
    static int16_t *checkOf;
    if (!checkOf) checkOf = (int16_t *)jsc_alloc_zero(6144);
    memset(checkOf, 0, 6144);
    for (int32_t jsc_k15 = 0; jsc_k15 < 3072; jsc_k15++) checkOf[jsc_k15] = (int16_t)(uint16_t)((-1));
    for (int32_t i = 0; i < t->checkTiles_len; i++) {
        checkOf[t->checkTiles[i]] = (int16_t)(uint16_t)(t->checkIndex[i]);
    }
    static struct mag_loadTrack_ret *jsc_ret652;
    static int32_t jsc_ret652_i;
    if (!jsc_ret652) jsc_ret652 = (struct mag_loadTrack_ret *)jsc_alloc_zero(16 * sizeof(struct mag_loadTrack_ret));
    struct mag_loadTrack_ret *jsc_ret652_p = &jsc_ret652[jsc_ret652_i];
    jsc_ret652_i = (jsc_ret652_i + 1) % 16;
    *jsc_ret652_p = (struct mag_loadTrack_ret){ .key = jsc_str(t->key), .name = jsc_str(t->name), .date = jsc_str(t->date), .event = jsc_str(t->event), .surface = jsc_str(t->surface), .laps = (t->laps | 0), .map = t->map, .map_len = t->map_len, .attr = MILEAGE_ASSETS.tiles.attr, .attr_len = 1024, .path = t->path, .path_len = t->path_len, .head = t->segHead, .head_len = t->segHead_len, .len = t->segLen, .len_len = t->segLen_len, .recip = t->segRecip, .recip_len = t->segRecip_len, .segs = t->segHead_len, .pathLen = t->pathLen, .checkOf = checkOf, .checkOf_len = 3072, .checkProg = t->checkProg, .checkProg_len = t->checkProg_len, .checkCount = t->checkCount, .spawn = t->spawn, .spawn_len = t->spawn_len, .props = t->props, .props_len = t->props_len, .spawnTiles = t->spawnTiles, .spawnTiles_len = t->spawnTiles_len };
    return jsc_ret652_p;
}

/* makeCar, games/mileage/game.js:808 */
static struct mag_makeCar_ret *makeCar(int32_t vi, int32_t x_2, int32_t y_2, int32_t h_2)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[vi]);
    static struct mag_makeCar_ret *jsc_ret810;
    static int32_t jsc_ret810_i;
    if (!jsc_ret810) jsc_ret810 = (struct mag_makeCar_ret *)jsc_alloc_zero(16 * sizeof(struct mag_makeCar_ret));
    struct mag_makeCar_ret *jsc_ret810_p = &jsc_ret810[jsc_ret810_i];
    jsc_ret810_i = (jsc_ret810_i + 1) % 16;
    *jsc_ret810_p = (struct mag_makeCar_ret){ .veh = vi, .perf = vi, .x = x_2, .y = y_2, .vx = 0, .vy = 0, .h = h_2, .z = 0, .vz = 0, .mass = ((V != NULL) ? V->mass : 5), .slickT = 0, .boostT = 0, .shield = 0, .driftT = 0, .draftT = 0, .lap = 0, .cp = 0, .cpRun = 0, .seg = 0, .prog = 0, .miles = 0, .state = 0, .stateT = 0, .offT = 0, .lastCell = (-1), .band = 256, .held = 0, .place = 0, .ai = NULL, .corner = 0, .lat = 0, .fwd = 0, .slowT = 0, .spinT = 0, .hazT = 0, .safeT = 0, .markT = 0, .pickCool = 0, .propMask = 0, .lastWithin = 0, .back = 0, .ahead = 0, .moved = 0, .carriedLen = 0, .far = 0, .whole = 0, .lastProg = 0, .prevProg = 0, .lapStart = 0, .still = 0, .stillMax = 0, .stuck = 0, .winT = 0, .winProg = 0, .bestProg = 0, .stallT = 0, .ported = 0, .winPorted = 0 };
    return jsc_ret810_p;
}

/* aiFor, games/mileage/game.js:2194 */
static struct mag_aiFor_ret *aiFor(int32_t i)
{
    static struct mag_aiFor_ret *jsc_ret2195;
    static int32_t jsc_ret2195_i;
    if (!jsc_ret2195) jsc_ret2195 = (struct mag_aiFor_ret *)jsc_alloc_zero(16 * sizeof(struct mag_aiFor_ret));
    struct mag_aiFor_ret *jsc_ret2195_p = &jsc_ret2195[jsc_ret2195_i];
    jsc_ret2195_i = (jsc_ret2195_i + 1) % 16;
    *jsc_ret2195_p = (struct mag_aiFor_ret){ .k = (&ma_K_AI_KIND.items[(i % 4)]), .kind = (i % 4), .misT = 0, .misDir = 0, .avoidT = 0, .avoidDir = 0, .shuntT = 0, .aheadPrev = 0, .stillT = 0, .lastProg = 0, .backT = 0, .backDir = 1, .pickT = 0 };
    return jsc_ret2195_p;
}

/* cellOf, games/mileage/game.js:773 */
static int32_t cellOf(int32_t x_3, int32_t y_3)
{
    int32_t tx = ((x_3 >> (8 & 31)) >> (4 & 31));
    int32_t ty = ((y_3 >> (8 & 31)) >> (4 & 31));
    if ((((tx < 0) || (ty < 0)) || (tx >= 64)) || (ty >= 48)) {
        return (-1);
    }
    return JSC_N((((int64_t)ty * 64) + tx), 776);
}

/* updateProgress, games/mileage/game.js:1237 */
static void updateProgress(struct mag_makeCar_ret *c_2)
{
    int32_t n = segCount();
    int32_t guard = 4;
    int32_t along = 0;
    int32_t i = c_2->seg;
    while (guard-- > 0) {
        along = (JSC_I32((((int64_t)((c_2->x - segX(i))) * fx_cos(segH(i))) + ((int64_t)((c_2->y - segY(i))) * fx_sin(segH(i))))) >> (8 & 31));
        if (along >= segL(i)) {
            if ((i + 1) >= n) {
                i = 0;
                if (c_2->back > 0) {
                    c_2->back--;
                } else {
                    c_2->ahead = 1;
                }
            } else {
                i = (i + 1);
            }
            continue;
        }
        if (along < 0) {
            if (i == 0) {
                i = (n - 1);
                if (c_2->ahead > 0) {
                    c_2->ahead = 0;
                } else {
                    c_2->back++;
                }
            } else {
                i = (i - 1);
            }
            continue;
        }
        break;
    }
    c_2->seg = i;
    if (along < 0) {
        along = 0;
    }
    if (along > segL(i)) {
        along = segL(i);
    }
    int32_t within = (JSC_I32(((int64_t)along * TR.t->recip[i])) >> (16 & 31));
    if (within > 4095) {
        within = 4095;
    }
    if (within < 0) {
        within = 0;
    }
    c_2->prog = JSC_N(((((int64_t)(((c_2->lap + c_2->ahead) - c_2->back)) * pathLen()) + ((int64_t)i * 4096)) + within), 1258);
    int32_t fw = JSC_N((c_2->prog - ((int64_t)(c_2->lap) * pathLen())), 1261);
    if (fw > c_2->far) {
        c_2->far = fw;
    }
}

/* pathLen, games/mileage/game.js:1219 */
static int32_t pathLen(void)
{
    return ((TR.t != NULL) ? TR.t->pathLen : 4096);
}

/* spawnPickups, games/mileage/game.js:1955 */
static void spawnPickups(void)
{
    pickups_len = 0;
    const uint16_t *tiles = ((TR.t != NULL) ? TR.t->spawnTiles : NULL);
    int32_t tiles__len = ((TR.t != NULL) ? TR.t->spawnTiles_len : 0);
    if (!((tiles != NULL)) || !tiles__len) {
        return;
    }
    int32_t want = ((tiles__len < 6) ? tiles__len : 6);
    int32_t step = fx_floor(fx_div(tiles__len, want));
    if (step < 1) {
        step = 1;
    }
    for (int32_t i = 0; i < want; i++) {
        int32_t cell = tiles[JSC_N((((int64_t)i * step) % tiles__len), 1964)];
        int32_t tx = (cell % 64);
        int32_t ty = fx_floor(fx_div((cell - tx), 64));
        (JSC_PUSH_CHECK(pickups_len, 8, "pickups (room 8; set capacity in tools/jsc/carts/mileage.json)", 1966), pickups[pickups_len] = (struct mag_pickups){ .cell = cell, .x = JSC_N(((int64_t)((JSC_SHL(tx, 4) + 8)) * 256), 1968), .y = JSC_N(((int64_t)((JSC_SHL(ty, 4) + 8)) * 256), 1969), .kind = rollPickup(), .backT = 0 }, pickups_len++);
    }
}

/* snapCamera, games/mileage/game.js:1577 */
static void snapCamera(void)
{
    struct mag_makeCar_ret *lead = leaderCar();
    cam.x = fx_clamp((lead->x - 40960), 0, 180224);
    cam.y = fx_clamp((lead->y - 30720), 0, 135168);
}

/* anyRivalBeaten, games/mileage/game.js:745 */
static int32_t anyRivalBeaten(void)
{
    return (con_dev() || (SAVE[1] != 0));
}

/* startGrandPrix, games/mileage/game.js:2617 */
static void startGrandPrix(void)
{
    S.gp = 1;
    S.gpTicks = 0;
    S.event = 0;
    S.events = 8;
    if (con_dev()) {
        int32_t want = (JSC_I32(jsc_num(con_arg("events"))) | 0);
        if ((want > 0) && (want < S.events)) {
            S.events = want;
        }
    }
    S.miles = 0;
    S.penalty = 0;
    S.gantry = 0;
    S.zone = 0;
    for (int32_t i = 0; i < PTS_len; i++) {
        PTS[i] = 0;
    }
    EVENT_ROWS_len = 0;
    S.mode = 6;
}

/* rivalBeaten, games/mileage/game.js:744 */
static int32_t rivalBeaten(int32_t k)
{
    return (con_dev() || ((SAVE[1] & JSC_SHL(1, k)) != 0));
}

/* trackSeen, games/mileage/game.js:746 */
static int32_t trackSeen(int32_t i_2)
{
    return ((con_dev() || ((SAVE[2] & JSC_SHL(1, i_2)) != 0)) || (i_2 == 0));
}

/* startAssessment, games/mileage/game.js:1868 */
static void startAssessment(void)
{
    startAssessNow(0, 0, 0);
}

/* startEvent, games/mileage/game.js:2642 */
static void startEvent(void)
{
    int32_t veh = (PICKABLE_len ? PICKABLE[S.veh] : 0);
    int32_t seed = (((JSC_I32(((int64_t)(((int32_t)jc->tick)) * INT64_C(2654435761))) ^ JSC_SHL(veh, 13)) ^ S.presses) | 0);
    S.seed = seed;
    S.paused = 0;
    S.demo = 0;
    S.track = (S.event % 8);
    int32_t *jsc_t16 = eventRivals(S.event, veh);
    int32_t jsc_t16__len = eventRivals__retlen;
    if (!(startRace(MILEAGE_ASSETS.tracks[S.track].key, veh, jsc_t16, seed, 0))) {
        return;
    }
}

/* recordBest, games/mileage/game.js:722 */
static void recordBest(void)
{
    struct mag_computation_ret *c = computation();
    struct mag_bestClaim_ret *had = bestClaim();
    if ((had != NULL) && (had->net >= c->net)) {
        return;
    }
    int32_t n = (c->net | 0);
    SAVE[3] = (uint8_t)((n & 255));
    SAVE[4] = (uint8_t)(((n >> 8) & 255));
    SAVE[5] = (uint8_t)(((n >> 16) & 255));
    SAVE[6] = (uint8_t)(((n >> 24) & 255));
    SAVE[7] = (uint8_t)(((cars_len ? cars[0].veh : 0) + 1));
    SAVE[8] = (uint8_t)((c->rank & 3));
    saveNow();
}

/* computation, games/mileage/game.js:2674 */
static struct mag_computation_ret *computation(void)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[(cars_len ? cars[0].veh : 0)]);
    int32_t gross = claim(S.miles, ((V != NULL) ? V->rate : 0));
    int32_t bik = charge(V, S.events);
    int32_t ded = ((S.penalty + S.gantry) + S.zone);
    int32_t net = ((gross - bik) - ded);
    int32_t place = 1;
    for (int32_t i = 0; i < PTS_len; i++) {
        if ((i != 4) && (PTS[i] > PTS[4])) {
            place++;
        }
    }
    int32_t rank = rankOf(net, V, (place == 1));
    static struct mag_computation_ret *jsc_ret2683;
    static int32_t jsc_ret2683_i;
    if (!jsc_ret2683) jsc_ret2683 = (struct mag_computation_ret *)jsc_alloc_zero(16 * sizeof(struct mag_computation_ret));
    struct mag_computation_ret *jsc_ret2683_p = &jsc_ret2683[jsc_ret2683_i];
    jsc_ret2683_i = (jsc_ret2683_i + 1) % 16;
    *jsc_ret2683_p = (struct mag_computation_ret){ .gross = gross, .bik = bik, .ded = ded, .net = net, .place = place, .rank = rank, .V = V };
    return jsc_ret2683_p;
}

/* openEnvelope, games/mileage/game.js:2016 */
static void openEnvelope(struct mag_makeCar_ret *c_3)
{
    int32_t roll = con_range(jc, 6);
    if (S.assess && ((roll == 0) || (roll == 1))) {
        if (c_3 == (&cars[0])) {
            banner("EMPTY ENVELOPE", 70);
        }
        return;
    }
    if (roll == 0) {
        bankMiles(c_3, 600);
        if (c_3 == (&cars[0])) {
            banner("600 MILES", 70);
        }
        return;
    }
    if (roll == 1) {
        if (c_3 == (&cars[0])) {
            S.penalty = (S.penalty + 4000);
            banner("PENALTY 4000P", 70);
        }
        return;
    }
    if (roll == 2) {
        for (int32_t i = 0; i < cars_len; i++) {
            if ((&cars[i]) != c_3) {
                cars[i].slowT = 120;
            }
        }
        if (c_3 == (&cars[0])) {
            banner("RIVALS SLOWED", 70);
        } else {
            banner("YOU ARE SLOWED", 70);
        }
        return;
    }
    if (roll == 3) {
        c_3->slowT = 120;
        if (c_3 == (&cars[0])) {
            banner("YOU ARE SLOWED", 70);
        }
        return;
    }
    if (roll == 4) {
        c_3->boostT = 90;
        return;
    }
    c_3->shield = 1;
}

/* banner, games/mileage/game.js:1697 */
static void banner(const char *text, int32_t ticks)
{
    S.banText = jsc_str(text);
    S.banT = ticks;
}

/* bankMiles, games/mileage/game.js:1028 */
static void bankMiles(struct mag_makeCar_ret *c_4, int32_t n)
{
    if (S.assess) {
        return;
    }
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_4->veh]);
    c_4->miles = (c_4->miles + n);
    if (c_4 != (&cars[0])) {
        return;
    }
    int32_t before = S.miles;
    S.miles = (S.miles + n);
    play(ma_K_SFX.miles, 1);
    if ((!(((V != NULL) && V->rate)) && (before < 10000)) && (S.miles >= 10000)) {
        S.stampT = 30;
        play(ma_K_SFX.rate, 2);
    }
}

/* stepCamera, games/mileage/game.js:1567 */
static void stepCamera(void)
{
    struct mag_makeCar_ret *lead = leaderCar();
    struct mag_makeCar_ret *you = (&cars[0]);
    int32_t bx = ((you->x - lead->x) >> (1 & 31));
    int32_t by = ((you->y - lead->y) >> (1 & 31));
    bx = fx_clamp(bx, (-12288), 12288);
    by = fx_clamp(by, (-9216), 9216);
    cam.x = (cam.x + ((((lead->x + bx) - 40960) - cam.x) >> (3 & 31)));
    cam.y = (cam.y + ((((lead->y + by) - 30720) - cam.y) >> (3 & 31)));
    cam.x = fx_clamp(cam.x, 0, 180224);
    cam.y = fx_clamp(cam.y, 0, 135168);
}

/* stepCar, games/mileage/game.js:837 */
static void stepCar(struct mag_makeCar_ret *c_5, struct mag_CTL *ctl)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_5->veh]);
    const struct ma_vehicles *P = (&MILEAGE_ASSETS.vehicles[c_5->perf]);
    if ((!((V != NULL)) || !((P != NULL))) || !((TR.t != NULL))) {
        return;
    }
    if (c_5->state == 1) {
        stepFall(c_5);
        return;
    }
    int32_t cell = cellOf(c_5->x, c_5->y);
    int32_t id = idAt(cell);
    int32_t fl = ((cell < 0) ? 2 : aFlags(id));
    int32_t keep = fx_mul(aGrip(id), P->latKeep);
    int32_t drag = aDrag(id);
    if (fl & 8) {
        drag = scaleDrag(drag, 384);
    }
    if (c_5->slickT > 0) {
        c_5->slickT--;
        keep = 252;
    }
    if (c_5->hazT > 0) {
        c_5->hazT--;
    }
    if (fl & 16) {
        c_5->slickT = 30;
    }
    int32_t speed = fx_dist(c_5->vx, c_5->vy);
    int32_t ref = ((speed < 1024) ? speed : 1024);
    int32_t turn = (JSC_I32(((int64_t)(P->turn) * ref)) >> 10);
    if (ctl->brake && (ctl->steer != 0)) {
        turn = fx_mul(turn, 427);
        keep = scaleGrip(keep, 85);
    }
    if (!((c_5->ai != NULL))) {
        if ((ctl->brake && (ctl->steer != 0)) && (speed > fx_mul(P->top, 128))) {
            if (++c_5->driftT == 36) {
                play(ma_K_SFX.ready, 2);
            }
        } else {
            if (c_5->driftT >= 36) {
                if (c_5->boostT < 54) {
                    c_5->boostT = 54;
                }
                play(ma_K_SFX.turbo, 4);
                if (((c_5 == (&cars[0])) && !(S.demo)) && (S.skDrift < 5)) {
                    S.skDrift++;
                    bankMiles(c_5, 10);
                }
                spawnPart(3, c_5->x, c_5->y, (-((c_5->vx >> (1 & 31)))), (-((c_5->vy >> (1 & 31)))), 18);
            }
            c_5->driftT = 0;
        }
    }
    if (c_5->spinT > 0) {
        c_5->spinT--;
        c_5->h = ((c_5->h + 1024) & 65535);
    } else if (ctl->steer != 0) {
        c_5->h = (JSC_I32((c_5->h + ((int64_t)turn * ctl->steer))) & 65535);
    }
    int32_t hh = ((c_5->h >> 8) & 255);
    int32_t s = fx_sin(hh);
    int32_t co = fx_cos(hh);
    int32_t fwd = (JSC_I32((((int64_t)(c_5->vx) * co) + ((int64_t)(c_5->vy) * s))) >> (8 & 31));
    int32_t lat = (JSC_I32((((int64_t)((-(c_5->vx))) * s) + ((int64_t)(c_5->vy) * co))) >> (8 & 31));
    int32_t top = P->top;
    int32_t acc = P->accel;
    if (fl & 8) {
        top = fx_mul(top, 205);
    }
    if (c_5->boostT > 0) {
        c_5->boostT--;
        top = fx_mul(top, 333);
        acc = fx_mul(acc, 384);
    }
    int32_t wake = 0;
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *o = (&cars[i]);
        if (((o == c_5) || (o->state != 0)) || (o->z > 0)) {
            continue;
        }
        int32_t wx = (o->x - c_5->x);
        int32_t wy = (o->y - c_5->y);
        if (fx_dist(wx, wy) >= 16384) {
            continue;
        }
        if ((JSC_I32((((int64_t)co * wx) + ((int64_t)s * wy))) >> (8 & 31)) <= 0) {
            continue;
        }
        int32_t side = (JSC_I32((((int64_t)co * wy) - ((int64_t)s * wx))) >> (8 & 31));
        if (((side < 0) ? (-side) : side) < 2304) {
            wake = 1;
        }
    }
    if (wake) {
        c_5->draftT = 8;
    } else if (c_5->draftT > 0) {
        c_5->draftT--;
    }
    if ((c_5->draftT > 0) && ctl->throttle) {
        top = fx_mul(top, 288);
        acc = fx_mul(acc, 320);
    }
    if (c_5->slowT > 0) {
        c_5->slowT--;
        top = fx_mul(top, 205);
    }
    top = fx_mul(top, c_5->band);
    if (ctl->throttle) {
        fwd += acc;
    }
    if (ctl->brake) {
        fwd -= (((!((c_5->ai != NULL)) && ctl->throttle) && (ctl->steer != 0)) ? (P->brake >> (2 & 31)) : P->brake);
    }
    if (fwd > top) {
        fwd = top;
    }
    int32_t rev = (-(fx_mul(top, 85)));
    if (fwd < rev) {
        fwd = rev;
    }
    lat = fx_mul(lat, keep);
    fwd = fx_mul(fwd, drag);
    c_5->lat = lat;
    c_5->fwd = fwd;
    c_5->vx = (JSC_I32((((int64_t)fwd * co) - ((int64_t)lat * s))) >> (8 & 31));
    c_5->vy = (JSC_I32((((int64_t)fwd * s) + ((int64_t)lat * co))) >> (8 & 31));
    if ((c_5->z > 0) || (c_5->vz != 0)) {
        c_5->vz = (c_5->vz - 24);
        c_5->z = (c_5->z + c_5->vz);
        if (c_5->z <= 0) {
            c_5->z = 0;
            c_5->vz = 0;
            if (c_5 == (&cars[0])) {
                play(ma_K_SFX.bump, 1);
            }
        }
    } else if ((fl & 4) && (fwd > 320)) {
        c_5->vz = fx_clamp((fx_div(540672, JSC_SHL(fwd, 1)) >> 8), 300, 900);
        c_5->z = 1;
    }
    int32_t ox = c_5->x;
    int32_t hit = 0;
    c_5->x = (c_5->x + c_5->vx);
    if ((c_5->z == 0) && boxWall(c_5, V)) {
        c_5->x = ox;
        c_5->vx = ((-(c_5->vx)) >> (2 & 31));
        hit++;
    }
    int32_t oy = c_5->y;
    c_5->y = (c_5->y + c_5->vy);
    if ((c_5->z == 0) && boxWall(c_5, V)) {
        c_5->y = oy;
        c_5->vy = ((-(c_5->vy)) >> (2 & 31));
        hit++;
    }
    if (hit == 2) {
        c_5->vx = (-(fx_mul(co, 128)));
        c_5->vy = (-(fx_mul(s, 128)));
        c_5->corner = 1;
    }
    if (c_5->markT > 0) {
        c_5->markT--;
    }
    if (c_5->pickCool > 0) {
        c_5->pickCool--;
    }
    if (c_5->safeT > 0) {
        c_5->safeT--;
    } else if ((c_5->z == 0) && boxFall(c_5, V)) {
        if (c_5->place > 0) {
            placeAtCheckpoint(c_5, c_5->cp);
            return;
        }
        c_5->state = 1;
        c_5->stateT = 45;
        return;
    }
    int32_t now = cellOf(c_5->x, c_5->y);
    if (now != c_5->lastCell) {
        c_5->lastCell = now;
        enterCell(c_5, now);
    }
}

/* aiStep, games/mileage/game.js:2273 */
static struct mag_CTL *aiStep(struct mag_makeCar_ret *c_6)
{
    struct mag_aiFor_ret *a = c_6->ai;
    CTL.steer = 0;
    CTL.throttle = 1;
    CTL.brake = 0;
    if (!((a != NULL)) || !((TR.t != NULL))) {
        return (&CTL);
    }
    const struct ma_items *k = a->k;
    int32_t n = segCount();
    if (c_6->corner) {
        c_6->corner = 0;
        a->stillT = 21;
    } else if (fx_dist(c_6->vx, c_6->vy) > 48) {
        a->stillT = 0;
    } else {
        a->stillT++;
    }
    if (a->stillT > 20) {
        a->stillT = 0;
        a->backT = 40;
        a->backDir = freeSide(c_6);
    }
    if (a->backT > 0) {
        a->backT--;
        CTL.throttle = 0;
        CTL.brake = 1;
        CTL.steer = a->backDir;
        if (a->backT == 0) {
            a->avoidT = 8;
            a->avoidDir = a->backDir;
        }
        return (&CTL);
    }
    int32_t speedNow = fx_dist(c_6->vx, c_6->vy);
    int32_t ti = ((c_6->seg + k->look) % n);
    int32_t side = ((segH(ti) + 64) & 255);
    int32_t tx = (segX(ti) + fx_mul(fx_cos(side), k->bias));
    int32_t ty = (segY(ti) + fx_mul(fx_sin(side), k->bias));
    if (k->shunt && (c_6 != (&cars[0]))) {
        struct mag_makeCar_ret *you = (&cars[0]);
        int32_t ah = ((c_6->prog > you->prog) ? 1 : 0);
        if ((a->aheadPrev && !ah) && (fx_dist((you->x - c_6->x), (you->y - c_6->y)) < 12288)) {
            a->shuntT = 24;
        }
        a->aheadPrev = ah;
        if (a->shuntT > 0) {
            a->shuntT--;
            tx = you->x;
            ty = you->y;
        }
    }
    int32_t steer = steerToward(c_6, tx, ty, k->gain);
    int32_t hole = 0;
    if (a->avoidT > 0) {
        a->avoidT--;
        steer = a->avoidDir;
    }
    int32_t hh = ((c_6->h >> 8) & 255);
    int32_t fxh = fx_cos(hh);
    int32_t fyh = fx_sin(hh);
    int32_t near = flagsAt(JSC_N((c_6->x + ((int64_t)fxh * k->avoid)), 2330), JSC_N((c_6->y + ((int64_t)fyh * k->avoid)), 2330));
    int32_t far = flagsAt(JSC_N((c_6->x + ((int64_t)fxh * JSC_SHL(k->avoid, 1))), 2331), JSC_N((c_6->y + ((int64_t)fyh * JSC_SHL(k->avoid, 1))), 2331));
    int32_t ramp = ((near | far) & 4);
    int32_t block = (ramp ? 0 : ((near | far) & 35));
    if (block) {
        if (a->avoidT <= 0) {
            a->avoidDir = steerToward(c_6, tx, ty, 64);
            if (a->avoidDir == 0) {
                a->avoidDir = 1;
            }
            a->avoidT = 8;
        }
        steer = a->avoidDir;
        if (near & 2) {
            hole = 1;
        }
    }
    struct mag_makeCar_ret *ahead = nearestAhead(c_6, 7680);
    if (ahead != NULL) {
        int32_t hx = fx_cos(hh);
        int32_t hy = fx_sin(hh);
        int32_t cx = (ahead->x - c_6->x);
        int32_t cy = (ahead->y - c_6->y);
        int32_t side = (JSC_I32((((int64_t)hx * cy) - ((int64_t)hy * cx))) >> (8 & 31));
        steer = ((side > 0) ? (-1) : 1);
        if (fx_dist(cx, cy) < 4608) {
            CTL.throttle = 0;
        }
    } else {
        struct mag_makeCar_ret *lure = nearestAhead(c_6, 16384);
        if ((((lure != NULL) && (a->avoidT <= 0)) && (steer == 0)) && !block) {
            int32_t lx = (lure->x - c_6->x);
            int32_t ly = (lure->y - c_6->y);
            int32_t lside = (JSC_I32((((int64_t)(fx_cos(hh)) * ly) - ((int64_t)(fx_sin(hh)) * lx))) >> (8 & 31));
            if (lside > 1152) {
                steer = 1;
            } else if (lside < (-1152)) {
                steer = (-1);
            }
        }
    }
    if (a->misT > 0) {
        a->misT--;
        steer = a->misDir;
    } else if (con_range(jc, 256) < (S.assess ? (k->mistake >> 2) : k->mistake)) {
        a->misT = 8;
        a->misDir = ((con_range(jc, 2) == 0) ? (-1) : 1);
    }
    int32_t bend = 0;
    for (int32_t j = 1; j <= 3; j++) {
        int32_t d = ((((segH((((c_6->seg + j) + 1) % n)) - segH(((c_6->seg + j) % n))) + 128) & 255) - 128);
        bend += ((d < 0) ? (-d) : d);
    }
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_6->perf]);
    int32_t cap = fx_mul(V->top, (S.assess ? 256 : k->cap));
    int32_t effBend = fx_floor(fx_div(JSC_I32(((int64_t)bend * ((1024 + V->turn) >> 1))), V->turn));
    int32_t grip = fx_clamp((256 + JSC_SHL((256 - V->latKeep), 1)), 256, 384);
    int32_t allow = fx_mul(fx_mul(cap, grip), fx_clamp(JSC_I32((256 - ((int64_t)effBend * 4))), 96, 256));
    int32_t speed = speedNow;
    if (hole) {
        allow = (allow >> 1);
    }
    if (k->drift) {
        if (((bend >= 30) && (speed > (cap >> 1))) && !hole) {
            c_6->driftT++;
            allow += (allow >> 2);
        } else {
            if ((c_6->driftT >= 36) && (c_6->boostT < 27)) {
                c_6->boostT = 27;
            }
            c_6->driftT = 0;
        }
    }
    if (speed > allow) {
        CTL.throttle = 0;
        CTL.brake = 1;
    } else if (speed > cap) {
        CTL.throttle = 0;
    }
    c_6->band = bandFor(c_6);
    CTL.steer = steer;
    if (c_6->held) {
        if ((++a->pickT >= 45) && (c_6->state == 0)) {
            int32_t boost = ((c_6->held == 1) || (c_6->held == 4));
            if ((!boost || ((bend < 16) && (CTL.throttle > 0))) || (a->pickT >= 360)) {
                FAIR.pickUsed++;
                usePickup(c_6);
            }
        }
    } else {
        a->pickT = 0;
    }
    return (&CTL);
}

/* playerCtl, games/mileage/game.js:2451 */
static struct mag_CTL *playerCtl(void)
{
    CTL.steer = (((jc->held & BTN_BIT(BTN_LEFT)) != 0) ? (-1) : (((jc->held & BTN_BIT(BTN_RIGHT)) != 0) ? 1 : 0));
    CTL.throttle = ((((jc->held & BTN_BIT(BTN_UP)) != 0) || ((jc->held & BTN_BIT(BTN_A)) != 0)) ? 1 : 0);
    CTL.brake = ((((jc->held & BTN_BIT(BTN_DOWN)) != 0) || ((jc->held & BTN_BIT(BTN_B)) != 0)) ? 1 : 0);
    return (&CTL);
}

/* bumpCars, games/mileage/game.js:1044 */
static void bumpCars(void)
{
    for (int32_t i = 0; i < cars_len; i++) {
        for (int32_t j = (i + 1); j < cars_len; j++) {
            struct mag_makeCar_ret *a = (&cars[i]);
            struct mag_makeCar_ret *b = (&cars[j]);
            if ((a->state == 1) || (b->state == 1)) {
                continue;
            }
            int32_t dx = (b->x - a->x);
            int32_t dy = (b->y - a->y);
            int32_t d = fx_dist(dx, dy);
            if ((d >= 3072) || (d == 0)) {
                continue;
            }
            int32_t push = (3072 - d);
            int32_t tot = (a->mass + b->mass);
            int32_t ax = fx_div(dx, d);
            int32_t ay = fx_div(dy, d);
            int32_t sa = fx_div(b->mass, tot);
            int32_t sb = (256 - sa);
            a->x = (a->x - fx_mul(fx_mul(ax, push), sa));
            a->y = (a->y - fx_mul(fx_mul(ay, push), sa));
            b->x = (b->x + fx_mul(fx_mul(ax, push), sb));
            b->y = (b->y + fx_mul(fx_mul(ay, push), sb));
            int32_t rel = (fx_mul((b->vx - a->vx), ax) + fx_mul((b->vy - a->vy), ay));
            if (rel >= 0) {
                continue;
            }
            int32_t imp = ((-rel) >> (2 & 31));
            a->vx = (a->vx - fx_mul(fx_mul(ax, imp), sa));
            a->vy = (a->vy - fx_mul(fx_mul(ay, imp), sa));
            b->vx = (b->vx + fx_mul(fx_mul(ax, imp), sb));
            b->vy = (b->vy + fx_mul(fx_mul(ay, imp), sb));
            if (imp > 60) {
                int32_t mx = (a->x + (dx >> (1 & 31)));
                int32_t my = (a->y + (dy >> (1 & 31)));
                spawnPart(3, mx, my, (ax >> (1 & 31)), (ay >> (1 & 31)), 18);
                if ((a == (&cars[0])) || (b == (&cars[0]))) {
                    play(ma_K_SFX.collide, 3);
                }
            }
        }
    }
}

/* stepPickups, games/mileage/game.js:1977 */
static void stepPickups(void)
{
    for (int32_t i = 0; i < pickups_len; i++) {
        struct mag_pickups *p = (&pickups[i]);
        if (p->backT > 0) {
            if (--p->backT == 0) {
                p->kind = rollPickup();
            }
            continue;
        }
        for (int32_t j = 0; j < cars_len; j++) {
            struct mag_makeCar_ret *c = (&cars[j]);
            if (((c->state != 0) || (c->pickCool > 0)) || ((c->ai != NULL) && c->held)) {
                continue;
            }
            if (fx_dist((c->x - p->x), (c->y - p->y)) > 2560) {
                continue;
            }
            takePickup(c, p->kind);
            p->backT = 300;
            break;
        }
    }
}

/* stepProps, games/mileage/game.js:2052 */
static void stepProps(void)
{
    const struct ma_tracks_props *props = TR.t->props;
    int32_t props__len = TR.t->props_len;
    if (!props__len || S.assess) {
        return;
    }
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        if (c->state != 0) {
            continue;
        }
        int32_t within = JSC_N((c->prog - ((int64_t)(c->lap) * pathLen())), 2058);
        for (int32_t j = 0; j < props__len; j++) {
            const struct ma_tracks_props *p = (&props[j]);
            int32_t bit = JSC_SHL(1, j);
            if (c->propMask & bit) {
                continue;
            }
            if (p->type == 2) {
                if (fx_dist(JSC_I32((c->x - ((int64_t)((JSC_SHL(p->x, 4) + 8)) * 256))), JSC_I32((c->y - ((int64_t)((JSC_SHL(p->y, 4) + 8)) * 256)))) > 6144) {
                    continue;
                }
            } else if (!(((c->lastWithin <= p->prog) && (within > p->prog)))) {
                continue;
            }
            c->propMask = (c->propMask | bit);
            fireProp(c, p);
        }
        c->lastWithin = within;
    }
}

/* checkStalled, games/mileage/game.js:1611 */
static void checkStalled(void)
{
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        if (c->state != 0) {
            c->stallT = 0;
            c->winT = 0;
            c->bestProg = c->prog;
            c->winProg = c->prog;
            continue;
        }
        if (++c->stallT >= 150) {
            int32_t half = (c->prog - c->bestProg);
            c->stallT = 0;
            c->bestProg = c->prog;
            if (half <= wrapped()) {
                c->winPorted = 1;
            } else if ((half < 0) && (c == (&cars[0]))) {
                banner("WRONG WAY", 40);
            }
            if ((half < 256) && (half > wrapped())) {
                placeAtCheckpoint(c, c->cp);
                c->bestProg = c->prog;
                FAIR.respawns++;
                FAIR.stalls++;
                c->stuck++;
                spawnPart(4, c->x, c->y, 0, (-40), 70);
                if (c == (&cars[0])) {
                    banner("LOST RECEIPT", 90);
                }
            }
        }
        if (++c->winT < 300) {
            continue;
        }
        int32_t gained = (c->prog - c->winProg);
        if ((!(c->winPorted) && (gained > wrapped())) && (gained < 512)) {
            c->stuck++;
        }
        c->winPorted = 0;
        c->winT = 0;
        c->winProg = c->prog;
    }
}

/* stepParts, games/mileage/game.js:1719 */
static void stepParts(void)
{
    for (int32_t i = 0; i < PARTS_len; i++) {
        struct mag_PARTS *p = (&PARTS[i]);
        if (p->t <= 0) {
            continue;
        }
        p->t--;
        p->x = (p->x + p->vx);
        p->y = (p->y + p->vy);
        p->vx = fx_mul(p->vx, 236);
        p->vy = fx_mul(p->vy, 236);
    }
}

/* carParts, games/mileage/game.js:1732 */
static void carParts(struct mag_makeCar_ret *c_7)
{
    if ((c_7->state != 0) || (c_7->z > 0)) {
        return;
    }
    int32_t fl = flagsAt(c_7->x, c_7->y);
    int32_t lat = fx_abs(c_7->lat);
    if ((c_7->driftT >= 36) && ((S.tick & 3) == 0)) {
        spawnPart(3, c_7->x, c_7->y, (-((c_7->vx >> (2 & 31)))), (-((c_7->vy >> (2 & 31)))), 18);
    }
    if ((lat > 90) && ((S.tick & 3) == 0)) {
        spawnPart(1, c_7->x, c_7->y, 0, 0, 90);
    }
    if (((fl & 8) && (fx_abs(c_7->fwd) > 128)) && ((S.tick & 7) == 0)) {
        spawnPart(0, c_7->x, c_7->y, (-((c_7->vx >> (2 & 31)))), (-((c_7->vy >> (2 & 31)))), 40);
    }
    if (((fl & 16) && (fx_abs(c_7->fwd) > 128)) && ((S.tick & 7) == 4)) {
        spawnPart(2, c_7->x, c_7->y, (-((c_7->vx >> (2 & 31)))), (-((c_7->vy >> (2 & 31)))), 40);
    }
}

/* trackStuck, games/mileage/game.js:1843 */
static void trackStuck(void)
{
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        if (c->state == 2) {
            c->still = 0;
            continue;
        }
        if ((fx_dist(c->vx, c->vy) > 48) || (race.state != 1)) {
            c->still = 0;
        } else if (++c->still > c->stillMax) {
            c->stillMax = c->still;
        }
        if (c->prog > c->lastProg) {
            c->lastProg = c->prog;
        }
    }
}

/* sortOrder, games/mileage/game.js:2165 */
static void sortOrder(void)
{
    for (int32_t i = 0; i < race.order_len; i++) {
        race.order[i] = i;
    }
    for (int32_t i = 1; i < race.order_len; i++) {
        int32_t v = race.order[i];
        int32_t j = (i - 1);
        while ((j >= 0) && ranksAhead(cars[v].place, cars[v].prog, cars[race.order[j]].place, cars[race.order[j]].prog)) {
            race.order[(j + 1)] = race.order[j];
            j--;
        }
        race.order[(j + 1)] = v;
    }
}

/* watchOvertakes, games/mileage/game.js:2255 */
static void watchOvertakes(void)
{
    struct mag_makeCar_ret *you = (&cars[0]);
    if (((you->ai != NULL) || (race.state != 1)) || (race.tick <= 240)) {
        return;
    }
    int32_t place = placeOf(you);
    if (place != S.ovCand) {
        S.ovCand = place;
        S.ovHold = 0;
        return;
    }
    if (S.ovHold < 12) {
        S.ovHold++;
        return;
    }
    if (place == S.ovShown) {
        return;
    }
    int32_t was = S.ovShown;
    S.ovShown = place;
    if ((was == 0) || (you->state != 0)) {
        return;
    }
    int32_t gained = (place < was);
    int32_t o = (gained ? race.order[place] : race.order[(place - 2)]);
    struct mag_makeCar_ret *other = ((o == 0) ? NULL : (&cars[o]));
    const char *who = (((other != NULL) && (other->ai != NULL)) ? other->ai->k->short_ : "");
    play((gained ? ma_K_SFX.pass : ma_K_SFX.passed), (gained ? 3 : 2));
    if (S.banT <= 0) {
        banner(jsc_fmt("%s%s", (gained ? "PASSED " : "PASSED BY "), who), 40);
    }
}

/* closeTrack, games/mileage/game.js:2141 */
static void closeTrack(void)
{
    race.closeT = 0;
    for (int32_t i = 0; i < race.order_len; i++) {
        struct mag_makeCar_ret *c = (&cars[race.order[i]]);
        if (c->state != 2) {
            c->state = 2;
            c->place = ++race.done;
            bankMiles(c, MILEAGE_ASSETS.rates.posBonus[(((c->place - 1) < 4) ? (c->place - 1) : 3)]);
            if (c == (&cars[0])) {
                banner("TRACK CLOSED", 70);
                play(ma_K_SFX.finish, 6);
            }
        }
    }
    race.state = 2;
    race.hold = 0;
}

/* checkOffScreen, games/mileage/game.js:1670 */
static void checkOffScreen(void)
{
    struct mag_makeCar_ret *lead = leaderCar();
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *c = (&cars[i]);
        if ((c == lead) || (c->state != 0)) {
            c->offT = 0;
            continue;
        }
        if (!(offScreen(c))) {
            c->offT = 0;
            continue;
        }
        if (++c->offT < 12) {
            continue;
        }
        c->offT = 0;
        if (S.assess) {
            moveLight(((c == (&cars[0])) ? (-1) : 1));
        }
        int32_t wasAhead = ((c == (&cars[0])) ? aheadOfAny(c) : (c == (&cars[0])));
        placeAtProgress(c, respawnProg(0, lead->prog, pathLen()));
        FAIR.respawns++;
        FAIR.rule2++;
        spawnPart(4, c->x, c->y, 0, (-40), 70);
        if (c == (&cars[0])) {
            banner("LOST RECEIPT", 90);
            if (wasAhead) {
                FAIR.unfairRespawns++;
            }
        }
    }
}

/* fairness, games/mileage/game.js:1788 */
static void fairness(void)
{
    struct mag_makeCar_ret *you = (&cars[0]);
    if (!((you != NULL))) {
        return;
    }
    struct mag_makeCar_ret *lead = leaderCar();
    if (you != lead) {
        FAIR.trailTicks++;
    }
    int32_t li = jsc_index_mag_makeCar_ret(cars, cars_len, lead);
    if (li != FAIR.lastLead) {
        if (FAIR.lastLead >= 0) {
            FAIR.leadChanges++;
            if ((li == FAIR.prevLead) && ((race.tick - FAIR.leadTick) <= 6)) {
                FAIR.leadBlips++;
            }
            struct mag_makeCar_ret *o = (&cars[FAIR.lastLead]);
            if (fx_dist((lead->x - o->x), (lead->y - o->y)) > 24576) {
                FAIR.leadFar++;
                int32_t fell = (o->prog - FAIR.lastLeadProg);
                if (fell <= (-((pathLen() >> 1)))) {
                    FAIR.leadFarRuled++;
                } else if (fell <= (-4096)) {
                    FAIR.leadFarBack++;
                } else if ((lead->prog - lead->prevProg) > 4096) {
                    FAIR.leadFarJump++;
                }
            }
        }
        FAIR.prevLead = FAIR.lastLead;
        FAIR.lastLead = li;
        FAIR.leadTick = race.tick;
    }
    FAIR.lastLeadProg = lead->prog;
    for (int32_t i = 0; i < cars_len; i++) {
        cars[i].prevProg = cars[i].prog;
    }
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[you->veh]);
    int32_t hw = ((V != NULL) ? (V->colW >> 1) : 8);
    int32_t hh = ((V != NULL) ? (V->colH >> 1) : 8);
    int32_t sx = ((you->x - cam.x) >> (8 & 31));
    int32_t sy = ((you->y - cam.y) >> (8 & 31));
    if (((((sx - hw) < 16) || ((sx + hw) > 304)) || ((sy - hh) < 16)) || ((sy + hh) > 224)) {
        FAIR.edgeTicks++;
    }
}

/* closeEvent, games/mileage/game.js:2654 */
static void closeEvent(void)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[cars[0].veh]);
    for (int32_t i = 0; i < race.order_len; i++) {
        struct mag_makeCar_ret *c = (&cars[race.order[i]]);
        int32_t p = ma_K_POINTS.items[((i < 4) ? i : 3)];
        PTS[((c == (&cars[0])) ? 4 : c->ai->kind)] = (PTS[((c == (&cars[0])) ? 4 : c->ai->kind)] + p);
    }
    int32_t place = placeOf((&cars[0]));
    (JSC_PUSH_CHECK(EVENT_ROWS_len, 8, "EVENT_ROWS (room 8; set capacity in tools/jsc/carts/mileage.json)", 2664), EVENT_ROWS[EVENT_ROWS_len] = (struct mag_EVENT_ROWS){ .track = S.track, .place = place, .pts = ma_K_POINTS.items[(((place - 1) < 4) ? (place - 1) : 3)], .claim = (((claim(S.miles, ((V != NULL) ? V->rate : 0)) - S.penalty) - S.gantry) - S.zone) }, EVENT_ROWS_len++);
    S.event++;
}

/* saveNow, games/mileage/game.js:713 */
static void saveNow(void)
{
    jsc_save_write(jc, SAVE);
}

/* placeOf, games/mileage/game.js:2175 */
static int32_t placeOf(struct mag_makeCar_ret *c_8)
{
    for (int32_t i = 0; i < race.order_len; i++) {
        if ((&cars[race.order[i]]) == c_8) {
            return (i + 1);
        }
    }
    return race.order_len;
}

/* markRivalBeaten, games/mileage/game.js:1834 */
static void markRivalBeaten(int32_t k_2)
{
    SAVE[1] = (uint8_t)((SAVE[1] | JSC_SHL(1, k_2)));
    saveNow();
}

/* musVoice, games/mileage/game.js:1190 */
static void musVoice(const int32_t *const *table, int32_t ch)
{
    const int32_t *n = table[musStep];
    if (!((n != NULL))) {
        return;
    }
    MUS_ROW[0] = 0;
    MUS_ROW[1] = ch;
    MUS_ROW[2] = n[1];
    MUS_ROW[3] = JSC_N((((int64_t)(n[2]) * musLen) - 1), 1194);
    MUS_ROW[4] = n[3];
    MUS_ROW[5] = n[4];
    jsc_seq(((const int32_t *const[1]){ MUS_ROW }), 1);
}

/* segCount, games/mileage/game.js:1218 */
static int32_t segCount(void)
{
    return ((TR.t != NULL) ? TR.t->segs : 1);
}

/* segX, games/mileage/game.js:669 */
static int32_t segX(int32_t i_3)
{
    return TR.t->path[JSC_SHL(i_3, 1)];
}

/* segY, games/mileage/game.js:670 */
static int32_t segY(int32_t i_4)
{
    return TR.t->path[(JSC_SHL(i_4, 1) + 1)];
}

/* segH, games/mileage/game.js:671 */
static int32_t segH(int32_t i_5)
{
    return TR.t->head[i_5];
}

/* segL, games/mileage/game.js:672 */
static int32_t segL(int32_t i_6)
{
    return TR.t->len[i_6];
}

/* drawPickup, games/mileage/game.js:2948 */
static void drawPickup(int32_t kind, int32_t x_4, int32_t y_4)
{
    const struct ma_spr *spr = ma_K_PU_SPR.items[kind];
    if (spr != NULL) {
        con_blit(jc, (const con_sprite_t *)(spr), x_4, y_4, 0, NULL);
        return;
    }
    con_rect(jc, (x_4 - 6), (y_4 - 6), 12, 12, 1);
    con_rect(jc, (x_4 - 5), (y_4 - 5), 10, 10, ma_K_PU_COL.items[kind]);
    con_text(jc, ma_K_PU_LETTER.items[kind], (x_4 - 2), (y_4 - 3), 1, 1);
}

/* drawCar, games/mileage/game.js:2810 */
static void drawCar(struct mag_makeCar_ret *c_9)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_9->veh]);
    int32_t gy = ((c_9->y - cam.y) >> (8 & 31));
    int32_t lift = (c_9->z >> 8);
    int32_t sx = ((c_9->x - cam.x) >> (8 & 31));
    int32_t sy = (gy - lift);
    const struct ma_spr *set = MILEAGE_ASSETS.sprites.veh[c_9->veh];
    const struct ma_spr *spr = ((set != NULL) ? (&set[((((c_9->h >> 8) + 8) >> 4) & 15)]) : NULL);
    con_blit(jc, (const con_sprite_t *)((&MILEAGE_ASSETS.sprites.shadow)), sx, (gy + 1), 0, NULL);
    if (spr != NULL) {
        con_blit(jc, (const con_sprite_t *)(spr), sx, sy, 0, NULL);
        return;
    }
    int32_t hw = (V->colW >> 1);
    int32_t hh2 = (V->colH >> 1);
    int32_t b = V->palBase;
    con_rect(jc, ((sx - hw) - 1), ((sy - hh2) - 1), (V->colW + 2), (V->colH + 2), 1);
    con_rect(jc, (sx - hw), (sy - hh2), V->colW, V->colH, (b + 1));
}

/* drawWake, games/mileage/game.js:2982 */
static void drawWake(struct mag_makeCar_ret *c_10)
{
    int32_t hh = ((c_10->h >> 8) & 255);
    int32_t bx = fx_cos(hh);
    int32_t by = fx_sin(hh);
    int32_t sx = ((c_10->x - cam.x) >> (8 & 31));
    int32_t sy = (((c_10->y - cam.y) >> (8 & 31)) - (c_10->z >> 8));
    for (int32_t k = 0; k < 3; k++) {
        int32_t back = JSC_N((9 + ((((int64_t)k * 7) + S.tick) % 14)), 2987);
        int32_t off = ((k & 1) ? 6 : (-6));
        int32_t px = (sx - (JSC_I32((((int64_t)bx * back) + ((int64_t)by * off))) >> (8 & 31)));
        int32_t py = (sy - (JSC_I32((((int64_t)by * back) - ((int64_t)bx * off))) >> (8 & 31)));
        con_rect(jc, px, py, 2, 1, 2);
    }
}

/* drawMeter, games/mileage/game.js:3000 */
static void drawMeter(void)
{
    for (int32_t i = 0; i < 8; i++) {
        int32_t x = JSC_N((6 + ((int64_t)i * 11)), 3003);
        int32_t lit = ((i < 4) ? (i >= S.lights) : (S.lights > i));
        con_rect(jc, x, 3, 10, 10, (lit ? ((i < 4) ? 7 : 8) : 11));
        con_frame(jc, x, 3, 10, 10, 1);
    }
}

/* liveRate, games/mileage/game.js:167 */
static int32_t liveRate(const struct ma_vehicles *V, int32_t miles_2)
{
    if ((V != NULL) && V->rate) {
        return V->rate;
    }
    return ((miles_2 < 10000) ? 45 : 25);
}

/* miles, games/mileage/game.js:3098 */
static const char *miles(int32_t n_2)
{
    const char *s = jsc_fmt("%d", (int)((n_2 | 0)));
    const char *out = "";
    int32_t k = 0;
    for (int32_t i = (jsc_strlen(s) - 1); i >= 0; i--) {
        out = jsc_fmt("%s%s", jsc_char_at(s, i), out);
        if ((++k == 3) && (i > 0)) {
            out = jsc_fmt(",%s", out);
            k = 0;
        }
    }
    return out;
}

/* underBar, games/mileage/game.js:3091 */
static void underBar(const char *text_2, int32_t colour)
{
    int32_t w = (con_text_w(jc, text_2, 1) + 8);
    con_rect(jc, (160 - (w >> 1)), 17, w, 11, 1);
    con_text_c(jc, text_2, 160, 19, colour, 1);
}

/* lapTime, games/mileage/game.js:739 */
static const char *lapTime(int32_t ticks_2)
{
    int32_t tenths = fx_floor(fx_div(ticks_2, 6));
    int32_t m = fx_floor(fx_div(tenths, 600));
    int32_t sec = JSC_N((fx_floor(fx_div(tenths, 10)) - ((int64_t)m * 60)), 741);
    int32_t t = JSC_N((tenths - ((int64_t)(fx_floor(fx_div(tenths, 10))) * 10)), 741);
    return jsc_fmt("%d:%s%d.%d", (int)m, ((sec < 10) ? "0" : ""), (int)sec, (int)t);
}

/* leaderCar, games/mileage/game.js:1561 */
static struct mag_makeCar_ret *leaderCar(void)
{
    struct mag_makeCar_ret *best = (&cars[0]);
    for (int32_t i = 1; i < cars_len; i++) {
        if (cars[i].prog > best->prog) {
            best = (&cars[i]);
        }
    }
    return best;
}

/* drawAssessResult, games/mileage/game.js:3124 */
static void drawAssessResult(void)
{
    con_clear(jc, 6);
    int32_t won = (S.lights >= 8);
    con_text_c(jc, "ASSESSMENT", 160, 20, 3, 2);
    const char *rn = ma_K_AI_KIND.items[S.rival].name;
    int32_t rw = con_text_w(jc, rn, 1);
    drawCarIcon(ma_K_RIVAL_ORDER.items[S.rival], ((160 - (rw >> 1)) - 22), 48);
    con_text(jc, rn, (160 - (rw >> 1)), 48, 5, 1);
    con_text_c(jc, (won ? "REFUND" : "PAYABLE"), 160, 88, (won ? 8 : 7), 2);
    con_text_c(jc, (won ? "THE CLAIM IS ACCEPTED" : "THE CLAIM IS NOT ACCEPTED"), 160, 120, 2, 1);
    con_text_c(jc, jsc_fmt("%d LIGHTS TO %d", (int)(S.lights), (int)((8 - S.lights))), 160, 140, 10, 1);
    if ((S.tick >> 4) & 1) {
        con_text_c(jc, "PRESS START", 160, 200, 2, 1);
    }
}

/* drawCarIcon, games/mileage/game.js:2852 */
static void drawCarIcon(int32_t vi_2, int32_t x_5, int32_t y_5)
{
    const struct ma_spr *set = MILEAGE_ASSETS.sprites.veh[vi_2];
    const struct ma_spr *spr = ((set != NULL) ? (&set[0]) : NULL);
    if (spr != NULL) {
        con_blit(jc, (const con_sprite_t *)(spr), (x_5 + 8), (y_5 + 3), 0, NULL);
    } else {
        const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[vi_2]);
        if (V != NULL) {
            con_rect(jc, (x_5 + 3), y_5, 10, 7, (V->palBase + 1));
        }
    }
}

/* claim, games/mileage/game.js:151 */
static int32_t claim(int32_t miles_3, int32_t rate)
{
    if (rate) {
        return JSC_N(((int64_t)miles_3 * rate), 152);
    }
    int32_t first = ((miles_3 < 10000) ? miles_3 : 10000);
    return JSC_N((((int64_t)first * 45) + ((int64_t)((miles_3 - first)) * 25)), 154);
}

/* row, games/mileage/game.js:3182 */
static void row(int32_t y_6, const char *label, const char *value, int32_t col)
{
    con_text(jc, label, 30, y_6, 5, 1);
    con_text_r(jc, value, 290, y_6, ((col == 0) ? 2 : col), 1);
}

/* pence, games/mileage/game.js:3121 */
static const char *pence(int32_t n_3)
{
    return jsc_fmt("%sP", miles(n_3));
}

/* blit2x, games/mileage/game.js:2863 */
static void blit2x(const struct ma_spr *spr, int32_t x_6, int32_t y_7)
{
    int32_t w = spr->w;
    int32_t h = spr->h;
    const uint8_t *d = spr->data;
    int32_t x0 = (x_6 - JSC_SHL(spr->ax, 1));
    int32_t y0 = (y_7 - JSC_SHL(spr->ay, 1));
    for (int32_t j = 0; j < h; j++) {
        int32_t row = JSC_N(((int64_t)j * w), 2867);
        for (int32_t i = 0; i < w; i++) {
            int32_t v = d[(row + i)];
            if (v) {
                con_rect(jc, (x0 + JSC_SHL(i, 1)), (y0 + JSC_SHL(j, 1)), 2, 2, v);
            }
        }
    }
}

/* arrow, games/mileage/game.js:3439 */
static void arrow(int32_t x_7, int32_t y_8, int32_t dir)
{
    for (int32_t i = 0; i < 5; i++) {
        con_rect(jc, JSC_I32((x_7 + ((int64_t)dir * i))), ((y_8 - 4) + i), 1, (9 - JSC_SHL(i, 1)), 2);
    }
}

/* bestLap, games/mileage/game.js:732 */
static int32_t bestLap(int32_t i_7)
{
    return (SAVE[(9 + JSC_SHL(i_7, 1))] | JSC_SHL(SAVE[((9 + JSC_SHL(i_7, 1)) + 1)], 8));
}

/* eventRivals, games/mileage/game.js:2634 */
static int32_t *eventRivals(int32_t e, int32_t veh_2)
{
    static int32_t out[3];
    int32_t out_len = 3;
    out[0] = (e % 4);
    out[1] = ((e + 1) % 4);
    out[2] = ((e + 2) % 4);
    int32_t resting = ((e + 3) % 4);
    for (int32_t i = 0; i < out_len; i++) {
        if (ma_K_RIVAL_ORDER.items[out[i]] == veh_2) {
            out[i] = resting;
        }
    }
    eventRivals__retlen = out_len;
    return out;
}

/* driverName, games/mileage/game.js:3225 */
static const char *driverName(int32_t i_8)
{
    return ((i_8 == 4) ? "TALLY MARSH" : ma_K_AI_KIND.items[i_8].short_);
}

/* shortName, games/mileage/game.js:3268 */
static const char *shortName(const char *name_2, int32_t n_4)
{
    int32_t end = ((jsc_strlen(name_2) < n_4) ? jsc_strlen(name_2) : n_4);
    while ((end > 0) && (jsc_streq(jsc_char_at(name_2, (end - 1)), ",") || jsc_streq(jsc_char_at(name_2, (end - 1)), " "))) {
        end--;
    }
    return jsc_slice(name_2, 0, end);
}

/* bestClaim, games/mileage/game.js:714 */
static struct mag_bestClaim_ret *bestClaim(void)
{
    if (!(SAVE[7])) {
        return NULL;
    }
    int32_t net = ((((SAVE[3] | JSC_SHL(SAVE[4], 8)) | JSC_SHL(SAVE[5], 16)) | JSC_SHL(SAVE[6], 24)) | 0);
    static struct mag_bestClaim_ret *jsc_ret717;
    static int32_t jsc_ret717_i;
    if (!jsc_ret717) jsc_ret717 = (struct mag_bestClaim_ret *)jsc_alloc_zero(16 * sizeof(struct mag_bestClaim_ret));
    struct mag_bestClaim_ret *jsc_ret717_p = &jsc_ret717[jsc_ret717_i];
    jsc_ret717_i = (jsc_ret717_i + 1) % 16;
    *jsc_ret717_p = (struct mag_bestClaim_ret){ .net = net, .veh = (SAVE[7] - 1), .rank = (SAVE[8] & 3) };
    return jsc_ret717_p;
}

/* rollPickup, games/mileage/game.js:1975 */
static int32_t rollPickup(void)
{
    return (1 + con_range(jc, 5));
}

/* charge, games/mileage/game.js:160 */
static int32_t charge(const struct ma_vehicles *V_2, int32_t events)
{
    if (!((V_2 != NULL))) {
        return 0;
    }
    if (V_2->flat) {
        return JSC_N(((int64_t)(V_2->flat) * events), 162);
    }
    return JSC_N(((int64_t)(((int64_t)(V_2->band) * 400)) * events), 163);
}

/* rankOf, games/mileage/game.js:188 */
static int32_t rankOf(int32_t net, const struct ma_vehicles *veh_3, int32_t champion)
{
    if (net <= 0) {
        return 3;
    }
    if (champion && (net >= veh_3->rankClean)) {
        return 0;
    }
    if (net >= veh_3->rankAccepted) {
        return 1;
    }
    if (net >= veh_3->rankEnquiry) {
        return 2;
    }
    return 3;
}

/* stepFall, games/mileage/game.js:986 */
static void stepFall(struct mag_makeCar_ret *c_11)
{
    c_11->vx = 0;
    c_11->vy = 0;
    c_11->z = 0;
    c_11->vz = 0;
    if (--c_11->stateT > 0) {
        return;
    }
    c_11->state = 0;
    placeAtCheckpoint(c_11, c_11->cp);
}

/* idAt, games/mileage/game.js:778 */
static int32_t idAt(int32_t cell)
{
    return (((cell < 0) || !((TR.t != NULL))) ? 0 : TR.t->map[cell]);
}

/* aFlags, games/mileage/game.js:781 */
static int32_t aFlags(int32_t id)
{
    return ((TR.t != NULL) ? TR.t->attr[(JSC_SHL(id, 2) + 2)] : 0);
}

/* aGrip, games/mileage/game.js:779 */
static int32_t aGrip(int32_t id_2)
{
    return ((TR.t != NULL) ? TR.t->attr[JSC_SHL(id_2, 2)] : 0);
}

/* aDrag, games/mileage/game.js:780 */
static int32_t aDrag(int32_t id_3)
{
    return ((TR.t != NULL) ? TR.t->attr[(JSC_SHL(id_3, 2) + 1)] : 0);
}

/* scaleDrag, games/mileage/game.js:806 */
static int32_t scaleDrag(int32_t keep, int32_t k_3)
{
    return scaleGrip(keep, k_3);
}

/* scaleGrip, games/mileage/game.js:798 */
static int32_t scaleGrip(int32_t keep_2, int32_t k_4)
{
    int32_t loss = (256 - keep_2);
    loss = fx_mul(loss, k_4);
    int32_t v = (256 - loss);
    if (v < 0) {
        v = 0;
    }
    if (v > 255) {
        v = 255;
    }
    return v;
}

/* spawnPart, games/mileage/game.js:1713 */
static void spawnPart(int32_t kind_2, int32_t x_8, int32_t y_9, int32_t vx, int32_t vy, int32_t life)
{
    struct mag_PARTS *p = (&PARTS[partNext]);
    partNext = (((partNext + 1) >= PARTS_len) ? 0 : (partNext + 1));
    p->kind = kind_2;
    p->x = x_8;
    p->y = y_9;
    p->vx = vx;
    p->vy = vy;
    p->t = life;
}

/* boxWall, games/mileage/game.js:973 */
static int32_t boxWall(struct mag_makeCar_ret *c_12, const struct ma_vehicles *V_3)
{
    int32_t hw = (JSC_I32(((int64_t)(V_3->colW) * 256)) >> 1);
    int32_t hh = (JSC_I32(((int64_t)(V_3->colH) * 256)) >> 1);
    return (((((flagsAt((c_12->x - hw), (c_12->y - hh)) | flagsAt((c_12->x + hw), (c_12->y - hh))) | flagsAt((c_12->x - hw), (c_12->y + hh))) | flagsAt((c_12->x + hw), (c_12->y + hh))) & 1) != 0);
}

/* boxFall, games/mileage/game.js:978 */
static int32_t boxFall(struct mag_makeCar_ret *c_13, const struct ma_vehicles *V_4)
{
    int32_t hw = (JSC_I32(((int64_t)(V_4->colW) * 256)) >> 1);
    int32_t hh = (JSC_I32(((int64_t)(V_4->colH) * 256)) >> 1);
    return (((((flagsAt((c_13->x - hw), (c_13->y - hh)) & flagsAt((c_13->x + hw), (c_13->y - hh))) & flagsAt((c_13->x - hw), (c_13->y + hh))) & flagsAt((c_13->x + hw), (c_13->y + hh))) & 2) != 0);
}

/* placeAtCheckpoint, games/mileage/game.js:1540 */
static void placeAtCheckpoint(struct mag_makeCar_ret *c_14, int32_t k_5)
{
    placeAtProgress(c_14, TR.t->checkProg[k_5]);
    c_14->cp = k_5;
}

/* enterCell, games/mileage/game.js:993 */
static void enterCell(struct mag_makeCar_ret *c_15, int32_t cell_2)
{
    if (cell_2 < 0) {
        return;
    }
    int32_t id = idAt(cell_2);
    int32_t fl = aFlags(id);
    if (fl & 128) {
        crossCheck(c_15, cell_2);
    }
    if (fl & 32) {
        hitHazard(c_15, aAux(id));
    }
}

/* freeSide, games/mileage/game.js:2224 */
static int32_t freeSide(struct mag_makeCar_ret *c_16)
{
    int32_t h = ((c_16->h >> 8) & 255);
    int32_t rr = ((h + 64) & 255);
    int32_t ll = ((h - 64) & 255);
    int32_t right = (flagsAt(JSC_N((c_16->x + ((int64_t)(fx_cos(rr)) * 14)), 2228), JSC_N((c_16->y + ((int64_t)(fx_sin(rr)) * 14)), 2228)) & 3);
    int32_t left = (flagsAt(JSC_N((c_16->x + ((int64_t)(fx_cos(ll)) * 14)), 2229), JSC_N((c_16->y + ((int64_t)(fx_sin(ll)) * 14)), 2229)) & 3);
    if (right && !left) {
        return (-1);
    }
    if (left && !right) {
        return 1;
    }
    return ((con_range(jc, 2) == 0) ? (-1) : 1);
}

/* steerToward, games/mileage/game.js:2208 */
static int32_t steerToward(struct mag_makeCar_ret *c_17, int32_t tx, int32_t ty, int32_t gain)
{
    int32_t hh = ((c_17->h >> 8) & 255);
    int32_t fxc = fx_cos(hh);
    int32_t fys = fx_sin(hh);
    int32_t dx = (tx - c_17->x);
    int32_t dy = (ty - c_17->y);
    int32_t cross = (JSC_I32((((int64_t)fxc * dy) - ((int64_t)fys * dx))) >> (8 & 31));
    int32_t dot = (JSC_I32((((int64_t)fxc * dx) + ((int64_t)fys * dy))) >> (8 & 31));
    if (dot < 0) {
        return ((cross >= 0) ? 1 : (-1));
    }
    int32_t dead = fx_mul(fx_dist(dx, dy), 12);
    int32_t mag = ((cross < 0) ? (-cross) : cross);
    if ((mag < dead) && (gain < 48)) {
        return 0;
    }
    return ((cross > 0) ? 1 : (-1));
}

/* flagsAt, games/mileage/game.js:783 */
static int32_t flagsAt(int32_t x_9, int32_t y_10)
{
    int32_t cell = cellOf(x_9, y_10);
    return ((cell < 0) ? 2 : aFlags(TR.t->map[cell]));
}

/* nearestAhead, games/mileage/game.js:2236 */
static struct mag_makeCar_ret *nearestAhead(struct mag_makeCar_ret *c_18, int32_t range)
{
    int32_t hh = ((c_18->h >> 8) & 255);
    int32_t hx = fx_cos(hh);
    int32_t hy = fx_sin(hh);
    struct mag_makeCar_ret *best = NULL;
    int32_t bestD = range;
    for (int32_t i = 0; i < cars_len; i++) {
        struct mag_makeCar_ret *o = (&cars[i]);
        if ((o == c_18) || (o->state != 0)) {
            continue;
        }
        int32_t dx = (o->x - c_18->x);
        int32_t dy = (o->y - c_18->y);
        int32_t d = fx_dist(dx, dy);
        if (d >= bestD) {
            continue;
        }
        if ((JSC_I32((((int64_t)hx * dx) + ((int64_t)hy * dy))) >> (8 & 31)) <= 0) {
            continue;
        }
        best = o;
        bestD = d;
    }
    return best;
}

/* bandFor, games/mileage/game.js:2444 */
static int32_t bandFor(struct mag_makeCar_ret *c_19)
{
    return rubberBand((cars[0].prog - c_19->prog));
}

/* takePickup, games/mileage/game.js:1995 */
static void takePickup(struct mag_makeCar_ret *c_20, int32_t kind_3)
{
    c_20->pickCool = 45;
    if (c_20->ai != NULL) {
        c_20->ai->pickT = 0;
    }
    FAIR.pickTaken++;
    if (c_20 == (&cars[0])) {
        FAIR.pickYou++;
    }
    if (kind_3 == 2) {
        bankMiles(c_20, 300);
        return;
    }
    c_20->held = kind_3;
    if (c_20 == (&cars[0])) {
        banner(ma_K_PU_NAME.items[kind_3], 60);
        play(ma_K_SFX.pickup, 3);
    }
}

/* fireProp, games/mileage/game.js:2072 */
static void fireProp(struct mag_makeCar_ret *c_21, const struct ma_tracks_props *p)
{
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_21->veh]);
    if (p->type == 0) {
        if (fx_dist(c_21->vx, c_21->vy) <= p->speed) {
            return;
        }
        if (c_21 != (&cars[0])) {
            return;
        }
        S.penalty = (S.penalty + 10000);
        S.flashT = 3;
        banner("PENALTY 10000P", 80);
        play(ma_K_SFX.penalty, 2);
        return;
    }
    if (p->type == 1) {
        if (V->exempt & 1) {
            return;
        }
        if (c_21 != (&cars[0])) {
            return;
        }
        S.gantry = (S.gantry + 1250);
        banner("CHARGE 1250P", 60);
        play(ma_K_SFX.charge, 2);
        return;
    }
    if (V->exempt & 2) {
        return;
    }
    if (c_21 != (&cars[0])) {
        return;
    }
    S.zone = (S.zone + 1800);
    banner("CHARGE 1800P", 60);
    play(ma_K_SFX.charge, 2);
}

/* wrapped, games/mileage/game.js:1609 */
static int32_t wrapped(void)
{
    return (-((pathLen() >> 1)));
}

/* ranksAhead, games/mileage/game.js:291 */
static int32_t ranksAhead(int32_t aPlace, int32_t aProg, int32_t bPlace, int32_t bProg)
{
    if ((aPlace > 0) && (bPlace > 0)) {
        return (aPlace < bPlace);
    }
    if (aPlace > 0) {
        return 1;
    }
    if (bPlace > 0) {
        return 0;
    }
    return (aProg > bProg);
}

/* offScreen, games/mileage/game.js:1591 */
static int32_t offScreen(struct mag_makeCar_ret *c_22)
{
    int32_t sx = ((c_22->x - cam.x) >> (8 & 31));
    int32_t sy = ((c_22->y - cam.y) >> (8 & 31));
    return ((((sx < (-8)) || (sx > 328)) || (sy < (-8))) || (sy > 248));
}

/* moveLight, games/mileage/game.js:1823 */
static void moveLight(int32_t d)
{
    S.lights = fx_clamp((S.lights + d), 0, 8);
    play(((d > 0) ? ma_K_SFX.light : ma_K_SFX.lost), 2);
    banner(((d > 0) ? "REFUND" : "PENALTY"), 60);
    if ((S.lights > 0) && (S.lights < 8)) {
        return;
    }
    if (S.lights >= 8) {
        markRivalBeaten(S.rival);
    }
    race.state = 2;
    race.hold = 75;
    S.assessEnd = (race.tick - 180);
}

/* aheadOfAny, games/mileage/game.js:1783 */
static int32_t aheadOfAny(struct mag_makeCar_ret *c_23)
{
    for (int32_t i = 0; i < cars_len; i++) {
        if (((&cars[i]) != c_23) && (c_23->prog > cars[i].prog)) {
            return 1;
        }
    }
    return 0;
}

/* placeAtProgress, games/mileage/game.js:1408 */
static void placeAtProgress(struct mag_makeCar_ret *c_24, int32_t p0)
{
    int32_t n = segCount();
    int32_t p = solidProgress(p0);
    int32_t seg = (p >> (12 & 31));
    if (seg < 0) {
        seg = 0;
    }
    if (seg >= n) {
        seg = (n - 1);
    }
    int32_t within = (p & 4095);
    int32_t d = (JSC_I32(((int64_t)(segL(seg)) * within)) >> 12);
    int32_t h = segH(seg);
    c_24->x = (segX(seg) + fx_mul(fx_cos(h), d));
    c_24->y = (segY(seg) + fx_mul(fx_sin(h), d));
    c_24->h = JSC_SHL(h, 8);
    c_24->vx = 0;
    c_24->vy = 0;
    c_24->z = 0;
    c_24->vz = 0;
    c_24->seg = seg;
    c_24->slickT = 0;
    c_24->state = ((c_24->place > 0) ? 2 : 0);
    c_24->safeT = 20;
    c_24->markT = 90;
    c_24->stallT = 0;
    c_24->winPorted = 1;
    c_24->lastCell = cellOf(c_24->x, c_24->y);
    int32_t cpHere = checkBefore(p);
    int32_t len0 = pathLen();
    int32_t fw = JSC_N((c_24->prog - ((int64_t)(c_24->lap) * len0)), 1444);
    int32_t far = ((c_24->far > fw) ? c_24->far : fw);
    if (c_24->lap < 0) {
        c_24->lap = 0;
        c_24->cpRun = 0;
        c_24->ported = cpHere;
        int32_t farGrid = (far - len0);
        c_24->carriedLen = carryPast(farGrid, p);
        c_24->far = ((p > farGrid) ? p : farGrid);
        if (cpHere > 0) {
            FAIR.carries++;
            if (cpHere == 1) {
                FAIR.carry1++;
            } else if (cpHere == 2) {
                FAIR.carry2++;
            } else {
                FAIR.carryMore++;
            }
        }
    } else if (cpHere < c_24->cp) {
        c_24->carriedLen = (c_24->carriedLen + carryPast(far, len0));
        lineByHand(c_24, cpHere);
        int32_t farNew = ((far > len0) ? (far - len0) : 0);
        c_24->carriedLen = carryPast(farNew, p);
        c_24->far = ((p > farNew) ? p : farNew);
    } else {
        c_24->carriedLen = (c_24->carriedLen + carryPast(far, p));
        c_24->far = ((p > far) ? p : far);
        if (cpHere > c_24->cp) {
            int32_t skipped = (cpHere - c_24->cp);
            c_24->ported = (c_24->ported + skipped);
            FAIR.carries++;
            if (skipped == 1) {
                FAIR.carry1++;
            } else if (skipped == 2) {
                FAIR.carry2++;
            } else {
                FAIR.carryMore++;
            }
        }
    }
    c_24->cp = cpHere;
    if (c_24->cpRun > cpHere) {
        c_24->cpRun = cpHere;
    }
    c_24->back = 0;
    c_24->ahead = 0;
    c_24->moved = 1;
    updateProgress(c_24);
    c_24->lastWithin = JSC_N((c_24->prog - ((int64_t)(c_24->lap) * pathLen())), 1516);
    c_24->bestProg = c_24->prog;
    c_24->winT = 0;
    c_24->winProg = c_24->prog;
}

/* respawnProg, games/mileage/game.js:317 */
static int32_t respawnProg(int32_t lap, int32_t leaderProg, int32_t pathLen_2)
{
    int32_t p = ((leaderProg % pathLen_2) - 2048);
    if (p < 0) {
        p = 0;
    }
    return JSC_N((((int64_t)lap * pathLen_2) + p), 320);
}

/* crossCheck, games/mileage/game.js:1269 */
static void crossCheck(struct mag_makeCar_ret *c_25, int32_t cell_3)
{
    if (c_25->state == 2) {
        return;
    }
    int32_t k = TR.t->checkOf[cell_3];
    if (k < 0) {
        return;
    }
    int32_t n = TR.t->checkCount;
    int32_t forward = 1;
    if (k == 0) {
        int32_t h0 = segH(0);
        forward = ((((int64_t)(c_25->vx) * fx_cos(h0)) + ((int64_t)(c_25->vy) * fx_sin(h0))) > 0);
    }
    int32_t atLine = ((((k == 0) ? forward : (k == 0)) ? (c_25->cp != 0) : ((k == 0) ? forward : (k == 0))) ? (c_25->lap >= 0) : (((k == 0) ? forward : (k == 0)) ? (c_25->cp != 0) : ((k == 0) ? forward : (k == 0))));
    int32_t carried = c_25->ported;
    int32_t lapBefore = c_25->lap;
    int32_t credited = lapStep(c_25, k, n, forward);
    if (credited) {
        completeLap(c_25, carried);
    } else if (atLine) {
        if (carried) {
            FAIR.deniedCarried++;
        } else {
            FAIR.deniedShort++;
        }
        if (c_25 == (&cars[0])) {
            FAIR.deniedYou++;
        }
        c_25->moved = 0;
    }
    int32_t ruled = (credited ? credited : ((lapBefore < 0) && (c_25->lap == 0)));
    if ((lapBefore < 0) && (c_25->lap == 0)) {
        c_25->lapStart = race.tick;
    }
    lineHold(c_25, ruled, atLine, (c_25->seg > (segCount() >> 1)), pathLen());
}

/* hitHazard, games/mileage/game.js:1003 */
static void hitHazard(struct mag_makeCar_ret *c_26, int32_t id_4)
{
    if (c_26->hazT > 0) {
        return;
    }
    c_26->hazT = 45;
    if (c_26->shield) {
        c_26->shield = 0;
        if (c_26 == (&cars[0])) {
            banner("TAX DISC SPENT", 50);
        }
        return;
    }
    if (id_4 == 1) {
        int32_t hh = ((c_26->h >> 8) & 255);
        c_26->vx = (-(fx_mul(fx_cos(hh), 192)));
        c_26->vy = (-(fx_mul(fx_sin(hh), 192)));
        if (c_26 == (&cars[0])) {
            banner("REF ERROR", 50);
            play(ma_K_SFX.collide, 3);
        }
    } else if (id_4 == 2) {
        c_26->spinT = 40;
        if (c_26 == (&cars[0])) {
            banner("CIRCULAR REFERENCE", 60);
        }
    }
}

/* aAux, games/mileage/game.js:782 */
static int32_t aAux(int32_t id_5)
{
    return ((TR.t != NULL) ? TR.t->attr[(JSC_SHL(id_5, 2) + 3)] : 0);
}

/* rubberBand, games/mileage/game.js:310 */
static int32_t rubberBand(int32_t progGap)
{
    int32_t v = (256 + asr(progGap, 9));
    return ((v < 241) ? 241 : ((v > 271) ? 271 : v));
}

/* solidProgress, games/mileage/game.js:1373 */
static int32_t solidProgress(int32_t p_2)
{
    int32_t n = segCount();
    int32_t len = pathLen();
    int32_t p0 = ((p_2 < 0) ? (p_2 + len) : ((p_2 >= len) ? (p_2 - len) : p_2));
    for (int32_t dir = (-1); dir <= 1; dir += 2) {
        int32_t q = ((dir < 0) ? p0 : (p0 + 4096));
        for (int32_t tries = 0; tries < 8; tries++) {
            if ((q < 0) || (q >= len)) {
                break;
            }
            int32_t seg = (q >> 12);
            if (seg >= n) {
                seg = (n - 1);
            }
            int32_t within = (q & 4095);
            int32_t d = (JSC_I32(((int64_t)(segL(seg)) * within)) >> 12);
            int32_t h = segH(seg);
            int32_t x = (segX(seg) + fx_mul(fx_cos(h), d));
            int32_t y = (segY(seg) + fx_mul(fx_sin(h), d));
            if (solidAt(x, y)) {
                return q;
            }
            q = JSC_N((q + ((int64_t)dir * 4096)), 1392);
        }
    }
    return p0;
}

/* checkBefore, games/mileage/game.js:1546 */
static int32_t checkBefore(int32_t p_3)
{
    const int32_t *cp = TR.t->checkProg;
    int32_t cp__len = TR.t->checkProg_len;
    int32_t k = 0;
    for (int32_t i = 0; i < cp__len; i++) {
        if (cp[i] <= p_3) {
            k = i;
        }
    }
    return k;
}

/* carryPast, games/mileage/game.js:302 */
static int32_t carryPast(int32_t far, int32_t p_4)
{
    return ((p_4 > far) ? (p_4 - far) : 0);
}

/* lineByHand, games/mileage/game.js:1529 */
static void lineByHand(struct mag_makeCar_ret *c_27, int32_t cpHere)
{
    int32_t n = TR.t->checkCount;
    int32_t carried = (((c_27->ported | 0) + ((n - 1) - c_27->cp)) + 1);
    int32_t cpRun = c_27->cpRun;
    c_27->ported = cpHere;
    c_27->cpRun = 0;
    FAIR.carries++;
    int32_t skipped = (carried + cpHere);
    if (skipped == 1) {
        FAIR.carry1++;
    } else if (skipped == 2) {
        FAIR.carry2++;
    } else {
        FAIR.carryMore++;
    }
    if ((((int64_t)cpRun * 2) >= n) && (((int64_t)((cpRun + carried)) * 4) >= ((int64_t)n * 3))) {
        completeLap(c_27, carried);
    } else {
        FAIR.deniedCarried++;
        if (c_27 == (&cars[0])) {
            FAIR.deniedYou++;
        }
        c_27->moved = 0;
    }
}

/* lapStep, games/mileage/game.js:206 */
static int32_t lapStep(struct mag_makeCar_ret *state, int32_t cpIndex, int32_t cpCount, int32_t forward)
{
    if (cpIndex != 0) {
        if (cpIndex <= state->cp) {
            return 0;
        }
        state->cp = cpIndex;
        state->cpRun++;
        return 0;
    }
    if ((forward == 0) || (state->cp == 0)) {
        return 0;
    }
    state->cp = 0;
    int32_t run = (state->cpRun + 1);
    int32_t carried = (state->ported | 0);
    state->cpRun = 0;
    state->ported = 0;
    if (state->lap < 0) {
        state->lap = 0;
        state->carried = 0;
        return 0;
    }
    state->carried = carried;
    state->whole = (((carried == 0) && (run == cpCount)) ? 1 : 0);
    if ((((int64_t)run * 2) < cpCount) || (((int64_t)((run + carried)) * 4) < ((int64_t)cpCount * 3))) {
        return 0;
    }
    return 1;
}

/* completeLap, games/mileage/game.js:1309 */
static void completeLap(struct mag_makeCar_ret *c_28, int32_t carried)
{
    c_28->lap++;
    c_28->propMask = 0;
    int32_t carriedLen = c_28->carriedLen;
    c_28->carriedLen = 0;
    if (S.assess) {
        c_28->lapStart = race.tick;
        c_28->moved = 0;
        return;
    }
    int32_t lapT = (race.tick - c_28->lapStart);
    c_28->lapStart = race.tick;
    int32_t clean = ((!carried && !(c_28->moved)) ? c_28->whole : (!carried && !(c_28->moved)));
    c_28->moved = 0;
    if (((((c_28 == (&cars[0])) && clean) && !(S.demo)) && !(S.assess)) && (lapT > 0)) {
        S.lastLap = lapT;
        S.lapShowT = 150;
        if (!(S.raceBest) || (lapT < S.raceBest)) {
            S.raceBest = lapT;
        }
        int32_t had = bestLap(S.track);
        S.lapBest = ((!had || (lapT < had)) ? 1 : 0);
        if (S.lapBest) {
            setBestLap(S.track, lapT);
            saveNow();
        }
    }
    const struct ma_vehicles *V = (&MILEAGE_ASSETS.vehicles[c_28->veh]);
    int32_t len = pathLen();
    int32_t keepRaw = ((carriedLen <= 0) ? 256 : ((carriedLen >= len) ? 0 : fx_div(((len - carriedLen) + (len >> 9)), len)));
    int32_t keep = ((keepRaw > 256) ? 256 : keepRaw);
    int32_t amt = carryMiles(600, keep);
    int32_t voided = 0;
    if (((V != NULL) && V->pool) && poolVoid(placeOf(c_28))) {
        voided = 1;
        if (c_28 == (&cars[0])) {
            banner("NOT RETURNED", 80);
        }
    } else {
        if (amt < 600) {
            FAIR.partialLaps++;
        }
        bankMiles(c_28, amt);
    }
    int32_t skill = (((((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)) ? clean : ((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess))) ? !voided : (((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)) ? clean : ((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)))) ? (amt >= 600) : ((((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)) ? clean : ((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess))) ? !voided : (((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)) ? clean : ((((c_28 == (&cars[0])) && !((c_28->ai != NULL))) && !(S.demo)) && !(S.assess)))));
    if (skill) {
        S.skClean++;
        bankMiles(c_28, 50);
    }
    if (c_28 == (&cars[0])) {
        const char *text = (((c_28->lap + 1) == TR.t->laps) ? "FINAL LAP" : jsc_fmt("LAP %d", (int)(c_28->lap)));
        banner((((amt < 600) && !voided) ? jsc_fmt("%s %d MI", text, (int)amt) : (skill ? jsc_fmt("%s CLEAN +50", text) : text)), 70);
        play((((c_28->lap + 1) == TR.t->laps) ? ma_K_SFX.final : ma_K_SFX.lap), (((c_28->lap + 1) == TR.t->laps) ? 4 : 2));
    }
    if ((race.limit > 0) && (c_28->lap >= race.limit)) {
        finishCar(c_28);
    }
}

/* lineHold, games/mileage/game.js:271 */
static void lineHold(struct mag_makeCar_ret *c_29, int32_t ruled, int32_t atLine, int32_t segHigh, int32_t len)
{
    int32_t hold = (segHigh ? (c_29->back == 0) : segHigh);
    if (ruled) {
        if (c_29->ahead > 0) {
            c_29->ahead = 0;
            c_29->far = JSC_N((c_29->prog - ((int64_t)(c_29->lap) * len)), 278);
        } else if (hold) {
            c_29->back++;
            c_29->far = JSC_N((c_29->prog - ((int64_t)(c_29->lap) * len)), 279);
        } else {
            c_29->far = JSC_N((c_29->prog - ((int64_t)((c_29->lap - 1)) * len)), 280);
        }
    } else if (atLine) {
        if (c_29->ahead > 0) {
            c_29->ahead = 0;
            c_29->far = JSC_N((c_29->prog - ((int64_t)((c_29->lap + 1)) * len)), 282);
        } else if (hold) {
            c_29->back++;
            c_29->far = JSC_N((c_29->prog - ((int64_t)((c_29->lap + 1)) * len)), 283);
        } else {
            c_29->far = JSC_N((c_29->prog - ((int64_t)(c_29->lap) * len)), 284);
        }
        c_29->carriedLen = 0;
    }
}

/* asr, games/mileage/game.js:183 */
static int32_t asr(int32_t a, int32_t n_5)
{
    return JSC_SHR((a | 0), (n_5 | 0));
}

/* solidAt, games/mileage/game.js:1401 */
static int32_t solidAt(int32_t x_10, int32_t y_11)
{
    return !(((((flagsAt((x_10 - 1536), (y_11 - 1536)) | flagsAt((x_10 + 1536), (y_11 - 1536))) | flagsAt((x_10 - 1536), (y_11 + 1536))) | flagsAt((x_10 + 1536), (y_11 + 1536))) & 3));
}

/* setBestLap, games/mileage/game.js:733 */
static void setBestLap(int32_t i_9, int32_t ticks_3)
{
    int32_t t = ((ticks_3 > 65535) ? 65535 : ticks_3);
    SAVE[(9 + JSC_SHL(i_9, 1))] = (uint8_t)((t & 255));
    SAVE[((9 + JSC_SHL(i_9, 1)) + 1)] = (uint8_t)(((t >> 8) & 255));
}

/* carryMiles, games/mileage/game.js:251 */
static int32_t carryMiles(int32_t lapMiles, int32_t keep_3)
{
    int32_t k = ((keep_3 < 0) ? 0 : ((keep_3 > 256) ? 256 : (keep_3 | 0)));
    return (JSC_I32(((int64_t)lapMiles * k)) >> 8);
}

/* poolVoid, games/mileage/game.js:306 */
static int32_t poolVoid(int32_t position)
{
    return (position >= 4);
}

/* finishCar, games/mileage/game.js:2103 */
static void finishCar(struct mag_makeCar_ret *c_30)
{
    if (c_30->state == 2) {
        return;
    }
    c_30->state = 2;
    c_30->place = ++race.done;
    int32_t waitForAll = (S.auto_ ? S.auto_ : S.demo);
    if (race.done == 1) {
        race.closeT = 1800;
        if ((c_30 != (&cars[0])) && (cars[0].state == 0)) {
            banner("30 SECONDS TO FILE", 90);
        }
    }
    if (c_30 == (&cars[0])) {
        play(ma_K_SFX.finish, 6);
    }
    bankMiles(c_30, MILEAGE_ASSETS.rates.posBonus[(((c_30->place - 1) < 4) ? (c_30->place - 1) : 3)]);
    if ((c_30 == (&cars[0])) && !waitForAll) {
        race.closeNow = 1;
    } else if (race.done >= cars_len) {
        race.state = 2;
        race.hold = 0;
    }
}

static int jsc_module_ready;
static void jsc_module_init(void)
{
    if (jsc_module_ready) return;
    jsc_module_ready = 1;
    palDone = 0;
}

static void jsc_init(con_t *c)
{
    jc = c;
    jsc_module_init();
    palDone = 0;
    loadPalette();
    TILE_SPR_len = 0;
    for (int32_t i = 0; i < 63; i++) {
        (JSC_PUSH_CHECK(TILE_SPR_len, 63, "TILE_SPR (room 63; set capacity in tools/jsc/carts/mileage.json)", 636), TILE_SPR[TILE_SPR_len] = (struct ma_spr){ .w = 16, .h = 16, .ax = 0, .ay = 0, .data = (MILEAGE_ASSETS.tiles.pix + JSC_SHL(i, 8)), .data_len = (JSC_SHL((i + 1), 8)) - (JSC_SHL(i, 8)) }, TILE_SPR_len++);
    }
    S = (struct mag_S){ .tick = 0, .mode = 0, .presses = 0, .paused = 0, .line = 0, .banText = jsc_str(""), .banT = 0, .idle = 0, .demo = 0, .over = 0, .seed = 0, .pence = 0, .modeRow = 0, .veh = 0, .track = 0, .gp = 0, .events = 1, .event = 0, .gpTicks = 0, .assess = 0, .rival = 0, .lights = 4, .miles = 0, .penalty = 0, .gantry = 0, .zone = 0, .stampT = 0, .demoBack = 0, .lastLap = 0, .lapShowT = 0, .lapBest = 0, .raceBest = 0, .posShown = 0, .posCand = 0, .posHold = 0, .posT = 0, .posUp = 0, .ovShown = 0, .ovCand = 0, .ovHold = 0, .skStart = 0, .skDrift = 0, .skClean = 0, .flashT = 0, .assessEnd = 0, .auto_ = 0 };
    S.auto_ = (con_dev() && jsc_streq(con_arg("auto"), "1"));
    S.profile = 0;
    if (con_dev()) {
        const char *pk = con_arg("profile");
        if (((jsc_streq(pk, "0") || jsc_streq(pk, "1")) || jsc_streq(pk, "2")) || jsc_streq(pk, "3")) {
            S.profile = (jsc_char_code(pk, 0) - 48);
        }
    }
    S.over = (con_dev() && jsc_streq(con_arg("over"), "1"));
    SAVE = jsc_save_read(jc);
    if (SAVE[0] != 77) {
        SAVE[0] = (uint8_t)(77);
        SAVE[1] = (uint8_t)(0);
        SAVE[2] = (uint8_t)(0);
    }
    PTS_len = 0;
    PTS[0] = 0;
    PTS_len = 1;
    PTS[1] = 0;
    PTS_len = 2;
    PTS[2] = 0;
    PTS_len = 3;
    PTS[3] = 0;
    PTS_len = 4;
    PTS[4] = 0;
    PTS_len = 5;
    EVENT_ROWS_len = 0;
    PICKABLE_len = 0;
    for (int32_t i = 0; i < 8; i++) {
        if (!(MILEAGE_ASSETS.vehicles[i].rival)) {
            (JSC_PUSH_CHECK(PICKABLE_len, 8, "PICKABLE (room 8; set capacity in tools/jsc/carts/mileage.json)", 757), PICKABLE[PICKABLE_len] = i, PICKABLE_len++);
        }
    }
    TR = (struct mag_TR){ .t = NULL };
    MUS_ROW_len = 0;
    MUS_ROW[0] = 0;
    MUS_ROW_len = 1;
    MUS_ROW[1] = 0;
    MUS_ROW_len = 2;
    MUS_ROW[2] = 0;
    MUS_ROW_len = 3;
    MUS_ROW[3] = 0;
    MUS_ROW_len = 4;
    MUS_ROW[4] = 0;
    MUS_ROW_len = 5;
    MUS_ROW[5] = 0;
    MUS_ROW_len = 6;
    musTick = 0;
    musStep = 0;
    musLen = 7;
    cam = (struct mag_cam){ .x = 0, .y = 0 };
    PARTS_len = 0;
    for (int32_t i = 0; i < 32; i++) {
        (JSC_PUSH_CHECK(PARTS_len, 32, "PARTS (room 32; set capacity in tools/jsc/carts/mileage.json)", 1710), PARTS[PARTS_len] = (struct mag_PARTS){ .kind = 0, .x = 0, .y = 0, .vx = 0, .vy = 0, .t = 0 }, PARTS_len++);
    }
    partNext = 0;
    FAIR = (struct mag_FAIR){ .edgeTicks = 0, .unfairRespawns = 0, .trailTicks = 0, .respawns = 0, .carries = 0, .deniedCarried = 0, .deniedShort = 0, .deniedYou = 0, .carry1 = 0, .carry2 = 0, .carryMore = 0, .partialLaps = 0, .pickTaken = 0, .pickYou = 0, .pickUsed = 0, .rule2 = 0, .stalls = 0, .leadChanges = 0, .leadBlips = 0, .leadFar = 0, .leadFarRuled = 0, .leadFarBack = 0, .leadFarJump = 0, .lastLead = (-1), .prevLead = (-1), .leadTick = 0, .lastLeadProg = 0 };
    cars_len = 0;
    pickups_len = 0;
    race = (struct mag_race){ .state = 0, .count = 180, .tick = 0, .order_len = 0, .done = 0, .hold = 0, .limit = 3, .closeT = 0, .closeNow = 0, .gasAt = 0 };
    CTL = (struct mag_CTL){ .steer = 0, .throttle = 0, .brake = 0 };
    musicOn = 0;
    engineOn = 0;
    memset(DIGEST, 0, sizeof DIGEST);
    if (con_dev()) {
        int32_t v = argInt("veh");
        if ((v != 0) && PICKABLE_len) {
            S.veh = (v % PICKABLE_len);
        }
        if (jsc_streq(con_arg("start"), "race")) {
            startRaceNow(jsc_streq(con_arg("demo"), "1"), argTrack(), argSeed());
        } else if (jsc_streq(con_arg("start"), "assess")) {
            startAssessNow(argInt("rival"), argTrack(), argSeed());
        }
    }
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
    memcpy(out, d, 40 * sizeof(int32_t));
    return 40;
}

int mileage_stats(const char *const **names, int32_t *out)
{
    static const char *const N[34] = { "edgeTicks", "unfairRespawns", "trailTicks", "respawns", "carries", "deniedCarried", "deniedShort", "deniedYou", "place", "carry1", "carry2", "carryMore", "partialLaps", "pickTaken", "pickYou", "pickUsed", "leadChanges", "leadBlips", "leadFar", "leadFarRuled", "leadFarBack", "leadFarJump", "rule2", "cars", "gpDone", "gpTicks", "money", "placing", "rank", "lights", "assess", "assessDone", "raceTick", "assessEnd" };
    out[0] = FAIR.edgeTicks;
    out[1] = FAIR.unfairRespawns;
    out[2] = FAIR.trailTicks;
    out[3] = FAIR.respawns;
    out[4] = FAIR.carries;
    out[5] = FAIR.deniedCarried;
    out[6] = FAIR.deniedShort;
    out[7] = FAIR.deniedYou;
    out[8] = (cars_len ? cars[0].place : 0);
    out[9] = FAIR.carry1;
    out[10] = FAIR.carry2;
    out[11] = FAIR.carryMore;
    out[12] = FAIR.partialLaps;
    out[13] = FAIR.pickTaken;
    out[14] = FAIR.pickYou;
    out[15] = FAIR.pickUsed;
    out[16] = FAIR.leadChanges;
    out[17] = FAIR.leadBlips;
    out[18] = FAIR.leadFar;
    out[19] = FAIR.leadFarRuled;
    out[20] = FAIR.leadFarBack;
    out[21] = FAIR.leadFarJump;
    out[22] = FAIR.rule2;
    out[23] = cars_len;
    out[24] = ((S.mode == 8) ? 1 : 0);
    out[25] = S.gpTicks;
    out[26] = gpMoney();
    out[27] = gpPlacing();
    out[28] = gpRank();
    out[29] = S.lights;
    out[30] = (S.assess ? 1 : 0);
    out[31] = ((S.assess && (S.mode == 2)) ? 1 : 0);
    out[32] = race.tick;
    out[33] = S.assessEnd;
    *names = N;
    return 34;
}

const cart_t MILEAGE_CART = {
    .id = "mileage",
    .title = "MILEAGE ALLOWANCE",
    .tagline = "45P A MILE FOR THE FIRST TEN THOUSAND",
    .blurb = "RACE THE HMRC FLEET ACROSS THE DESK, THE KITCHEN TABLE AND A SPREADSHEET. STAY ON SCREEN, BANK YOUR MILES AND FILL THE METER TOWARD A REFUND BEFORE IT FILLS TOWARD A PENALTY.",
    .init = jsc_init,
    .update = jsc_update,
    .draw = jsc_draw,
    .cover = jsc_cover,
    .digest = jsc_digest,
};
