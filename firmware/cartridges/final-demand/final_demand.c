/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/final-demand/game.js.
   Change the JavaScript and run: npm run jsc -- final-demand; then the host replay. */
#include <stdint.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "jsc_rt.h"
#include "assets.h"
#include "final_demand.h"

#if defined(__GNUC__)
#pragma GCC diagnostic ignored "-Wunused-variable"
#pragma GCC diagnostic ignored "-Wunused-function"
#pragma GCC diagnostic ignored "-Wunused-parameter"
#pragma GCC diagnostic ignored "-Wunused-but-set-variable"
#pragma GCC diagnostic ignored "-Wunused-const-variable"
#endif

static con_t *jc;                     /* the console, set on every entry from the shell */
static int32_t jcx, jcy, jcw, jch;     /* the menu card, while the cover draws */

struct tkg_S;
struct tkg_FT;
struct tkg_CLERK;
struct tkg_TRIAL;
struct tkg_GALLERY;
struct tkg_STATS;
struct tkg_TRAIN;
struct tkg_BONUS;
struct tkg_SAVE;
struct tkg_VIEW;
struct tkg_newFighter_ret;
struct tkg_newPad_ret;
struct tkg_FXL;
struct tkg_timingState_ret;
struct tkg_SHOTS;
struct tkg_S {
    int32_t mode;
    int32_t t;
    int32_t idle;
    int32_t menu;
    int32_t kind;
    int32_t cur[16];
    int32_t cur_len;
    int32_t pick;
    int32_t stageSel;
    jsc_str_t p1;
    jsc_str_t p2;
    jsc_str_t stage;
    int32_t rung;
    const char *order[16];
    int32_t order_len;
    int32_t appeals;
    int32_t paused;
    int32_t pauseRival;
    int32_t over;
    int32_t god;
    int32_t auto_;
    int32_t endT;
    int32_t storyPage;
    int32_t dossier;
    int32_t setupRow;
    int32_t vsLevel;
    int32_t setupOpponent;
    int32_t resultRow;
    int32_t bonusSeen;
    int32_t flowReady;
    int32_t cleanAudits;
    int32_t appealed;
    int32_t secretOffered;
    int32_t secretBattle;
    int32_t secretOutcome;
    int32_t secretCheated;
    int32_t secretPreview;
    int32_t devReveal;
};
struct tkg_FT {
    int32_t phase;
    int32_t pt;
    int32_t round;
    int32_t ticks;
    int32_t hitstop;
    int32_t shake;
    jsc_str_t banner;
    jsc_str_t banner2;
    int32_t bannerT;
    int32_t camX;
    int32_t winner;
    int32_t finFx;
    int32_t finT;
    jsc_str_t finName;
    int32_t stats;
    int32_t firstHit;
    int32_t ambienceT;
};
struct tkg_CLERK {
    int32_t hits;
    int32_t t;
    int32_t seen;
    int32_t side;
};
struct tkg_TRIAL {
    int32_t index;
    int32_t step;
    int32_t count;
    int32_t t;
    int32_t fail;
    int32_t face;
};
struct tkg_GALLERY {
    int32_t pick;
    int32_t replay;
    jsc_str_t savedFighter;
};
struct tkg_STATS {
    int32_t fights;
    int32_t rounds;
    int32_t hits;
    int32_t blocks;
    int32_t throws;
    int32_t throwBreaks;
    int32_t specials;
    int32_t finishers;
    int32_t settlements;
    int32_t timeouts;
    int32_t kos;
    int32_t combosMax;
    int32_t stuck;
    int32_t matches;
    int32_t lastWinner;
};
struct tkg_TRAIN {
    int32_t dummy;
    int32_t drill;
    int32_t display;
    int32_t row;
    int32_t guarded;
    uint16_t inputs[8];
    int32_t inputs_len;
    int32_t head;
    int32_t count;
    int32_t last;
    jsc_str_t move;
    int32_t zone;
    int32_t damage;
    int32_t best;
    int32_t hits;
    int32_t quiet;
    int32_t guide;
    int32_t pick;
    int32_t guideCount;
    int32_t guideT;
    int32_t pattern;
    int32_t patternWait;
    int32_t patternCount;
    uint8_t time0[64];
    int32_t time0_len;
    uint8_t time1[64];
    int32_t time1_len;
    int32_t timeHead;
    int32_t timeCount;
    int32_t contactMask;
};
struct tkg_BONUS {
    int32_t tier;
    int32_t t;
    int32_t time;
    int32_t opened;
    int32_t phase;
    int32_t power;
    int32_t charging;
    int32_t ready;
    int32_t started;
    int32_t strike;
    int32_t attack;
    int32_t hitY;
    jsc_str_t message;
    int32_t done;
    int32_t resultT;
    int32_t x;
};
struct tkg_SAVE {
    uint8_t best[8];
    int32_t best_len;
    int32_t fin;
    int32_t secret;
    int32_t settlements;
    int32_t clerk;
    int32_t arcade;
};
struct tkg_VIEW {
    int32_t rise;
    int32_t scale;
    int32_t center;
    int32_t inv;
    int32_t active;
};
struct tkg_newPad_ret {
    int32_t human;
    int32_t level;
    const struct tk_ladder_ai *lv;
    int32_t fx;
    int32_t fy;
    int32_t c;
    int32_t buf[16];
    int32_t buf_len;
    const int32_t *plan[16];
    int32_t plan_len;
    int32_t pi;
    int32_t pt;
    int32_t think;
    int32_t idle;
    int32_t spT;
    struct tkg_newPad_ret *ai;
    int32_t holdDir;
    int32_t holdBlock;
    int32_t scripted;
    int32_t press;
    int32_t startInput;
};
struct tkg_newFighter_ret {
    int32_t slot;
    jsc_str_t id;
    const struct tk_fighters *d;
    const struct tk_items *b;
    int32_t alt;
    struct tkg_newPad_ret *pad;
    int32_t x;
    int32_t y;
    int32_t vx;
    int32_t vy;
    int32_t face;
    int32_t s;
    int32_t st;
    const struct tk_fighters_specials *mv;
    const int32_t *seq;
    int32_t seq_len;
    int32_t si;
    int32_t sk;
    int32_t hitDone;
    const struct tk_fighters_specials *special;
    int32_t hp;
    int32_t maxHp;
    int32_t shownHp;
    int32_t healthSeen;
    int32_t healthHold;
    int32_t stun;
    int32_t juggle;
    int32_t invul;
    int32_t armor;
    int32_t combo;
    int32_t pushV;
    int32_t flash;
    int32_t freeze;
    int32_t vanish;
    int32_t counter;
    int32_t throwInvul;
    int32_t crouching;
    int32_t airUsed;
    int32_t frame;
    const struct tk_anims *an;
    int32_t ai;
    int32_t at;
    int32_t rev;
    uint8_t hist[32];
    int32_t hist_len;
    int32_t head;
    int32_t wins;
    int32_t perfect;
    int32_t throwDmg;
    int32_t throwKind;
    int32_t throwBreak;
    int32_t breakAt;
    struct tkg_newFighter_ret *partner;
    int32_t comboShow;
    int32_t comboT;
    int32_t comboDamage;
    jsc_str_t impact;
    int32_t impactT;
    int32_t koFall;
    int32_t jdir;
};
struct tkg_FXL {
    int32_t k;
    int32_t x;
    int32_t y;
    int32_t w;
    int32_t h;
    int32_t t;
    int32_t face;
    int32_t strong;
    int32_t o;
    int32_t style;
    int32_t arrival;
    int32_t heavy;
    int32_t broken;
    int32_t art;
};
struct tkg_timingState_ret {
    int32_t kind;
    jsc_str_t label;
    int32_t left;
};
struct tkg_SHOTS {
    int32_t o;
    const struct tk_fighters_specials *mv;
    int32_t x;
    int32_t originX;
    int32_t y;
    int32_t vx;
    int32_t life;
    int32_t t;
    int32_t decoy;
    int32_t back;
    int32_t shot;
    int32_t face;
    int32_t dead;
};

static int32_t jsc_index_i32(const int32_t *a, int32_t n, int64_t v) { for (int32_t i = 0; i < n; i++) if (a[i] == v) return i; return -1; }
static int32_t jsc_index_str(const char *const *a, int32_t n, const char *v) { for (int32_t i = 0; i < n; i++) if (jsc_streq(a[i], v)) return i; return -1; }
static const char * const tk_K_MANUAL_HEADS_a0[6] = {
    "THE BUTTONS",
    "SPECIALS",
    "THE LADDER",
    "MATCH SETUP",
    "FIGHTER FILES",
    "THE TRAINING LAB"
};

const struct tk_K_MANUAL_HEADS_t tk_K_MANUAL_HEADS = { .items = tk_K_MANUAL_HEADS_a0, .items_len = 6 };

static const char * const tk_K_MANUAL_a0[110] = {
    "THE BUTTONS",
    "A PUNCH. TAP TWICE FOR A JAB AND A CROSS.",
    "B KICK. BACK+B ROUNDHOUSE, DOWN+B LOW KICK,",
    "  DOWN-BACK+B SWEEP.",
    "C BLOCK, STANDING OR CROUCHING. LOWS ONLY",
    "  CROUCHING, JUMP ATTACKS ONLY STANDING.",
    "SHOTS FROM BEHIND BEAT A FORWARD GUARD.",
    "  DUCK HIGH SHOTS OR JUMP A LOW WAVE.",
    "D POWER. DOWN+D UPPERCUT, CLOSE AND FORWARD+D",
    "  THROWS, ON ITS OWN A HEAVY STRIKE.",
    "TAP D AFTER A NORMAL GRAB TO BREAK IT.",
    "THE MINT WINDOW IS BRIEF. HOLDING D FAILS.",
    "COMMAND GRABS MUST BE JUMPED OR INTERRUPTED.",
    "UP JUMPS, UP-FORWARD AND UP-BACK FLIP.",
    "DEADLINE: HIGHER HEALTH PERCENTAGE WINS.",
    "EQUAL PERCENTAGES DRAW. KNOCKOUTS COME FIRST.",
    "START PAUSES WITH YOUR MOVE LIST. SELECT ON",
    "THE PAUSE SCREEN RETURNS TO FIGHTER SELECT.",
    "IN A MATCH, UP/DOWN SWITCHES YOUR FILE AND",
    "THE RIVAL FILE. BOSSES INCLUDE COUNTER TIPS.",
    "SPECIALS",
    "EVERY FIGHTER HAS THREE, MOSTLY A SHORT MOTION",
    "AND D. EXCEL MARLOW: BACK, FORWARD+D #REF!.",
    "FORWARD, DOWN, DOWN-FORWARD+D AUTOSUM.",
    "DOWN, DOWN+D CTRL+Z. THE REST ARE LISTED ON",
    "THE FIGHTER FILE: C ON SELECT. LEFT/RIGHT",
    "CHANGES BETWEEN THE DOSSIER AND MOVE LIST.",
    "NON-DOM'S TRUST COUNTERS MELEE ATTACKS.",
    "GRABS AND SHOTS BEAT IT. THE GOLD MARKS",
    "COUNT DOWN ITS WINDOW; RECOVERY IS EXPOSED.",
    "GOLD PLATES COUNT ARMOURED MELEE HITS LEFT.",
    "WARRANT TAKES ONE, STANDARD RATE TAKES TWO.",
    "ARMOUR HALVES DAMAGE AND KEEPS ATTACKING.",
    "PROJECTILES AND GRABS BYPASS ARMOUR.",
    "WIN THE MATCH BY KO FOR SETTLE UP!",
    "ENTER YOUR FINAL NOTICE AT THE RIGHT RANGE.",
    "OR OFFER A SETTLEMENT: BACK, DOWN, FWD + A",
    "AT CLOSE RANGE. EACH FIGHTER HAS A GIFT.",
    "THE GOLD LINE SHOWS TIME LEFT TO FINISH.",
    "IN THE PIT AND VAT: CLOSE, DOWN, DOWN+B.",
    "  RELEASE DOWN BETWEEN TAPS.",
    "THE LADDER",
    "EIGHT LETTERS FROM HMRC, FROM REMINDER TO",
    "TRIBUNAL, THEN VAT, THEN THE ALGORITHM.",
    "ON ARCADE, LEFT/RIGHT CHOOSES DIFFICULTY.",
    "STORY IS GENTLER. STANDARD IS THE ORIGINAL",
    "LADDER. EXPERT STARTS WITH TOUGHER RIVALS.",
    "ALL THREE CAN EARN ENDINGS AND DISCOVERIES.",
    "THE LADDER WAITS BETWEEN CASES. C OPENS THE",
    "NEXT RIVAL'S FILE; A OR START CONTINUES.",
    "THREE APPEALS A RUN. AFTER WINS THREE AND",
    "SIX, BREAK THE SEAL CAN EARN ONE MORE.",
    "HOLD A, THEN RELEASE IN THE GOLD WINDOW.",
    "OPEN THREE FILES BEFORE TIME RUNS OUT.",
    "AFTER DEFEAT, A OR START USES AN APPEAL.",
    "YOU HAVE TEN SECONDS. B CLOSES THE FILE.",
    "THE RUN SUMMARY WAITS FOR YOUR CHOICE.",
    "THREE CLEAN AUDIT ROUNDS, NO APPEAL SPENT:",
    "AN UNLISTED CASE MAY FOLLOW EITHER BONUS.",
    "ACCEPT OR PASS. YOUR LADDER IS PRESERVED.",
    "FINISH THE MATCH TO REVEAL THE WITNESS FOR",
    "VERSUS AND PRACTICE. WIN TO CLOSE THE FILE.",
    "MATCH SETUP",
    "VERSUS AND PRACTICE START WITH EIGHT RIVALS,",
    "INCLUDING VAT AND THE ALGORITHM. CHOOSE AN",
    "ARENA BEFORE THE FIGHT. VERSUS ALSO HAS",
    "EIGHT DIFFICULTIES: NOVICE TO RELENTLESS.",
    "UP/DOWN SELECTS A ROW, LEFT/RIGHT CHANGES",
    "IT. A OR START FIGHTS; B RETURNS TO RIVALS.",
    "AFTER VERSUS: REMATCH THE SAME CASE, CHANGE",
    "SETUP OR CHOOSE ANOTHER FIGHTER. UP/DOWN",
    "CHOOSES; A OR START CONFIRMS. B: RIVALS.",
    "FIGHTER FILES",
    "C ON SELECT OPENS THE DOSSIER AND COMMANDS.",
    "FWD AND BACK ARE RELATIVE TO YOUR OPPONENT.",
    "DF MEANS DOWN-FORWARD. REPEATED DIRECTIONS",
    "NEED A RELEASE BETWEEN TAPS.",
    "IN THE STORY: A NEXT PAGE, START SKIPS.",
    "EVERY FIGHTER HAS A DIFFERENT ENDING.",
    "B ON THE TITLE OPENS RESTORED FILES.",
    "CLEAR ARCADE TO REVISIT THAT ENDING.",
    "THE TRAINING LAB",
    "IN PRACTICE, SELECT RESETS BOTH FIGHTERS.",
    "START OPENS THE LAB: UP/DOWN CHOOSES AN",
    "OPTION, LEFT/RIGHT CHANGES IT, A CONFIRMS.",
    "C TURNS TO THE DOSSIER AND MOVE LIST.",
    "ON THE MOVE LIST, UP/DOWN PICKS A SPECIAL.",
    "A STARTS ITS GUIDE; B CLEARS THE GUIDE.",
    "FOLLOW THE DIRECTIONS, THEN PRESS THE BUTTON.",
    "DONE COUNTS A CORRECT INPUT, EVEN ON A MISS.",
    "TRY A STANDING OR CROUCHING GUARD, GUARD",
    "AFTER THE FIRST HIT, OR A SPARRING PARTNER.",
    "REVEALED RIVALS AND BOTH BOSSES CAN SPAR.",
    "RIVAL MOVE REPEATS NORMALS, SPECIALS OR THROWS.",
    "CHOOSE THROW TO PRACTISE THE D BREAK WINDOW.",
    "PRACTISE A RESPONSE, THEN PUNISH RECOVERY.",
    "SELECT RESTARTS THE SAME LESSON. CHANGING",
    "DUMMY OR CHOOSING A FINISHER ENDS REPEATS.",
    "INPUTS READ RELATIVE TO THE WAY YOU FACE.",
    "HITBOXES: RED ATTACK, MINT VULNERABLE BODY.",
    "ARROWS SHOW WHICH WAY PROJECTILES TRAVEL.",
    "FRAME TIMING SHOWS BOTH FIGHTERS: READY,",
    "STARTUP, ACTIVE, RECOVERY OR LOST CONTROL.",
    "EACH DOT IS ONE LIVE FRAME. PAUSE AND",
    "HIT-STOP FREEZE THE 64-FRAME HISTORY.",
    "A AFTER A JAB CHAINS INTO THE CROSS.",
    "FINAL NOTICE DRILL HAS NO TIME LIMIT. IT",
    "RESETS AFTER SUCCESS. PRACTICE EARNS NO SAVES.",
    "PIT AND VAT ALSO OFFER ARENA DEMAND DRILLS.",
    "SETTLEMENT DRILLS PRACTISE A FRIENDLY END."
};

const struct tk_K_MANUAL_t tk_K_MANUAL = { .items = tk_K_MANUAL_a0, .items_len = 110 };



const struct tk_root_2 tk_K_FI = { .idle1 = 0, .idle2 = 1, .idle3 = 2, .idle4 = 3, .idle5 = 4, .stance = 5, .walk1 = 6, .walk2 = 7, .walk3 = 8, .walk4 = 9, .walk5 = 10, .walk6 = 11, .crouchdown = 12, .crouch = 13, .jumpcrouch = 14, .jumpup = 15, .flip1 = 16, .flip2 = 17, .block = 18, .crouchblock = 19, .hithigh = 20, .hitbody = 21, .hitcrouch = 22, .knockback = 23, .fall = 24, .floor = 25, .getup1 = 26, .getup2 = 27, .dizzy1 = 28, .dizzy2 = 29, .pchamber = 30, .jab = 31, .cross = 32, .lowpunch = 33, .kchamber = 34, .frontkick = 35, .roundhouse = 36, .lowkick = 37, .sweep = 38, .heavywind = 39, .heavy = 40, .coil = 41, .uppercut = 42, .uppertop = 43, .jumppunch = 44, .jumpkick = 45, .grab = 46, .heave = 47, .toss = 48, .thrown1 = 49, .sp1a = 50, .sp1b = 51, .sp2a = 52, .sp2b = 53, .sp3a = 54, .sp3b = 55, .win1 = 56, .win2 = 57, .fin1 = 58, .fin2 = 59, .thrown2 = 60, .beaten = 61, .shot1 = 62, .shot2 = 63, .shot3 = 64, .shot4 = 65, .idle6 = 66, .idle7 = 67, .idle8 = 68, .intro1 = 69, .intro2 = 70, .settle1 = 71, .settle2 = 72, .flip3 = 73 };

static const int32_t tk_K_ALL_FIGHTERS_d0[9] = {
    0,1,2,3,4,5,6,7,8,
};

const struct tk_K_ALL_FIGHTERS_t tk_K_ALL_FIGHTERS = { .items = tk_K_ALL_FIGHTERS_d0, .items_len = 9 };

static const int32_t tk_K_ALL_STAGES_d0[9] = {
    0,1,2,3,4,5,6,7,8,
};

const struct tk_K_ALL_STAGES_t tk_K_ALL_STAGES = { .items = tk_K_ALL_STAGES_d0, .items_len = 9 };

static const int32_t tk_K_PLAYABLE_d0[6] = {
    0,1,2,3,4,5,
};

const struct tk_K_PLAYABLE_t tk_K_PLAYABLE = { .items = tk_K_PLAYABLE_d0, .items_len = 6 };

static const int32_t tk_K_PUBLIC_RIVALS_d0[8] = {
    0,1,2,3,4,5,6,7,
};

const struct tk_K_PUBLIC_RIVALS_t tk_K_PUBLIC_RIVALS = { .items = tk_K_PUBLIC_RIVALS_d0, .items_len = 8 };

static const int32_t tk_K_PUBLIC_STAGES_d0[8] = {
    0,1,2,3,4,5,6,7,
};

const struct tk_K_PUBLIC_STAGES_t tk_K_PUBLIC_STAGES = { .items = tk_K_PUBLIC_STAGES_d0, .items_len = 8 };

static const char * const tk_K_BTN_a0[3] = {
    "a",
    "b",
    "d"
};

const struct tk_K_BTN_t tk_K_BTN = { .items = tk_K_BTN_a0, .items_len = 3 };

static const char * const tk_K_DUMMIES_a0[6] = {
    "STAND",
    "CROUCH",
    "GUARD HIGH",
    "GUARD LOW",
    "GUARD AFTER HIT",
    "SPARRING"
};

const struct tk_K_DUMMIES_t tk_K_DUMMIES = { .items = tk_K_DUMMIES_a0, .items_len = 6 };

static const char * const tk_K_DISPLAYS_a0[5] = {
    "CLEAN",
    "INPUTS",
    "HITBOXES",
    "INPUTS + HITBOXES",
    "FRAME TIMING"
};

const struct tk_K_DISPLAYS_t tk_K_DISPLAYS = { .items = tk_K_DISPLAYS_a0, .items_len = 5 };

static const int32_t tk_K_TIMING_COLOURS_d0[6] = {
    5,11,10,13,12,4,
};

const struct tk_K_TIMING_COLOURS_t tk_K_TIMING_COLOURS = { .items = tk_K_TIMING_COLOURS_d0, .items_len = 6 };

static const char * const tk_K_ZONE_NAMES_a0[5] = {
    "HIGH",
    "MID",
    "LOW",
    "OVERHEAD",
    "THROW"
};

const struct tk_K_ZONE_NAMES_t tk_K_ZONE_NAMES = { .items = tk_K_ZONE_NAMES_a0, .items_len = 5 };

static const char * const tk_K_BONUS_STRIKE_a0[3] = {
    "lowpunch",
    "lowkick",
    "lowkick"
};

const struct tk_K_BONUS_STRIKE_t tk_K_BONUS_STRIKE = { .items = tk_K_BONUS_STRIKE_a0, .items_len = 3 };

static const uint8_t tk_K_REMAP_d1[256] = {
    0,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,
    63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,
    63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,
    63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,
    63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
};
static const uint8_t tk_K_REMAP_d2[256] = {
    0,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,
    111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,
    111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,
    111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,
    111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
};
static const uint8_t * const tk_K_REMAP_a0[2] = {
    tk_K_REMAP_d1,
    tk_K_REMAP_d2
};

const struct tk_K_REMAP_t tk_K_REMAP = { .items = tk_K_REMAP_a0, .items_len = 2 };

static const int32_t tk_K_GLOW_WAVE_d0[16] = {
    0,10,37,79,128,177,219,246,256,246,219,177,128,79,37,10,
};

const struct tk_K_GLOW_WAVE_t tk_K_GLOW_WAVE = { .items = tk_K_GLOW_WAVE_d0, .items_len = 16 };

static const int32_t tk_K_LANTERN_WAVE_d0[16] = {
    0,88,36,156,72,208,104,40,168,80,256,128,64,184,96,32,
};

const struct tk_K_LANTERN_WAVE_t tk_K_LANTERN_WAVE = { .items = tk_K_LANTERN_WAVE_d0, .items_len = 16 };

static const char *const tk_K_SFX_k0[118] = { "jab", "punch", "kick", "heavy", "uppercut", "block", "blockSteel", "blockShell", "blockLeather", "blockCloth", "blockSludge", "blockData", "armourClang", "armourBreak", "whoosh", "swingPunch", "swingKick", "swingHeavy", "swingPalm", "swingClamp", "swingPincer", "swingBackfist", "swingChop", "swingRise", "swingAir", "stepShoe", "stepBoot", "stepClaw", "stepCloth", "stepSludge", "stepMetal", "throw", "throwBreak", "special", "refCast", "autosumCast", "redInkCast", "enquiryCast", "paperTrailCast", "seizureCast", "clampCast", "warrantCast", "shellGameCast", "pincerCast", "pumpCast", "dumpCast", "rugPullCast", "remittanceCast", "vatRush", "vatShot", "vatGrab", "dataCast", "waveCast", "sludgeHit", "dataHit", "waveHit", "warpCast", "ledgerFold", "ledgerReturn", "offshoreDive", "offshoreRise", "domicileFade", "domicileReturn", "dataReturn", "ko", "banner", "roundCall", "roundTick", "deadlineTick", "enquiryHold", "enquiryRelease", "trustReady", "trustReversal", "fileCast", "paperHit", "omittedFade", "omittedReturn", "objectionReady", "objectionReversal", "introExcel", "introAudit", "introBailiff", "introShell", "introHodl", "introNondom", "introVat", "introAlgorithm", "introRedacted", "roundFight", "tick", "confirm", "caseWon", "caseLost", "sealBreak", "appeal", "appealTick", "land", "bodyLand", "bailiffLand", "bailiffFall", "vatLand", "algorithmLand", "settlement", "settleTea", "settleClearance", "settleKeys", "settleBoat", "settleIce", "settleRoots", "finisher", "finLedger", "finSeal", "finClamp", "finTide", "finCrash", "finShred", "finCompound", "finEstate" };
static const int32_t tk_K_SFX_d3[6] = {
    0,3,300,3,110,1,
};
static const int32_t tk_K_SFX_d4[6] = {
    0,0,520,3,90,1,
};
static const int32_t * const tk_K_SFX_a2[2] = {
    tk_K_SFX_d3,
    tk_K_SFX_d4
};
static const int32_t tk_K_SFX_d6[6] = {
    0,3,220,4,140,1,
};
static const int32_t tk_K_SFX_d7[6] = {
    0,0,330,4,110,1,
};
static const int32_t * const tk_K_SFX_a5[2] = {
    tk_K_SFX_d6,
    tk_K_SFX_d7
};
static const int32_t tk_K_SFX_d9[6] = {
    0,3,180,5,150,1,
};
static const int32_t tk_K_SFX_d10[6] = {
    0,1,260,4,100,1,
};
static const int32_t * const tk_K_SFX_a8[2] = {
    tk_K_SFX_d9,
    tk_K_SFX_d10
};
static const int32_t tk_K_SFX_d12[6] = {
    0,3,120,8,200,1,
};
static const int32_t tk_K_SFX_d13[6] = {
    0,0,110,8,160,1,
};
static const int32_t tk_K_SFX_d14[6] = {
    2,1,80,8,140,1,
};
static const int32_t * const tk_K_SFX_a11[3] = {
    tk_K_SFX_d12,
    tk_K_SFX_d13,
    tk_K_SFX_d14
};
static const int32_t tk_K_SFX_d16[6] = {
    0,3,140,8,200,1,
};
static const int32_t tk_K_SFX_d17[6] = {
    0,0,180,4,140,1,
};
static const int32_t tk_K_SFX_d18[6] = {
    3,0,360,6,140,1,
};
static const int32_t * const tk_K_SFX_a15[3] = {
    tk_K_SFX_d16,
    tk_K_SFX_d17,
    tk_K_SFX_d18
};
static const int32_t tk_K_SFX_d20[6] = {
    0,3,800,3,90,1,
};
static const int32_t tk_K_SFX_d21[6] = {
    0,0,1200,3,70,1,
};
static const int32_t * const tk_K_SFX_a19[2] = {
    tk_K_SFX_d20,
    tk_K_SFX_d21
};
static const int32_t tk_K_SFX_d23[6] = {
    0,3,1200,3,75,1,
};
static const int32_t tk_K_SFX_d24[6] = {
    0,0,784,3,60,2,
};
static const int32_t tk_K_SFX_d25[6] = {
    0,2,1176,3,50,1,
};
static const int32_t * const tk_K_SFX_a22[3] = {
    tk_K_SFX_d23,
    tk_K_SFX_d24,
    tk_K_SFX_d25
};
static const int32_t tk_K_SFX_d27[6] = {
    0,3,2200,3,85,1,
};
static const int32_t tk_K_SFX_d28[6] = {
    0,0,1568,3,45,1,
};
static const int32_t tk_K_SFX_d29[6] = {
    0,2,392,3,60,1,
};
static const int32_t * const tk_K_SFX_a26[3] = {
    tk_K_SFX_d27,
    tk_K_SFX_d28,
    tk_K_SFX_d29
};
static const int32_t tk_K_SFX_d31[6] = {
    0,3,420,3,90,1,
};
static const int32_t tk_K_SFX_d32[6] = {
    0,0,196,3,65,1,
};
static const int32_t * const tk_K_SFX_a30[2] = {
    tk_K_SFX_d31,
    tk_K_SFX_d32
};
static const int32_t tk_K_SFX_d34[6] = {
    0,3,1100,3,70,1,
};
static const int32_t tk_K_SFX_d35[6] = {
    0,0,294,3,55,1,
};
static const int32_t * const tk_K_SFX_a33[2] = {
    tk_K_SFX_d34,
    tk_K_SFX_d35
};
static const int32_t tk_K_SFX_d37[6] = {
    0,3,140,3,100,1,
};
static const int32_t tk_K_SFX_d38[6] = {
    0,0,98,3,70,1,
};
static const int32_t tk_K_SFX_d39[6] = {
    0,2,147,3,35,1,
};
static const int32_t * const tk_K_SFX_a36[3] = {
    tk_K_SFX_d37,
    tk_K_SFX_d38,
    tk_K_SFX_d39
};
static const int32_t tk_K_SFX_d41[6] = {
    0,3,2200,3,65,1,
};
static const int32_t tk_K_SFX_d42[6] = {
    0,0,660,3,55,2,
};
static const int32_t tk_K_SFX_d43[6] = {
    0,2,990,3,60,1,
};
static const int32_t * const tk_K_SFX_a40[3] = {
    tk_K_SFX_d41,
    tk_K_SFX_d42,
    tk_K_SFX_d43
};
static const int32_t tk_K_SFX_d45[6] = {
    0,3,1600,3,100,1,
};
static const int32_t tk_K_SFX_d46[6] = {
    0,0,784,5,105,2,
};
static const int32_t tk_K_SFX_d47[6] = {
    2,2,1176,6,75,1,
};
static const int32_t * const tk_K_SFX_a44[3] = {
    tk_K_SFX_d45,
    tk_K_SFX_d46,
    tk_K_SFX_d47
};
static const int32_t tk_K_SFX_d49[6] = {
    0,3,900,7,135,1,
};
static const int32_t tk_K_SFX_d50[6] = {
    0,1,147,7,110,1,
};
static const int32_t tk_K_SFX_d51[6] = {
    2,2,784,3,95,2,
};
static const int32_t tk_K_SFX_d52[6] = {
    3,2,392,6,80,1,
};
static const int32_t * const tk_K_SFX_a48[4] = {
    tk_K_SFX_d49,
    tk_K_SFX_d50,
    tk_K_SFX_d51,
    tk_K_SFX_d52
};
static const int32_t tk_K_SFX_d54[6] = {
    0,3,600,4,40,0,
};
static const int32_t * const tk_K_SFX_a53[1] = {
    tk_K_SFX_d54
};
static const int32_t tk_K_SFX_d56[6] = {
    0,3,1800,3,60,1,
};
static const int32_t tk_K_SFX_d57[6] = {
    0,2,196,2,20,1,
};
static const int32_t * const tk_K_SFX_a55[2] = {
    tk_K_SFX_d56,
    tk_K_SFX_d57
};
static const int32_t tk_K_SFX_d59[6] = {
    0,3,800,4,70,1,
};
static const int32_t tk_K_SFX_d60[6] = {
    0,2,392,3,25,1,
};
static const int32_t * const tk_K_SFX_a58[2] = {
    tk_K_SFX_d59,
    tk_K_SFX_d60
};
static const int32_t tk_K_SFX_d62[6] = {
    0,3,350,5,85,1,
};
static const int32_t tk_K_SFX_d63[6] = {
    0,2,98,4,50,1,
};
static const int32_t * const tk_K_SFX_a61[2] = {
    tk_K_SFX_d62,
    tk_K_SFX_d63
};
static const int32_t tk_K_SFX_d65[6] = {
    0,3,1450,5,68,1,
};
static const int32_t tk_K_SFX_d66[6] = {
    0,2,196,4,30,1,
};
static const int32_t * const tk_K_SFX_a64[2] = {
    tk_K_SFX_d65,
    tk_K_SFX_d66
};
static const int32_t tk_K_SFX_d68[6] = {
    0,3,200,5,90,1,
};
static const int32_t tk_K_SFX_d69[6] = {
    0,2,73,4,55,1,
};
static const int32_t * const tk_K_SFX_a67[2] = {
    tk_K_SFX_d68,
    tk_K_SFX_d69
};
static const int32_t tk_K_SFX_d71[6] = {
    0,3,520,5,80,1,
};
static const int32_t tk_K_SFX_d72[6] = {
    0,2,147,4,42,1,
};
static const int32_t * const tk_K_SFX_a70[2] = {
    tk_K_SFX_d71,
    tk_K_SFX_d72
};
static const int32_t tk_K_SFX_d74[6] = {
    0,3,1050,5,70,1,
};
static const int32_t tk_K_SFX_d75[6] = {
    0,2,294,4,28,1,
};
static const int32_t * const tk_K_SFX_a73[2] = {
    tk_K_SFX_d74,
    tk_K_SFX_d75
};
static const int32_t tk_K_SFX_d77[6] = {
    0,3,2300,5,55,1,
};
static const int32_t tk_K_SFX_d78[6] = {
    0,2,392,4,22,1,
};
static const int32_t * const tk_K_SFX_a76[2] = {
    tk_K_SFX_d77,
    tk_K_SFX_d78
};
static const int32_t tk_K_SFX_d80[6] = {
    0,3,1600,4,70,1,
};
static const int32_t tk_K_SFX_d81[6] = {
    0,2,588,4,35,1,
};
static const int32_t * const tk_K_SFX_a79[2] = {
    tk_K_SFX_d80,
    tk_K_SFX_d81
};
static const int32_t tk_K_SFX_d83[6] = {
    0,3,1000,5,60,1,
};
static const int32_t tk_K_SFX_d84[6] = {
    0,2,262,5,25,1,
};
static const int32_t * const tk_K_SFX_a82[2] = {
    tk_K_SFX_d83,
    tk_K_SFX_d84
};
static const int32_t tk_K_SFX_d86[6] = {
    0,3,1200,2,42,1,
};
static const int32_t tk_K_SFX_d87[6] = {
    0,2,147,2,16,1,
};
static const int32_t * const tk_K_SFX_a85[2] = {
    tk_K_SFX_d86,
    tk_K_SFX_d87
};
static const int32_t tk_K_SFX_d89[6] = {
    0,3,300,3,58,1,
};
static const int32_t tk_K_SFX_d90[6] = {
    0,2,98,3,30,1,
};
static const int32_t * const tk_K_SFX_a88[2] = {
    tk_K_SFX_d89,
    tk_K_SFX_d90
};
static const int32_t tk_K_SFX_d92[6] = {
    0,3,2200,2,36,1,
};
static const int32_t tk_K_SFX_d93[6] = {
    0,2,784,2,18,1,
};
static const int32_t * const tk_K_SFX_a91[2] = {
    tk_K_SFX_d92,
    tk_K_SFX_d93
};
static const int32_t tk_K_SFX_d95[6] = {
    0,3,1600,2,24,1,
};
static const int32_t * const tk_K_SFX_a94[1] = {
    tk_K_SFX_d95
};
static const int32_t tk_K_SFX_d97[6] = {
    0,3,160,4,65,1,
};
static const int32_t tk_K_SFX_d98[6] = {
    0,2,73,4,42,1,
};
static const int32_t * const tk_K_SFX_a96[2] = {
    tk_K_SFX_d97,
    tk_K_SFX_d98
};
static const int32_t tk_K_SFX_d100[6] = {
    0,3,900,3,45,1,
};
static const int32_t tk_K_SFX_d101[6] = {
    0,2,587,3,30,1,
};
static const int32_t * const tk_K_SFX_a99[2] = {
    tk_K_SFX_d100,
    tk_K_SFX_d101
};
static const int32_t tk_K_SFX_d103[6] = {
    0,3,100,10,180,1,
};
static const int32_t tk_K_SFX_d104[6] = {
    4,1,90,10,150,1,
};
static const int32_t * const tk_K_SFX_a102[2] = {
    tk_K_SFX_d103,
    tk_K_SFX_d104
};
static const int32_t tk_K_SFX_d106[6] = {
    0,3,850,3,115,1,
};
static const int32_t tk_K_SFX_d107[6] = {
    0,2,784,4,100,2,
};
static const int32_t tk_K_SFX_d108[6] = {
    3,2,1175,5,95,1,
};
static const int32_t * const tk_K_SFX_a105[3] = {
    tk_K_SFX_d106,
    tk_K_SFX_d107,
    tk_K_SFX_d108
};
static const int32_t tk_K_SFX_d110[6] = {
    0,0,660,4,110,1,
};
static const int32_t tk_K_SFX_d111[6] = {
    3,0,880,4,110,1,
};
static const int32_t tk_K_SFX_d112[6] = {
    3,0,1320,6,110,1,
};
static const int32_t * const tk_K_SFX_a109[3] = {
    tk_K_SFX_d110,
    tk_K_SFX_d111,
    tk_K_SFX_d112
};
static const int32_t tk_K_SFX_d114[6] = {
    0,0,1176,2,100,2,
};
static const int32_t tk_K_SFX_d115[6] = {
    2,0,588,2,105,2,
};
static const int32_t tk_K_SFX_d116[6] = {
    2,2,294,4,85,1,
};
static const int32_t * const tk_K_SFX_a113[3] = {
    tk_K_SFX_d114,
    tk_K_SFX_d115,
    tk_K_SFX_d116
};
static const int32_t tk_K_SFX_d118[6] = {
    0,2,392,2,90,1,
};
static const int32_t tk_K_SFX_d119[6] = {
    1,0,784,2,95,1,
};
static const int32_t tk_K_SFX_d120[6] = {
    1,0,1568,3,105,1,
};
static const int32_t * const tk_K_SFX_a117[3] = {
    tk_K_SFX_d118,
    tk_K_SFX_d119,
    tk_K_SFX_d120
};
static const int32_t tk_K_SFX_d122[6] = {
    0,3,1800,2,95,1,
};
static const int32_t tk_K_SFX_d123[6] = {
    0,2,440,3,75,1,
};
static const int32_t tk_K_SFX_d124[6] = {
    2,3,900,4,105,1,
};
static const int32_t * const tk_K_SFX_a121[3] = {
    tk_K_SFX_d122,
    tk_K_SFX_d123,
    tk_K_SFX_d124
};
static const int32_t tk_K_SFX_d126[6] = {
    0,2,784,2,95,2,
};
static const int32_t tk_K_SFX_d127[6] = {
    2,2,1176,2,90,2,
};
static const int32_t tk_K_SFX_d128[6] = {
    2,2,1568,4,100,2,
};
static const int32_t * const tk_K_SFX_a125[3] = {
    tk_K_SFX_d126,
    tk_K_SFX_d127,
    tk_K_SFX_d128
};
static const int32_t tk_K_SFX_d130[6] = {
    0,3,600,2,90,1,
};
static const int32_t tk_K_SFX_d131[6] = {
    0,2,147,6,85,1,
};
static const int32_t tk_K_SFX_d132[6] = {
    2,3,1000,2,90,1,
};
static const int32_t tk_K_SFX_d133[6] = {
    2,3,1400,3,75,1,
};
static const int32_t * const tk_K_SFX_a129[4] = {
    tk_K_SFX_d130,
    tk_K_SFX_d131,
    tk_K_SFX_d132,
    tk_K_SFX_d133
};
static const int32_t tk_K_SFX_d135[6] = {
    0,0,1176,2,95,2,
};
static const int32_t tk_K_SFX_d136[6] = {
    0,2,196,5,105,1,
};
static const int32_t tk_K_SFX_d137[6] = {
    3,0,784,4,85,2,
};
static const int32_t * const tk_K_SFX_a134[3] = {
    tk_K_SFX_d135,
    tk_K_SFX_d136,
    tk_K_SFX_d137
};
static const int32_t tk_K_SFX_d139[6] = {
    0,3,1200,3,85,1,
};
static const int32_t tk_K_SFX_d140[6] = {
    0,2,165,4,105,1,
};
static const int32_t tk_K_SFX_d141[6] = {
    3,3,700,3,90,1,
};
static const int32_t tk_K_SFX_d142[6] = {
    3,2,110,3,95,1,
};
static const int32_t * const tk_K_SFX_a138[4] = {
    tk_K_SFX_d139,
    tk_K_SFX_d140,
    tk_K_SFX_d141,
    tk_K_SFX_d142
};
static const int32_t tk_K_SFX_d144[6] = {
    0,3,90,4,110,1,
};
static const int32_t tk_K_SFX_d145[6] = {
    0,0,147,5,100,1,
};
static const int32_t tk_K_SFX_d146[6] = {
    3,2,294,5,90,2,
};
static const int32_t * const tk_K_SFX_a143[3] = {
    tk_K_SFX_d144,
    tk_K_SFX_d145,
    tk_K_SFX_d146
};
static const int32_t tk_K_SFX_d148[6] = {
    0,2,294,3,110,2,
};
static const int32_t tk_K_SFX_d149[6] = {
    2,2,440,3,95,2,
};
static const int32_t tk_K_SFX_d150[6] = {
    2,2,294,4,100,1,
};
static const int32_t * const tk_K_SFX_a147[3] = {
    tk_K_SFX_d148,
    tk_K_SFX_d149,
    tk_K_SFX_d150
};
static const int32_t tk_K_SFX_d152[6] = {
    0,3,1400,2,100,1,
};
static const int32_t tk_K_SFX_d153[6] = {
    0,2,784,3,90,2,
};
static const int32_t tk_K_SFX_d154[6] = {
    3,3,1000,2,85,1,
};
static const int32_t tk_K_SFX_d155[6] = {
    0,2,392,5,100,2,
};
static const int32_t * const tk_K_SFX_a151[4] = {
    tk_K_SFX_d152,
    tk_K_SFX_d153,
    tk_K_SFX_d154,
    tk_K_SFX_d155
};
static const int32_t tk_K_SFX_d157[6] = {
    0,0,330,2,95,1,
};
static const int32_t tk_K_SFX_d158[6] = {
    1,0,660,2,100,1,
};
static const int32_t tk_K_SFX_d159[6] = {
    1,0,1320,3,110,1,
};
static const int32_t * const tk_K_SFX_a156[3] = {
    tk_K_SFX_d157,
    tk_K_SFX_d158,
    tk_K_SFX_d159
};
static const int32_t tk_K_SFX_d161[6] = {
    0,0,880,2,100,1,
};
static const int32_t tk_K_SFX_d162[6] = {
    1,0,440,2,105,1,
};
static const int32_t tk_K_SFX_d163[6] = {
    1,0,110,4,115,1,
};
static const int32_t tk_K_SFX_d164[6] = {
    0,3,120,4,75,1,
};
static const int32_t * const tk_K_SFX_a160[4] = {
    tk_K_SFX_d161,
    tk_K_SFX_d162,
    tk_K_SFX_d163,
    tk_K_SFX_d164
};
static const int32_t tk_K_SFX_d166[6] = {
    0,3,1500,3,85,1,
};
static const int32_t tk_K_SFX_d167[6] = {
    0,0,1320,2,90,2,
};
static const int32_t tk_K_SFX_d168[6] = {
    2,0,165,4,105,1,
};
static const int32_t * const tk_K_SFX_a165[3] = {
    tk_K_SFX_d166,
    tk_K_SFX_d167,
    tk_K_SFX_d168
};
static const int32_t tk_K_SFX_d170[6] = {
    0,2,523,3,100,2,
};
static const int32_t tk_K_SFX_d171[6] = {
    2,2,1047,3,95,2,
};
static const int32_t tk_K_SFX_d172[6] = {
    2,2,784,4,85,2,
};
static const int32_t * const tk_K_SFX_a169[3] = {
    tk_K_SFX_d170,
    tk_K_SFX_d171,
    tk_K_SFX_d172
};
static const int32_t tk_K_SFX_d174[6] = {
    0,3,110,6,100,1,
};
static const int32_t tk_K_SFX_d175[6] = {
    0,1,70,12,110,1,
};
static const int32_t tk_K_SFX_d176[6] = {
    5,1,85,8,115,1,
};
static const int32_t tk_K_SFX_d177[6] = {
    5,1,110,6,120,1,
};
static const int32_t * const tk_K_SFX_a173[4] = {
    tk_K_SFX_d174,
    tk_K_SFX_d175,
    tk_K_SFX_d176,
    tk_K_SFX_d177
};
static const int32_t tk_K_SFX_d179[6] = {
    0,3,200,4,75,1,
};
static const int32_t tk_K_SFX_d180[6] = {
    0,2,200,5,115,1,
};
static const int32_t tk_K_SFX_d181[6] = {
    4,2,150,4,100,1,
};
static const int32_t tk_K_SFX_d182[6] = {
    4,2,300,5,120,1,
};
static const int32_t * const tk_K_SFX_a178[4] = {
    tk_K_SFX_d179,
    tk_K_SFX_d180,
    tk_K_SFX_d181,
    tk_K_SFX_d182
};
static const int32_t tk_K_SFX_d184[6] = {
    0,3,100,3,100,1,
};
static const int32_t tk_K_SFX_d185[6] = {
    0,0,180,3,110,1,
};
static const int32_t tk_K_SFX_d186[6] = {
    3,0,120,4,120,1,
};
static const int32_t * const tk_K_SFX_a183[3] = {
    tk_K_SFX_d184,
    tk_K_SFX_d185,
    tk_K_SFX_d186
};
static const int32_t tk_K_SFX_d188[6] = {
    0,0,588,3,100,1,
};
static const int32_t tk_K_SFX_d189[6] = {
    3,0,784,3,105,1,
};
static const int32_t tk_K_SFX_d190[6] = {
    3,0,1176,4,110,1,
};
static const int32_t * const tk_K_SFX_a187[3] = {
    tk_K_SFX_d188,
    tk_K_SFX_d189,
    tk_K_SFX_d190
};
static const int32_t tk_K_SFX_d192[6] = {
    0,1,196,6,100,1,
};
static const int32_t tk_K_SFX_d193[6] = {
    4,1,147,6,105,1,
};
static const int32_t tk_K_SFX_d194[6] = {
    4,1,98,6,115,1,
};
static const int32_t tk_K_SFX_d195[6] = {
    4,3,160,4,75,1,
};
static const int32_t * const tk_K_SFX_a191[4] = {
    tk_K_SFX_d192,
    tk_K_SFX_d193,
    tk_K_SFX_d194,
    tk_K_SFX_d195
};
static const int32_t tk_K_SFX_d197[6] = {
    0,3,180,5,150,1,
};
static const int32_t tk_K_SFX_d198[6] = {
    0,2,150,4,145,1,
};
static const int32_t tk_K_SFX_d199[6] = {
    3,2,75,7,130,1,
};
static const int32_t tk_K_SFX_d200[6] = {
    3,3,340,4,90,1,
};
static const int32_t * const tk_K_SFX_a196[4] = {
    tk_K_SFX_d197,
    tk_K_SFX_d198,
    tk_K_SFX_d199,
    tk_K_SFX_d200
};
static const int32_t tk_K_SFX_d202[6] = {
    0,3,1800,3,110,1,
};
static const int32_t tk_K_SFX_d203[6] = {
    0,0,1568,3,130,2,
};
static const int32_t tk_K_SFX_d204[6] = {
    2,0,1176,3,105,2,
};
static const int32_t tk_K_SFX_d205[6] = {
    2,0,784,5,90,1,
};
static const int32_t * const tk_K_SFX_a201[4] = {
    tk_K_SFX_d202,
    tk_K_SFX_d203,
    tk_K_SFX_d204,
    tk_K_SFX_d205
};
static const int32_t tk_K_SFX_d207[6] = {
    0,3,300,5,130,1,
};
static const int32_t tk_K_SFX_d208[6] = {
    0,2,196,4,150,1,
};
static const int32_t tk_K_SFX_d209[6] = {
    3,2,98,7,140,1,
};
static const int32_t tk_K_SFX_d210[6] = {
    1,1,392,4,90,2,
};
static const int32_t * const tk_K_SFX_a206[4] = {
    tk_K_SFX_d207,
    tk_K_SFX_d208,
    tk_K_SFX_d209,
    tk_K_SFX_d210
};
static const int32_t tk_K_SFX_d212[6] = {
    0,2,1397,2,90,1,
};
static const int32_t tk_K_SFX_d213[6] = {
    2,0,2093,2,85,1,
};
static const int32_t tk_K_SFX_d214[6] = {
    2,3,1800,2,65,1,
};
static const int32_t * const tk_K_SFX_a211[3] = {
    tk_K_SFX_d212,
    tk_K_SFX_d213,
    tk_K_SFX_d214
};
static const int32_t tk_K_SFX_d216[6] = {
    0,2,1176,3,95,2,
};
static const int32_t tk_K_SFX_d217[6] = {
    3,2,784,3,90,2,
};
static const int32_t tk_K_SFX_d218[6] = {
    3,2,392,5,80,1,
};
static const int32_t * const tk_K_SFX_a215[3] = {
    tk_K_SFX_d216,
    tk_K_SFX_d217,
    tk_K_SFX_d218
};
static const int32_t tk_K_SFX_d220[6] = {
    0,2,784,3,90,2,
};
static const int32_t tk_K_SFX_d221[6] = {
    3,2,1176,5,95,1,
};
static const int32_t * const tk_K_SFX_a219[2] = {
    tk_K_SFX_d220,
    tk_K_SFX_d221
};
static const int32_t tk_K_SFX_d223[6] = {
    0,3,260,6,85,1,
};
static const int32_t tk_K_SFX_d224[6] = {
    0,2,294,4,100,2,
};
static const int32_t tk_K_SFX_d225[6] = {
    4,2,147,6,80,1,
};
static const int32_t * const tk_K_SFX_a222[3] = {
    tk_K_SFX_d223,
    tk_K_SFX_d224,
    tk_K_SFX_d225
};
static const int32_t tk_K_SFX_d227[6] = {
    0,3,400,5,80,1,
};
static const int32_t tk_K_SFX_d228[6] = {
    0,2,196,3,90,2,
};
static const int32_t tk_K_SFX_d229[6] = {
    3,2,392,5,100,1,
};
static const int32_t * const tk_K_SFX_a226[3] = {
    tk_K_SFX_d227,
    tk_K_SFX_d228,
    tk_K_SFX_d229
};
static const int32_t tk_K_SFX_d231[6] = {
    0,1,196,7,75,1,
};
static const int32_t tk_K_SFX_d232[6] = {
    0,3,900,4,65,1,
};
static const int32_t tk_K_SFX_d233[6] = {
    3,2,294,5,85,1,
};
static const int32_t * const tk_K_SFX_a230[3] = {
    tk_K_SFX_d231,
    tk_K_SFX_d232,
    tk_K_SFX_d233
};
static const int32_t tk_K_SFX_d235[6] = {
    0,1,147,6,70,1,
};
static const int32_t tk_K_SFX_d236[6] = {
    0,2,588,4,90,2,
};
static const int32_t tk_K_SFX_d237[6] = {
    3,2,392,5,80,1,
};
static const int32_t * const tk_K_SFX_a234[3] = {
    tk_K_SFX_d235,
    tk_K_SFX_d236,
    tk_K_SFX_d237
};
static const int32_t tk_K_SFX_d239[6] = {
    0,0,2093,2,85,2,
};
static const int32_t tk_K_SFX_d240[6] = {
    2,2,1397,3,95,2,
};
static const int32_t tk_K_SFX_d241[6] = {
    2,3,1600,3,60,1,
};
static const int32_t * const tk_K_SFX_a238[3] = {
    tk_K_SFX_d239,
    tk_K_SFX_d240,
    tk_K_SFX_d241
};
static const int32_t tk_K_SFX_d243[6] = {
    0,3,90,20,220,1,
};
static const int32_t tk_K_SFX_d244[6] = {
    0,1,110,20,180,1,
};
static const int32_t tk_K_SFX_d245[6] = {
    8,1,70,30,160,1,
};
static const int32_t * const tk_K_SFX_a242[3] = {
    tk_K_SFX_d243,
    tk_K_SFX_d244,
    tk_K_SFX_d245
};
static const int32_t tk_K_SFX_d247[6] = {
    0,0,523,6,130,1,
};
static const int32_t tk_K_SFX_d248[6] = {
    6,0,784,10,130,1,
};
static const int32_t * const tk_K_SFX_a246[2] = {
    tk_K_SFX_d247,
    tk_K_SFX_d248
};
static const int32_t tk_K_SFX_d250[6] = {
    0,1,131,16,90,1,
};
static const int32_t tk_K_SFX_d251[6] = {
    0,2,523,8,115,2,
};
static const int32_t tk_K_SFX_d252[6] = {
    5,2,392,12,90,1,
};
static const int32_t * const tk_K_SFX_a249[3] = {
    tk_K_SFX_d250,
    tk_K_SFX_d251,
    tk_K_SFX_d252
};
static const int32_t tk_K_SFX_d254[6] = {
    0,0,784,2,70,1,
};
static const int32_t tk_K_SFX_d255[6] = {
    0,3,1200,2,45,1,
};
static const int32_t * const tk_K_SFX_a253[2] = {
    tk_K_SFX_d254,
    tk_K_SFX_d255
};
static const int32_t tk_K_SFX_d257[6] = {
    0,2,1176,3,75,2,
};
static const int32_t tk_K_SFX_d258[6] = {
    3,2,784,3,65,1,
};
static const int32_t * const tk_K_SFX_a256[2] = {
    tk_K_SFX_d257,
    tk_K_SFX_d258
};
static const int32_t tk_K_SFX_d260[6] = {
    0,3,850,3,85,1,
};
static const int32_t tk_K_SFX_d261[6] = {
    0,2,1568,4,100,2,
};
static const int32_t tk_K_SFX_d262[6] = {
    4,2,1176,4,85,2,
};
static const int32_t tk_K_SFX_d263[6] = {
    4,2,784,6,75,1,
};
static const int32_t * const tk_K_SFX_a259[4] = {
    tk_K_SFX_d260,
    tk_K_SFX_d261,
    tk_K_SFX_d262,
    tk_K_SFX_d263
};
static const int32_t tk_K_SFX_d265[6] = {
    0,2,784,3,80,2,
};
static const int32_t tk_K_SFX_d266[6] = {
    3,2,1568,5,70,1,
};
static const int32_t * const tk_K_SFX_a264[2] = {
    tk_K_SFX_d265,
    tk_K_SFX_d266
};
static const int32_t tk_K_SFX_d268[6] = {
    0,2,392,5,90,2,
};
static const int32_t tk_K_SFX_d269[6] = {
    4,2,588,7,85,1,
};
static const int32_t tk_K_SFX_d270[6] = {
    0,3,1800,2,45,1,
};
static const int32_t * const tk_K_SFX_a267[3] = {
    tk_K_SFX_d268,
    tk_K_SFX_d269,
    tk_K_SFX_d270
};
static const int32_t tk_K_SFX_d272[6] = {
    0,3,1200,5,130,1,
};
static const int32_t tk_K_SFX_d273[6] = {
    0,1,196,8,105,1,
};
static const int32_t tk_K_SFX_d274[6] = {
    0,2,1176,4,110,2,
};
static const int32_t tk_K_SFX_d275[6] = {
    4,2,1568,7,95,1,
};
static const int32_t * const tk_K_SFX_a271[4] = {
    tk_K_SFX_d272,
    tk_K_SFX_d273,
    tk_K_SFX_d274,
    tk_K_SFX_d275
};
static const int32_t tk_K_SFX_d277[6] = {
    0,3,2600,3,65,1,
};
static const int32_t tk_K_SFX_d278[6] = {
    0,2,659,4,90,2,
};
static const int32_t tk_K_SFX_d279[6] = {
    3,2,330,5,75,1,
};
static const int32_t * const tk_K_SFX_a276[3] = {
    tk_K_SFX_d277,
    tk_K_SFX_d278,
    tk_K_SFX_d279
};
static const int32_t tk_K_SFX_d281[6] = {
    0,3,2200,4,110,1,
};
static const int32_t tk_K_SFX_d282[6] = {
    0,1,165,5,100,1,
};
static const int32_t tk_K_SFX_d283[6] = {
    2,2,494,3,80,2,
};
static const int32_t * const tk_K_SFX_a280[3] = {
    tk_K_SFX_d281,
    tk_K_SFX_d282,
    tk_K_SFX_d283
};
static const int32_t tk_K_SFX_d285[6] = {
    0,3,1700,3,60,1,
};
static const int32_t tk_K_SFX_d286[6] = {
    0,2,440,4,85,2,
};
static const int32_t tk_K_SFX_d287[6] = {
    3,2,220,5,70,1,
};
static const int32_t * const tk_K_SFX_a284[3] = {
    tk_K_SFX_d285,
    tk_K_SFX_d286,
    tk_K_SFX_d287
};
static const int32_t tk_K_SFX_d289[6] = {
    0,3,2500,2,55,1,
};
static const int32_t tk_K_SFX_d290[6] = {
    0,2,330,3,80,2,
};
static const int32_t tk_K_SFX_d291[6] = {
    2,2,659,4,90,1,
};
static const int32_t * const tk_K_SFX_a288[3] = {
    tk_K_SFX_d289,
    tk_K_SFX_d290,
    tk_K_SFX_d291
};
static const int32_t tk_K_SFX_d293[6] = {
    0,2,330,4,90,2,
};
static const int32_t tk_K_SFX_d294[6] = {
    3,2,494,5,80,1,
};
static const int32_t * const tk_K_SFX_a292[2] = {
    tk_K_SFX_d293,
    tk_K_SFX_d294
};
static const int32_t tk_K_SFX_d296[6] = {
    0,3,2100,4,110,1,
};
static const int32_t tk_K_SFX_d297[6] = {
    0,1,165,6,100,1,
};
static const int32_t tk_K_SFX_d298[6] = {
    0,2,988,5,100,2,
};
static const int32_t * const tk_K_SFX_a295[3] = {
    tk_K_SFX_d296,
    tk_K_SFX_d297,
    tk_K_SFX_d298
};
static const int32_t tk_K_SFX_d300[6] = {
    0,3,2400,3,45,1,
};
static const int32_t tk_K_SFX_d301[6] = {
    2,3,1600,2,30,1,
};
static const int32_t * const tk_K_SFX_a299[2] = {
    tk_K_SFX_d300,
    tk_K_SFX_d301
};
static const int32_t tk_K_SFX_d303[6] = {
    0,2,1568,2,55,1,
};
static const int32_t tk_K_SFX_d304[6] = {
    0,3,3200,1,35,1,
};
static const int32_t * const tk_K_SFX_a302[2] = {
    tk_K_SFX_d303,
    tk_K_SFX_d304
};
static const int32_t tk_K_SFX_d306[6] = {
    0,1,196,4,65,1,
};
static const int32_t tk_K_SFX_d307[6] = {
    0,3,1800,2,55,1,
};
static const int32_t tk_K_SFX_d308[6] = {
    2,2,784,3,40,1,
};
static const int32_t * const tk_K_SFX_a305[3] = {
    tk_K_SFX_d306,
    tk_K_SFX_d307,
    tk_K_SFX_d308
};
static const int32_t tk_K_SFX_d310[6] = {
    0,2,1568,3,50,1,
};
static const int32_t tk_K_SFX_d311[6] = {
    2,2,1176,3,40,1,
};
static const int32_t * const tk_K_SFX_a309[2] = {
    tk_K_SFX_d310,
    tk_K_SFX_d311
};
static const int32_t tk_K_SFX_d313[6] = {
    0,0,659,2,45,1,
};
static const int32_t tk_K_SFX_d314[6] = {
    2,0,988,2,40,1,
};
static const int32_t * const tk_K_SFX_a312[2] = {
    tk_K_SFX_d313,
    tk_K_SFX_d314
};
static const int32_t tk_K_SFX_d316[6] = {
    0,3,1400,5,35,1,
};
static const int32_t tk_K_SFX_d317[6] = {
    1,2,294,4,25,1,
};
static const int32_t * const tk_K_SFX_a315[2] = {
    tk_K_SFX_d316,
    tk_K_SFX_d317
};
static const int32_t tk_K_SFX_d319[6] = {
    0,3,180,5,65,1,
};
static const int32_t tk_K_SFX_d320[6] = {
    0,1,82,6,55,1,
};
static const int32_t tk_K_SFX_d321[6] = {
    3,3,320,3,40,1,
};
static const int32_t * const tk_K_SFX_a318[3] = {
    tk_K_SFX_d319,
    tk_K_SFX_d320,
    tk_K_SFX_d321
};
static const int32_t tk_K_SFX_d323[6] = {
    0,2,660,4,45,1,
};
static const int32_t tk_K_SFX_d324[6] = {
    2,2,990,4,45,1,
};
static const int32_t * const tk_K_SFX_a322[2] = {
    tk_K_SFX_d323,
    tk_K_SFX_d324
};
static const int32_t tk_K_SFX_d326[6] = {
    0,3,2700,3,45,1,
};
static const int32_t tk_K_SFX_d327[6] = {
    2,2,330,3,30,1,
};
static const int32_t * const tk_K_SFX_a325[2] = {
    tk_K_SFX_d326,
    tk_K_SFX_d327
};
static const int32_t tk_K_SFX_d329[6] = {
    0,3,110,6,120,1,
};
static const int32_t tk_K_SFX_d330[6] = {
    0,1,98,12,115,1,
};
static const int32_t tk_K_SFX_d331[6] = {
    0,2,784,8,125,2,
};
static const int32_t tk_K_SFX_d332[6] = {
    3,2,1176,9,105,1,
};
static const int32_t * const tk_K_SFX_a328[4] = {
    tk_K_SFX_d329,
    tk_K_SFX_d330,
    tk_K_SFX_d331,
    tk_K_SFX_d332
};
static const int32_t tk_K_SFX_d334[6] = {
    0,0,880,3,90,1,
};
static const int32_t * const tk_K_SFX_a333[1] = {
    tk_K_SFX_d334
};
static const int32_t tk_K_SFX_d336[6] = {
    0,0,660,4,110,1,
};
static const int32_t tk_K_SFX_d337[6] = {
    4,0,990,6,110,1,
};
static const int32_t * const tk_K_SFX_a335[2] = {
    tk_K_SFX_d336,
    tk_K_SFX_d337
};
static const int32_t tk_K_SFX_d339[6] = {
    0,0,523,6,105,1,
};
static const int32_t tk_K_SFX_d340[6] = {
    5,0,659,6,110,1,
};
static const int32_t tk_K_SFX_d341[6] = {
    10,0,784,12,115,1,
};
static const int32_t tk_K_SFX_d342[6] = {
    0,1,131,20,70,1,
};
static const int32_t * const tk_K_SFX_a338[4] = {
    tk_K_SFX_d339,
    tk_K_SFX_d340,
    tk_K_SFX_d341,
    tk_K_SFX_d342
};
static const int32_t tk_K_SFX_d344[6] = {
    0,1,196,9,100,1,
};
static const int32_t tk_K_SFX_d345[6] = {
    8,1,175,9,95,1,
};
static const int32_t tk_K_SFX_d346[6] = {
    16,1,131,18,100,1,
};
static const int32_t * const tk_K_SFX_a343[3] = {
    tk_K_SFX_d344,
    tk_K_SFX_d345,
    tk_K_SFX_d346
};
static const int32_t tk_K_SFX_d348[6] = {
    0,3,160,7,160,1,
};
static const int32_t tk_K_SFX_d349[6] = {
    0,1,131,8,120,1,
};
static const int32_t tk_K_SFX_d350[6] = {
    5,0,784,6,100,1,
};
static const int32_t * const tk_K_SFX_a347[3] = {
    tk_K_SFX_d348,
    tk_K_SFX_d349,
    tk_K_SFX_d350
};
static const int32_t tk_K_SFX_d352[6] = {
    0,0,392,5,100,1,
};
static const int32_t tk_K_SFX_d353[6] = {
    5,0,523,5,105,1,
};
static const int32_t tk_K_SFX_d354[6] = {
    10,0,659,5,110,1,
};
static const int32_t tk_K_SFX_d355[6] = {
    15,0,1047,14,115,1,
};
static const int32_t * const tk_K_SFX_a351[4] = {
    tk_K_SFX_d352,
    tk_K_SFX_d353,
    tk_K_SFX_d354,
    tk_K_SFX_d355
};
static const int32_t tk_K_SFX_d357[6] = {
    0,0,784,4,85,1,
};
static const int32_t * const tk_K_SFX_a356[1] = {
    tk_K_SFX_d357
};
static const int32_t tk_K_SFX_d359[6] = {
    0,3,160,3,70,1,
};
static const int32_t * const tk_K_SFX_a358[1] = {
    tk_K_SFX_d359
};
static const int32_t tk_K_SFX_d361[6] = {
    0,3,95,7,125,1,
};
static const int32_t tk_K_SFX_d362[6] = {
    0,1,65,9,120,1,
};
static const int32_t tk_K_SFX_d363[6] = {
    2,3,180,4,60,1,
};
static const int32_t * const tk_K_SFX_a360[3] = {
    tk_K_SFX_d361,
    tk_K_SFX_d362,
    tk_K_SFX_d363
};
static const int32_t tk_K_SFX_d365[6] = {
    0,3,180,4,95,1,
};
static const int32_t tk_K_SFX_d366[6] = {
    0,2,73,7,85,1,
};
static const int32_t tk_K_SFX_d367[6] = {
    0,0,440,4,45,1,
};
static const int32_t * const tk_K_SFX_a364[3] = {
    tk_K_SFX_d365,
    tk_K_SFX_d366,
    tk_K_SFX_d367
};
static const int32_t tk_K_SFX_d369[6] = {
    0,3,100,7,120,1,
};
static const int32_t tk_K_SFX_d370[6] = {
    0,1,65,9,100,1,
};
static const int32_t tk_K_SFX_d371[6] = {
    0,2,147,7,70,1,
};
static const int32_t tk_K_SFX_d372[6] = {
    0,0,392,6,55,1,
};
static const int32_t * const tk_K_SFX_a368[4] = {
    tk_K_SFX_d369,
    tk_K_SFX_d370,
    tk_K_SFX_d371,
    tk_K_SFX_d372
};
static const int32_t tk_K_SFX_d374[6] = {
    0,3,90,6,100,1,
};
static const int32_t tk_K_SFX_d375[6] = {
    0,1,65,12,130,1,
};
static const int32_t tk_K_SFX_d376[6] = {
    2,0,392,5,80,2,
};
static const int32_t tk_K_SFX_d377[6] = {
    3,2,98,8,80,1,
};
static const int32_t * const tk_K_SFX_a373[4] = {
    tk_K_SFX_d374,
    tk_K_SFX_d375,
    tk_K_SFX_d376,
    tk_K_SFX_d377
};
static const int32_t tk_K_SFX_d379[6] = {
    0,3,700,3,80,1,
};
static const int32_t tk_K_SFX_d380[6] = {
    0,0,196,7,110,1,
};
static const int32_t tk_K_SFX_d381[6] = {
    2,2,784,3,80,2,
};
static const int32_t tk_K_SFX_d382[6] = {
    2,2,392,5,75,1,
};
static const int32_t * const tk_K_SFX_a378[4] = {
    tk_K_SFX_d379,
    tk_K_SFX_d380,
    tk_K_SFX_d381,
    tk_K_SFX_d382
};
static const int32_t tk_K_SFX_d384[6] = {
    0,2,523,14,70,2,
};
static const int32_t tk_K_SFX_d385[6] = {
    6,2,659,12,65,2,
};
static const int32_t tk_K_SFX_d386[6] = {
    12,2,784,16,60,2,
};
static const int32_t * const tk_K_SFX_a383[3] = {
    tk_K_SFX_d384,
    tk_K_SFX_d385,
    tk_K_SFX_d386
};
static const int32_t tk_K_SFX_d388[6] = {
    0,2,1320,9,65,2,
};
static const int32_t tk_K_SFX_d389[6] = {
    4,2,1760,12,45,2,
};
static const int32_t * const tk_K_SFX_a387[2] = {
    tk_K_SFX_d388,
    tk_K_SFX_d389
};
static const int32_t tk_K_SFX_d391[6] = {
    0,3,1800,4,45,1,
};
static const int32_t tk_K_SFX_d392[6] = {
    3,2,1047,12,65,2,
};
static const int32_t * const tk_K_SFX_a390[2] = {
    tk_K_SFX_d391,
    tk_K_SFX_d392
};
static const int32_t tk_K_SFX_d394[6] = {
    0,2,1568,6,60,2,
};
static const int32_t tk_K_SFX_d395[6] = {
    3,2,2093,6,50,2,
};
static const int32_t tk_K_SFX_d396[6] = {
    6,2,1319,10,45,2,
};
static const int32_t * const tk_K_SFX_a393[3] = {
    tk_K_SFX_d394,
    tk_K_SFX_d395,
    tk_K_SFX_d396
};
static const int32_t tk_K_SFX_d398[6] = {
    0,3,700,7,35,1,
};
static const int32_t tk_K_SFX_d399[6] = {
    2,0,392,14,55,2,
};
static const int32_t tk_K_SFX_d400[6] = {
    5,2,784,10,45,2,
};
static const int32_t * const tk_K_SFX_a397[3] = {
    tk_K_SFX_d398,
    tk_K_SFX_d399,
    tk_K_SFX_d400
};
static const int32_t tk_K_SFX_d402[6] = {
    0,3,1300,3,50,1,
};
static const int32_t tk_K_SFX_d403[6] = {
    2,2,988,10,55,2,
};
static const int32_t tk_K_SFX_d404[6] = {
    6,2,1319,9,40,2,
};
static const int32_t * const tk_K_SFX_a401[3] = {
    tk_K_SFX_d402,
    tk_K_SFX_d403,
    tk_K_SFX_d404
};
static const int32_t tk_K_SFX_d406[6] = {
    0,3,170,5,55,1,
};
static const int32_t tk_K_SFX_d407[6] = {
    3,0,330,10,45,2,
};
static const int32_t tk_K_SFX_d408[6] = {
    7,2,659,14,50,2,
};
static const int32_t * const tk_K_SFX_a405[3] = {
    tk_K_SFX_d406,
    tk_K_SFX_d407,
    tk_K_SFX_d408
};
static const int32_t tk_K_SFX_d410[6] = {
    0,3,70,30,230,1,
};
static const int32_t tk_K_SFX_d411[6] = {
    0,1,98,20,180,1,
};
static const int32_t tk_K_SFX_d412[6] = {
    10,0,523,8,150,1,
};
static const int32_t tk_K_SFX_d413[6] = {
    8,0,659,8,150,1,
};
static const int32_t tk_K_SFX_d414[6] = {
    8,0,784,16,160,1,
};
static const int32_t * const tk_K_SFX_a409[5] = {
    tk_K_SFX_d410,
    tk_K_SFX_d411,
    tk_K_SFX_d412,
    tk_K_SFX_d413,
    tk_K_SFX_d414
};
static const int32_t tk_K_SFX_d416[6] = {
    0,3,160,10,180,1,
};
static const int32_t tk_K_SFX_d417[6] = {
    0,1,131,10,170,1,
};
static const int32_t tk_K_SFX_d418[6] = {
    8,0,523,6,120,1,
};
static const int32_t tk_K_SFX_d419[6] = {
    6,0,659,6,120,1,
};
static const int32_t tk_K_SFX_d420[6] = {
    6,0,784,18,120,1,
};
static const int32_t * const tk_K_SFX_a415[5] = {
    tk_K_SFX_d416,
    tk_K_SFX_d417,
    tk_K_SFX_d418,
    tk_K_SFX_d419,
    tk_K_SFX_d420
};
static const int32_t tk_K_SFX_d422[6] = {
    0,3,90,14,210,1,
};
static const int32_t tk_K_SFX_d423[6] = {
    0,0,196,12,180,1,
};
static const int32_t tk_K_SFX_d424[6] = {
    10,0,392,8,120,1,
};
static const int32_t tk_K_SFX_d425[6] = {
    8,0,294,16,100,1,
};
static const int32_t * const tk_K_SFX_a421[4] = {
    tk_K_SFX_d422,
    tk_K_SFX_d423,
    tk_K_SFX_d424,
    tk_K_SFX_d425
};
static const int32_t tk_K_SFX_d427[6] = {
    0,3,700,5,180,1,
};
static const int32_t tk_K_SFX_d428[6] = {
    3,3,120,15,200,1,
};
static const int32_t tk_K_SFX_d429[6] = {
    0,0,82,16,180,1,
};
static const int32_t tk_K_SFX_d430[6] = {
    12,0,165,12,120,1,
};
static const int32_t * const tk_K_SFX_a426[4] = {
    tk_K_SFX_d427,
    tk_K_SFX_d428,
    tk_K_SFX_d429,
    tk_K_SFX_d430
};
static const int32_t tk_K_SFX_d432[6] = {
    0,3,360,26,140,1,
};
static const int32_t tk_K_SFX_d433[6] = {
    0,1,440,8,130,1,
};
static const int32_t tk_K_SFX_d434[6] = {
    6,1,330,8,130,1,
};
static const int32_t tk_K_SFX_d435[6] = {
    6,1,220,12,130,1,
};
static const int32_t tk_K_SFX_d436[6] = {
    8,1,110,18,100,1,
};
static const int32_t * const tk_K_SFX_a431[5] = {
    tk_K_SFX_d432,
    tk_K_SFX_d433,
    tk_K_SFX_d434,
    tk_K_SFX_d435,
    tk_K_SFX_d436
};
static const int32_t tk_K_SFX_d438[6] = {
    0,0,880,5,160,1,
};
static const int32_t tk_K_SFX_d439[6] = {
    4,0,660,5,160,1,
};
static const int32_t tk_K_SFX_d440[6] = {
    4,0,440,5,160,1,
};
static const int32_t tk_K_SFX_d441[6] = {
    4,0,220,5,160,1,
};
static const int32_t tk_K_SFX_d442[6] = {
    4,3,80,22,200,1,
};
static const int32_t * const tk_K_SFX_a437[5] = {
    tk_K_SFX_d438,
    tk_K_SFX_d439,
    tk_K_SFX_d440,
    tk_K_SFX_d441,
    tk_K_SFX_d442
};
static const int32_t tk_K_SFX_d444[6] = {
    0,3,620,9,170,1,
};
static const int32_t tk_K_SFX_d445[6] = {
    7,3,420,9,150,1,
};
static const int32_t tk_K_SFX_d446[6] = {
    7,3,240,12,140,1,
};
static const int32_t tk_K_SFX_d447[6] = {
    8,0,98,16,120,1,
};
static const int32_t * const tk_K_SFX_a443[4] = {
    tk_K_SFX_d444,
    tk_K_SFX_d445,
    tk_K_SFX_d446,
    tk_K_SFX_d447
};
static const int32_t tk_K_SFX_d449[6] = {
    0,2,98,12,150,1,
};
static const int32_t tk_K_SFX_d450[6] = {
    5,3,260,6,120,1,
};
static const int32_t tk_K_SFX_d451[6] = {
    6,2,73,14,150,1,
};
static const int32_t tk_K_SFX_d452[6] = {
    7,3,180,8,110,1,
};
static const int32_t tk_K_SFX_d453[6] = {
    6,2,49,20,130,1,
};
static const int32_t * const tk_K_SFX_a448[5] = {
    tk_K_SFX_d449,
    tk_K_SFX_d450,
    tk_K_SFX_d451,
    tk_K_SFX_d452,
    tk_K_SFX_d453
};
static const int32_t tk_K_SFX_d455[6] = {
    0,1,220,24,140,1,
};
static const int32_t tk_K_SFX_d456[6] = {
    0,0,277,24,100,1,
};
static const int32_t tk_K_SFX_d457[6] = {
    0,2,330,24,100,1,
};
static const int32_t tk_K_SFX_d458[6] = {
    20,0,110,24,130,1,
};
static const int32_t * const tk_K_SFX_a454[4] = {
    tk_K_SFX_d455,
    tk_K_SFX_d456,
    tk_K_SFX_d457,
    tk_K_SFX_d458
};
static const int32_t * const * const tk_K_SFX_a1[118] = {
    tk_K_SFX_a2,
    tk_K_SFX_a5,
    tk_K_SFX_a8,
    tk_K_SFX_a11,
    tk_K_SFX_a15,
    tk_K_SFX_a19,
    tk_K_SFX_a22,
    tk_K_SFX_a26,
    tk_K_SFX_a30,
    tk_K_SFX_a33,
    tk_K_SFX_a36,
    tk_K_SFX_a40,
    tk_K_SFX_a44,
    tk_K_SFX_a48,
    tk_K_SFX_a53,
    tk_K_SFX_a55,
    tk_K_SFX_a58,
    tk_K_SFX_a61,
    tk_K_SFX_a64,
    tk_K_SFX_a67,
    tk_K_SFX_a70,
    tk_K_SFX_a73,
    tk_K_SFX_a76,
    tk_K_SFX_a79,
    tk_K_SFX_a82,
    tk_K_SFX_a85,
    tk_K_SFX_a88,
    tk_K_SFX_a91,
    tk_K_SFX_a94,
    tk_K_SFX_a96,
    tk_K_SFX_a99,
    tk_K_SFX_a102,
    tk_K_SFX_a105,
    tk_K_SFX_a109,
    tk_K_SFX_a113,
    tk_K_SFX_a117,
    tk_K_SFX_a121,
    tk_K_SFX_a125,
    tk_K_SFX_a129,
    tk_K_SFX_a134,
    tk_K_SFX_a138,
    tk_K_SFX_a143,
    tk_K_SFX_a147,
    tk_K_SFX_a151,
    tk_K_SFX_a156,
    tk_K_SFX_a160,
    tk_K_SFX_a165,
    tk_K_SFX_a169,
    tk_K_SFX_a173,
    tk_K_SFX_a178,
    tk_K_SFX_a183,
    tk_K_SFX_a187,
    tk_K_SFX_a191,
    tk_K_SFX_a196,
    tk_K_SFX_a201,
    tk_K_SFX_a206,
    tk_K_SFX_a211,
    tk_K_SFX_a215,
    tk_K_SFX_a219,
    tk_K_SFX_a222,
    tk_K_SFX_a226,
    tk_K_SFX_a230,
    tk_K_SFX_a234,
    tk_K_SFX_a238,
    tk_K_SFX_a242,
    tk_K_SFX_a246,
    tk_K_SFX_a249,
    tk_K_SFX_a253,
    tk_K_SFX_a256,
    tk_K_SFX_a259,
    tk_K_SFX_a264,
    tk_K_SFX_a267,
    tk_K_SFX_a271,
    tk_K_SFX_a276,
    tk_K_SFX_a280,
    tk_K_SFX_a284,
    tk_K_SFX_a288,
    tk_K_SFX_a292,
    tk_K_SFX_a295,
    tk_K_SFX_a299,
    tk_K_SFX_a302,
    tk_K_SFX_a305,
    tk_K_SFX_a309,
    tk_K_SFX_a312,
    tk_K_SFX_a315,
    tk_K_SFX_a318,
    tk_K_SFX_a322,
    tk_K_SFX_a325,
    tk_K_SFX_a328,
    tk_K_SFX_a333,
    tk_K_SFX_a335,
    tk_K_SFX_a338,
    tk_K_SFX_a343,
    tk_K_SFX_a347,
    tk_K_SFX_a351,
    tk_K_SFX_a356,
    tk_K_SFX_a358,
    tk_K_SFX_a360,
    tk_K_SFX_a364,
    tk_K_SFX_a368,
    tk_K_SFX_a373,
    tk_K_SFX_a378,
    tk_K_SFX_a383,
    tk_K_SFX_a387,
    tk_K_SFX_a390,
    tk_K_SFX_a393,
    tk_K_SFX_a397,
    tk_K_SFX_a401,
    tk_K_SFX_a405,
    tk_K_SFX_a409,
    tk_K_SFX_a415,
    tk_K_SFX_a421,
    tk_K_SFX_a426,
    tk_K_SFX_a431,
    tk_K_SFX_a437,
    tk_K_SFX_a443,
    tk_K_SFX_a448,
    tk_K_SFX_a454
};
static const int32_t tk_K_SFX_l459[118] = { 2, 2, 2, 3, 3, 2, 3, 3, 2, 2, 3, 3, 3, 4, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 3, 4, 3, 3, 4, 3, 4, 3, 3, 4, 4, 3, 3, 4, 4, 4, 4, 3, 3, 2, 3, 3, 3, 3, 3, 3, 2, 3, 2, 2, 4, 2, 3, 4, 3, 3, 3, 3, 2, 3, 2, 2, 3, 2, 2, 2, 3, 2, 2, 4, 1, 2, 4, 3, 3, 4, 1, 1, 3, 3, 4, 4, 4, 3, 2, 2, 3, 3, 3, 3, 5, 5, 4, 4, 5, 5, 4, 5, 4 };

const struct tk_k_sfx_t tk_K_SFX = { .items = tk_K_SFX_a1, .items_keys = tk_K_SFX_k0, .items_lens = tk_K_SFX_l459, .items_len = 118 };

static const int32_t tk_K_TRIAL_SOUND_d1[6] = {
    0,2,392,5,55,2,
};
static const int32_t tk_K_TRIAL_SOUND_d2[6] = {
    4,2,494,5,55,2,
};
static const int32_t tk_K_TRIAL_SOUND_d3[6] = {
    4,2,587,9,60,2,
};
static const int32_t * const tk_K_TRIAL_SOUND_a0[3] = {
    tk_K_TRIAL_SOUND_d1,
    tk_K_TRIAL_SOUND_d2,
    tk_K_TRIAL_SOUND_d3
};

const struct tk_K_TRIAL_SOUND_t tk_K_TRIAL_SOUND = { .items = tk_K_TRIAL_SOUND_a0, .items_len = 3 };

static const int32_t tk_K_CLERK_SOUND_d1[6] = {
    0,3,140,4,65,1,
};
static const int32_t tk_K_CLERK_SOUND_d2[6] = {
    0,0,330,7,55,2,
};
static const int32_t tk_K_CLERK_SOUND_d3[6] = {
    3,2,660,10,50,2,
};
static const int32_t * const tk_K_CLERK_SOUND_a0[3] = {
    tk_K_CLERK_SOUND_d1,
    tk_K_CLERK_SOUND_d2,
    tk_K_CLERK_SOUND_d3
};

const struct tk_K_CLERK_SOUND_t tk_K_CLERK_SOUND = { .items = tk_K_CLERK_SOUND_a0, .items_len = 3 };

static const char * const tk_K_SETTLEMENT_SOUNDS_a0[6] = {
    "settleTea",
    "settleClearance",
    "settleKeys",
    "settleBoat",
    "settleIce",
    "settleRoots"
};

const struct tk_K_SETTLEMENT_SOUNDS_t tk_K_SETTLEMENT_SOUNDS = { .items = tk_K_SETTLEMENT_SOUNDS_a0, .items_len = 6 };

static const char * const tk_K_FIN_SOUNDS_a0[8] = {
    "finLedger",
    "finSeal",
    "finClamp",
    "finTide",
    "finCrash",
    "finEstate",
    "finShred",
    "finCompound"
};

const struct tk_K_FIN_SOUNDS_t tk_K_FIN_SOUNDS = { .items = tk_K_FIN_SOUNDS_a0, .items_len = 8 };

static const char *const tk_K_BOSS_CAST_SOUNDS_k0[9] = { "standard", "added", "reverse", "stream", "storm", "relocate", "sealed", "omitted", "objection" };
static const char * const tk_K_BOSS_CAST_SOUNDS_a1[9] = {
    "vatRush",
    "vatShot",
    "vatGrab",
    "dataCast",
    "waveCast",
    "warpCast",
    "fileCast",
    "omittedFade",
    "objectionReady"
};

const struct tk_k_boss_cast_sounds_t tk_K_BOSS_CAST_SOUNDS = { .items = tk_K_BOSS_CAST_SOUNDS_a1, .items_keys = tk_K_BOSS_CAST_SOUNDS_k0, .items_len = 9 };

static const char *const tk_K_FIGHTER_CAST_SOUNDS_k0[18] = { "ref", "autosum", "ctrlz", "redpen", "enquiry", "papertrail", "seizure", "clamp", "warrant", "offshore", "shellgame", "pincer", "pump", "dump", "rugpull", "remittance", "domicile", "trust" };
static const char * const tk_K_FIGHTER_CAST_SOUNDS_a1[18] = {
    "refCast",
    "autosumCast",
    "ledgerFold",
    "redInkCast",
    "enquiryCast",
    "paperTrailCast",
    "seizureCast",
    "clampCast",
    "warrantCast",
    "offshoreDive",
    "shellGameCast",
    "pincerCast",
    "pumpCast",
    "dumpCast",
    "rugPullCast",
    "remittanceCast",
    "domicileFade",
    "trustReady"
};

const struct tk_k_fighter_cast_sounds_t tk_K_FIGHTER_CAST_SOUNDS = { .items = tk_K_FIGHTER_CAST_SOUNDS_a1, .items_keys = tk_K_FIGHTER_CAST_SOUNDS_k0, .items_len = 18 };

static const char * const tk_K_TELEPORT_RETURN_SOUNDS_a0[5] = {
    "ledgerReturn",
    "offshoreRise",
    "domicileReturn",
    "dataReturn",
    "omittedReturn"
};

const struct tk_K_TELEPORT_RETURN_SOUNDS_t tk_K_TELEPORT_RETURN_SOUNDS = { .items = tk_K_TELEPORT_RETURN_SOUNDS_a0, .items_len = 5 };

static const char *const tk_K_INTRO_SOUNDS_k0[9] = { "excel", "audit", "bailiff", "shell", "hodl", "nondom", "vat", "algorithm", "redacted" };
static const char * const tk_K_INTRO_SOUNDS_a1[9] = {
    "introExcel",
    "introAudit",
    "introBailiff",
    "introShell",
    "introHodl",
    "introNondom",
    "introVat",
    "introAlgorithm",
    "introRedacted"
};

const struct tk_k_intro_sounds_t tk_K_INTRO_SOUNDS = { .items = tk_K_INTRO_SOUNDS_a1, .items_keys = tk_K_INTRO_SOUNDS_k0, .items_len = 9 };

static const char *const tk_K_STEP_SOUNDS_k0[9] = { "excel", "audit", "bailiff", "shell", "hodl", "nondom", "vat", "algorithm", "redacted" };
static const char * const tk_K_STEP_SOUNDS_a1[9] = {
    "stepShoe",
    "stepShoe",
    "stepBoot",
    "stepClaw",
    "stepBoot",
    "stepCloth",
    "stepSludge",
    "stepMetal",
    "stepCloth"
};

const struct tk_k_step_sounds_t tk_K_STEP_SOUNDS = { .items = tk_K_STEP_SOUNDS_a1, .items_keys = tk_K_STEP_SOUNDS_k0, .items_len = 9 };

static const char *const tk_K_HEAVY_SWING_SOUNDS_k0[5] = { "audit", "bailiff", "shell", "hodl", "nondom" };
static const char * const tk_K_HEAVY_SWING_SOUNDS_a1[5] = {
    "swingPalm",
    "swingClamp",
    "swingPincer",
    "swingBackfist",
    "swingChop"
};

const struct tk_k_heavy_swing_sounds_t tk_K_HEAVY_SWING_SOUNDS = { .items = tk_K_HEAVY_SWING_SOUNDS_a1, .items_keys = tk_K_HEAVY_SWING_SOUNDS_k0, .items_len = 5 };

static const char *const tk_K_GUARD_SOUNDS_k0[9] = { "excel", "audit", "bailiff", "shell", "hodl", "nondom", "vat", "algorithm", "redacted" };
static const char * const tk_K_GUARD_SOUNDS_a1[9] = {
    "block",
    "block",
    "blockSteel",
    "blockShell",
    "blockLeather",
    "blockCloth",
    "blockSludge",
    "blockData",
    "blockCloth"
};

const struct tk_k_guard_sounds_t tk_K_GUARD_SOUNDS = { .items = tk_K_GUARD_SOUNDS_a1, .items_keys = tk_K_GUARD_SOUNDS_k0, .items_len = 9 };

static const char * const tk_K_AI_NORMALS_a0[8] = {
    "jab",
    "frontkick",
    "sweep",
    "uppercut",
    "heavy",
    "roundhouse",
    "lowpunch",
    "lowkick"
};

const struct tk_K_AI_NORMALS_t tk_K_AI_NORMALS = { .items = tk_K_AI_NORMALS_a0, .items_len = 8 };

static const int32_t tk_K_AI_NORMAL_PADS_d1[4] = {
    0,0,0,7,
};
static const int32_t tk_K_AI_NORMAL_PADS_d2[4] = {
    0,0,1,14,
};
static const int32_t tk_K_AI_NORMAL_PADS_d3[4] = {
    -1,-1,1,12,
};
static const int32_t tk_K_AI_NORMAL_PADS_d4[4] = {
    0,-1,2,12,
};
static const int32_t tk_K_AI_NORMAL_PADS_d5[4] = {
    0,0,2,16,
};
static const int32_t tk_K_AI_NORMAL_PADS_d6[4] = {
    -1,0,1,16,
};
static const int32_t tk_K_AI_NORMAL_PADS_d7[4] = {
    0,-1,0,8,
};
static const int32_t tk_K_AI_NORMAL_PADS_d8[4] = {
    0,-1,1,12,
};
static const int32_t * const tk_K_AI_NORMAL_PADS_a0[8] = {
    tk_K_AI_NORMAL_PADS_d1,
    tk_K_AI_NORMAL_PADS_d2,
    tk_K_AI_NORMAL_PADS_d3,
    tk_K_AI_NORMAL_PADS_d4,
    tk_K_AI_NORMAL_PADS_d5,
    tk_K_AI_NORMAL_PADS_d6,
    tk_K_AI_NORMAL_PADS_d7,
    tk_K_AI_NORMAL_PADS_d8
};

const struct tk_K_AI_NORMAL_PADS_t tk_K_AI_NORMAL_PADS = { .items = tk_K_AI_NORMAL_PADS_a0, .items_len = 8 };

static const int32_t tk_K_PATTERN_NORMALS_d0[8] = {
    0,1,6,7,5,2,4,3,
};

const struct tk_K_PATTERN_NORMALS_t tk_K_PATTERN_NORMALS = { .items = tk_K_PATTERN_NORMALS_d0, .items_len = 8 };

static const int32_t tk_K_PATTERN_ORDER_d0[13] = {
    -1,0,1,2,4,5,6,7,8,9,10,11,3,
};

const struct tk_K_PATTERN_ORDER_t tk_K_PATTERN_ORDER = { .items = tk_K_PATTERN_ORDER_d0, .items_len = 13 };

static const int32_t tk_K_AI_POKES_d0[3] = {
    1,5,2,
};

const struct tk_K_AI_POKES_t tk_K_AI_POKES = { .items = tk_K_AI_POKES_d0, .items_len = 3 };

static const int32_t tk_K_ND_d1[2] = {
    0,0,
};
static const int32_t tk_K_ND_d2[2] = {
    -1,-1,
};
static const int32_t tk_K_ND_d3[2] = {
    0,-1,
};
static const int32_t tk_K_ND_d4[2] = {
    1,-1,
};
static const int32_t tk_K_ND_d5[2] = {
    -1,0,
};
static const int32_t tk_K_ND_d6[2] = {
    0,0,
};
static const int32_t tk_K_ND_d7[2] = {
    1,0,
};
static const int32_t tk_K_ND_d8[2] = {
    -1,1,
};
static const int32_t tk_K_ND_d9[2] = {
    0,1,
};
static const int32_t tk_K_ND_d10[2] = {
    1,1,
};
static const int32_t * const tk_K_ND_a0[10] = {
    tk_K_ND_d1,
    tk_K_ND_d2,
    tk_K_ND_d3,
    tk_K_ND_d4,
    tk_K_ND_d5,
    tk_K_ND_d6,
    tk_K_ND_d7,
    tk_K_ND_d8,
    tk_K_ND_d9,
    tk_K_ND_d10
};

const struct tk_K_ND_t tk_K_ND = { .items = tk_K_ND_a0, .items_len = 10 };

static const char * const tk_K_MENU_a0[3] = {
    "ARCADE LADDER",
    "VERSUS CPU",
    "PRACTICE"
};

const struct tk_K_MENU_t tk_K_MENU = { .items = tk_K_MENU_a0, .items_len = 3 };

static const char * const tk_K_DIFFICULTY_a0[8] = {
    "NOVICE",
    "EASY",
    "CASUAL",
    "STANDARD",
    "HARD",
    "EXPERT",
    "MASTER",
    "RELENTLESS"
};

const struct tk_K_DIFFICULTY_t tk_K_DIFFICULTY = { .items = tk_K_DIFFICULTY_a0, .items_len = 8 };

static const char * const tk_K_ARCADE_NAMES_a0[3] = {
    "STANDARD",
    "STORY",
    "EXPERT"
};

const struct tk_K_ARCADE_NAMES_t tk_K_ARCADE_NAMES = { .items = tk_K_ARCADE_NAMES_a0, .items_len = 3 };

static const int32_t tk_K_ARCADE_ORDER_d0[3] = {
    1,0,2,
};

const struct tk_K_ARCADE_ORDER_t tk_K_ARCADE_ORDER = { .items = tk_K_ARCADE_ORDER_d0, .items_len = 3 };

static const char * const tk_K_ARCADE_HINTS_a0[3] = {
    "THE ORIGINAL EIGHT-CASE CHALLENGE.",
    "A GENTLER ROUTE THROUGH THE STORY.",
    "TOUGHER RIVALS FROM THE FIRST CASE."
};

const struct tk_K_ARCADE_HINTS_t tk_K_ARCADE_HINTS = { .items = tk_K_ARCADE_HINTS_a0, .items_len = 3 };

static const char * const tk_K_RESULT_OPTIONS_a0[3] = {
    "REMATCH",
    "MATCH SETUP",
    "FIGHTER SELECT"
};

const struct tk_K_RESULT_OPTIONS_t tk_K_RESULT_OPTIONS = { .items = tk_K_RESULT_OPTIONS_a0, .items_len = 3 };

static const int32_t tk_K_SHADOW_d0[8] = {
    6,10,13,14,14,13,10,6,
};

const struct tk_K_SHADOW_t tk_K_SHADOW = { .items = tk_K_SHADOW_d0, .items_len = 8 };

static const int32_t tk_K_VIEW_FRAMES_d0[7] = {
    5,15,16,17,73,44,45,
};

const struct tk_K_VIEW_FRAMES_t tk_K_VIEW_FRAMES = { .items = tk_K_VIEW_FRAMES_d0, .items_len = 7 };

static const int32_t tk_K_SHOT_F_d0[4] = {
    62,63,64,65,
};

const struct tk_K_SHOT_F_t tk_K_SHOT_F = { .items = tk_K_SHOT_F_d0, .items_len = 4 };

static const int32_t tk_K_SPARK_HIT_d0[11] = {
    0,1,1,2,2,2,3,3,4,4,4,
};

const struct tk_K_SPARK_HIT_t tk_K_SPARK_HIT = { .items = tk_K_SPARK_HIT_d0, .items_len = 11 };

static const int32_t tk_K_SPARK_BLOCK_d0[11] = {
    0,0,1,1,1,3,3,4,4,4,4,
};

const struct tk_K_SPARK_BLOCK_t tk_K_SPARK_BLOCK = { .items = tk_K_SPARK_BLOCK_d0, .items_len = 11 };

static const int32_t tk_K_CONTACT_HIT_d0[11] = {
    1,1,1,3,3,3,4,4,4,4,4,
};

const struct tk_K_CONTACT_HIT_t tk_K_CONTACT_HIT = { .items = tk_K_CONTACT_HIT_d0, .items_len = 11 };

static const int32_t tk_K_CONTACT_HEAVY_d0[11] = {
    2,2,2,2,3,3,4,4,4,4,4,
};

const struct tk_K_CONTACT_HEAVY_t tk_K_CONTACT_HEAVY = { .items = tk_K_CONTACT_HEAVY_d0, .items_len = 11 };

static const char TITLE[] = "FINAL DEMAND";
static const char TAGLINE[] = "SETTLE IT ON THE FLOOR";
static const char BLURB[] = "ONE ON ONE AGAINST THE SHOEBOX'S FINEST AND THE SCHEMES HE CHASES. SIX FIGHTERS, THREE SPECIALS EACH, A FINAL NOTICE FOR THE LAST ROUND, AND HMRC'S ALGORITHM AT THE TOP OF THE LADDER.";
static const int32_t MOTION_WINDOW = 22;
static const int32_t MOTION_LAST = 10;
static uint8_t FLARE[256];
static const int32_t ONE = 256;
static const int32_t W = 320;
static const int32_t H = 240;
static const int32_t STAGE_W = 480;
static const int32_t FLOOR = 228;
static const int32_t MARGIN = 24;
static const int32_t ST_STAND = 0;
static const int32_t ST_WALK = 1;
static const int32_t ST_CROUCH = 2;
static const int32_t ST_PREJUMP = 3;
static const int32_t ST_AIR = 4;
static const int32_t ST_LAND = 5;
static const int32_t ST_ATTACK = 6;
static const int32_t ST_BLOCK = 7;
static const int32_t ST_BLOCKSTUN = 8;
static const int32_t ST_HIT = 9;
static const int32_t ST_LAUNCH = 10;
static const int32_t ST_FLOOR = 11;
static const int32_t ST_GETUP = 12;
static const int32_t ST_THROWN = 13;
static const int32_t ST_THROW = 14;
static const int32_t ST_DIZZY = 15;
static const int32_t ST_WIN = 16;
static const int32_t ST_KO = 17;
static const int32_t ST_VANISH = 18;
static const int32_t ST_FINISH = 19;
static const int32_t ST_BURIED = 20;
static const int32_t ST_BREAK = 21;
static const int32_t M_TITLE = 0;
static const int32_t M_MENU = 1;
static const int32_t M_SELECT = 2;
static const int32_t M_VS = 3;
static const int32_t M_FIGHT = 4;
static const int32_t M_LADDER = 5;
static const int32_t M_CONTINUE = 6;
static const int32_t M_ENDING = 7;
static const int32_t M_OVER = 8;
static const int32_t M_STORY = 9;
static const int32_t M_SETUP = 10;
static const int32_t M_RESULT = 11;
static const int32_t M_BONUS = 12;
static const int32_t M_SECRET = 13;
static const int32_t M_MARGIN = 14;
static const int32_t M_GALLERY = 15;
static const int32_t K_ARCADE = 0;
static const int32_t K_VERSUS = 1;
static const int32_t K_PRACTICE = 2;
static const int32_t K_DEMO = 3;
static const int32_t PH_INTRO = 0;
static const int32_t PH_FIGHT = 1;
static const int32_t PH_KO = 2;
static const int32_t PH_ROUNDOVER = 3;
static const int32_t PH_FINISH = 4;
static const int32_t PH_FINALE = 5;
static const int32_t PH_DONE = 6;
static const int32_t SK_PROJECTILE = 1;
static const int32_t SK_RISE = 2;
static const int32_t SK_TELEPORT = 3;
static const int32_t SK_RUSH = 4;
static const int32_t SK_STRIKE = 5;
static const int32_t SK_CGRAB = 6;
static const int32_t SK_DIVE = 7;
static const int32_t SK_COUNTER = 8;
static struct tkg_S S;
static struct tkg_FT FT;
static struct tkg_CLERK CLERK;
static struct tkg_TRIAL TRIAL;
static struct tkg_GALLERY GALLERY;
static struct tkg_newFighter_ret *P[2];
static int32_t P_len;
static struct tkg_SHOTS SHOTS[16];
static int32_t SHOTS_len;
static struct tkg_FXL FXL[16];
static int32_t FXL_len;
static struct tkg_STATS STATS;
static struct tkg_TRAIN TRAIN;
static struct tkg_BONUS BONUS;
static uint8_t FLASH[256];
static uint8_t PAL[768];
static uint8_t LIT0[256];
static uint8_t LIT1[256];
static uint8_t LIT2[256];
static uint8_t LIT3[256];
static uint8_t *LIT[4];
static int32_t LIT_len;
static uint8_t *LIGHT_R[4];
static int32_t LIGHT_R_len;
static uint8_t *LIGHT_L[4];
static int32_t LIGHT_L_len;
static uint8_t FX_PAL[48];
static int32_t logoBand;
static int32_t soundUntil[4];
static int32_t sfxTick;
static jsc_str_t musicNow;
static int32_t RA[4];
static int32_t RA_len;
static int32_t RB[4];
static int32_t RB_len;
static const int32_t W_FAR = 0;
static const int32_t W_MID = 1;
static const int32_t W_CLOSE = 2;
static const int32_t W_AIR = 3;
static const int32_t W_SHOT = 4;
static const int32_t W_BLOW = 5;
static const struct tk_fighters_specials *FIT[3];
static int32_t FIT_len;
static int32_t HIT_AT[4];
static int32_t HIT_AT_len;
static int32_t HIT_ON[2];
static int32_t HIT_ON_len;
static struct tkg_SAVE SAVE;
static struct tkg_VIEW VIEW;
static uint8_t VIEW_ROW_DATA[320];
static struct tk_spr VIEW_ROW;
static uint8_t VIEW_ZERO[320];
static uint16_t VIEW_COL[320];
static uint8_t BLOCKED[256];
static jsc_str_t seedArg;
static struct tkg_newPad_ret *aiTick__ai;
static const struct tk_ladder_ai *aiTick__lv;

static void fillFlare(void);
static void saveRead(void);
static const struct tk_fighters *fighterById(const char *id);
static const struct tk_stages *stageById(const char *id_2);
static const char **arcadeOrder(const char *p1);
static void go(int32_t m);
static void startFight(const char *p1_2, const char *p2, const char *stage, int32_t kind, int32_t level);
static void startRung(void);
static const char *rungOpponent(void);
static void update(void);
static void draw(void);
static int32_t stateDigest(int32_t *out);
static void drawCover(int32_t w, int32_t h, int32_t tick);
static void resetTrial(int32_t clearCount);
static void titleBand(int32_t on);
static void music(const char *slot);
static void loadFighterBand(int32_t slot_2, const char *id_3, int32_t alt);
static void loadStage(const char *id_4);
static void loadBand(int32_t base, const uint8_t *pal, int32_t n);
static const int32_t *selectionRoster(void);
static const int32_t *availableStages(void);
static void lightStage(const char *id_5);
static void play(const char *name);
static void loadCampaignPage(void);
static void finaleLight(void);
static struct tkg_newPad_ret *aiPad(int32_t level_2);
static struct tkg_newPad_ret *playerPad(void);
static struct tkg_newFighter_ret *newFighter(int32_t slot_3, const char *id_6, int32_t alt_2, struct tkg_newPad_ret *pad);
static void startRound(void);
static void resetPractice(void);
static void updateTitle(void);
static void updateMenu(void);
static void updateSelect(void);
static void updateSetup(void);
static void updateResult(void);
static void updateBonus(void);
static void updateSecret(void);
static void updateMargin(void);
static void updateGallery(void);
static void updateVS(void);
static void updateFight(void);
static void updateLadder(void);
static void updateContinue(void);
static void updateEnding(void);
static void updateOver(void);
static void updateStory(void);
static void animateStageLight(void);
static void drawTitle(void);
static void drawMenu(void);
static void drawSelect(void);
static void drawSetup(void);
static void drawResult(void);
static void drawBonus(void);
static void drawSecret(void);
static void drawMargin(void);
static void drawGallery(void);
static void drawVS(void);
static void drawFight(void);
static void drawLadder(void);
static void drawContinue(void);
static void drawEnding(void);
static void drawOver(void);
static void drawStory(void);
static const int32_t *availableRivals(void);
static void litTable(uint8_t *out_2, int32_t r, int32_t g_2, int32_t b, int32_t a);
static void queueSound(const int32_t *const *rows, int32_t rows__len);
static const struct tk_items *campaignScene(void);
static struct tkg_newPad_ret *newPad(int32_t human, int32_t level_3);
static void clearTiming(void);
static void placeFighters(void);
static void banner(const char *a_2, const char *b_2, int32_t t);
static const char *decidingMusic(void);
static void status(void);
static const struct tk_fighters_finisher *practiceFinisher(void);
static void toState(struct tkg_newFighter_ret *f, int32_t s);
static void setAnim(struct tkg_newFighter_ret *f_2, const char *name_2, int32_t rev);
static void saveWrite(void);
static void resetSecretRun(void);
static void leaveBonus(void);
static int32_t bonusImpactY(const struct tk_spr *frame);
static void finishBonus(int32_t won);
static int32_t appealInputReady(void);
static int32_t galleryReady(void);
static int32_t galleryCleared(int32_t index_);
static int32_t arcadeLevel(void);
static int32_t padStart(struct tkg_newPad_ret *pad_2);
static void updateTrainingMenu(void);
static void updateMoveGuide(void);
static void trainingInput(void);
static void aiTick(struct tkg_newFighter_ret *f_3, struct tkg_newFighter_ret *o);
static void updateThrowBreaks(void);
static void updateFighter(struct tkg_newFighter_ret *f_4, struct tkg_newFighter_ret *o_2);
static void separate(void);
static void hits(void);
static void updateShots(void);
static void updateHealth(struct tkg_newFighter_ret *f_5);
static void updateRound(void);
static void updateClerk(void);
static void updateTrial(void);
static void recordTiming(void);
static void footstep(struct tkg_newFighter_ret *f_6, int32_t previousX);
static int32_t cdiv(int32_t a_3, int32_t b_3);
static void drawStage(const char *id_7, int32_t camX, int32_t oy);
static void drawIdle(const char *id_8, int32_t slot_4, int32_t x, int32_t face, int32_t t_2, int32_t floor_);
static void footer(const char *text);
static void drawDossier(const struct tk_fighters *f_7, int32_t page, int32_t paused);
static int32_t paragraph(const char *text_2, int32_t x_2, int32_t y, int32_t columns, int32_t colour, int32_t spacing);
static const struct tk_items *fbank(struct tkg_newFighter_ret *f_8);
static void drawIntroduction(const char *id_9, int32_t slot_5, int32_t x_3, int32_t face_2);
static void prepareView(void);
static void drawWideStage(const char *id_10, int32_t camX_2, int32_t oy_2);
static void drawRoundCall(void);
static void drawBanner(void);
static void drawArenaFinale(int32_t camX_3, int32_t front);
static void drawClerk(void);
static void drawShadow(struct tkg_newFighter_ret *f_9, int32_t camX_4, int32_t oy_3);
static void drawFighter(struct tkg_newFighter_ret *f_10, int32_t camX_5, int32_t oy_4);
static void drawBossCharge(struct tkg_newFighter_ret *f_11, int32_t camX_6, int32_t oy_5);
static void drawShot(struct tkg_SHOTS *s_2, int32_t camX_7, int32_t oy_6);
static void drawFx(struct tkg_FXL *e, int32_t camX_8, int32_t oy_7);
static void drawSettlement(int32_t camX_9);
static void drawFinale(int32_t camX_10);
static void drawFinaleTitles(void);
static void drawHud(void);
static void drawTrainingHud(int32_t camX_11);
static void drawOverlay(int32_t camX_12);
static void drawTrainingMenu(void);
static void drawRunEnd(int32_t closed);
static void drawCampaign(const char *header, const char *title, const char *text_3, int32_t count, const char *hint);
static void releaseThrow(struct tkg_newFighter_ret *a_4);
static int32_t padDir(struct tkg_newPad_ret *pad_3, int32_t face_3);
static void patternAI(struct tkg_newFighter_ret *f_12, struct tkg_newFighter_ret *o_3);
static void planStart(struct tkg_newPad_ret *ai);
static void planStep(struct tkg_newPad_ret *ai_2, int32_t fx, int32_t fy, int32_t c, int32_t btn, int32_t ticks);
static int32_t aiTick__roll(int32_t pct);
static void motionSteps(struct tkg_newPad_ret *ai_3, const int32_t *motion, int32_t motion__len, int32_t btn_2);
static int32_t normalThreatens(struct tkg_newFighter_ret *f_13, struct tkg_newFighter_ret *o_4);
static int32_t liveShotNear(int32_t slot_6, int32_t x_4, int32_t range);
static const struct tk_fighters_specials *fitSpecial(const struct tk_fighters_specials *sps, int32_t sps__len, int32_t w_2, int32_t dx);
static void aiTick__special(const struct tk_fighters_specials *s_3);
static int32_t hasLowShot(int32_t slot_7);
static int32_t normalFits(struct tkg_newFighter_ret *f_14, struct tkg_newFighter_ret *o_5, const struct tk_fighters_specials *mv);
static void pokeOrApproach(struct tkg_newFighter_ret *f_15, struct tkg_newFighter_ret *o_6, int32_t preference);
static int32_t throwReach(struct tkg_newFighter_ret *a_5, struct tkg_newFighter_ret *d, int32_t range_2);
static int32_t planNormal(struct tkg_newFighter_ret *f_16, struct tkg_newFighter_ret *o_7, int32_t n_2);
static int32_t padTake(struct tkg_newPad_ret *pad_4, int32_t b_4);
static void breakThrow(struct tkg_newFighter_ret *a_6, struct tkg_newFighter_ret *d_2);
static const struct tk_spr *sprite(struct tkg_newFighter_ret *f_17);
static void vanishEnd(struct tkg_newFighter_ret *f_18);
static void think(struct tkg_newFighter_ret *f_19, struct tkg_newFighter_ret *o_8);
static void tickAnim(struct tkg_newFighter_ret *f_20);
static void standUp(struct tkg_newFighter_ret *f_21);
static void stepMove(struct tkg_newFighter_ret *f_22);
static void throwTick(struct tkg_newFighter_ret *a_7);
static int32_t padBlock(struct tkg_newPad_ret *pad_5);
static void landed(struct tkg_newFighter_ret *f_23);
static int32_t clampX(int32_t x_5);
static int32_t active(struct tkg_newFighter_ret *f_24);
static int32_t hittable(struct tkg_newFighter_ret *d_3);
static int32_t *boxOf(struct tkg_newFighter_ret *f_25, int32_t which, int32_t *out_3, int32_t out_3__len, int32_t reach);
static int32_t overlap(int32_t *a_8, int32_t *b_5);
static void strike(struct tkg_newFighter_ret *a_9, struct tkg_newFighter_ret *d_4, const struct tk_fighters_specials *mv_2, int32_t cx, int32_t cy, int32_t fromShot, int32_t shotFace);
static void spark(int32_t x_6, int32_t y_2, int32_t kind_2, int32_t face_4, int32_t strong);
static int32_t *shotBox(struct tkg_SHOTS *s_4, int32_t *out_4, int32_t out_4__len);
static int32_t actionable(struct tkg_newFighter_ret *f_26);
static void stopRoundActions(void);
static void roundWon(int32_t w_3, int32_t reason);
static void knock(struct tkg_newFighter_ret *d_5, int32_t away, int32_t vy, int32_t vx, int32_t ko);
static void endRound(int32_t reason_2);
static void matchOver(int32_t w_4);
static void failTrial(int32_t reason_3);
static struct tkg_timingState_ret *timingState(struct tkg_newFighter_ret *f_27);
static void drawAmbience(const char *id_11, int32_t camX_13, int32_t oy_8);
static const char *command(const int32_t *motion_2, int32_t motion_2__len, int32_t button, int32_t airOnly, int32_t face_5);
static int32_t introPose(int32_t slot_8);
static int32_t fightViewRise(void);
static int32_t fightViewScale(void);
static int32_t roundCallVisible(void);
static void finalePaper(int32_t x_7, int32_t y_3, int32_t w_5, int32_t h_2);
static void finaleRing(int32_t x_8, int32_t y_4, int32_t rx, int32_t ry, int32_t colour_2, int32_t phase);
static int32_t fighterScreenX(struct tkg_newFighter_ret *f_28, int32_t camX_14);
static void wgHline(int32_t x_9, int32_t y_5, int32_t w_6, int32_t c_2);
static void sceneSprite(const struct tk_spr *spr, int32_t x_10, int32_t y_6, int32_t flip, const uint8_t *map, uint8_t **luts);
static int32_t enquiryHeld(struct tkg_newFighter_ret *f_29);
static void drawEnquiry(struct tkg_newFighter_ret *f_30, const struct tk_spr *spr_2, int32_t sx, int32_t sy);
static int32_t trustPhase(struct tkg_newFighter_ret *f_31);
static void drawTrust(struct tkg_newFighter_ret *f_32, int32_t sx_2, int32_t sy_2);
static int32_t armourPhase(struct tkg_newFighter_ret *f_33);
static void drawArmour(struct tkg_newFighter_ret *f_34, int32_t sx_3, int32_t sy_3);
static void wgFrame(int32_t x_11, int32_t y_7, int32_t w_7, int32_t h_3, int32_t c_3);
static void wgRect(int32_t x_12, int32_t y_8, int32_t w_8, int32_t h_4, int32_t c_4);
static void wgVline(int32_t x_13, int32_t y_9, int32_t h_5, int32_t c_5);
static void wgText(const char *s_5, int32_t x_14, int32_t y_10, int32_t c_6, int32_t size);
static void wgPixel(int32_t x_15, int32_t y_11, int32_t c_7);
static void enquiryBrackets(int32_t x_16, int32_t y_12, int32_t w_9, int32_t h_6, int32_t colour_3);
static void drawContact(struct tkg_FXL *e_2, int32_t x_17, int32_t y_13);
static void bar(int32_t x_18, int32_t w_10, struct tkg_newFighter_ret *f_35, int32_t right);
static void combatLabel(const char *text_4, int32_t side, int32_t y_14, int32_t colour_4);
static int32_t daysLeft(int32_t ticks_2, int32_t perDay);
static void drawBoxes(int32_t camX_15);
static void drawTimingHud(int32_t camX_16);
static void drawTrialHud(int32_t camX_17);
static int32_t guideReady(struct tkg_newFighter_ret *f_36, const struct tk_fighters_specials *m_2);
static const struct tk_fighters_specials *patternMove(struct tkg_newFighter_ret *f_37);
static void drawTrialSteps(void);
static const char *inputLabel(int32_t mask);
static int32_t numpad(int32_t x_19, int32_t y_15);
static int32_t hasLiveShot(int32_t slot_9);
static void faceOpp(struct tkg_newFighter_ret *f_38, struct tkg_newFighter_ret *o_9);
static int32_t moveFits(struct tkg_newFighter_ret *f_39, struct tkg_newFighter_ret *o_10, const struct tk_fighters_specials *mv_3, int32_t face_6, int32_t first);
static void announce(struct tkg_newFighter_ret *f_40, const char *text_5);
static void teleportFeedback(struct tkg_newFighter_ret *f_41, int32_t arrival);
static int32_t trySpecial(struct tkg_newFighter_ret *f_42, int32_t air);
static void startMove(struct tkg_newFighter_ret *f_43, const struct tk_fighters_specials *mv_4, const struct tk_fighters_specials *special);
static int32_t padPeek(struct tkg_newPad_ret *pad_6, int32_t b_6);
static int32_t tryFinisher(struct tkg_newFighter_ret *f_44);
static int32_t tryThrow(struct tkg_newFighter_ret *a_10, struct tkg_newFighter_ret *d_6, int32_t range_3, int32_t dmg, int32_t normal);
static void endMove(struct tkg_newFighter_ret *f_45);
static void onSpecialStep(struct tkg_newFighter_ret *f_46);
static void swingSound(struct tkg_newFighter_ret *f_47);
static void trainingDamage(struct tkg_newFighter_ret *a_11);
static void playHit(const char *name_3);
static void landingFeedback(struct tkg_newFighter_ret *f_48, int32_t heavy);
static void land(struct tkg_newFighter_ret *d_7, struct tkg_newFighter_ret *a_12, const struct tk_fighters_specials *mv_5, int32_t cx_2, int32_t cy_2, int32_t fromShot_2, int32_t counter, int32_t shotFace_2);
static int32_t isBlocking(struct tkg_newFighter_ret *d_8, int32_t travel);
static int32_t blocks(int32_t zone, int32_t crouching);
static void timingContact(struct tkg_newFighter_ret *f_49, int32_t fromShot_3);
static int32_t sequenceLeft(struct tkg_newFighter_ret *f_50, int32_t end);
static void sceneRect(int32_t x_20, int32_t y_16, int32_t w_11, int32_t h_7, int32_t colour_5, int32_t kind_3);
static int32_t viewX(int32_t x_21);
static int32_t viewY(int32_t y_17);
static int32_t timingPanelY(int32_t slot_10, int32_t camX_18);
static int32_t motionMatch(uint8_t *hist, int32_t head, const int32_t *motion_3, int32_t motion_3__len);
static int32_t grounded(struct tkg_newFighter_ret *f_51);
static int32_t lastStep(const int32_t *seq, int32_t seq__len);
static void spawnShot(struct tkg_newFighter_ret *f_52, const struct tk_fighters_specials *sp);
static int32_t scaled(int32_t dmg_2, int32_t combo, const int32_t *table, int32_t table__len);
static void noteUppercut(struct tkg_newFighter_ret *a_13, struct tkg_newFighter_ret *d_9, const struct tk_fighters_specials *mv_6, int32_t lost, int32_t fromShot_4, int32_t counter_2, int32_t x_22);
static void recordTrialHit(struct tkg_newFighter_ret *a_14, struct tkg_newFighter_ret *d_10, const struct tk_fighters_specials *mv_7, int32_t lost_2, int32_t fromShot_5, int32_t counter_3);
static int32_t shotImpact(struct tkg_newFighter_ret *a_15, const struct tk_fighters_specials *mv_8, int32_t x_23, int32_t y_18, int32_t face_7);
static int32_t stepOk(int32_t d_11, int32_t s_6);
static int32_t arcadeOrder__retlen;
static int32_t selectionRoster__retlen;
static int32_t availableStages__retlen;
static int32_t availableRivals__retlen;
static int32_t boxOf__retlen;
static int32_t shotBox__retlen;

/* fillFlare, games/final-demand/game.js:201 */
static void fillFlare(void)
{
    for (int32_t i = 0; i < 256; i++) {
        FLARE[i] = (uint8_t)(i);
    }
    for (int32_t i = 0; (i + 1) < 14; i += 2) {
        FLARE[FINAL_DEMAND_ASSETS.cover.flare[i]] = (uint8_t)(FINAL_DEMAND_ASSETS.cover.flare[(i + 1)]);
    }
}

/* saveRead, games/final-demand/game.js:2296 */
static void saveRead(void)
{
    uint8_t *b = jsc_save_read(jc);
    if ((b[0] != 75) || (b[1] != 1)) {
        return;
    }
    for (int32_t i = 0; i < 8; i++) {
        SAVE.best[i] = (uint8_t)(b[(2 + i)]);
    }
    SAVE.fin = b[10];
    SAVE.secret = (b[11] & 3);
    SAVE.settlements = (b[12] & 63);
    SAVE.clerk = (b[13] & 1);
    SAVE.arcade = ((b[14] <= 2) ? b[14] : 0);
    if (SAVE.secret & 2) {
        SAVE.secret = (SAVE.secret | 1);
    }
}

/* fighterById, games/final-demand/game.js:241 */
static const struct tk_fighters *fighterById(const char *id)
{
    for (int32_t i = 0; i < 9; i++) {
        if (jsc_streq(FINAL_DEMAND_ASSETS.fighters[i].id, id)) {
            return (&FINAL_DEMAND_ASSETS.fighters[i]);
        }
    }
    return NULL;
}

/* stageById, games/final-demand/game.js:245 */
static const struct tk_stages *stageById(const char *id_2)
{
    for (int32_t i = 0; i < 9; i++) {
        if (jsc_streq(FINAL_DEMAND_ASSETS.stages[i].id, id_2)) {
            return (&FINAL_DEMAND_ASSETS.stages[i]);
        }
    }
    return NULL;
}

/* arcadeOrder, games/final-demand/game.js:1984 */
static const char **arcadeOrder(const char *p1)
{
    static const char *others[16];
    int32_t others_len = 0;
    for (int32_t i = 0; i < 6; i++) {
        if (!jsc_streq(FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[i]].id, p1)) {
            (JSC_PUSH_GUARD(others_len, 16, "others (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1986), others[others_len] = FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[i]].id, others_len++);
        }
    }
    for (int32_t i = (others_len - 1); i > 0; i--) {
        int32_t j = con_range(jc, (i + 1));
        const char *t = others[i];
        others[i] = others[j];
        others[j] = t;
    }
    int32_t mirrorAt = (2 + con_range(jc, 4));
    static const char *order[16];
    int32_t order_len = 0;
    for (int32_t i = 0; (i < others_len) && (order_len < 6); i++) {
        if (i == mirrorAt) {
            (JSC_PUSH_GUARD(order_len, 16, "order (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1991), order[order_len] = p1, order_len++);
        }
        if (order_len < 6) {
            (JSC_PUSH_GUARD(order_len, 16, "order (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1992), order[order_len] = others[i], order_len++);
        }
    }
    if ((mirrorAt >= others_len) && (order_len < 6)) {
        (JSC_PUSH_GUARD(order_len, 16, "order (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1994), order[order_len] = p1, order_len++);
    }
    arcadeOrder__retlen = order_len;
    return order;
}

/* go, games/final-demand/game.js:1923 */
static void go(int32_t m)
{
    int32_t previous = S.mode;
    if (GALLERY.replay && (m != 7)) {
        S.p1 = jsc_str(jsc_sval(&GALLERY.savedFighter));
        GALLERY.replay = 0;
    }
    if (((previous == 4) && (m != 4)) && (S.kind == 2)) {
        TRIAL.index = (-1);
        resetTrial(1);
    }
    S.mode = m;
    S.t = 0;
    S.idle = 0;
    S.dossier = (-1);
    S.paused = 0;
    S.pauseRival = 0;
    titleBand((m == 0));
    for (int32_t k = 0; k < 3; k++) {
        con_take(jc, jsc_btn(tk_K_BTN.items[k]));
    }
    con_take(jc, BTN_START);
    if (m == 0) {
        music("title");
        S.kind = 0;
        loadFighterBand(0, "excel", 0);
        loadFighterBand(1, "audit", 0);
        loadStage("temple");
    } else if (m == 1) {
        music("title");
        loadStage("temple");
    } else if (m == 15) {
        S.flowReady = 0;
        music("ending");
        loadBand(128, FINAL_DEMAND_ASSETS.portraitPal, 128);
    } else if (m == 14) {
        S.flowReady = 0;
        music("title");
        loadStage("temple");
    } else if (m == 2) {
        const int32_t *jsc_t204 = selectionRoster();
        int32_t jsc_t204__len = selectionRoster__retlen;
        if (S.cur[S.pick] >= jsc_t204__len) {
            S.cur[S.pick] = 0;
        }
        music("select");
        loadBand(128, FINAL_DEMAND_ASSETS.portraitPal, 128);
        const int32_t *jsc_t205 = selectionRoster();
        int32_t jsc_t205__len = selectionRoster__retlen;
        loadFighterBand(0, FINAL_DEMAND_ASSETS.fighters[jsc_t205[S.cur[S.pick]]].id, 0);
    } else if (m == 10) {
        S.setupRow = 0;
        const int32_t *jsc_t206 = availableStages();
        int32_t jsc_t206__len = availableStages__retlen;
        const int32_t *stages = jsc_t206;
        int32_t stages__len = jsc_t206__len;
        S.stageSel = 0;
        for (int32_t k = 0; k < stages__len; k++) {
            if (jsc_streq(FINAL_DEMAND_ASSETS.stages[stages[k]].id, jsc_sval(&S.stage))) {
                S.stageSel = k;
            }
        }
        S.stage = jsc_str(FINAL_DEMAND_ASSETS.stages[stages[S.stageSel]].id);
        loadFighterBand(0, jsc_sval(&S.p1), 0);
        loadFighterBand(1, jsc_sval(&S.p2), jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)));
        loadStage(jsc_sval(&S.stage));
        lightStage(jsc_sval(&S.stage));
        music(stageById(jsc_sval(&S.stage))->music);
    } else if (m == 11) {
        S.resultRow = 0;
        S.cur[0] = (P[0]->d->playable ? P[0]->d->index : 0);
        S.cur[1] = P[1]->d->index;
        S.setupOpponent = S.cur[1];
        S.vsLevel = P[1]->pad->ai->level;
        for (int32_t k = 0; k < 9; k++) {
            if (jsc_streq(FINAL_DEMAND_ASSETS.stages[k].id, jsc_sval(&S.stage))) {
                S.stageSel = k;
            }
        }
        play(((FT.winner == 0) ? "caseWon" : "caseLost"));
    } else if (m == 9) {
        S.storyPage = 0;
        music("title");
        loadCampaignPage();
    } else if (m == 3) {
        loadFighterBand(0, jsc_sval(&S.p1), 0);
        loadFighterBand(1, jsc_sval(&S.p2), jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)));
        loadStage(jsc_sval(&S.stage));
        lightStage(jsc_sval(&S.stage));
    } else if (m == 5) {
        S.flowReady = 0;
        music("select");
        loadBand(128, FINAL_DEMAND_ASSETS.portraitPal, 128);
    } else if (m == 13) {
        S.flowReady = 0;
        loadFighterBand(1, "redacted", 0);
        loadStage("archive");
        lightStage("archive");
        music("archive");
        play(((S.secretOutcome == 1) ? "caseWon" : "fileCast"));
    } else if (m == 12) {
        BONUS.tier = jsc_index_i32(FINAL_DEMAND_ASSETS.ladder.bonus.after, 2, S.rung);
        if (BONUS.tier < 0) {
            BONUS.tier = 0;
        }
        S.bonusSeen = (S.bonusSeen | JSC_SHL(1, BONUS.tier));
        BONUS.t = 0;
        BONUS.time = 720;
        BONUS.opened = 0;
        BONUS.phase = 0;
        BONUS.power = 0;
        BONUS.charging = 0;
        BONUS.ready = 0;
        BONUS.started = 0;
        BONUS.strike = 0;
        BONUS.attack = 0;
        BONUS.hitY = 0;
        BONUS.done = 0;
        BONUS.resultT = 0;
        BONUS.message = jsc_str("");
        const struct tk_spr *punch = (&((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_sval(&S.p1), jc->tick))->frames[jsc_index_str(FINAL_DEMAND_ASSETS.frames, 74, "lowpunch")]);
        BONUS.x = (205 - ((punch->w - punch->ax) - 1));
        if (BONUS.x < 64) {
            BONUS.x = 64;
        }
        if (BONUS.x > 160) {
            BONUS.x = 160;
        }
        loadFighterBand(0, jsc_sval(&S.p1), 0);
        loadStage(jsc_sval(&S.stage));
        loadBand(80, ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, "bonus", jc->tick))->pal, 48);
        lightStage(jsc_sval(&S.stage));
        music("bonus");
    } else if ((m == 6) || (m == 8)) {
        S.flowReady = 0;
        loadFighterBand(0, jsc_sval(&S.p1), 0);
        loadFighterBand(1, jsc_sval(&S.p2), jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)));
        loadStage(jsc_sval(&S.stage));
        finaleLight();
        lightStage(jsc_sval(&S.stage));
        if ((m == 6) || (previous != 6)) {
            play("caseLost");
        }
        music("appeal");
    } else if (m == 7) {
        S.storyPage = 0;
        if (GALLERY.replay) {
            S.flowReady = 0;
        }
        music("ending");
        loadCampaignPage();
    }
}

/* startFight, games/final-demand/game.js:1706 */
static void startFight(const char *p1_2, const char *p2, const char *stage, int32_t kind, int32_t level)
{
    TRIAL.index = (-1);
    TRIAL.face = 1;
    resetTrial(1);
    CLERK.hits = 0;
    CLERK.t = 0;
    CLERK.seen = 0;
    CLERK.side = 0;
    S.p1 = jsc_str(p1_2);
    S.p2 = jsc_str(p2);
    S.stage = jsc_str(stage);
    S.kind = kind;
    int32_t mirror = jsc_streq(p1_2, p2);
    struct tkg_newPad_ret *pad0 = (((kind == 3) || S.auto_) ? aiPad(4) : playerPad());
    struct tkg_newPad_ret *pad1 = aiPad(((kind == 2) ? 3 : level));
    P[0] = newFighter(0, p1_2, 0, pad0);
    P[1] = newFighter(1, p2, mirror, pad1);
    titleBand(0);
    loadFighterBand(0, p1_2, 0);
    loadFighterBand(1, p2, mirror);
    loadStage(stage);
    lightStage(stage);
    FT.round = 1;
    FT.winner = (-1);
    FT.finFx = (-1);
    FT.finName = jsc_str("");
    STATS.fights++;
    go(4);
    startRound();
    if (kind == 2) {
        TRAIN.dummy = 0;
        TRAIN.drill = 0;
        TRAIN.row = 0;
        TRAIN.best = 0;
        TRAIN.hits = 0;
        TRAIN.guide = (-1);
        TRAIN.pick = 0;
        TRAIN.pattern = (-1);
        resetPractice();
    }
    music(((stageById(stage) != NULL) ? stageById(stage)->music : NULL));
}

/* startRung, games/final-demand/game.js:2001 */
static void startRung(void)
{
    S.p2 = jsc_str(rungOpponent());
    S.stage = jsc_str(fighterById(jsc_sval(&S.p2))->stage);
    go(3);
}

/* rungOpponent, games/final-demand/game.js:1997 */
static const char *rungOpponent(void)
{
    const struct tk_ladder_rungs *r = (&FINAL_DEMAND_ASSETS.ladder.rungs[S.rung]);
    return (jsc_truthy_s(r->boss) ? r->boss : S.order[S.rung]);
}

/* update, games/final-demand/game.js:3808 */
static void update(void)
{
    S.t++;
    if (!(S.paused) && (FT.hitstop <= 0)) {
        FT.ambienceT++;
    }
    switch (S.mode) {
    case 0: {
        updateTitle();
        break;
    }
    case 1: {
        updateMenu();
        break;
    }
    case 2: {
        updateSelect();
        break;
    }
    case 10: {
        updateSetup();
        break;
    }
    case 11: {
        updateResult();
        break;
    }
    case 12: {
        updateBonus();
        break;
    }
    case 13: {
        updateSecret();
        break;
    }
    case 14: {
        updateMargin();
        break;
    }
    case 15: {
        updateGallery();
        break;
    }
    case 3: {
        updateVS();
        break;
    }
    case 4: {
        updateFight();
        break;
    }
    case 5: {
        updateLadder();
        break;
    }
    case 6: {
        updateContinue();
        break;
    }
    case 7: {
        updateEnding();
        break;
    }
    case 8: {
        updateOver();
        break;
    }
    case 9: {
        updateStory();
        break;
    }
    default: {
        break;
    }
    }
    animateStageLight();
}

/* draw, games/final-demand/game.js:3833 */
static void draw(void)
{
    switch (S.mode) {
    case 0: {
        drawTitle();
        break;
    }
    case 1: {
        drawMenu();
        break;
    }
    case 2: {
        drawSelect();
        break;
    }
    case 10: {
        drawSetup();
        break;
    }
    case 11: {
        drawResult();
        break;
    }
    case 12: {
        drawBonus();
        break;
    }
    case 13: {
        drawSecret();
        break;
    }
    case 14: {
        drawMargin();
        break;
    }
    case 15: {
        drawGallery();
        break;
    }
    case 3: {
        drawVS();
        break;
    }
    case 4: {
        drawFight();
        break;
    }
    case 5: {
        drawLadder();
        break;
    }
    case 6: {
        drawContinue();
        break;
    }
    case 7: {
        drawEnding();
        break;
    }
    case 8: {
        drawOver();
        break;
    }
    case 9: {
        drawStory();
        break;
    }
    default: {
        break;
    }
    }
}

/* stateDigest, games/final-demand/game.js:3895 */
static int32_t stateDigest(int32_t *out)
{
    int32_t i = 0;
    out[i++] = S.mode;
    out[i++] = S.t;
    out[i++] = FT.phase;
    out[i++] = FT.pt;
    out[i++] = FT.round;
    out[i++] = FT.ticks;
    out[i++] = FT.hitstop;
    out[i++] = FT.camX;
    for (int32_t k = 0; k < 2; k++) {
        struct tkg_newFighter_ret *f = P[k];
        if (!((f != NULL))) {
            for (int32_t q = 0; q < 14; q++) {
                out[i++] = 0;
            }
            continue;
        }
        out[i++] = f->x;
        out[i++] = f->y;
        out[i++] = f->vx;
        out[i++] = f->vy;
        out[i++] = f->hp;
        out[i++] = f->s;
        out[i++] = f->st;
        out[i++] = f->si;
        out[i++] = f->sk;
        out[i++] = f->face;
        out[i++] = f->frame;
        out[i++] = f->combo;
        out[i++] = f->wins;
        out[i++] = f->stun;
    }
    out[i++] = S.storyPage;
    out[i++] = S.dossier;
    out[i++] = (S.paused ? 1 : 0);
    out[i++] = SHOTS_len;
    for (int32_t k = 0; (k < SHOTS_len) && (k < 6); k++) {
        out[i++] = SHOTS[k].x;
        out[i++] = SHOTS[k].life;
    }
    if (S.kind == 2) {
        out[i++] = TRAIN.dummy;
        out[i++] = TRAIN.drill;
        out[i++] = TRAIN.display;
        out[i++] = TRAIN.row;
        out[i++] = (TRAIN.guarded ? 1 : 0);
        out[i++] = TRAIN.damage;
        out[i++] = TRAIN.best;
        out[i++] = TRAIN.hits;
        out[i++] = TRAIN.quiet;
        out[i++] = TRAIN.head;
        out[i++] = TRAIN.count;
        out[i++] = TRAIN.last;
        for (int32_t k = 0; k < 8; k++) {
            out[i++] = TRAIN.inputs[k];
        }
    }
    out[i++] = S.kind;
    out[i++] = S.menu;
    out[i++] = S.pick;
    out[i++] = S.cur[0];
    out[i++] = S.cur[1];
    out[i++] = S.stageSel;
    out[i++] = S.vsLevel;
    out[i++] = S.setupRow;
    out[i++] = S.setupOpponent;
    out[i++] = fighterById(jsc_sval(&S.p1))->index;
    out[i++] = fighterById(jsc_sval(&S.p2))->index;
    if ((FT.phase == 5) && (FT.finFx >= 6)) {
        out[i++] = FT.finFx;
    }
    if (S.mode == 11) {
        out[i++] = S.resultRow;
    }
    if (((((S.mode == 6) || (S.mode == 8)) || (S.mode == 5)) || (S.mode == 13)) || (S.mode == 14)) {
        out[i++] = (S.flowReady ? 1 : 0);
    }
    if (S.kind == 0) {
        out[i++] = S.rung;
        out[i++] = S.appeals;
        out[i++] = S.bonusSeen;
    }
    if (S.mode == 12) {
        out[i++] = BONUS.tier;
        out[i++] = BONUS.t;
        out[i++] = BONUS.time;
        out[i++] = BONUS.opened;
        out[i++] = BONUS.phase;
        out[i++] = BONUS.power;
        out[i++] = (BONUS.charging ? 1 : 0);
        out[i++] = (BONUS.ready ? 1 : 0);
        out[i++] = (BONUS.started ? 1 : 0);
        out[i++] = BONUS.strike;
        out[i++] = BONUS.attack;
        out[i++] = BONUS.hitY;
        out[i++] = BONUS.done;
        out[i++] = BONUS.resultT;
        out[i++] = BONUS.x;
    }
    if ((S.kind == 2) && ((TRAIN.guide >= 0) || TRAIN.pick)) {
        out[i++] = TRAIN.guide;
        out[i++] = TRAIN.pick;
        out[i++] = TRAIN.guideCount;
        out[i++] = TRAIN.guideT;
    }
    if ((S.kind == 2) && (TRAIN.pattern >= 0)) {
        out[i++] = TRAIN.pattern;
        out[i++] = TRAIN.patternWait;
        out[i++] = TRAIN.patternCount;
    }
    for (int32_t k = 0; k < 2; k++) {
        if ((P[k] != NULL) && (P[k]->s == 14)) {
            out[i++] = k;
            out[i++] = P[k]->throwKind;
            out[i++] = P[k]->throwBreak;
            out[i++] = P[k]->breakAt;
        }
    }
    if ((S.kind == 2) && (TRAIN.display == 4)) {
        out[i++] = TRAIN.timeHead;
        out[i++] = TRAIN.timeCount;
        out[i++] = TRAIN.contactMask;
        for (int32_t k = 0; k < 64; k++) {
            out[i++] = TRAIN.time0[k];
            out[i++] = TRAIN.time1[k];
        }
    }
    if ((((((S.cleanAudits || S.appealed) || S.secretOffered) || S.secretCheated) || S.secretPreview) || S.devReveal) || SAVE.secret) {
        out[i++] = S.cleanAudits;
        out[i++] = (S.appealed ? 1 : 0);
        out[i++] = (S.secretOffered ? 1 : 0);
        out[i++] = (S.secretBattle ? 1 : 0);
        out[i++] = S.secretOutcome;
        out[i++] = (S.secretCheated ? 1 : 0);
        out[i++] = (S.secretPreview ? 1 : 0);
        out[i++] = (S.devReveal ? 1 : 0);
        out[i++] = SAVE.secret;
    }
    if (STATS.settlements || SAVE.settlements) {
        out[i++] = STATS.settlements;
        out[i++] = SAVE.settlements;
    }
    if (((CLERK.hits || CLERK.t) || CLERK.seen) || SAVE.clerk) {
        out[i++] = CLERK.hits;
        out[i++] = CLERK.t;
        out[i++] = (CLERK.seen ? 1 : 0);
        out[i++] = CLERK.side;
        out[i++] = SAVE.clerk;
    }
    if ((S.kind == 2) && (TRIAL.index >= 0)) {
        out[i++] = TRIAL.index;
        out[i++] = TRIAL.step;
        out[i++] = TRIAL.count;
        out[i++] = TRIAL.t;
        out[i++] = TRIAL.fail;
        out[i++] = TRIAL.face;
    }
    if ((S.mode == 15) || GALLERY.replay) {
        out[i++] = GALLERY.pick;
        out[i++] = (GALLERY.replay ? 1 : 0);
        out[i++] = (S.flowReady ? 1 : 0);
        out[i++] = (GALLERY.replay ? fighterById(jsc_sval(&GALLERY.savedFighter))->index : (-1));
    }
    if (SAVE.arcade) {
        out[i++] = SAVE.arcade;
    }
    if (S.paused && S.pauseRival) {
        out[i++] = (100 + P[1]->d->index);
    }
    return i;
}

/* drawCover, games/final-demand/game.js:213 */
static void drawCover(int32_t w, int32_t h, int32_t tick)
{
    for (int32_t i = 0; i < 44; i++) {
        con_pal_set(jc, FINAL_DEMAND_ASSETS.cover.pal[i][0], FINAL_DEMAND_ASSETS.cover.pal[i][1], FINAL_DEMAND_ASSETS.cover.pal[i][2], FINAL_DEMAND_ASSETS.cover.pal[i][3]);
    }
    con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.cover.art)), jcx + (0), jcy + (0), 0, NULL);
    if (1 && (((tick | 0) & 31) < 6)) {
        con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.cover.flash)), jcx + (15), jcy + (9), 0, FLARE);
    }
}

/* resetTrial, games/final-demand/game.js:1505 */
static void resetTrial(int32_t clearCount)
{
    TRIAL.step = 0;
    TRIAL.t = 0;
    TRIAL.fail = 0;
    if (clearCount) {
        TRIAL.count = 0;
    }
}

/* titleBand, games/final-demand/game.js:405 */
static void titleBand(int32_t on)
{
    if (0 || (on == logoBand)) {
        return;
    }
    logoBand = on;
    if (on) {
        loadBand(16, FINAL_DEMAND_ASSETS.logo.band, 6);
    } else {
        loadBand(16, FX_PAL, 16);
    }
}

/* music, games/final-demand/game.js:578 */
static void music(const char *slot)
{
    const char *file = (jsc_truthy_s(slot) ? ((const char *)jsc_dict_ptr(FINAL_DEMAND_ASSETS.music_keys, FINAL_DEMAND_ASSETS.music_len, (const void *const *)FINAL_DEMAND_ASSETS.music, slot)) : NULL);
    if (jsc_streq(file, jsc_sval(&musicNow))) {
        return;
    }
    musicNow = jsc_str(file);
    if (jsc_truthy_s(file)) {
        snd_music(file);
    } else {
        snd_music_stop(30);
    }
}

/* loadFighterBand, games/final-demand/game.js:351 */
static void loadFighterBand(int32_t slot_2, const char *id_3, int32_t alt)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, id_3, jc->tick));
    if (b != NULL) {
        loadBand((slot_2 ? 80 : 32), (alt ? b->alt : b->pal), 48);
    }
}

/* loadStage, games/final-demand/game.js:352 */
static void loadStage(const char *id_4)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", id_4), jc->tick));
    if (b != NULL) {
        loadBand(128, b->pal, 128);
    }
}

/* loadBand, games/final-demand/game.js:314 */
static void loadBand(int32_t base, const uint8_t *pal, int32_t n)
{
    for (int32_t i = 0; i < n; i++) {
        int32_t k = JSC_N(((int64_t)((base + i)) * 3), 316);
        PAL[k] = (uint8_t)(pal[JSC_N(((int64_t)i * 3), 317)]);
        PAL[(k + 1)] = (uint8_t)(pal[JSC_N((((int64_t)i * 3) + 1), 317)]);
        PAL[(k + 2)] = (uint8_t)(pal[JSC_N((((int64_t)i * 3) + 2), 317)]);
        con_pal_set(jc, (base + i), PAL[k], PAL[(k + 1)], PAL[(k + 2)]);
    }
}

/* selectionRoster, games/final-demand/game.js:2023 */
static const int32_t *selectionRoster(void)
{
    if (S.pick) {
        const int32_t *jsc_t207 = availableRivals();
        int32_t jsc_t207__len = availableRivals__retlen;
        selectionRoster__retlen = jsc_t207__len;
        return jsc_t207;
    }
    selectionRoster__retlen = 6;
    return tk_K_PLAYABLE.items;
}

/* availableStages, games/final-demand/game.js:2022 */
static const int32_t *availableStages(void)
{
    if ((SAVE.secret & 1) || S.devReveal) {
        availableStages__retlen = 9;
        return tk_K_ALL_STAGES.items;
    }
    availableStages__retlen = 8;
    return tk_K_PUBLIC_STAGES.items;
}

/* lightStage, games/final-demand/game.js:345 */
static void lightStage(const char *id_5)
{
    const struct tk_stages *st = stageById(id_5);
    const int32_t *L = (((st != NULL) && (st->light != NULL)) ? st->light : NULL);
    if (!((L != NULL))) {
        for (int32_t i = 0; i < 4; i++) {
            for (int32_t j = 0; j < 256; j++) {
                LIT[i][j] = (uint8_t)(j);
            }
        }
        return;
    }
    litTable(LIT[0], L[0], L[1], L[2], 180);
    litTable(LIT[1], L[0], L[1], L[2], 72);
    litTable(LIT[2], L[3], L[4], L[5], 180);
    litTable(LIT[3], L[3], L[4], L[5], 72);
}

/* play, games/final-demand/game.js:566 */
static void play(const char *name)
{
    const int32_t *const *r = ((const int32_t *const *)jsc_dict_ptr(tk_K_SFX.items_keys, tk_K_SFX.items_len, (const void *const *)tk_K_SFX.items, name));
    int32_t r__len = jsc_dict_int(tk_K_SFX.items_keys, tk_K_SFX.items_len, tk_K_SFX.items_lens, name);
    if (r != NULL) {
        queueSound(r, r__len);
    }
}

/* loadCampaignPage, games/final-demand/game.js:383 */
static void loadCampaignPage(void)
{
    const struct tk_items *b = campaignScene();
    if (b != NULL) {
        loadBand(128, b->pal, 128);
    } else {
        loadFighterBand(0, jsc_sval(&S.p1), 0);
        loadStage(fighterById(jsc_sval(&S.p1))->stage);
    }
}

/* finaleLight, games/final-demand/game.js:388 */
static void finaleLight(void)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", jsc_sval(&S.stage)), jc->tick));
    if (!((b != NULL))) {
        return;
    }
    for (int32_t i = 0; i < 128; i++) {
        int32_t p = JSC_N(((int64_t)i * 3), 394);
        int32_t k = JSC_N(((int64_t)((128 + i)) * 3), 394);
        for (int32_t c = 0; c < 3; c++) {
            PAL[(k + c)] = (uint8_t)((JSC_I32(((int64_t)(b->pal[(p + c)]) * 90)) >> 8));
        }
        con_pal_set(jc, (128 + i), PAL[k], PAL[(k + 1)], PAL[(k + 2)]);
    }
}

/* aiPad, games/final-demand/game.js:599 */
static struct tkg_newPad_ret *aiPad(int32_t level_2)
{
    return newPad(0, level_2);
}

/* playerPad, games/final-demand/game.js:598 */
static struct tkg_newPad_ret *playerPad(void)
{
    struct tkg_newPad_ret *pad = newPad(1, (-1));
    pad->ai = NULL;
    return pad;
}

/* newFighter, games/final-demand/game.js:632 */
static struct tkg_newFighter_ret *newFighter(int32_t slot_3, const char *id_6, int32_t alt_2, struct tkg_newPad_ret *pad)
{
    const struct tk_fighters *d = fighterById(id_6);
    static struct tkg_newFighter_ret *jsc_ret634;
    static int32_t jsc_ret634_i;
    if (!jsc_ret634) jsc_ret634 = (struct tkg_newFighter_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_newFighter_ret));
    struct tkg_newFighter_ret *jsc_ret634_p = &jsc_ret634[jsc_ret634_i];
    jsc_ret634_i = (jsc_ret634_i + 1) % 16;
    *jsc_ret634_p = (struct tkg_newFighter_ret){ .slot = slot_3, .id = jsc_str(id_6), .d = d, .b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, id_6, jc->tick)), .alt = alt_2, .pad = pad, .x = 0, .y = 0, .vx = 0, .vy = 0, .face = (slot_3 ? (-1) : 1), .s = 0, .st = 0, .mv = NULL, .seq = NULL, .si = 0, .sk = 0, .hitDone = 0, .special = NULL, .hp = d->health, .maxHp = d->health, .shownHp = d->health, .healthSeen = d->health, .healthHold = 0, .stun = 0, .juggle = 0, .invul = 0, .armor = 0, .combo = 0, .pushV = 0, .flash = 0, .freeze = 0, .vanish = 0, .counter = 0, .throwInvul = 0, .crouching = 0, .airUsed = 0, .frame = 0, .an = NULL, .ai = 0, .at = 0, .rev = 0, .hist_len = 32, .head = 0, .wins = 0, .perfect = 1, .throwDmg = 0, .throwKind = 0, .throwBreak = 0, .breakAt = 0, .partner = NULL, .comboShow = 0, .comboT = 0, .comboDamage = 0, .impact = jsc_str(""), .impactT = 0, .koFall = 0 };
    return jsc_ret634_p;
}

/* startRound, games/final-demand/game.js:1728 */
static void startRound(void)
{
    clearTiming();
    placeFighters();
    FT.firstHit = (-1);
    FT.phase = 0;
    FT.pt = 0;
    FT.ticks = 5940;
    FT.hitstop = 0;
    FT.shake = 0;
    banner((((P[0]->wins == 1) && (P[1]->wins == 1)) ? "FINAL ROUND" : jsc_fmt("ROUND %d", (int)(FT.round))), "", 100);
    if (S.kind != 2) {
        play("roundCall");
    }
    const char *finalMusic = decidingMusic();
    if (jsc_truthy_s(finalMusic)) {
        music(finalMusic);
    }
    status();
}

/* resetPractice, games/final-demand/game.js:1540 */
static void resetPractice(void)
{
    resetTrial(0);
    CLERK.hits = 0;
    CLERK.t = 0;
    CLERK.seen = 0;
    CLERK.side = 0;
    if (FT.finFx >= 8) {
        music(stageById(jsc_sval(&S.stage))->music);
        if (S.paused) {
            snd_music_pause();
        }
    }
    P[0] = newFighter(0, jsc_sval(&S.p1), 0, (S.auto_ ? aiPad(4) : playerPad()));
    P[1] = newFighter(1, jsc_sval(&S.p2), jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)), aiPad(3));
    placeFighters();
    loadStage(jsc_sval(&S.stage));
    TRAIN.guarded = 0;
    for (int32_t jsc_k208 = 0; jsc_k208 < TRAIN.inputs_len; jsc_k208++) TRAIN.inputs[jsc_k208] = (uint16_t)(0);
    TRAIN.count = 0;
    TRAIN.head = 0;
    TRAIN.last = (-1);
    TRAIN.move = jsc_str("READY");
    TRAIN.zone = 1;
    TRAIN.damage = 0;
    TRAIN.quiet = 0;
    TRAIN.guideCount = 0;
    TRAIN.guideT = 0;
    TRAIN.patternCount = 0;
    TRAIN.patternWait = ((TRAIN.pattern >= 0) ? 30 : 0);
    clearTiming();
    FT.phase = 1;
    FT.pt = 0;
    FT.round = 1;
    FT.ticks = 5940;
    FT.hitstop = 0;
    FT.shake = 0;
    FT.firstHit = (-1);
    FT.winner = (-1);
    FT.finFx = (-1);
    FT.finName = jsc_str("");
    FT.bannerT = 0;
    if ((TRAIN.guide >= 0) && (P[0]->d->specials[TRAIN.guide].kind == 6)) {
        int32_t gap = (((P[0]->d->width + P[1]->d->width) + 4) >> 1);
        P[0]->x = JSC_N(((int64_t)((240 - gap)) * 256), 1559);
        P[1]->x = JSC_N(((int64_t)((240 + gap)) * 256), 1559);
    }
    if (TRIAL.index >= 0) {
        int32_t gap = (((P[0]->d->width + P[1]->d->width) + 4) >> 1);
        P[0]->x = JSC_N(((int64_t)((240 - ((int64_t)(TRIAL.face) * gap))) * 256), 1563);
        P[1]->x = JSC_N(((int64_t)((240 + ((int64_t)(TRIAL.face) * gap))) * 256), 1563);
        P[0]->face = TRIAL.face;
        P[1]->face = (-(TRIAL.face));
    }
    if ((TRAIN.drill && P[0]->d->playable) && (practiceFinisher() != NULL)) {
        const struct tk_fighters_finisher *fin = practiceFinisher();
        int32_t gap = (fin->far ? 90 : 32);
        P[0]->x = JSC_N(((int64_t)((240 - gap)) * 256), 1568);
        P[1]->x = JSC_N(((int64_t)((240 + gap)) * 256), 1568);
        P[1]->hp = 0;
        P[1]->shownHp = 0;
        P[1]->healthSeen = 0;
        toState(P[1], 15);
        setAnim(P[1], "dizzy", 0);
        FT.phase = 4;
        FT.winner = 0;
    } else {
        TRAIN.drill = 0;
    }
    for (int32_t i = 0; i < 3; i++) {
        con_take(jc, jsc_btn(tk_K_BTN.items[i]));
    }
    con_take(jc, BTN_C);
    if (!(S.paused)) {
        status();
    }
}

/* updateTitle, games/final-demand/game.js:2006 */
static void updateTitle(void)
{
    if (con_take(jc, BTN_B)) {
        play("confirm");
        go(15);
        return;
    }
    if (SAVE.clerk && con_take(jc, BTN_C)) {
        play("confirm");
        go(14);
        return;
    }
    S.idle++;
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        S.menu = 0;
        go(1);
        return;
    }
    if (S.idle > 900) {
        const char *a = FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[con_range(jc, 6)]].id;
        const char *b = FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[con_range(jc, 6)]].id;
        startFight(a, b, fighterById(b)->stage, 3, 3);
    }
}

/* updateMenu, games/final-demand/game.js:2028 */
static void updateMenu(void)
{
    if (con_take(jc, BTN_UP)) {
        S.menu = (((S.menu + 3) - 1) % 3);
        play("tick");
    }
    if (con_take(jc, BTN_DOWN)) {
        S.menu = ((S.menu + 1) % 3);
        play("tick");
    }
    int32_t left = con_take(jc, BTN_LEFT);
    int32_t right = con_take(jc, BTN_RIGHT);
    if ((S.menu == 0) && (left || right)) {
        int32_t index_ = jsc_index_i32(tk_K_ARCADE_ORDER.items, 3, SAVE.arcade);
        SAVE.arcade = tk_K_ARCADE_ORDER.items[((index_ + (left ? 2 : 1)) % 3)];
        saveWrite();
        play("tick");
    }
    if (con_take(jc, BTN_B)) {
        go(0);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        S.kind = ((S.menu == 0) ? 0 : ((S.menu == 1) ? 1 : 2));
        S.pick = 0;
        go(2);
    }
}

/* updateSelect, games/final-demand/game.js:2045 */
static void updateSelect(void)
{
    if (S.dossier >= 0) {
        if (con_take(jc, BTN_LEFT) || con_take(jc, BTN_RIGHT)) {
            S.dossier = (1 - S.dossier);
            play("tick");
        }
        if (con_take(jc, BTN_B) || con_take(jc, BTN_C)) {
            S.dossier = (-1);
            play("tick");
        }
        return;
    }
    if (con_take(jc, BTN_C)) {
        S.dossier = 0;
        play("confirm");
        return;
    }
    int32_t k = S.pick;
    const int32_t *jsc_t209 = selectionRoster();
    int32_t jsc_t209__len = selectionRoster__retlen;
    const int32_t *roster = jsc_t209;
    int32_t roster__len = jsc_t209__len;
    int32_t n = roster__len;
    int32_t cols = ((S.pick && (n <= 8)) ? 4 : 3);
    int32_t c = S.cur[k];
    if (con_take(jc, BTN_LEFT)) {
        c = (((c + n) - 1) % n);
        play("tick");
    }
    if (con_take(jc, BTN_RIGHT)) {
        c = ((c + 1) % n);
        play("tick");
    }
    int32_t up = con_take(jc, BTN_UP);
    int32_t down = con_take(jc, BTN_DOWN);
    if (up || down) {
        c = ((c + ((up && (n > 8)) ? (n - cols) : cols)) % n);
        play("tick");
    }
    if (c != S.cur[k]) {
        S.cur[k] = c;
        loadFighterBand(0, FINAL_DEMAND_ASSETS.fighters[roster[c]].id, 0);
    }
    if (con_take(jc, BTN_B)) {
        if (S.pick) {
            S.pick = 0;
            loadFighterBand(0, FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[S.cur[0]]].id, 0);
        } else {
            go(1);
        }
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        if (S.pick == 0) {
            S.p1 = jsc_str(FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[S.cur[0]]].id);
            if (S.kind == 0) {
                resetSecretRun();
                S.rung = 0;
                S.appeals = 3;
                S.bonusSeen = 0;
                const char **jsc_t210 = arcadeOrder(jsc_sval(&S.p1));
                int32_t jsc_t210__len = arcadeOrder__retlen;
                (JSC_PUSH_GUARD((jsc_t210__len) - 1, 16, "tkg_S.order", 2064), S.order_len = jsc_t210__len, memcpy(S.order, jsc_t210, sizeof S.order[0] * (size_t)S.order_len));
                go(9);
                return;
            }
            S.pick = 1;
            const int32_t *jsc_t214 = availableRivals();
            int32_t jsc_t214__len = availableRivals__retlen;
            if (S.cur[1] >= jsc_t214__len) {
                S.cur[1] = 0;
            }
            const int32_t *jsc_t215 = availableRivals();
            int32_t jsc_t215__len = availableRivals__retlen;
            loadFighterBand(0, FINAL_DEMAND_ASSETS.fighters[jsc_t215[S.cur[1]]].id, 0);
            return;
        }
        S.p2 = jsc_str(FINAL_DEMAND_ASSETS.fighters[roster[S.cur[1]]].id);
        if (S.setupOpponent != S.cur[1]) {
            S.stage = jsc_str(fighterById(jsc_sval(&S.p2))->stage);
        }
        S.setupOpponent = S.cur[1];
        go(10);
    }
}

/* updateSetup, games/final-demand/game.js:2075 */
static void updateSetup(void)
{
    if (con_take(jc, BTN_B)) {
        S.pick = 1;
        go(2);
        return;
    }
    int32_t up = con_take(jc, BTN_UP);
    int32_t down = con_take(jc, BTN_DOWN);
    if ((up || down) && (S.kind == 1)) {
        S.setupRow = (1 - S.setupRow);
        play("tick");
    }
    int32_t left = con_take(jc, BTN_LEFT);
    int32_t right = con_take(jc, BTN_RIGHT);
    if (left || right) {
        int32_t dir = (left ? (-1) : 1);
        if (S.setupRow == 0) {
            const int32_t *jsc_t216 = availableStages();
            int32_t jsc_t216__len = availableStages__retlen;
            const int32_t *stages = jsc_t216;
            int32_t stages__len = jsc_t216__len;
            S.stageSel = (((S.stageSel + dir) + stages__len) % stages__len);
            S.stage = jsc_str(FINAL_DEMAND_ASSETS.stages[stages[S.stageSel]].id);
            loadStage(jsc_sval(&S.stage));
            lightStage(jsc_sval(&S.stage));
            music(stageById(jsc_sval(&S.stage))->music);
        } else {
            S.vsLevel = (((S.vsLevel + dir) + 8) % 8);
        }
        play("tick");
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        go(3);
    }
}

/* updateResult, games/final-demand/game.js:2090 */
static void updateResult(void)
{
    if (S.t < 20) {
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_START);
        return;
    }
    if (con_take(jc, BTN_UP)) {
        S.resultRow = (((S.resultRow + 3) - 1) % 3);
        play("tick");
    }
    if (con_take(jc, BTN_DOWN)) {
        S.resultRow = ((S.resultRow + 1) % 3);
        play("tick");
    }
    if (con_take(jc, BTN_B)) {
        S.pick = 1;
        go(2);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        if (S.resultRow == 0) {
            startFight(jsc_sval(&S.p1), jsc_sval(&S.p2), jsc_sval(&S.stage), 1, S.vsLevel);
        } else if (S.resultRow == 1) {
            go(10);
        } else {
            S.pick = 0;
            go(2);
        }
    }
}

/* updateBonus, games/final-demand/game.js:2179 */
static void updateBonus(void)
{
    if (BONUS.t < 24) {
        BONUS.t++;
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_START);
        if (!(((jc->held & BTN_BIT(BTN_A)) != 0))) {
            BONUS.ready = 1;
        }
        return;
    }
    if (con_take(jc, BTN_START)) {
        S.paused = !(S.paused);
        if (S.paused) {
            snd_music_pause();
        } else {
            snd_music_resume();
            BONUS.charging = 0;
            BONUS.phase = 0;
            BONUS.power = 0;
            BONUS.ready = !(((jc->held & BTN_BIT(BTN_A)) != 0));
        }
        return;
    }
    if (con_take(jc, BTN_B)) {
        leaveBonus();
        return;
    }
    if (S.paused) {
        return;
    }
    BONUS.t++;
    if (BONUS.strike > 0) {
        BONUS.strike--;
    }
    if (BONUS.done) {
        BONUS.resultT++;
        if ((BONUS.resultT >= 150) || ((BONUS.resultT > 24) && con_take(jc, BTN_A))) {
            leaveBonus();
        }
        return;
    }
    if (!(((jc->held & BTN_BIT(BTN_A)) != 0))) {
        BONUS.ready = 1;
    }
    if (((!(BONUS.charging) && !(BONUS.strike)) && BONUS.ready) && con_take(jc, BTN_A)) {
        BONUS.charging = 1;
        BONUS.started = 1;
        BONUS.phase = 0;
        BONUS.power = 0;
        BONUS.ready = 0;
        BONUS.message = jsc_str("");
    }
    if (BONUS.charging) {
        if (!(((jc->held & BTN_BIT(BTN_A)) != 0))) {
            const int32_t *target = FINAL_DEMAND_ASSETS.ladder.bonus.windows[BONUS.tier];
            int32_t shift = JSC_N(((int64_t)(BONUS.opened) * 7), 2202);
            int32_t good = ((BONUS.power >= (target[0] - shift)) && (BONUS.power <= (target[1] - shift)));
            BONUS.attack = BONUS.opened;
            BONUS.hitY = bonusImpactY((&((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_sval(&S.p1), jc->tick))->frames[jsc_index_str(FINAL_DEMAND_ASSETS.frames, 74, tk_K_BONUS_STRIKE.items[BONUS.attack])]));
            BONUS.message = jsc_str((good ? "SEAL BROKEN" : ((BONUS.power < (target[0] - shift)) ? "UNDERCHARGED" : "OVERCHARGED")));
            BONUS.charging = 0;
            BONUS.strike = 20;
            play((good ? "sealBreak" : "block"));
            if (good) {
                BONUS.opened++;
                if (BONUS.opened == 3) {
                    finishBonus(1);
                }
            }
        } else {
            BONUS.phase = ((BONUS.phase + FINAL_DEMAND_ASSETS.ladder.bonus.speed[BONUS.tier]) % 200);
            BONUS.power = ((BONUS.phase <= 100) ? BONUS.phase : (200 - BONUS.phase));
        }
    }
    if (BONUS.started && !(BONUS.done)) {
        if (BONUS.time > 0) {
            BONUS.time--;
        }
        if (!(BONUS.time)) {
            finishBonus(0);
        }
    }
}

/* updateSecret, games/final-demand/game.js:2157 */
static void updateSecret(void)
{
    if (!(appealInputReady())) {
        return;
    }
    if (S.dossier >= 0) {
        if (con_take(jc, BTN_LEFT) || con_take(jc, BTN_RIGHT)) {
            S.dossier = (1 - S.dossier);
            play("tick");
        }
        if (con_take(jc, BTN_B) || con_take(jc, BTN_C)) {
            S.dossier = (-1);
            play("tick");
        }
        return;
    }
    if (!(S.secretOutcome) && con_take(jc, BTN_C)) {
        S.dossier = 0;
        play("confirm");
        return;
    }
    if (con_take(jc, BTN_B)) {
        S.secretBattle = 0;
        S.secretOutcome = 0;
        go(5);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        if (S.secretOutcome) {
            S.secretBattle = 0;
            S.secretOutcome = 0;
            go(5);
        } else {
            S.secretBattle = 1;
            S.p2 = jsc_str("redacted");
            S.stage = jsc_str("archive");
            go(3);
        }
    }
}

/* updateMargin, games/final-demand/game.js:2226 */
static void updateMargin(void)
{
    int32_t released = (((!(((jc->held & BTN_BIT(BTN_A)) != 0)) && !(((jc->held & BTN_BIT(BTN_B)) != 0))) && !(((jc->held & BTN_BIT(BTN_C)) != 0))) && !(((jc->held & BTN_BIT(BTN_START)) != 0)));
    if (S.t <= 24) {
        S.flowReady = released;
    } else if (released) {
        S.flowReady = 1;
    }
    if ((S.t <= 24) || !(S.flowReady)) {
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_C);
        con_take(jc, BTN_START);
        return;
    }
    int32_t a = con_take(jc, BTN_A);
    int32_t b = con_take(jc, BTN_B);
    int32_t c = con_take(jc, BTN_C);
    int32_t start = con_take(jc, BTN_START);
    if (((a || b) || c) || start) {
        play("tick");
        go(0);
    }
}

/* updateGallery, games/final-demand/game.js:2244 */
static void updateGallery(void)
{
    con_take(jc, BTN_C);
    if (!(galleryReady())) {
        return;
    }
    int32_t back = con_take(jc, BTN_B);
    int32_t start = con_take(jc, BTN_START);
    int32_t accept = con_take(jc, BTN_A);
    if (back || start) {
        play("tick");
        go(0);
        return;
    }
    int32_t next = GALLERY.pick;
    if (con_take(jc, BTN_LEFT)) {
        next = (((next + 6) - 1) % 6);
    } else if (con_take(jc, BTN_RIGHT)) {
        next = ((next + 1) % 6);
    } else if (con_take(jc, BTN_UP) || con_take(jc, BTN_DOWN)) {
        next = ((next + 3) % 6);
    }
    if (next != GALLERY.pick) {
        GALLERY.pick = next;
        play("tick");
    }
    if (accept) {
        if (!(galleryCleared(GALLERY.pick))) {
            play("block");
            return;
        }
        GALLERY.savedFighter = jsc_str(jsc_sval(&S.p1));
        GALLERY.replay = 1;
        S.p1 = jsc_str(FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[GALLERY.pick]].id);
        play("confirm");
        go(7);
    }
}

/* updateVS, games/final-demand/game.js:2109 */
static void updateVS(void)
{
    if ((S.t > ((S.kind == 0) ? 360 : 150)) || ((S.t > 20) && (con_take(jc, BTN_START) || con_take(jc, BTN_A)))) {
        int32_t level = ((S.kind == 0) ? arcadeLevel() : S.vsLevel);
        startFight(jsc_sval(&S.p1), jsc_sval(&S.p2), jsc_sval(&S.stage), S.kind, level);
        return;
    }
    int32_t beat = ((S.kind == 0) ? 42 : 30);
    int32_t delay = ((S.kind == 0) ? 180 : 66);
    if (S.t == beat) {
        play(((const char *)jsc_dict_ptr(tk_K_INTRO_SOUNDS.items_keys, tk_K_INTRO_SOUNDS.items_len, (const void *const *)tk_K_INTRO_SOUNDS.items, jsc_sval(&S.p1))));
    }
    if (S.t == (beat + delay)) {
        play(((const char *)jsc_dict_ptr(tk_K_INTRO_SOUNDS.items_keys, tk_K_INTRO_SOUNDS.items_len, (const void *const *)tk_K_INTRO_SOUNDS.items, jsc_sval(&S.p2))));
    }
}

/* updateFight, games/final-demand/game.js:3737 */
static void updateFight(void)
{
    if (padStart(P[0]->pad) && (S.kind != 3)) {
        S.paused = !(S.paused);
        S.pauseRival = 0;
        if (S.paused) {
            S.dossier = ((S.kind == 2) ? 2 : 1);
            if (S.kind != 2) {
                con_take(jc, BTN_UP);
                con_take(jc, BTN_DOWN);
            }
            snd_music_pause();
        } else {
            S.dossier = (-1);
            snd_music_resume();
            status();
        }
    }
    if (S.paused) {
        if (S.kind != 2) {
            int32_t up = con_take(jc, BTN_UP);
            int32_t down = con_take(jc, BTN_DOWN);
            if (up || down) {
                S.pauseRival = !(S.pauseRival);
                play("tick");
            }
        }
        int32_t pages = ((S.kind == 2) ? 3 : 2);
        if (con_take(jc, BTN_C)) {
            S.dossier = ((S.dossier + 1) % pages);
        } else if (S.dossier == 2) {
            updateTrainingMenu();
        } else if ((S.kind == 2) && (S.dossier == 1)) {
            updateMoveGuide();
            if (con_take(jc, BTN_LEFT)) {
                S.dossier = 0;
            } else if (con_take(jc, BTN_RIGHT)) {
                S.dossier = 2;
            }
        } else if (con_take(jc, BTN_LEFT)) {
            S.dossier = (((S.dossier + pages) - 1) % pages);
        } else if (con_take(jc, BTN_RIGHT)) {
            S.dossier = ((S.dossier + 1) % pages);
        }
        if (con_take(jc, BTN_SELECT)) {
            snd_music_resume();
            S.pick = 0;
            go(2);
        }
        return;
    }
    if (S.kind == 2) {
        if (con_take(jc, BTN_SELECT)) {
            if (TRIAL.index >= 0) {
                if ((jc->held & BTN_BIT(BTN_LEFT)) != 0) {
                    TRIAL.face = (-1);
                } else if ((jc->held & BTN_BIT(BTN_RIGHT)) != 0) {
                    TRIAL.face = 1;
                }
            }
            resetPractice();
            play("confirm");
            return;
        }
        trainingInput();
    }
    if ((S.kind == 3) && (con_take(jc, BTN_START) || con_take(jc, BTN_A))) {
        play("confirm");
        S.menu = 0;
        S.kind = 0;
        go(1);
        return;
    }
    for (int32_t i = 0; i < 2; i++) {
        aiTick(P[i], P[(1 - i)]);
    }
    if (FT.hitstop > 0) {
        FT.hitstop--;
        return;
    }
    int32_t stepX0 = P[0]->x;
    int32_t stepX1 = P[1]->x;
    int32_t clerkTick = (CLERK.t > 0);
    TRAIN.contactMask = 0;
    updateThrowBreaks();
    if (TRAIN.guideT > 0) {
        TRAIN.guideT--;
    }
    if (FT.shake > 0) {
        FT.shake--;
    }
    updateFighter(P[0], P[1]);
    updateFighter(P[1], P[0]);
    separate();
    hits();
    updateShots();
    for (int32_t i = (FXL_len - 1); i >= 0; i--) {
        FXL[i].t++;
        if (FXL[i].t > (((FXL[i].k == 4) || (FXL[i].k == 7)) ? 14 : 10)) {
            { int32_t jsc_k217 = i; if (jsc_k217 >= 0 && jsc_k217 < FXL_len) { memmove(&FXL[jsc_k217], &FXL[jsc_k217 + 1], sizeof FXL[0] * (size_t)(FXL_len - jsc_k217 - 1)); FXL_len--; } };
        }
    }
    for (int32_t i = 0; i < 2; i++) {
        updateHealth(P[i]);
    }
    int32_t cam = (((P[0]->x + P[1]->x) >> 9) - 160);
    if (cam < 0) {
        cam = 0;
    }
    if (cam > 160) {
        cam = 160;
    }
    FT.camX = cam;
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        int32_t lo = JSC_N(((int64_t)((cam + 16)) * 256), 3791);
        int32_t hi = JSC_N(((int64_t)(((cam + 320) - 16)) * 256), 3791);
        if ((f->s != 13) && (f->vanish == 0)) {
            if (f->x < lo) {
                f->x = lo;
            }
            if (f->x > hi) {
                f->x = hi;
            }
        }
    }
    for (int32_t i = 0; i < FXL_len; i++) {
        if (((FXL[i].k == 7) && FXL[i].arrival) && (FXL[i].t == 1)) {
            struct tkg_newFighter_ret *f = P[FXL[i].o];
            FXL[i].x = (f->x >> 8);
            FXL[i].y = (228 - (f->y >> 8));
        }
    }
    updateRound();
    if (clerkTick) {
        updateClerk();
    }
    updateTrial();
    recordTiming();
    if (((int32_t)jc->tick) & 16) {
        footstep(P[1], stepX1);
        footstep(P[0], stepX0);
    } else {
        footstep(P[0], stepX0);
        footstep(P[1], stepX1);
    }
}

/* updateLadder, games/final-demand/game.js:2118 */
static void updateLadder(void)
{
    if ((S.auto_ && (S.t > 150)) && (S.dossier < 0)) {
        startRung();
        return;
    }
    int32_t released = (((!(((jc->held & BTN_BIT(BTN_A)) != 0)) && !(((jc->held & BTN_BIT(BTN_B)) != 0))) && !(((jc->held & BTN_BIT(BTN_C)) != 0))) && !(((jc->held & BTN_BIT(BTN_START)) != 0)));
    if (S.t <= 30) {
        S.flowReady = released;
    } else if (released) {
        S.flowReady = 1;
    }
    if ((S.t <= 30) || !(S.flowReady)) {
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_C);
        con_take(jc, BTN_START);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        play("confirm");
        startRung();
        return;
    }
    if (S.dossier >= 0) {
        if (con_take(jc, BTN_B) || con_take(jc, BTN_C)) {
            S.dossier = (-1);
            play("tick");
        } else if (con_take(jc, BTN_LEFT) || con_take(jc, BTN_RIGHT)) {
            S.dossier = (1 - S.dossier);
            play("tick");
        }
    } else if (con_take(jc, BTN_C)) {
        S.dossier = 0;
        play("confirm");
    }
}

/* updateContinue, games/final-demand/game.js:2137 */
static void updateContinue(void)
{
    if ((S.appeals <= 0) || (S.t >= 600)) {
        go(8);
        return;
    }
    if (((S.t == 420) || (S.t == 480)) || (S.t == 540)) {
        play("appealTick");
    }
    if (!(appealInputReady())) {
        return;
    }
    if (con_take(jc, BTN_B)) {
        go(8);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        S.appeals--;
        S.appealed = 1;
        play("confirm");
        music("select");
        startRung();
    }
}

/* updateEnding, games/final-demand/game.js:2260 */
static void updateEnding(void)
{
    if (GALLERY.replay) {
        con_take(jc, BTN_C);
        if (!(galleryReady())) {
            return;
        }
        int32_t back = con_take(jc, BTN_B);
        int32_t start = con_take(jc, BTN_START);
        int32_t accept = con_take(jc, BTN_A);
        int32_t left = con_take(jc, BTN_LEFT);
        int32_t right = con_take(jc, BTN_RIGHT);
        if (back || start) {
            play("tick");
            go(15);
            return;
        }
        if (left && (S.storyPage > 0)) {
            S.storyPage--;
            S.t = 0;
            S.flowReady = 0;
            play("tick");
            loadCampaignPage();
        } else if (accept || right) {
            play("confirm");
            S.storyPage++;
            S.t = 0;
            S.flowReady = 0;
            if (S.storyPage >= ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)))->ending_len) {
                go(15);
            } else {
                loadCampaignPage();
            }
        }
        return;
    }
    if (S.t < 30) {
        return;
    }
    if (con_take(jc, BTN_START)) {
        go(0);
        return;
    }
    if (con_take(jc, BTN_A)) {
        play("confirm");
        S.storyPage++;
        S.t = 0;
        if (S.storyPage >= ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)))->ending_len) {
            go(0);
        } else {
            loadCampaignPage();
        }
    }
}

/* updateOver, games/final-demand/game.js:2282 */
static void updateOver(void)
{
    if (!(appealInputReady())) {
        return;
    }
    if (con_take(jc, BTN_B)) {
        go(0);
        return;
    }
    if (con_take(jc, BTN_START) || con_take(jc, BTN_A)) {
        S.pick = 0;
        S.cur[0] = fighterById(jsc_sval(&S.p1))->index;
        play("confirm");
        go(2);
    }
}

/* updateStory, games/final-demand/game.js:2217 */
static void updateStory(void)
{
    if (S.t < 20) {
        return;
    }
    if (con_take(jc, BTN_START)) {
        startRung();
        return;
    }
    if (con_take(jc, BTN_A)) {
        play("confirm");
        S.storyPage++;
        S.t = 0;
        if (S.storyPage > 2) {
            startRung();
        } else {
            loadCampaignPage();
        }
    }
}

/* animateStageLight, games/final-demand/game.js:358 */
static void animateStageLight(void)
{
    if (((S.mode != 4) || S.paused) || (FT.phase == 5)) {
        return;
    }
    const struct tk_stages *st = stageById(jsc_sval(&S.stage));
    const struct tk_stages_glow *g = ((st != NULL) ? (&st->glow) : NULL);
    if (!((g != NULL))) {
        return;
    }
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", jsc_sval(&S.stage)), jc->tick));
    int32_t t = JSC_N(((FT.phase == 1) ? ((int64_t)((FT.pt % g->period)) * 16) : 0), 365);
    int32_t i = cdiv(t, g->period);
    int32_t f = (t % g->period);
    const int32_t *curve = ((g->curve == 1) ? tk_K_LANTERN_WAVE.items : tk_K_GLOW_WAVE.items);
    int32_t wave = (curve[i] + cdiv(JSC_N(((int64_t)((curve[((i + 1) & 15)] - curve[i])) * f), 368), g->period));
    int32_t gain = (256 - (JSC_I32(((int64_t)wave * g->depth)) >> 8));
    for (int32_t n = 0; n < g->colours_len; n++) {
        int32_t p = JSC_N(((int64_t)(g->colours[n]) * 3), 371);
        int32_t k = JSC_N(((int64_t)((128 + g->colours[n])) * 3), 371);
        int32_t r = (JSC_I32(((int64_t)(b->pal[p]) * gain)) >> 8);
        int32_t green = (JSC_I32(((int64_t)(b->pal[(p + 1)]) * gain)) >> 8);
        int32_t blue = (JSC_I32(((int64_t)(b->pal[(p + 2)]) * gain)) >> 8);
        if (((PAL[k] == r) && (PAL[(k + 1)] == green)) && (PAL[(k + 2)] == blue)) {
            continue;
        }
        PAL[k] = (uint8_t)(r);
        PAL[(k + 1)] = (uint8_t)(green);
        PAL[(k + 2)] = (uint8_t)(blue);
        con_pal_set(jc, (128 + g->colours[n]), r, green, blue);
    }
}

/* drawTitle, games/final-demand/game.js:3351 */
static void drawTitle(void)
{
    drawStage("temple", 80, 0);
    drawIdle("excel", 0, 60, 1, S.t, 0);
    drawIdle("audit", 1, 260, (-1), S.t, 0);
    int32_t below = 110;
    con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.logo)), 65, 4, 0, NULL);
    below = 77;
    con_text_c(jc, "SETTLE IT ON THE FLOOR", 161, (below + 1), 1, 1);
    con_text_c(jc, "SETTLE IT ON THE FLOOR", 160, below, 3, 1);
    if ((S.t >> 5) & 1) {
        con_text_c(jc, "PRESS START", 160, 196, 3, 2);
    }
    con_rect(jc, 72, 216, 176, 11, 1);
    con_text_c(jc, "B / RESTORED FILES", 160, 218, 10, 1);
    if (SAVE.clerk) {
        con_rect(jc, 72, 229, 176, 11, 1);
        con_text_c(jc, "C / MARGIN NOTES", 160, 231, 11, 1);
    }
}

/* drawMenu, games/final-demand/game.js:3404 */
static void drawMenu(void)
{
    drawStage("temple", 80, 0);
    con_rect(jc, 70, 70, 180, 90, 1);
    con_frame(jc, 70, 70, 180, 90, 10);
    for (int32_t i = 0; i < 3; i++) {
        con_text_c(jc, tk_K_MENU.items[i], 160, JSC_I32((86 + ((int64_t)i * 22))), ((i == S.menu) ? 10 : 4), ((i == S.menu) ? 2 : 1));
    }
    if (S.menu == 0) {
        con_rect(jc, 28, 169, 264, 39, 1);
        con_text_c(jc, jsc_fmt("DIFFICULTY: %s", tk_K_ARCADE_NAMES.items[SAVE.arcade]), 160, 176, 11, 1);
        con_text_c(jc, tk_K_ARCADE_HINTS.items[SAVE.arcade], 160, 193, 4, 1);
    }
    footer(((S.menu == 0) ? "LEFT/RIGHT LEVEL  A START  B TITLE" : "A/START CHOOSE   B TITLE"));
}

/* drawSelect, games/final-demand/game.js:3486 */
static void drawSelect(void)
{
    const int32_t *jsc_t218 = selectionRoster();
    int32_t jsc_t218__len = selectionRoster__retlen;
    const int32_t *roster = jsc_t218;
    int32_t roster__len = jsc_t218__len;
    const struct tk_fighters *f = (&FINAL_DEMAND_ASSETS.fighters[roster[S.cur[S.pick]]]);
    int32_t compact = (roster__len > 8);
    int32_t cols = ((S.pick && !compact) ? 4 : 3);
    if (S.dossier >= 0) {
        drawDossier(f, S.dossier, 0);
        return;
    }
    con_clear(jc, 1);
    con_text_c(jc, (S.pick ? "CHOOSE YOUR OPPONENT" : "CHOOSE YOUR FIGHTER"), 160, 10, 10, 2);
    for (int32_t i = 0; i < roster__len; i++) {
        int32_t col = (i % cols);
        int32_t row = cdiv(i, cols);
        int32_t x = JSC_N(((S.pick ? 9 : 15) + ((int64_t)col * (S.pick ? 44 : 47))), 3492);
        int32_t y = JSC_N((36 + ((int64_t)row * (compact ? 35 : 53))), 3492);
        int32_t h = (compact ? 32 : 48);
        int32_t fi = roster[i];
        con_rect(jc, (x - 1), (y - 1), 42, (h + 2), 5);
        con_blit(jc, (const con_sprite_t *)((compact ? (&FINAL_DEMAND_ASSETS.portraitHeads[fi]) : (&FINAL_DEMAND_ASSETS.portraits[fi]))), x, y, 0, NULL);
        if (i == S.cur[S.pick]) {
            con_frame(jc, (x - 2), (y - 2), 44, (h + 4), 10);
            con_frame(jc, (x - 3), (y - 3), 46, (h + 6), 3);
        }
        if (((fi < SAVE.best_len) && (SAVE.best[fi] >= 8)) || (FINAL_DEMAND_ASSETS.fighters[roster[i]].secret && (SAVE.secret & 2))) {
            con_rect(jc, (x + 34), (y + 2), 4, 4, 10);
        }
        if (SAVE.settlements & JSC_SHL(1, fi)) {
            con_rect(jc, (x + 28), (y + 2), 4, 4, 11);
        }
    }
    drawIdle(f->id, 0, 244, (-1), S.t, ((f->boss && !(f->secret)) ? 178 : 158));
    con_rect(jc, 0, 143, 320, 75, 1);
    con_hline(jc, 12, 143, 296, 10);
    con_text(jc, f->name, 12, 151, 3, 2);
    con_text(jc, ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), f->id))->style, 12, 171, 11, 1);
    paragraph(f->bio, 12, 185, 49, 4, 10);
    footer((f->boss ? "A SELECT   C FILE + COUNTERS   B BACK" : "A SELECT   C DOSSIER + MOVES   B BACK"));
}

/* drawSetup, games/final-demand/game.js:3510 */
static void drawSetup(void)
{
    drawStage(jsc_sval(&S.stage), 80, 0);
    drawIdle(jsc_sval(&S.p1), 0, 80, 1, S.t, 0);
    drawIdle(jsc_sval(&S.p2), 1, 240, (-1), S.t, 0);
    con_rect(jc, 0, 0, 320, 51, 1);
    con_text_c(jc, ((S.kind == 2) ? "TRAINING SETUP" : "VERSUS SETUP"), 160, 10, 10, 2);
    con_text(jc, fighterById(jsc_sval(&S.p1))->name, 10, 35, 3, 1);
    con_text_r(jc, fighterById(jsc_sval(&S.p2))->name, 310, 35, 3, 1);
    con_rect(jc, 0, 159, 320, 59, 1);
    con_hline(jc, 10, 159, 300, 10);
    int32_t rows = ((S.kind == 2) ? 1 : 2);
    for (int32_t i = 0; i < rows; i++) {
        int32_t y = JSC_N((165 + ((int64_t)i * 25)), 3519);
        if (S.setupRow == i) {
            con_rect(jc, 8, y, 304, 22, 5);
            con_rect(jc, 8, y, 3, 22, 11);
        }
        con_text(jc, (i ? "CPU" : "ARENA"), 18, (y + 7), 4, 1);
        con_text(jc, (i ? tk_K_DIFFICULTY.items[S.vsLevel] : stageById(jsc_sval(&S.stage))->name), 76, (y + 7), 3, 1);
        if (i) {
            for (int32_t p = 0; p < 8; p++) {
                con_rect(jc, JSC_I32((230 + ((int64_t)p * 9))), (y + 8), 6, 5, ((p <= S.vsLevel) ? 10 : 4));
            }
        }
    }
    if (S.kind == 2) {
        con_text(jc, "DUMMY SETTINGS: START INSIDE THE LAB", 18, 199, 4, 1);
    }
    footer(((S.kind == 2) ? "L/R ARENA   A TRAIN   B RIVALS" : "U/D ROW  L/R CHANGE  A FIGHT  B RIVALS"));
}

/* drawResult, games/final-demand/game.js:3562 */
static void drawResult(void)
{
    struct tkg_newFighter_ret *winner = P[FT.winner];
    const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&winner->id)));
    int32_t frame = cdiv(S.t, 18);
    const struct tk_spr *spr = (&fbank(winner)->frames[FINAL_DEMAND_ASSETS.anims[20].frames[((frame < 2) ? frame : 1)]]);
    drawStage(jsc_sval(&S.stage), 80, 0);
    con_blit(jc, (const con_sprite_t *)(spr), 78, 223, 0, tk_K_REMAP.items[winner->slot]);
    con_shade(jc, (const con_sprite_t *)(spr), 78, 223, 0, (const uint8_t *const *)(LIGHT_R));
    con_rect(jc, 0, 0, 320, 65, 1);
    con_text_c(jc, ((FT.winner == 0) ? "VICTORY" : "DEFEAT"), 160, 10, ((FT.winner == 0) ? 10 : 13), 2);
    con_text(jc, P[0]->d->short_, 12, 36, ((FT.winner == 0) ? 3 : 4), 1);
    con_text_r(jc, P[1]->d->short_, 308, 36, ((FT.winner == 1) ? 3 : 4), 1);
    con_text_c(jc, jsc_fmt("%d - %d", (int)(P[0]->wins), (int)(P[1]->wins)), 160, 32, 10, 2);
    con_text(jc, stageById(jsc_sval(&S.stage))->name, 12, 53, 4, 1);
    con_text_r(jc, jsc_fmt("CPU %s", tk_K_DIFFICULTY.items[S.vsLevel]), 308, 53, 4, 1);
    con_hline(jc, 12, 64, JSC_I32(((S.t < 12) ? ((int64_t)(S.t) * 24) : 296)), 10);
    con_rect(jc, 158, 77, 152, 108, 1);
    con_text(jc, "NEXT CASE", 170, 86, 11, 1);
    for (int32_t i = 0; i < 3; i++) {
        int32_t y = JSC_N((101 + ((int64_t)i * 27)), 3576);
        if (S.resultRow == i) {
            con_rect(jc, 162, y, 144, 23, 5);
            con_rect(jc, 162, y, 3, 23, 11);
        }
        con_text(jc, tk_K_RESULT_OPTIONS.items[i], 173, (y + 8), ((S.resultRow == i) ? 3 : 4), 1);
    }
    con_rect(jc, 0, 190, 320, 28, 1);
    con_text_c(jc, ((FT.finFx >= 8) ? winner->d->settlement->victory : jsc_or_s(lore->victory, lore->reply)), 160, 201, 3, 1);
    footer("U/D CHOOSE   A OR START   B RIVALS");
}

/* drawBonus, games/final-demand/game.js:3528 */
static void drawBonus(void)
{
    drawStage(jsc_sval(&S.stage), 80, 0);
    const struct tk_items *bank = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_sval(&S.p1), jc->tick));
    const int32_t *target = FINAL_DEMAND_ASSETS.ladder.bonus.windows[BONUS.tier];
    int32_t opened = ((BONUS.opened < 3) ? BONUS.opened : 2);
    int32_t frame = 0;
    if (BONUS.strike > 0) {
        frame = jsc_index_str(FINAL_DEMAND_ASSETS.frames, 74, tk_K_BONUS_STRIKE.items[BONUS.attack]);
    } else if (BONUS.done == 1) {
        frame = FINAL_DEMAND_ASSETS.anims[20].frames[((BONUS.resultT < 38) ? 0 : 1)];
    } else if (BONUS.charging) {
        frame = jsc_index_str(FINAL_DEMAND_ASSETS.frames, 74, "crouch");
    } else {
        frame = FINAL_DEMAND_ASSETS.anims[0].frames[(cdiv(BONUS.t, 7) % 8)];
    }
    for (int32_t r = 0; r < 4; r++) {
        con_hline(jc, (BONUS.x - tk_K_SHADOW.items[(r + 2)]), (200 + r), JSC_I32(((int64_t)(tk_K_SHADOW.items[(r + 2)]) * 2)), 24);
    }
    con_blit(jc, (const con_sprite_t *)((&bank->frames[frame])), BONUS.x, 201, 0, tk_K_REMAP.items[0]);
    con_shade(jc, (const con_sprite_t *)((&bank->frames[frame])), BONUS.x, 201, 0, (const uint8_t *const *)(LIGHT_R));
    int32_t prop = (BONUS.opened - (((BONUS.strike > 16) && jsc_streq(jsc_sval(&BONUS.message), "SEAL BROKEN")) ? 1 : 0));
    con_blit(jc, (const con_sprite_t *)((&((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, "bonus", jc->tick))->frames[prop])), 236, 201, 0, tk_K_REMAP.items[1]);
    if (BONUS.strike > 10) {
        const struct tk_spr *spark = (&FINAL_DEMAND_ASSETS.effects.spark[((20 - BONUS.strike) >> 1)]);
        con_blit(jc, (const con_sprite_t *)(spark), 205, BONUS.hitY, 0, (jsc_streq(jsc_sval(&BONUS.message), "SEAL BROKEN") ? NULL : BLOCKED));
    }
    con_rect(jc, 0, 0, 320, 65, 1);
    con_text_c(jc, (BONUS.done ? ((BONUS.done == 1) ? "APPEAL GRANTED" : "SEAL HELD") : "BREAK THE SEAL"), 160, 8, ((BONUS.done == 1) ? 11 : 10), 2);
    const char *hint = (BONUS.done ? ((BONUS.done == 1) ? "THEIR NAMES HAVE A SECOND CHANCE." : "YOUR APPEALS ARE UNCHANGED.") : jsc_or_s(jsc_sval(&BONUS.message), (BONUS.started ? "RELEASE WHEN THE MARKER IS IN GOLD" : "OPEN THREE FILES. EARN AN APPEAL.")));
    con_text_c(jc, hint, 160, 32, 3, 1);
    con_text(jc, jsc_fmt("FILES %d / 3", (int)(BONUS.opened)), 12, 51, 11, 1);
    con_text_r(jc, (BONUS.done ? jsc_fmt("APPEALS %d", (int)(S.appeals)) : jsc_fmt("%d SECONDS", (int)(cdiv((BONUS.time + 59), 60)))), 308, 51, 4, 1);
    con_rect(jc, 36, 207, 248, 18, 1);
    con_rect(jc, 48, 211, 224, 10, 5);
    int32_t lo = cdiv(JSC_N(((int64_t)((target[0] - ((int64_t)opened * 7))) * 224), 3552), 100);
    int32_t hi = cdiv(JSC_N(((int64_t)((target[1] - ((int64_t)opened * 7))) * 224), 3552), 100);
    con_rect(jc, (48 + lo), 211, ((hi - lo) + 1), 10, ((BONUS.done == 1) ? 11 : 10));
    int32_t needle = (48 + cdiv(JSC_N(((int64_t)(BONUS.power) * 224), 3554), 100));
    con_rect(jc, (needle - 1), 208, 3, 16, 3);
    footer((BONUS.done ? "A NEXT CASE   B SKIP   START PAUSE" : "A HOLD / RELEASE   B SKIP   START PAUSE"));
    if (S.paused) {
        con_rect(jc, 42, 91, 236, 56, 1);
        con_frame(jc, 42, 91, 236, 56, 10);
        con_text_c(jc, "PAUSED", 160, 101, 3, 2);
        con_text_c(jc, "CHARGE RESETS ON RESUME", 160, 128, 4, 1);
    }
}

/* drawSecret, games/final-demand/game.js:3677 */
static void drawSecret(void)
{
    if (S.dossier >= 0) {
        drawDossier(fighterById("redacted"), S.dossier, 0);
        return;
    }
    drawStage("archive", 80, 0);
    const struct tk_items *bank = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, "redacted", jc->tick));
    int32_t complete = (S.secretOutcome > 0);
    int32_t won = (S.secretOutcome == 1);
    int32_t frame = (complete ? ((S.t < 18) ? 56 : 57) : FINAL_DEMAND_ASSETS.anims[0].frames[((S.t >> 3) % 8)]);
    const struct tk_spr *spr = (&bank->frames[frame]);
    con_blit(jc, (const con_sprite_t *)(spr), 76, 215, 0, tk_K_REMAP.items[1]);
    con_shade(jc, (const con_sprite_t *)(spr), 76, 215, 0, (const uint8_t *const *)(LIGHT_R));
    con_rect(jc, 0, 0, 320, 48, 1);
    con_text_c(jc, (complete ? (won ? "TESTIMONY RECEIVED" : "WITNESS REVEALED") : "AN UNLISTED WITNESS"), 160, 10, 10, 2);
    con_text_c(jc, (complete ? "THE MAIN CASE CONTINUES" : "THREE CLEAN AUDITS. NO APPEAL SPENT."), 160, 35, 4, 1);
    con_rect(jc, 139, 59, 173, 146, 1);
    con_hline(jc, 147, 67, 157, 10);
    con_text(jc, (complete ? "NAME WITHHELD BY REQUEST" : "OPTIONAL CASE"), 147, 78, 11, 1);
    if (complete) {
        paragraph((won ? "MY NAME IS MINE. THE TESTIMONY IS YOURS." : "YOU CANNOT ERASE A WITNESS TWICE."), 147, 96, 25, 3, 11);
        paragraph((((S.secretPreview || S.secretCheated) || S.god) ? "ASSISTED MATCH. FILE NOT RECORDED." : "REDACTED AND THE ARCHIVE ARE NOW AVAILABLE IN VERSUS AND PRACTICE."), 147, 141, 25, 4, 11);
    } else {
        paragraph("THE CORE ERASED A WITNESS. A CARBON COPY SURVIVED.", 147, 96, 25, 3, 11);
        paragraph("WIN OR LOSE, YOUR LADDER AND APPEALS ARE PRESERVED.", 147, 141, 25, 4, 11);
        con_text(jc, "C READ THE FILE", 147, 187, 11, 1);
    }
    footer((complete ? "A / START / B CONTINUE THE LADDER" : "A / START ACCEPT   B PASS   C FILE"));
}

/* drawMargin, games/final-demand/game.js:3392 */
static void drawMargin(void)
{
    drawStage("temple", 80, 0);
    con_rect(jc, 0, 0, 320, 64, 1);
    con_hline(jc, 10, 63, 300, 10);
    con_text_c(jc, "MARGOT QUILL", 160, 14, 10, 2);
    con_text_c(jc, "KEEPER OF THE MARGINS", 160, 43, 11, 1);
    con_rect(jc, 126, 72, 185, 135, 1);
    int32_t y = paragraph("THE CORE ORDERED HER TO ERASE IRREGULAR NAMES. SHE FILED THEM IN THE MARGINS INSTEAD.", 137, 81, 27, 3, 11);
    paragraph("EVERY IMPOSSIBLE DEDUCTION EARNS A SECOND COPY. SHE HAS NEVER LOST A FILE.", 137, (y + 13), 27, 4, 11);
    con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.effects.clerk[((S.t < 30) ? 0 : ((S.t < 60) ? 1 : 2))])), 64, 183, 0, NULL);
    con_text_c(jc, "DULY NOTED.", 64, 196, 10, 1);
    footer("A / B / C / START RETURN");
}

/* drawGallery, games/final-demand/game.js:3365 */
static void drawGallery(void)
{
    con_clear(jc, 1);
    con_hline(jc, 10, 7, 300, 10);
    con_text(jc, "RESTORED FILES", 12, 16, 10, 2);
    con_text(jc, "THE LAST RETURN / ENDINGS", 12, 37, 4, 1);
    int32_t count = 0;
    for (int32_t i = 0; i < 6; i++) {
        const struct tk_fighters *f = (&FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[i]]);
        int32_t open = galleryCleared(i);
        int32_t x = JSC_N((12 + ((int64_t)((i % 3)) * 102)), 3371);
        int32_t y = JSC_N((57 + ((int64_t)(cdiv(i, 3)) * 66)), 3371);
        if (open) {
            count++;
        }
        con_rect(jc, x, y, 92, 58, 5);
        if (open) {
            con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.portraitHeads[f->index])), (x + 26), (y + 3), 0, NULL);
        } else {
            con_rect(jc, (x + 32), (y + 4), 28, 29, 1);
            con_frame(jc, (x + 32), (y + 4), 28, 29, 4);
            con_hline(jc, (x + 38), (y + 11), 16, 4);
            con_hline(jc, (x + 38), (y + 15), 16, 4);
            con_frame(jc, (x + 42), (y + 23), 8, 6, 10);
            con_frame(jc, (x + 44), (y + 20), 4, 5, 10);
        }
        if (i == GALLERY.pick) {
            con_frame(jc, (x - 2), (y - 2), 96, 62, 10);
            con_hline(jc, (x + 2), (y - 2), 88, 3);
        }
        if (open) {
            con_pixel(jc, (x + 79), (y + 6), 11);
            con_pixel(jc, (x + 80), (y + 7), 11);
            for (int32_t k = 0; k < 5; k++) {
                con_pixel(jc, ((x + 81) + k), ((y + 8) - k), 11);
            }
        }
        con_text_c(jc, f->short_, (x + 46), (y + 38), (open ? 3 : 4), 1);
        for (int32_t k = 0; k < 8; k++) {
            con_rect(jc, JSC_I32(((x + 15) + ((int64_t)k * 8))), (y + 49), 5, 3, ((k < SAVE.best[f->index]) ? (open ? 11 : 10) : 1));
        }
    }
    con_text_r(jc, jsc_fmt("%d / 6", (int)count), 308, 37, 11, 1);
    const struct tk_fighters *f = (&FINAL_DEMAND_ASSETS.fighters[tk_K_PLAYABLE.items[GALLERY.pick]]);
    int32_t open = galleryCleared(GALLERY.pick);
    con_hline(jc, 12, 188, 296, 5);
    con_text_c(jc, (open ? ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), f->id))->endingTitle : jsc_fmt("%s / FILE SEALED", f->short_)), 160, 195, (open ? 11 : 10), 1);
    con_text_c(jc, (open ? "THE NAMES YOU BROUGHT BACK." : "CLEAR THE EIGHT-CASE ARCADE LADDER."), 160, 207, 4, 1);
    footer("D-PAD CHOOSE  A READ  B/START TITLE");
}

/* drawVS, games/final-demand/game.js:3594 */
static void drawVS(void)
{
    drawStage(jsc_sval(&S.stage), 80, 0);
    con_text_c(jc, "VS", 161, 77, 1, 3);
    con_text_c(jc, "VS", 160, 76, 13, 3);
    drawIntroduction(jsc_sval(&S.p1), 0, 80, 1);
    drawIntroduction(jsc_sval(&S.p2), 1, 240, (-1));
    con_rect(jc, 0, 0, 320, 51, 1);
    if (S.kind == 0) {
        const char *title = (S.secretBattle ? "THE UNLISTED CASE" : FINAL_DEMAND_ASSETS.ladder.rungs[S.rung].name);
        con_text_c(jc, title, 160, 8, 10, ((jsc_strlen(title) > 23) ? 1 : 2));
    } else {
        con_text_c(jc, ((S.kind == 2) ? "TRAINING SESSION" : "VERSUS"), 160, 8, 10, 2);
    }
    con_text(jc, fighterById(jsc_sval(&S.p1))->name, 10, 35, 3, 1);
    con_text_r(jc, fighterById(jsc_sval(&S.p2))->name, 310, 35, 3, 1);
    if (S.kind == 0) {
        const char *const *pair = (jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)) ? FINAL_DEMAND_ASSETS.story.mirror : ((const char *const *)jsc_dict_ptr(FINAL_DEMAND_ASSETS.story.rivals_keys, FINAL_DEMAND_ASSETS.story.rivals_len, (const void *const *)FINAL_DEMAND_ASSETS.story.rivals, jsc_fmt("%s:%s", jsc_sval(&S.p1), jsc_sval(&S.p2)))));
        int32_t side = ((S.t < 180) ? 0 : 1);
        const struct tk_story_fighters *said = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), (side ? jsc_sval(&S.p2) : jsc_sval(&S.p1))));
        const char *text = ((pair != NULL) ? pair[side] : (side ? said->reply : said->challenge));
        con_rect(jc, 6, 165, 308, 49, 1);
        con_hline(jc, 6, 165, 308, (side ? 13 : 11));
        con_text(jc, fighterById((side ? jsc_sval(&S.p2) : jsc_sval(&S.p1)))->short_, 14, 173, (side ? 10 : 11), 1);
        paragraph(text, 14, 186, 48, 3, 11);
    }
    footer(jsc_fmt("A FIGHT / %s", stageById(jsc_sval(&S.stage))->name));
}

/* drawFight, games/final-demand/game.js:3144 */
static void drawFight(void)
{
    prepareView();
    int32_t sh = ((FT.shake > 0) ? ((FT.shake & 2) ? 2 : (-2)) : 0);
    int32_t camX = FT.camX;
    VIEW.active = 1;
    if ((VIEW.scale < 256) || VIEW.rise) {
        drawWideStage(jsc_sval(&S.stage), camX, sh);
    } else {
        drawStage(jsc_sval(&S.stage), camX, sh);
    }
    VIEW.active = 0;
    drawRoundCall();
    if (FT.phase != 5) {
        drawBanner();
    }
    if (((FT.phase == 5) && (FT.finFx >= 6)) && (FT.finFx < 8)) {
        drawArenaFinale(camX, 0);
    }
    drawClerk();
    VIEW.active = 1;
    drawShadow(P[0], camX, sh);
    drawShadow(P[1], camX, sh);
    int32_t first = ((P[0]->s == 13) ? 1 : ((P[1]->s == 13) ? 0 : (((P[0]->s == 6) || (P[0]->s == 14)) ? 1 : 0)));
    drawFighter(P[first], camX, sh);
    drawFighter(P[(1 - first)], camX, sh);
    drawBossCharge(P[0], camX, sh);
    drawBossCharge(P[1], camX, sh);
    for (int32_t i = 0; i < SHOTS_len; i++) {
        drawShot((&SHOTS[i]), camX, sh);
    }
    for (int32_t i = 0; i < FXL_len; i++) {
        drawFx((&FXL[i]), camX, sh);
    }
    VIEW.active = 0;
    if (FT.phase == 5) {
        if (FT.finFx >= 8) {
            drawSettlement(camX);
        } else if (FT.finFx >= 6) {
            drawArenaFinale(camX, 1);
        } else {
            drawFinale(camX);
        }
    }
    if (FT.phase == 5) {
        drawFinaleTitles();
    } else {
        drawHud();
    }
    if (FT.phase == 0) {
        if ((P[0]->wins == 1) && (P[1]->wins == 1)) {
            footer("NEXT ROUND DECIDES THE MATCH");
        } else if ((P[0]->wins == 1) || (P[1]->wins == 1)) {
            footer(jsc_fmt("%s ON MATCH POINT", P[((P[0]->wins == 1) ? 0 : 1)]->d->short_));
        } else {
            footer("BEST OF THREE / FIRST TO TWO");
        }
    }
    if (((((FT.phase == 4) && (FT.winner == 0)) && !((P[0]->pad->ai != NULL))) && P[0]->d->playable) && !(((S.kind == 2) && TRAIN.drill))) {
        footer((((stageById(jsc_sval(&S.stage))->finisher != NULL) && ((cdiv(FT.pt, 75) % 2) == 0)) ? "ARENA DEMAND: DOWN DOWN B / CLOSE" : "SETTLEMENT: BACK DOWN FWD A / CLOSE"));
    }
    if ((S.kind == 2) && (FT.phase != 5)) {
        drawTrainingHud(camX);
    }
    if ((FT.phase == 3) && (FT.winner >= 0)) {
        const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&P[FT.winner]->id)));
        if (jsc_truthy_s(lore->victory)) {
            footer(((FT.finFx >= 8) ? P[FT.winner]->d->settlement->victory : lore->victory));
        }
    }
    if (S.kind == 3) {
        int32_t y = ((((FT.phase == 0) || (FT.phase == 3)) || (FT.phase == 5)) ? 218 : 229);
        con_rect(jc, 0, y, 320, (240 - y), 1);
        con_text_c(jc, "CPU DEMO / A OR START TO PLAY", 160, ((y == 218) ? 227 : 231), 10, 1);
    }
    if (S.over) {
        drawOverlay(camX);
    }
    if (S.paused) {
        if ((S.kind == 2) && (S.dossier == 2)) {
            drawTrainingMenu();
        } else {
            drawDossier(P[(S.pauseRival ? 1 : 0)]->d, ((S.dossier < 0) ? 1 : S.dossier), 1);
        }
    }
}

/* drawLadder, games/final-demand/game.js:3648 */
static void drawLadder(void)
{
    if (S.dossier >= 0) {
        drawDossier(fighterById(rungOpponent()), S.dossier, 0);
        return;
    }
    con_clear(jc, 1);
    con_text_c(jc, "THE LADDER", 160, 10, 10, 2);
    con_text(jc, tk_K_ARCADE_NAMES.items[SAVE.arcade], 10, 14, 4, 1);
    con_text_r(jc, jsc_fmt("CPU %s", tk_K_DIFFICULTY.items[arcadeLevel()]), 310, 27, 4, 1);
    for (int32_t i = 0; i < 8; i++) {
        int32_t idx = (7 - i);
        const struct tk_ladder_rungs *r = (&FINAL_DEMAND_ASSETS.ladder.rungs[idx]);
        int32_t y = JSC_N((34 + ((int64_t)i * 22)), 3656);
        int32_t done = (idx < S.rung);
        int32_t selected = (idx == S.rung);
        int32_t c = (done ? 11 : (selected ? 10 : 4));
        if (selected) {
            con_rect(jc, 8, y, 198, 20, 5);
            con_rect(jc, 8, y, 3, 20, 10);
        } else {
            con_frame(jc, 8, y, 198, 20, 5);
        }
        con_text(jc, jsc_fmt("%d", (int)((idx + 1))), 16, (y + 7), c, 1);
        con_text(jc, r->name, 31, (y + 7), c, 1);
        if (done) {
            con_hline(jc, 188, (y + 10), 8, 11);
            con_vline(jc, 195, (y + 6), 5, 11);
        }
    }
    const struct tk_fighters *f = fighterById(rungOpponent());
    con_vline(jc, 215, 34, 174, 5);
    con_text_c(jc, (f->boss ? ((S.rung == 7) ? "FINAL BOSS" : "SUB-BOSS") : "NEXT RIVAL"), 266, 41, 11, 1);
    con_frame(jc, 244, 58, 44, 52, 10);
    con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.portraits[f->index])), 246, 60, 0, NULL);
    con_text_c(jc, f->short_, 266, 121, 3, 1);
    con_text_c(jc, jsc_fmt("RUNG %d / 8", (int)((S.rung + 1))), 266, 142, 4, 1);
    con_text_c(jc, jsc_fmt("APPEALS %d", (int)(S.appeals)), 266, 160, 4, 1);
    con_text_c(jc, jsc_fmt("WINS %d", (int)(S.rung)), 266, 178, 11, 1);
    con_text_c(jc, "C RIVAL FILE", 266, 192, 11, 1);
    con_text_c(jc, "A/START FIGHT", 266, 205, 10, 1);
    footer(((((S.cleanAudits && !(S.appealed)) && !(S.secretOffered)) && !(S.secretCheated)) ? jsc_fmt("CLEAN AUDITS %d/3 / NO APPEAL SPENT", (int)(S.cleanAudits)) : "READ THE CASE. FIGHT WHEN READY."));
}

/* drawContinue, games/final-demand/game.js:3728 */
static void drawContinue(void)
{
    drawRunEnd(0);
}

/* drawEnding, games/final-demand/game.js:3729 */
static void drawEnding(void)
{
    const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)));
    drawCampaign(jsc_fmt("ACCOUNT SETTLED / %s", fighterById(jsc_sval(&S.p1))->short_), lore->endingTitle, lore->ending[S.storyPage], lore->ending_len, (GALLERY.replay ? (S.storyPage ? "LEFT PREVIOUS  A/B/START FILES" : "A/RIGHT NEXT  B/START FILES") : (S.storyPage ? "A CLOSE THE FILE   START TITLE" : "A NEXT   START TITLE")));
}

/* drawOver, games/final-demand/game.js:3734 */
static void drawOver(void)
{
    drawRunEnd(1);
}

/* drawStory, games/final-demand/game.js:3642 */
static void drawStory(void)
{
    int32_t opening = (S.storyPage >= 2);
    const char *title = (opening ? fighterById(jsc_sval(&S.p1))->name : FINAL_DEMAND_ASSETS.story.prologue[S.storyPage].title);
    const char *text = (opening ? ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)))->opening : FINAL_DEMAND_ASSETS.story.prologue[S.storyPage].text);
    drawCampaign("THE LAST RETURN", title, text, 3, "A NEXT   START SKIP");
}

/* availableRivals, games/final-demand/game.js:2021 */
static const int32_t *availableRivals(void)
{
    if ((SAVE.secret & 1) || S.devReveal) {
        availableRivals__retlen = 9;
        return tk_K_ALL_FIGHTERS.items;
    }
    availableRivals__retlen = 8;
    return tk_K_PUBLIC_RIVALS.items;
}

/* litTable, games/final-demand/game.js:332 */
static void litTable(uint8_t *out_2, int32_t r, int32_t g_2, int32_t b, int32_t a)
{
    for (int32_t i = 0; i < 256; i++) {
        int32_t k = JSC_N(((int64_t)i * 3), 334);
        int32_t tr = (JSC_I32((((int64_t)(PAL[k]) * (256 - a)) + ((int64_t)r * a))) >> 8);
        int32_t tg = (JSC_I32((((int64_t)(PAL[(k + 1)]) * (256 - a)) + ((int64_t)g_2 * a))) >> 8);
        int32_t tb = (JSC_I32((((int64_t)(PAL[(k + 2)]) * (256 - a)) + ((int64_t)b * a))) >> 8);
        int32_t best = i;
        int32_t bd = 1073741824;
        for (int32_t j = 1; j < 256; j++) {
            int32_t q = JSC_N(((int64_t)j * 3), 338);
            int32_t dr = (PAL[q] - tr);
            int32_t dg = (PAL[(q + 1)] - tg);
            int32_t db = (PAL[(q + 2)] - tb);
            int32_t d = JSC_N(((((int64_t)(((int64_t)2 * dr)) * dr) + ((int64_t)(((int64_t)4 * dg)) * dg)) + ((int64_t)(((int64_t)3 * db)) * db)), 339);
            if (d < bd) {
                bd = d;
                best = j;
            }
        }
        out_2[i] = (uint8_t)(best);
    }
}

/* queueSound, games/final-demand/game.js:558 */
static void queueSound(const int32_t *const *rows, int32_t rows__len)
{
    int32_t at = ((int32_t)jc->tick);
    for (int32_t i = 0; i < rows__len; i++) {
        const int32_t *r = rows[i];
        at += r[0];
        if (soundUntil[r[1]] < (at + r[3])) {
            soundUntil[r[1]] = (at + r[3]);
        }
    }
    jsc_seq(rows, rows__len);
}

/* campaignScene, games/final-demand/game.js:378 */
static const struct tk_items *campaignScene(void)
{
    const char *id = ((S.mode == 7) ? ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)))->endingScenes[S.storyPage] : ((S.storyPage < 2) ? FINAL_DEMAND_ASSETS.story.prologue[S.storyPage].scene : ""));
    return (jsc_truthy_s(id) ? ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("scene:%s", id), jc->tick)) : NULL);
}

/* newPad, games/final-demand/game.js:593 */
static struct tkg_newPad_ret *newPad(int32_t human, int32_t level_3)
{
    const struct tk_ladder_ai *lv = (&FINAL_DEMAND_ASSETS.ladder.ai[((level_3 < 0) ? 0 : ((level_3 > 7) ? 7 : level_3))]);
    static struct tkg_newPad_ret *jsc_lit595_35;
    static int32_t jsc_lit595_35_i;
    if (!jsc_lit595_35) jsc_lit595_35 = (struct tkg_newPad_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_newPad_ret));
    struct tkg_newPad_ret *jsc_lit595_35_p = &jsc_lit595_35[jsc_lit595_35_i];
    jsc_lit595_35_i = (jsc_lit595_35_i + 1) % 16;
    *jsc_lit595_35_p = (struct tkg_newPad_ret){ .level = level_3, .lv = lv, .fx = 0, .fy = 0, .c = 0, .buf = { 0, 0, 0 }, .buf_len = 3, .plan_len = 0, .pi = 0, .pt = 0, .think = 20, .idle = (level_3 < 0), .spT = 0 };
    static struct tkg_newPad_ret *jsc_ret595;
    static int32_t jsc_ret595_i;
    if (!jsc_ret595) jsc_ret595 = (struct tkg_newPad_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_newPad_ret));
    struct tkg_newPad_ret *jsc_ret595_p = &jsc_ret595[jsc_ret595_i];
    jsc_ret595_i = (jsc_ret595_i + 1) % 16;
    *jsc_ret595_p = (struct tkg_newPad_ret){ .human = human, .ai = jsc_lit595_35_p, .holdDir = (-1), .holdBlock = (-1), .scripted = 0, .press = (-1), .startInput = 0 };
    return jsc_ret595_p;
}

/* clearTiming, games/final-demand/game.js:1590 */
static void clearTiming(void)
{
    for (int32_t jsc_k219 = 0; jsc_k219 < TRAIN.time0_len; jsc_k219++) TRAIN.time0[jsc_k219] = (uint8_t)(0);
    for (int32_t jsc_k220 = 0; jsc_k220 < TRAIN.time1_len; jsc_k220++) TRAIN.time1[jsc_k220] = (uint8_t)(0);
    TRAIN.timeHead = 0;
    TRAIN.timeCount = 0;
    TRAIN.contactMask = 0;
}

/* placeFighters, games/final-demand/game.js:1686 */
static void placeFighters(void)
{
    P[0]->x = 43520;
    P[1]->x = 79360;
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        f->y = 0;
        f->vx = 0;
        f->vy = 0;
        f->hp = f->maxHp;
        f->shownHp = f->maxHp;
        f->healthSeen = f->maxHp;
        f->healthHold = 0;
        f->combo = 0;
        f->juggle = 0;
        f->stun = 0;
        f->invul = 0;
        f->flash = 0;
        f->freeze = 0;
        f->vanish = 0;
        f->counter = 0;
        f->armor = 0;
        f->perfect = 1;
        f->koFall = 0;
        f->partner = NULL;
        f->throwKind = 0;
        f->throwBreak = 0;
        f->breakAt = 0;
        f->impact = jsc_str("");
        f->impactT = 0;
        f->comboDamage = 0;
        f->comboShow = 0;
        f->comboT = 0;
        f->face = (i ? (-1) : 1);
        f->mv = NULL;
        f->seq = 0;
        f->special = NULL;
        f->crouching = 0;
        toState(f, 0);
        setAnim(f, "idle", 0);
        if (f->pad->ai != NULL) {
            struct tkg_newPad_ret *ai = f->pad->ai;
            ai->plan_len = 0;
            for (int32_t jsc_k221 = 0; jsc_k221 < ai->buf_len; jsc_k221++) ai->buf[jsc_k221] = 0;
            ai->fx = 0;
            ai->fy = 0;
            ai->c = 0;
            ai->pi = 0;
            ai->pt = 0;
            ai->think = 30;
            ai->spT = 0;
        }
    }
    SHOTS_len = 0;
    FXL_len = 0;
    FT.camX = 80;
}

/* banner, games/final-demand/game.js:839 */
static void banner(const char *a_2, const char *b_2, int32_t t)
{
    FT.banner = jsc_str(a_2);
    FT.banner2 = jsc_str(jsc_or_s(b_2, ""));
    FT.bannerT = t;
}

/* decidingMusic, games/final-demand/game.js:1724 */
static const char *decidingMusic(void)
{
    const struct tk_stages *stage = stageById(jsc_sval(&S.stage));
    return ((((((S.kind != 2) && (P[0]->wins == 1)) && (P[1]->wins == 1)) && (stage != NULL)) && jsc_truthy_s(((const char *)jsc_dict_ptr(FINAL_DEMAND_ASSETS.music_keys, FINAL_DEMAND_ASSETS.music_len, (const void *const *)FINAL_DEMAND_ASSETS.music, stage->finalMusic)))) ? stage->finalMusic : NULL);
}

/* status, games/final-demand/game.js:1739 */
static void status(void)
{
    if (S.mode == 4) {
    }
}

/* practiceFinisher, games/final-demand/game.js:1537 */
static const struct tk_fighters_finisher *practiceFinisher(void)
{
    return ((TRAIN.drill == 3) ? P[0]->d->settlement : ((TRAIN.drill == 2) ? stageById(jsc_sval(&S.stage))->finisher : P[0]->d->finisher));
}

/* toState, games/final-demand/game.js:662 */
static void toState(struct tkg_newFighter_ret *f, int32_t s)
{
    if ((f->s == 14) && (s != 14)) {
        releaseThrow(f);
    }
    f->s = s;
    f->st = 0;
}

/* setAnim, games/final-demand/game.js:644 */
static void setAnim(struct tkg_newFighter_ret *f_2, const char *name_2, int32_t rev)
{
    const struct tk_anims *an = ((const struct tk_anims *)jsc_dict_get(FINAL_DEMAND_ASSETS.anims_keys, FINAL_DEMAND_ASSETS.anims_len, FINAL_DEMAND_ASSETS.anims, sizeof(struct tk_anims), name_2));
    if ((f_2->an == an) && (f_2->rev == !(!rev))) {
        return;
    }
    f_2->an = an;
    f_2->rev = !(!rev);
    f_2->ai = 0;
    f_2->at = 0;
    f_2->frame = an->frames[(f_2->rev ? (an->frames_len - 1) : 0)];
}

/* saveWrite, games/final-demand/game.js:2308 */
static void saveWrite(void)
{
    static uint8_t b[256];
    memset(b, 0, sizeof b);
    b[0] = (uint8_t)(75);
    b[1] = (uint8_t)(1);
    for (int32_t i = 0; i < 8; i++) {
        b[(2 + i)] = (uint8_t)(SAVE.best[i]);
    }
    b[10] = (uint8_t)((SAVE.fin & 255));
    b[11] = (uint8_t)((SAVE.secret & 3));
    b[12] = (uint8_t)((SAVE.settlements & 63));
    b[13] = (uint8_t)((SAVE.clerk & 1));
    b[14] = (uint8_t)(SAVE.arcade);
    jsc_save_write(jc, b);
}

/* resetSecretRun, games/final-demand/game.js:2024 */
static void resetSecretRun(void)
{
    S.cleanAudits = 0;
    S.appealed = 0;
    S.secretOffered = 0;
    S.secretBattle = 0;
    S.secretOutcome = 0;
    S.secretCheated = 0;
    S.secretPreview = 0;
}

/* leaveBonus, games/final-demand/game.js:2151 */
static void leaveBonus(void)
{
    snd_music_resume();
    if ((((((S.cleanAudits >= 3) && !(S.appealed)) && !(S.secretOffered)) && !(S.secretCheated)) && !(S.god)) && (jsc_index_i32(FINAL_DEMAND_ASSETS.ladder.bonus.after, 2, S.rung) >= 0)) {
        S.secretOffered = 1;
        go(13);
    } else {
        go(5);
    }
}

/* bonusImpactY, games/final-demand/game.js:2172 */
static int32_t bonusImpactY(const struct tk_spr *frame)
{
    int32_t top = frame->h;
    int32_t bottom = 0;
    for (int32_t y = 0; y < frame->h; y++) {
        for (int32_t x = (frame->w - 8); x < frame->w; x++) {
            if (frame->data[JSC_N((((int64_t)y * frame->w) + x), 2175)]) {
                if (y < top) {
                    top = y;
                }
                if (y > bottom) {
                    bottom = y;
                }
            }
        }
    }
    return ((201 - frame->ay) + ((top + bottom) >> 1));
}

/* finishBonus, games/final-demand/game.js:2144 */
static void finishBonus(int32_t won)
{
    if (BONUS.done) {
        return;
    }
    BONUS.done = (won ? 1 : 2);
    BONUS.resultT = 0;
    BONUS.charging = 0;
    if (won) {
        if (S.appeals < 5) {
            S.appeals++;
        }
        play("appeal");
    } else {
        play("caseLost");
    }
}

/* appealInputReady, games/final-demand/game.js:2130 */
static int32_t appealInputReady(void)
{
    int32_t released = ((!(((jc->held & BTN_BIT(BTN_A)) != 0)) && !(((jc->held & BTN_BIT(BTN_B)) != 0))) && !(((jc->held & BTN_BIT(BTN_START)) != 0)));
    if (S.t <= 24) {
        S.flowReady = released;
    } else if (released) {
        S.flowReady = 1;
    }
    if ((S.t <= 24) || !(S.flowReady)) {
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_START);
        return 0;
    }
    return 1;
}

/* galleryReady, games/final-demand/game.js:2235 */
static int32_t galleryReady(void)
{
    int32_t released = ((((((!(((jc->held & BTN_BIT(BTN_A)) != 0)) && !(((jc->held & BTN_BIT(BTN_B)) != 0))) && !(((jc->held & BTN_BIT(BTN_START)) != 0))) && !(((jc->held & BTN_BIT(BTN_LEFT)) != 0))) && !(((jc->held & BTN_BIT(BTN_RIGHT)) != 0))) && !(((jc->held & BTN_BIT(BTN_UP)) != 0))) && !(((jc->held & BTN_BIT(BTN_DOWN)) != 0)));
    if (S.t <= 24) {
        S.flowReady = released;
    } else if (released) {
        S.flowReady = 1;
    }
    if ((S.t <= 24) || !(S.flowReady)) {
        con_take(jc, BTN_A);
        con_take(jc, BTN_B);
        con_take(jc, BTN_START);
        con_take(jc, BTN_LEFT);
        con_take(jc, BTN_RIGHT);
        con_take(jc, BTN_UP);
        con_take(jc, BTN_DOWN);
        return 0;
    }
    return 1;
}

/* galleryCleared, games/final-demand/game.js:2234 */
static int32_t galleryCleared(int32_t index_)
{
    return (SAVE.best[tk_K_PLAYABLE.items[index_]] >= 8);
}

/* arcadeLevel, games/final-demand/game.js:2103 */
static int32_t arcadeLevel(void)
{
    int32_t level = (S.secretBattle ? 5 : FINAL_DEMAND_ASSETS.ladder.rungs[S.rung].level);
    if (SAVE.arcade == 1) {
        return (level >> 1);
    }
    if (SAVE.arcade == 2) {
        return (((level + 2) > 7) ? 7 : (level + 2));
    }
    return level;
}

/* padStart, games/final-demand/game.js:629 */
static int32_t padStart(struct tkg_newPad_ret *pad_2)
{
    return ((pad_2->human || pad_2->startInput) ? con_take(jc, BTN_START) : 0);
}

/* updateTrainingMenu, games/final-demand/game.js:1660 */
static void updateTrainingMenu(void)
{
    if (con_take(jc, BTN_UP)) {
        TRAIN.row = ((TRAIN.row + 5) % 6);
        play("tick");
    }
    if (con_take(jc, BTN_DOWN)) {
        TRAIN.row = ((TRAIN.row + 1) % 6);
        play("tick");
    }
    int32_t left = con_take(jc, BTN_LEFT);
    int32_t right = con_take(jc, BTN_RIGHT);
    int32_t accept = con_take(jc, BTN_A);
    if ((!left && !right) && !accept) {
        return;
    }
    int32_t dir = (left ? (-1) : 1);
    if (TRAIN.row == 0) {
        TRAIN.pattern = (-1);
        TRAIN.dummy = (((TRAIN.dummy + dir) + 6) % 6);
    } else if (TRAIN.row == 1) {
        const int32_t *jsc_t222 = availableRivals();
        int32_t jsc_t222__len = availableRivals__retlen;
        const int32_t *roster = jsc_t222;
        int32_t roster__len = jsc_t222__len;
        int32_t current = jsc_index_i32(roster, roster__len, P[1]->d->index);
        int32_t i = (((current + dir) + roster__len) % roster__len);
        S.p2 = jsc_str(FINAL_DEMAND_ASSETS.fighters[roster[i]].id);
        S.stage = jsc_str(FINAL_DEMAND_ASSETS.fighters[roster[i]].stage);
        S.cur[1] = i;
        S.setupOpponent = i;
        loadFighterBand(1, jsc_sval(&S.p2), jsc_streq(jsc_sval(&S.p1), jsc_sval(&S.p2)));
        loadStage(jsc_sval(&S.stage));
        lightStage(jsc_sval(&S.stage));
        music(stageById(jsc_sval(&S.stage))->music);
        snd_music_pause();
        TRAIN.best = 0;
        TRAIN.hits = 0;
    } else if (TRAIN.row == 2) {
        TRAIN.guide = (-1);
        TRAIN.pattern = (-1);
        const int32_t *choices = (P[0]->d->playable ? ((stageById(jsc_sval(&S.stage))->finisher != NULL) ? ((const int32_t[6]){ 0, 1, 2, 3, 4, 5 }) : ((const int32_t[5]){ 0, 1, 3, 4, 5 })) : ((const int32_t[1]){ 0 }));
        int32_t choices__len = (P[0]->d->playable ? ((stageById(jsc_sval(&S.stage))->finisher != NULL) ? 6 : 5) : 1);
        int32_t current = ((TRIAL.index >= 0) ? (TRIAL.index + 4) : TRAIN.drill);
        int32_t next = choices[(((jsc_index_i32(choices, choices__len, current) + dir) + choices__len) % choices__len)];
        TRIAL.index = ((next >= 4) ? (next - 4) : (-1));
        TRIAL.face = 1;
        resetTrial(1);
        TRAIN.drill = ((next >= 4) ? 0 : next);
        if (TRIAL.index >= 0) {
            TRAIN.dummy = 0;
        }
    } else if (TRAIN.row == 3) {
        TRAIN.display = (((TRAIN.display + dir) + 5) % 5);
        clearTiming();
        play("tick");
        return;
    } else if (TRAIN.row == 4) {
        TRIAL.index = (-1);
        resetTrial(1);
        TRAIN.pattern = tk_K_PATTERN_ORDER.items[(((jsc_index_i32(tk_K_PATTERN_ORDER.items, 13, TRAIN.pattern) + dir) + 13) % 13)];
        TRAIN.drill = 0;
        TRAIN.guide = (-1);
    } else if (!accept) {
        return;
    }
    resetPractice();
    play("confirm");
}

/* updateMoveGuide, games/final-demand/game.js:1644 */
static void updateMoveGuide(void)
{
    int32_t n = P[0]->d->specials_len;
    if (con_take(jc, BTN_UP)) {
        TRAIN.pick = (((TRAIN.pick + n) - 1) % n);
        play("tick");
    }
    if (con_take(jc, BTN_DOWN)) {
        TRAIN.pick = ((TRAIN.pick + 1) % n);
        play("tick");
    }
    if (con_take(jc, BTN_B)) {
        TRAIN.guide = (-1);
        TRAIN.guideCount = 0;
        TRAIN.guideT = 0;
        play("tick");
    }
    if (con_take(jc, BTN_A)) {
        TRIAL.index = (-1);
        resetTrial(1);
        TRAIN.guide = TRAIN.pick;
        TRAIN.drill = 0;
        TRAIN.pattern = (-1);
        resetPractice();
        S.paused = 0;
        S.dossier = (-1);
        snd_music_resume();
        status();
        play("confirm");
    }
}

/* trainingInput, games/final-demand/game.js:1576 */
static void trainingInput(void)
{
    int32_t mask = padDir(P[0]->pad, P[0]->face);
    static const char *const keys[4] = { "a", "b", "c", "d" };
    for (int32_t i = 0; i < 4; i++) {
        if (((jc->held & BTN_BIT(jsc_btn(keys[i]))) != 0) || con_peek(jc, jsc_btn(keys[i]))) {
            mask |= JSC_SHL(1, (i + 4));
        }
    }
    if (mask == TRAIN.last) {
        return;
    }
    TRAIN.last = mask;
    TRAIN.inputs[TRAIN.head] = (uint16_t)(mask);
    TRAIN.head = ((TRAIN.head + 1) & 7);
    if (TRAIN.count < 8) {
        TRAIN.count++;
    }
}

/* aiTick, games/final-demand/game.js:1234 */
static void aiTick(struct tkg_newFighter_ret *f_3, struct tkg_newFighter_ret *o)
{
    aiTick__ai = f_3->pad->ai;
    if (!((aiTick__ai != NULL))) {
        return;
    }
    if (FT.hitstop > 0) {
        return;
    }
    if (f_3->hp <= 0) {
        aiTick__ai->plan_len = 0;
        for (int32_t jsc_k223 = 0; jsc_k223 < aiTick__ai->buf_len; jsc_k223++) aiTick__ai->buf[jsc_k223] = 0;
        aiTick__ai->fx = 0;
        aiTick__ai->fy = 0;
        aiTick__ai->c = 0;
        aiTick__ai->pi = 0;
        aiTick__ai->pt = 0;
        return;
    }
    if (((S.kind == 2) && (f_3->slot == 1)) && (TRAIN.pattern >= 0)) {
        patternAI(f_3, o);
        return;
    }
    for (int32_t b = 0; b < 3; b++) {
        if (aiTick__ai->buf[b] > 0) {
            aiTick__ai->buf[b]--;
        }
    }
    if (((S.kind == 2) && (f_3->slot == 1)) && (TRAIN.drill || (TRAIN.dummy != 5))) {
        aiTick__ai->fx = 0;
        aiTick__ai->fy = 0;
        aiTick__ai->c = 0;
        if (TRAIN.drill) {
            return;
        }
        aiTick__ai->fy = (((TRAIN.dummy == 1) || (TRAIN.dummy == 3)) ? (-1) : 0);
        aiTick__ai->c = (((TRAIN.dummy == 2) || (TRAIN.dummy == 3)) ? ((TRAIN.dummy == 2) || (TRAIN.dummy == 3)) : ((TRAIN.dummy == 4) ? TRAIN.guarded : (TRAIN.dummy == 4)));
        if ((TRAIN.dummy == 4) && aiTick__ai->c) {
            aiTick__ai->fy = (((o->mv != NULL) && (o->mv->zone == 2)) ? (-1) : 0);
        }
        return;
    }
    if (aiTick__ai->idle) {
        aiTick__ai->fx = 0;
        aiTick__ai->fy = 0;
        aiTick__ai->c = 0;
        return;
    }
    if (aiTick__ai->plan_len) {
        const int32_t *st = aiTick__ai->plan[aiTick__ai->pi];
        if (aiTick__ai->pt == 0) {
            aiTick__ai->fx = st[0];
            aiTick__ai->fy = st[1];
            aiTick__ai->c = st[2];
            if (st[3] >= 0) {
                aiTick__ai->buf[st[3]] = 8;
            }
        }
        aiTick__ai->pt++;
        if (aiTick__ai->pt >= st[4]) {
            aiTick__ai->pt = 0;
            aiTick__ai->pi++;
            if (aiTick__ai->pi >= aiTick__ai->plan_len) {
                aiTick__ai->plan_len = 0;
                aiTick__ai->fx = 0;
                aiTick__ai->fy = 0;
                aiTick__ai->c = 0;
            }
        }
        return;
    }
    if (aiTick__ai->spT > 0) {
        aiTick__ai->spT--;
    }
    if (--aiTick__ai->think > 0) {
        return;
    }
    aiTick__lv = aiTick__ai->lv;
    const struct tk_fighters_ai *prof = (&f_3->d->ai);
    int32_t spReady = (aiTick__ai->spT <= 0);
    aiTick__ai->think = (aiTick__lv->react + con_range(jc, 5));
    int32_t dx = (((o->x > f_3->x) ? (o->x - f_3->x) : (f_3->x - o->x)) >> 8);
    if (((FT.phase == 4) && (f_3->d->finisher != NULL)) && (o->s == 15)) {
        const struct tk_fighters_finisher *fin = f_3->d->finisher;
        if (fin->far ? (dx < 115) : (dx > 75)) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, (fin->far ? (-1) : 1), 0, 0, (-1), 10);
            return;
        }
        if (aiTick__roll((30 + aiTick__lv->special))) {
            planStart(aiTick__ai);
            motionSteps(aiTick__ai, fin->motion, fin->motion_len, fin->button);
            return;
        }
        planStart(aiTick__ai);
        planStep(aiTick__ai, 0, 0, 0, 0, 4);
        return;
    }
    if ((FT.phase != 1) && (FT.phase != 4)) {
        aiTick__ai->fx = 0;
        aiTick__ai->fy = 0;
        aiTick__ai->c = 0;
        return;
    }
    int32_t threat = 0;
    if ((o->s == 6) && (o->mv != NULL)) {
        threat = (((o->special != NULL) || (o->mv->zone == 4)) ? (dx < 110) : normalThreatens(o, f_3));
    }
    if (!threat) {
        threat = liveShotNear(o->slot, f_3->x, 90);
    }
    if (threat && aiTick__roll(aiTick__lv->block)) {
        int32_t shotIn = !(((o->s == 6) && (o->mv != NULL)));
        const struct tk_fighters_specials *ev = (spReady ? fitSpecial(f_3->d->specials, f_3->d->specials_len, (shotIn ? 4 : 5), dx) : NULL);
        if ((ev != NULL) && aiTick__roll(35)) {
            aiTick__special(ev);
            return;
        }
        int32_t low = ((!(!((o->mv != NULL))) && (o->mv->zone == 2)) ? (!(!((o->mv != NULL))) && (o->mv->zone == 2)) : hasLowShot(o->slot));
        if ((shotIn && !low) && aiTick__roll(40)) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, 0, (-1), 0, (-1), (22 + con_range(jc, 8)));
            return;
        }
        int32_t jumpOver = (!((o->mv != NULL)) ? aiTick__roll(30) : !((o->mv != NULL)));
        if (jumpOver) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, 1, 1, 0, (-1), 4);
            planStep(aiTick__ai, 1, 1, 0, (-1), 20);
            planStep(aiTick__ai, 0, 0, 0, 1, 4);
            return;
        }
        planStart(aiTick__ai);
        planStep(aiTick__ai, 0, (low ? (-1) : 0), 1, (-1), (18 + con_range(jc, 10)));
        return;
    }
    if (((o->y > 5120) && (dx < 90)) && aiTick__roll(aiTick__lv->antiair)) {
        const struct tk_fighters_specials *up = (spReady ? fitSpecial(f_3->d->specials, f_3->d->specials_len, 3, dx) : NULL);
        if ((up != NULL) && aiTick__roll(45)) {
            aiTick__special(up);
            return;
        }
        planStart(aiTick__ai);
        planStep(aiTick__ai, 0, (-1), 0, (-1), ((dx < 55) ? 1 : 6));
        planStep(aiTick__ai, 0, (-1), 0, 2, 6);
        return;
    }
    if ((((o->s == 9) || (((o->s == 6) && (o->seq != NULL)) && ((((int64_t)(o->si) * 3) + 3) >= o->seq_len))) && (dx < 70)) && aiTick__roll(aiTick__lv->punish)) {
        int32_t rising = aiTick__roll(50);
        if (normalFits(f_3, o, (rising ? ((const struct tk_fighters_specials *)jsc_dict_get(f_3->d->moves_keys, f_3->d->moves_len, f_3->d->moves, sizeof(struct tk_fighters_specials), "uppercut")) : ((const struct tk_fighters_specials *)jsc_dict_get(f_3->d->moves_keys, f_3->d->moves_len, f_3->d->moves, sizeof(struct tk_fighters_specials), "jab"))))) {
            planStart(aiTick__ai);
            if (rising) {
                planStep(aiTick__ai, 0, (-1), 0, 2, 8);
            } else {
                planStep(aiTick__ai, 0, 0, 0, 0, 6);
                planStep(aiTick__ai, 0, 0, 0, 0, 10);
            }
        } else {
            pokeOrApproach(f_3, o, 0);
        }
        return;
    }
    if (((o->s == 11) || (o->s == 12)) || (o->s == 17)) {
        planStart(aiTick__ai);
        planStep(aiTick__ai, (aiTick__roll(50) ? (-1) : 0), 0, 0, (-1), 14);
        return;
    }
    const struct tk_fighters_specials *sps = f_3->d->specials;
    int32_t sps__len = f_3->d->specials_len;
    if (dx > 150) {
        const struct tk_fighters_specials *sf = (spReady ? fitSpecial(sps, sps__len, 0, dx) : NULL);
        if ((sf != NULL) && aiTick__roll(((JSC_I32(((int64_t)(aiTick__lv->special) * 2)) >> 2) + ((sf->kind == 1) ? (prof->zoning >> 2) : 0)))) {
            aiTick__special(sf);
            return;
        }
        if (aiTick__roll((prof->aggression >> 2))) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, 1, 1, 0, (-1), 4);
            planStep(aiTick__ai, 1, 1, 0, (-1), 18);
            planStep(aiTick__ai, 0, 0, 0, 1, 10);
            return;
        }
        planStart(aiTick__ai);
        planStep(aiTick__ai, 1, 0, 0, (-1), (16 + con_range(jc, 20)));
        return;
    }
    if (dx > 72) {
        int32_t r = con_range(jc, 100);
        if (spReady && (r < (aiTick__lv->special >> 1))) {
            const struct tk_fighters_specials *s = fitSpecial(sps, sps__len, 1, dx);
            if (s != NULL) {
                aiTick__special(s);
                return;
            }
        }
        if (r < 40) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, 1, 0, 0, (-1), (10 + con_range(jc, 14)));
            return;
        }
        if (r < 55) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, 1, 1, 0, (-1), 4);
            planStep(aiTick__ai, 1, 1, 0, (-1), 16);
            planStep(aiTick__ai, 0, 0, 0, con_range(jc, 2), 12);
            return;
        }
        if (r < 70) {
            pokeOrApproach(f_3, o, ((r - 55) % 3));
            return;
        }
        if (r < 80) {
            planStart(aiTick__ai);
            planStep(aiTick__ai, (-1), 0, 0, (-1), 12);
            return;
        }
        planStart(aiTick__ai);
        planStep(aiTick__ai, 1, 0, 0, (-1), 8);
        return;
    }
    if ((dx <= (throwReach(f_3, o, ((const struct tk_fighters_specials *)jsc_dict_get(f_3->d->moves_keys, f_3->d->moves_len, f_3->d->moves, sizeof(struct tk_fighters_specials), "throw"))->throwRange) - 2)) && aiTick__roll(aiTick__lv->throwChance)) {
        planStart(aiTick__ai);
        planStep(aiTick__ai, 1, 0, 0, 2, 6);
        return;
    }
    int32_t r = con_range(jc, 100);
    if (r < 76) {
        int32_t n = ((r < 22) ? 0 : ((r < 38) ? 1 : ((r < 50) ? 2 : ((r < 60) ? 3 : ((r < 68) ? 4 : 5)))));
        if (!(planNormal(f_3, o, n))) {
            pokeOrApproach(f_3, o, (r % 3));
        }
        return;
    }
    if (spReady && (r < 80)) {
        const struct tk_fighters_specials *s = fitSpecial(sps, sps__len, 2, dx);
        if (s != NULL) {
            aiTick__special(s);
            return;
        }
    }
    if (r < 92) {
        planStart(aiTick__ai);
        planStep(aiTick__ai, 0, 0, 1, (-1), 14);
        return;
    }
    planStart(aiTick__ai);
    planStep(aiTick__ai, (-1), 0, 0, (-1), 10);
}

/* updateThrowBreaks, games/final-demand/game.js:1002 */
static void updateThrowBreaks(void)
{
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *a = P[i];
        struct tkg_newFighter_ret *d = a->partner;
        if (!(a->throwBreak)) {
            continue;
        }
        if ((((FT.phase != 1) || (a->s != 14)) || !((d != NULL))) || (d->s != 13)) {
            a->throwBreak = 0;
            a->breakAt = 0;
            continue;
        }
        if (d->pad->ai != NULL) {
            d->pad->ai->buf[2] = ((a->breakAt && (a->throwBreak == a->breakAt)) ? 8 : 0);
        }
        if (padTake(d->pad, 2)) {
            breakThrow(a, d);
        } else {
            a->throwBreak--;
        }
    }
}

/* updateFighter, games/final-demand/game.js:1387 */
static void updateFighter(struct tkg_newFighter_ret *f_4, struct tkg_newFighter_ret *o_2)
{
    f_4->st++;
    if (f_4->invul > 0) {
        f_4->invul--;
    }
    if (f_4->throwInvul > 0) {
        f_4->throwInvul--;
    }
    if (f_4->flash > 0) {
        f_4->flash--;
    }
    if (f_4->comboT > 0) {
        f_4->comboT--;
    }
    if (f_4->impactT > 0) {
        f_4->impactT--;
    }
    if (f_4->counter > 0) {
        f_4->counter--;
    }
    if (f_4->freeze > 0) {
        f_4->freeze--;
        if (((f_4->freeze == 0) && (f_4->hp > 0)) && (FT.phase == 1)) {
            const struct tk_spr *spr = sprite(f_4);
            int32_t ax = ((f_4->face < 0) ? ((spr->w - 1) - spr->ax) : spr->ax);
            (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1399), FXL[FXL_len] = (struct tkg_FXL){ .k = 5, .x = (((f_4->x >> 8) - ax) - 3), .y = (((228 - (f_4->y >> 8)) - spr->ay) + 3), .w = (spr->w + 6), .h = (spr->h - 6), .t = 0 }, FXL_len++);
            play("enquiryRelease");
        }
        return;
    }
    if (f_4->vanish > 0) {
        f_4->vanish--;
        if (f_4->vanish == 0) {
            vanishEnd(f_4);
        }
    }
    f_4->hist[(f_4->head & 31)] = (uint8_t)(padDir(f_4->pad, f_4->face));
    f_4->head = ((f_4->head + 1) & 31);
    think(f_4, o_2);
    switch (f_4->s) {
    case 0: {
    }
    case 1: {
    }
    case 7: {
        tickAnim(f_4);
        break;
    }
    case 2: {
        tickAnim(f_4);
        if ((f_4->st > 3) && (f_4->an == (&FINAL_DEMAND_ASSETS.anims[2]))) {
            setAnim(f_4, "crouch", 0);
        }
        break;
    }
    case 3: {
        if (f_4->st >= 3) {
            toState(f_4, 4);
            f_4->vy = f_4->d->jumpV;
            f_4->vx = JSC_N(((int64_t)(((int64_t)(f_4->jdir) * f_4->face)) * f_4->d->jumpX), 1413);
            f_4->y = 1;
            f_4->airUsed = 0;
            setAnim(f_4, (jsc_streq(f_4->d->jumpAnim, "bound") ? "bound" : (f_4->jdir ? f_4->d->jumpAnim : "jumpup")), (!jsc_streq(f_4->d->jumpAnim, "bound") && (f_4->jdir < 0)));
        }
        break;
    }
    case 4: {
        tickAnim(f_4);
        break;
    }
    case 5: {
        if (f_4->st >= 4) {
            standUp(f_4);
        }
        break;
    }
    case 6: {
        if (f_4->mv != NULL) {
            stepMove(f_4);
        }
        break;
    }
    case 14: {
        throwTick(f_4);
        break;
    }
    case 21: {
        if (f_4->st >= 12) {
            standUp(f_4);
        }
        break;
    }
    case 8: {
        if (--f_4->stun <= 0) {
            toState(f_4, 7);
            if (!(padBlock(f_4->pad))) {
                standUp(f_4);
            }
        }
        break;
    }
    case 9: {
        if (--f_4->stun <= 0) {
            f_4->combo = 0;
            standUp(f_4);
        }
        break;
    }
    case 10: {
        setAnim(f_4, (((f_4->vy < 0) && (f_4->y < 10240)) ? "fall" : "knockback"), 0);
        break;
    }
    case 11: {
        if (f_4->koFall) {
            f_4->s = 17;
            break;
        }
        if (f_4->st >= 40) {
            toState(f_4, 12);
            setAnim(f_4, "getup", 0);
            f_4->invul = 24;
        }
        break;
    }
    case 12: {
        tickAnim(f_4);
        if (f_4->st >= 20) {
            f_4->invul = 30;
            f_4->combo = 0;
            f_4->juggle = 0;
            standUp(f_4);
        }
        break;
    }
    case 15: {
        tickAnim(f_4);
        break;
    }
    case 16: {
        tickAnim(f_4);
        break;
    }
    case 19: {
        if ((f_4->st == 20) && (FT.finFx < 8)) {
            f_4->frame = 59;
        }
        break;
    }
    default: {
        break;
    }
    }
    if (f_4->pushV) {
        f_4->x = (f_4->x + (f_4->pushV >> 2));
        f_4->pushV = ((f_4->pushV > 0) ? ((f_4->pushV > 40) ? (f_4->pushV - 40) : 0) : ((f_4->pushV < (-40)) ? (f_4->pushV + 40) : 0));
    }
    if ((f_4->s != 13) && ((f_4->y > 0) || (f_4->vy > 0))) {
        f_4->y = (f_4->y + f_4->vy);
        f_4->x = (f_4->x + f_4->vx);
        f_4->vy = (f_4->vy - 140);
        if (f_4->y <= 0) {
            f_4->y = 0;
            f_4->vy = 0;
            landed(f_4);
        }
    } else if ((f_4->s == 1) || ((f_4->s == 6) && f_4->vx)) {
        f_4->x = (f_4->x + f_4->vx);
    }
    f_4->x = clampX(f_4->x);
}

/* separate, games/final-demand/game.js:1461 */
static void separate(void)
{
    struct tkg_newFighter_ret *a = P[0];
    struct tkg_newFighter_ret *b = P[1];
    if ((a->y > 9216) || (b->y > 9216)) {
        return;
    }
    if ((((((((a->s == 13) || (b->s == 13)) || a->vanish) || b->vanish) || (a->s == 17)) || (b->s == 17)) || (a->s == 20)) || (b->s == 20)) {
        return;
    }
    int32_t need = JSC_N(((int64_t)((a->d->width + b->d->width)) * 256), 1465);
    int32_t dx = (b->x - a->x);
    int32_t ad = ((dx < 0) ? (-dx) : dx);
    if (ad >= need) {
        return;
    }
    int32_t push = ((need - ad) >> 1);
    int32_t dir = ((dx == 0) ? ((a->face > 0) ? 1 : (-1)) : ((dx > 0) ? 1 : (-1)));
    int32_t ax = clampX(JSC_N((a->x - ((int64_t)dir * push)), 1469));
    int32_t bx = clampX(JSC_N((b->x + ((int64_t)dir * push)), 1469));
    int32_t left = JSC_N((need - ((int64_t)((bx - ax)) * dir)), 1471);
    if (left > 0) {
        if (clampX(JSC_N((ax - ((int64_t)dir * 256)), 1472)) == ax) {
            bx = clampX(JSC_N((bx + ((int64_t)dir * left)), 1472));
        } else {
            ax = clampX(JSC_N((ax - ((int64_t)dir * left)), 1472));
        }
    }
    a->x = ax;
    b->x = bx;
}

/* hits, games/final-demand/game.js:1478 */
static void hits(void)
{
    if ((FT.phase != 1) && (FT.phase != 4)) {
        return;
    }
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *a = P[i];
        struct tkg_newFighter_ret *d = P[(1 - i)];
        HIT_ON[i] = 0;
        if (!(active(a)) || !(hittable(d))) {
            continue;
        }
        int32_t reach = (((a->mv != NULL) && a->mv->reach) ? a->mv->reach : 0);
        int32_t *jsc_t224 = boxOf(a, 1, RA, RA_len, reach);
        int32_t jsc_t224__len = boxOf__retlen;
        int32_t *jsc_t225 = boxOf(d, 0, RB, RB_len, 0);
        int32_t jsc_t225__len = boxOf__retlen;
        if (!(overlap(RA, RB))) {
            continue;
        }
        if ((a->mv != NULL) && (a->mv->zone == 4)) {
            a->hitDone = 1;
            continue;
        }
        HIT_ON[i] = 1;
        HIT_AT[JSC_N(((int64_t)i * 2), 1489)] = ((((RA[0] > RB[0]) ? RA[0] : RB[0]) + ((RA[2] < RB[2]) ? RA[2] : RB[2])) >> 1);
        HIT_AT[JSC_N((((int64_t)i * 2) + 1), 1490)] = ((((RA[1] > RB[1]) ? RA[1] : RB[1]) + ((RA[3] < RB[3]) ? RA[3] : RB[3])) >> 1);
    }
    const struct tk_fighters_specials *mv0 = P[0]->mv;
    const struct tk_fighters_specials *mv1 = P[1]->mv;
    int32_t ph = FT.phase;
    for (int32_t i = 0; i < 2; i++) {
        if (!(HIT_ON[i])) {
            continue;
        }
        if (FT.phase != ph) {
            break;
        }
        struct tkg_newFighter_ret *a = P[i];
        struct tkg_newFighter_ret *d = P[(1 - i)];
        a->hitDone = 1;
        strike(a, d, (i ? mv1 : mv0), HIT_AT[JSC_N(((int64_t)i * 2), 1499)], HIT_AT[JSC_N((((int64_t)i * 2) + 1), 1499)], 0, 0);
        if ((a->special != NULL) && (a->special->kind == 4)) {
            a->vx = 0;
        }
    }
}

/* updateShots, games/final-demand/game.js:1069 */
static void updateShots(void)
{
    if ((FT.phase != 1) && (FT.phase != 4)) {
        return;
    }
    for (int32_t i = 0; i < SHOTS_len; i++) {
        struct tkg_SHOTS *s = (&SHOTS[i]);
        if (s->dead) {
            continue;
        }
        s->t++;
        s->x = (s->x + s->vx);
        s->life--;
        if ((s->mv->boomerang && !(s->back)) && (s->life < (s->mv->life >> 1))) {
            s->back = 1;
            s->vx = (-(s->vx));
        }
        struct tkg_newFighter_ret *owner = P[s->o];
        if (s->back && (((s->vx > 0) && (s->x > owner->x)) || ((s->vx < 0) && (s->x < owner->x)))) {
            s->dead = 1;
            continue;
        }
        int32_t sweep = ((s->t == 1) && (s->mv->spawnX > 34));
        int32_t outside = ((s->x < 0) || (s->x > 122880));
        if ((s->life <= 0) || (outside && !sweep)) {
            s->dead = 1;
            continue;
        }
        if (s->decoy) {
            if (outside) {
                s->dead = 1;
            }
            continue;
        }
        for (int32_t j = 0; j < SHOTS_len; j++) {
            struct tkg_SHOTS *t = (&SHOTS[j]);
            if ((((t == s) || t->dead) || (t->o == s->o)) || t->decoy) {
                continue;
            }
            int32_t dx = ((t->x > s->x) ? (t->x - s->x) : (s->x - t->x));
            int32_t dy = ((t->y > s->y) ? (t->y - s->y) : (s->y - t->y));
            if ((dx < 4096) && (dy < 24)) {
                spark(((s->x + t->x) >> 9), (228 - s->y), 1, 0, 0);
                t->dead = 1;
                s->dead = 1;
                break;
            }
        }
        if (s->dead) {
            continue;
        }
        struct tkg_newFighter_ret *d = P[(1 - s->o)];
        if (!(hittable(d))) {
            if (outside) {
                s->dead = 1;
            }
            continue;
        }
        int32_t sx = (s->x >> 8);
        int32_t sy = (228 - s->y);
        int32_t *jsc_t226 = shotBox(s, RA, RA_len);
        int32_t jsc_t226__len = shotBox__retlen;
        int32_t *jsc_t227 = boxOf(d, 0, RB, RB_len, 0);
        int32_t jsc_t227__len = boxOf__retlen;
        if (overlap(RA, jsc_t227)) {
            int32_t cx = (sweep ? ((((RA[0] > RB[0]) ? RA[0] : RB[0]) + ((RA[2] < RB[2]) ? RA[2] : RB[2])) >> 1) : sx);
            strike(owner, d, s->mv, cx, sy, 1, ((s->vx < 0) ? (-1) : 1));
            s->dead = 1;
        }
        if (outside) {
            s->dead = 1;
        }
    }
    int32_t n = 0;
    for (int32_t i = 0; i < SHOTS_len; i++) {
        if (!(SHOTS[i].dead)) {
            SHOTS[n++] = SHOTS[i];
        }
    }
    SHOTS_len = n;
}

/* updateHealth, games/final-demand/game.js:2963 */
static void updateHealth(struct tkg_newFighter_ret *f_5)
{
    if (f_5->hp > f_5->healthSeen) {
        f_5->shownHp = f_5->hp;
        f_5->healthHold = 0;
    } else if (f_5->hp < f_5->healthSeen) {
        f_5->healthHold = 24;
    } else if (f_5->healthHold > 0) {
        f_5->healthHold--;
    } else if (f_5->shownHp > f_5->hp) {
        f_5->shownHp = (f_5->shownHp - (((f_5->shownHp - f_5->hp) > 8) ? 8 : (f_5->shownHp - f_5->hp)));
    } else {
        f_5->shownHp = f_5->hp;
    }
    f_5->healthSeen = f_5->hp;
}

/* updateRound, games/final-demand/game.js:1796 */
static void updateRound(void)
{
    FT.pt++;
    if (FT.bannerT > 0) {
        FT.bannerT--;
    }
    switch (FT.phase) {
    case 0: {
        if (FT.pt == 70) {
            banner("READY", "", 30);
        }
        if (((FT.pt == 70) || (FT.pt == 80)) || (FT.pt == 90)) {
            play("roundTick");
        }
        if (FT.pt >= 100) {
            FT.phase = 1;
            FT.pt = 0;
            banner("FIGHT!", "", 24);
            play("roundFight");
        }
        break;
    }
    case 1: {
        {
            if (S.kind != 2) {
                if (FT.ticks > 0) {
                    FT.ticks--;
                }
            }
            int32_t k0 = (P[0]->hp <= 0);
            int32_t k1 = (P[1]->hp <= 0);
            if (S.kind == 2) {
                TRAIN.quiet++;
                if (((TRAIN.quiet > 90) && actionable(P[0])) && actionable(P[1])) {
                    for (int32_t i = 0; i < 2; i++) {
                        P[i]->hp = P[i]->maxHp;
                    }
                    TRAIN.guarded = 0;
                }
                break;
            }
            if (k0 || k1) {
                STATS.kos++;
                play("ko");
                FT.phase = 2;
                FT.pt = 0;
                FT.winner = ((k0 && k1) ? (-1) : (k0 ? 1 : 0));
                stopRoundActions();
                banner("FILED!", "", 60);
                break;
            }
            if (FT.ticks <= 0) {
                int32_t left = JSC_N(((int64_t)(P[0]->hp) * P[1]->maxHp), 1829);
                int32_t right = JSC_N(((int64_t)(P[1]->hp) * P[0]->maxHp), 1829);
                int32_t w = ((left == right) ? (-1) : ((left > right) ? 0 : 1));
                roundWon(w, 1);
            } else if ((FT.ticks == 600) || ((FT.ticks <= 180) && ((FT.ticks % 60) == 0))) {
                play("deadlineTick");
            }
            break;
        }
    }
    case 2: {
        if (FT.pt > 30) {
            int32_t w = FT.winner;
            if ((w >= 0) && ((P[w]->wins + 1) >= 2)) {
                struct tkg_newFighter_ret *l = P[(1 - w)];
                if (((l->s == 17) || (l->s == 11)) || (FT.pt > 120)) {
                    roundWon(w, 0);
                }
            } else if (FT.pt > 70) {
                roundWon(w, 0);
            }
        }
        break;
    }
    case 4: {
        if ((S.kind == 2) && TRAIN.drill) {
            break;
        }
        if (FT.pt >= 150) {
            struct tkg_newFighter_ret *l = P[(1 - FT.winner)];
            knock(l, ((l->face > 0) ? (-1) : 1), 1200, 400, 1);
            endRound(0);
        } else {
            struct tkg_newFighter_ret *l = P[(1 - FT.winner)];
            if (((l->s == 10) || (l->s == 17)) || (l->s == 11)) {
                endRound(0);
            }
        }
        break;
    }
    case 5: {
        {
            int32_t settlement = (FT.finFx >= 8);
            int32_t arena = ((FT.finFx >= 6) && (FT.finFx < 8));
            int32_t impact = (arena ? 84 : 72);
            if (settlement) {
                if (FT.pt == 30) {
                    music("settlement");
                }
                if (FT.pt == 72) {
                    struct tkg_newFighter_ret *recipient = P[(1 - FT.winner)];
                    P[FT.winner]->frame = 72;
                    standUp(recipient);
                    toState(recipient, 0);
                    setAnim(recipient, "idle", 0);
                    recipient->crouching = 0;
                    play(tk_K_SETTLEMENT_SOUNDS.items[(FT.finFx - 8)]);
                }
                if (FT.pt >= 240) {
                    if ((S.kind == 2) && TRAIN.drill) {
                        resetPractice();
                    } else {
                        endRound(0);
                    }
                }
                break;
            }
            if (arena && (FT.pt < impact)) {
                P[FT.winner]->frame = ((FT.pt < 18) ? 41 : ((FT.pt < 38) ? 42 : 5));
            }
            if (arena && (FT.pt == 18)) {
                struct tkg_newFighter_ret *w = P[FT.winner];
                FT.shake = 5;
                spark(JSC_N(((w->x >> 8) + ((int64_t)(w->face) * (w->d->width + 14))), 1870), 138, 0, 0, 0);
                play("punch");
            }
            if (arena && (FT.pt == 56)) {
                play(tk_K_FIN_SOUNDS.items[FT.finFx]);
            }
            if (FT.pt == impact) {
                struct tkg_newFighter_ret *l = P[(1 - FT.winner)];
                toState(l, 20);
                FT.shake = 12;
                if (!arena) {
                    play(tk_K_FIN_SOUNDS.items[FT.finFx]);
                }
                if (arena) {
                    struct tkg_newFighter_ret *w = P[FT.winner];
                    toState(w, 16);
                    setAnim(w, "win", 0);
                }
            }
            if (FT.pt >= (arena ? 220 : 200)) {
                if ((S.kind == 2) && TRAIN.drill) {
                    resetPractice();
                } else {
                    endRound(0);
                }
            }
            break;
        }
    }
    case 3: {
        {
            int32_t w = FT.winner;
            if ((w >= 0) && (FT.pt == 30)) {
                struct tkg_newFighter_ret *f = P[w];
                if (f->s != 17) {
                    toState(f, 16);
                    setAnim(f, "win", 0);
                    f->mv = NULL;
                    f->seq = 0;
                    f->vx = 0;
                }
            }
            if (FT.pt == 130) {
                const char *finalMusic = decidingMusic();
                if (jsc_truthy_s(finalMusic) && !jsc_streq(((const char *)jsc_dict_ptr(FINAL_DEMAND_ASSETS.music_keys, FINAL_DEMAND_ASSETS.music_len, (const void *const *)FINAL_DEMAND_ASSETS.music, finalMusic)), jsc_sval(&musicNow))) {
                    snd_music_stop(30);
                }
            }
            if (FT.pt >= 160) {
                if ((w >= 0) && (P[w]->wins >= 2)) {
                    matchOver(w);
                } else {
                    FT.round++;
                    startRound();
                }
            }
            break;
        }
    }
    default: {
        break;
    }
    }
}

/* updateClerk, games/final-demand/game.js:824 */
static void updateClerk(void)
{
    if (!(CLERK.t)) {
        return;
    }
    if (FT.phase != 1) {
        CLERK.t = 0;
        return;
    }
    CLERK.t--;
    if (CLERK.t == 60) {
        queueSound(tk_K_CLERK_SOUND.items, 3);
        if ((((((S.kind == 0) && !(S.auto_)) && !(S.god)) && !(S.secretCheated)) && !(S.secretPreview)) && !(SAVE.clerk)) {
            SAVE.clerk = 1;
            saveWrite();
        }
    }
}

/* updateTrial, games/final-demand/game.js:1524 */
static void updateTrial(void)
{
    if ((S.kind != 2) || (TRIAL.index < 0)) {
        return;
    }
    if (TRIAL.t > 0) {
        TRIAL.t--;
    }
    if (((TRIAL.step > 0) && (TRIAL.step < FINAL_DEMAND_ASSETS.trials[TRIAL.index].steps_len)) && (P[1]->combo == 0)) {
        failTrial(1);
    }
    if (!(TRIAL.t)) {
        TRIAL.fail = 0;
        if (TRIAL.step == FINAL_DEMAND_ASSETS.trials[TRIAL.index].steps_len) {
            TRIAL.step = 0;
        }
    }
}

/* recordTiming, games/final-demand/game.js:1637 */
static void recordTiming(void)
{
    if (((((S.kind != 2) || (TRAIN.display != 4)) || TRAIN.drill) || (S.mode != 4)) || (FT.phase != 1)) {
        return;
    }
    TRAIN.time0[TRAIN.timeHead] = (uint8_t)(timingState(P[0])->kind);
    TRAIN.time1[TRAIN.timeHead] = (uint8_t)(timingState(P[1])->kind);
    TRAIN.timeHead = ((TRAIN.timeHead + 1) & 63);
    if (TRAIN.timeCount < 64) {
        TRAIN.timeCount++;
    }
}

/* footstep, games/final-demand/game.js:568 */
static void footstep(struct tkg_newFighter_ret *f_6, int32_t previousX)
{
    if ((((((FT.phase != 1) || (f_6->s != 1)) || f_6->y) || f_6->freeze) || f_6->vanish) || (f_6->at != 0)) {
        return;
    }
    if ((f_6->frame != 6) && (f_6->frame != 9)) {
        return;
    }
    int32_t moved = (f_6->x - previousX);
    if ((moved > (-128)) && (moved < 128)) {
        return;
    }
    const char *name = ((const char *)jsc_dict_ptr(tk_K_STEP_SOUNDS.items_keys, tk_K_STEP_SOUNDS.items_len, (const void *const *)tk_K_STEP_SOUNDS.items, jsc_sval(&f_6->id)));
    const int32_t *const *rows = ((const int32_t *const *)jsc_dict_ptr(tk_K_SFX.items_keys, tk_K_SFX.items_len, (const void *const *)tk_K_SFX.items, name));
    int32_t rows__len = jsc_dict_int(tk_K_SFX.items_keys, tk_K_SFX.items_len, tk_K_SFX.items_lens, name);
    for (int32_t i = 0; i < rows__len; i++) {
        if (soundUntil[rows[i][1]] > ((int32_t)jc->tick)) {
            return;
        }
    }
    play(name);
}

/* cdiv, games/final-demand/game.js:2981 */
static int32_t cdiv(int32_t a_3, int32_t b_3)
{
    return (fx_div(a_3, b_3) >> 8);
}

/* drawStage, games/final-demand/game.js:3068 */
static void drawStage(const char *id_7, int32_t camX, int32_t oy)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", id_7), jc->tick));
    if (b != NULL) {
        if ((oy > 0) && (b->ceiling != NULL)) {
            int32_t rows = ((oy > b->ceiling->h) ? b->ceiling->h : oy);
            int32_t top = (oy - rows);
            for (int32_t y = 0; y < top; y++) {
                con_layer(jc, &(con_surface_t){ (int16_t)(b->ceiling->w), (int16_t)(b->ceiling->h), b->ceiling->data }, camX, 0, 0, y, 320, 1);
            }
            con_layer(jc, &(con_surface_t){ (int16_t)(b->ceiling->w), (int16_t)(b->ceiling->h), b->ceiling->data }, camX, (b->ceiling->h - rows), 0, top, 320, rows);
        }
        con_layer(jc, &(con_surface_t){ (int16_t)(b->surface->w), (int16_t)(b->surface->h), b->surface->data }, camX, 0, 0, oy, 320, (240 - oy));
        for (int32_t y = (240 + oy); y < 240; y++) {
            con_layer(jc, &(con_surface_t){ (int16_t)(b->surface->w), (int16_t)(b->surface->h), b->surface->data }, camX, 239, 0, y, 320, 1);
        }
    } else {
        con_clear(jc, 5);
    }
    drawAmbience(id_7, camX, oy);
}

/* drawIdle, games/final-demand/game.js:3345 */
static void drawIdle(const char *id_8, int32_t slot_4, int32_t x, int32_t face, int32_t t_2, int32_t floor_)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, id_8, jc->tick));
    if (!((b != NULL))) {
        return;
    }
    int32_t fr = FINAL_DEMAND_ASSETS.anims[0].frames[((t_2 >> 3) % 8)];
    con_blit(jc, (const con_sprite_t *)((&b->frames[fr])), x, ((floor_ == 0) ? 228 : floor_), (face < 0), tk_K_REMAP.items[slot_4]);
}

/* footer, games/final-demand/game.js:3429 */
static void footer(const char *text)
{
    con_rect(jc, 0, 218, 320, 22, 1);
    con_hline(jc, 10, 218, 300, 5);
    con_text_c(jc, text, 160, 227, 4, 1);
}

/* drawDossier, games/final-demand/game.js:3442 */
static void drawDossier(const struct tk_fighters *f_7, int32_t page, int32_t paused)
{
    const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), f_7->id));
    int32_t bossGuide = (f_7->boss ? (!paused ? !paused : S.pauseRival) : f_7->boss);
    int32_t lesson = ((paused ? (S.kind == 2) : paused) ? (page == 1) : (paused ? (S.kind == 2) : paused));
    con_clear(jc, 1);
    con_hline(jc, 10, 7, 300, 10);
    con_text(jc, f_7->name, 12, 16, 10, 2);
    con_text_r(jc, (paused ? ((S.kind == 2) ? "PAUSED" : (S.pauseRival ? "RIVAL / PAUSED" : "YOU / PAUSED")) : (page ? "02 / 02" : "01 / 02")), 308, 36, 4, 1);
    con_text(jc, (page ? (lesson ? "U/D MOVE / C PAGE" : (bossGuide ? "BOSS PATTERNS / L-R" : "MOVE LIST / L-R")) : "FIGHTER FILE / L-R"), 12, 36, 11, 1);
    con_hline(jc, 10, 48, 300, 5);
    if (!page) {
        con_text(jc, lore->role, 12, 58, 3, 1);
        int32_t y = paragraph(lore->origin, 12, 76, 48, 4, 11);
        con_text(jc, "THE STAKES", 12, (y + 9), 10, 1);
        y = paragraph(lore->motive, 12, (y + 23), 48, 3, 11);
        con_text(jc, lore->style, 12, (y + 9), 11, 1);
        paragraph(lore->tip, 12, (y + 23), 48, 4, 11);
    } else {
        for (int32_t i = 0; i < f_7->specials_len; i++) {
            const struct tk_fighters_specials *m = (&f_7->specials[i]);
            int32_t y = JSC_N((58 + ((int64_t)i * 32)), 3459);
            int32_t selected = (lesson ? (TRAIN.pick == i) : lesson);
            if (selected) {
                con_rect(jc, 8, (y - 4), 304, 29, 5);
                con_rect(jc, 8, (y - 4), 2, 29, 10);
            }
            con_text(jc, m->name, 12, y, (selected ? 10 : 3), 1);
            con_text(jc, (bossGuide ? ((const char *)jsc_dict_ptr(lore->counters_keys, lore->counters_len, (const void *const *)lore->counters, m->id)) : command(m->motion, m->motion_len, m->button, m->airOnly, (lesson ? P[0]->face : 0))), 12, (y + 12), 11, 1);
        }
        if (f_7->finisher != NULL) {
            con_text(jc, jsc_fmt("FINAL NOTICE / %s", f_7->finisher->name), 12, ((f_7->settlement != NULL) ? 151 : 157), 10, 1);
            con_text(jc, jsc_fmt("%s%s", command(f_7->finisher->motion, f_7->finisher->motion_len, f_7->finisher->button, 0, (lesson ? P[0]->face : 0)), (f_7->finisher->far ? " / FAR" : " / CLOSE")), 12, ((f_7->settlement != NULL) ? 163 : 169), 3, 1);
        } else if (bossGuide) {
            con_text(jc, "READ THE TELL. PUNISH THE RECOVERY.", 12, 157, 10, 1);
        }
        if (f_7->settlement != NULL) {
            con_text(jc, jsc_fmt("SETTLEMENT / %s", f_7->settlement->name), 12, 181, 11, 1);
            con_text(jc, jsc_fmt("%s / CLOSE", command(f_7->settlement->motion, f_7->settlement->motion_len, f_7->settlement->button, 0, (lesson ? P[0]->face : 0))), 12, 193, 3, 1);
            con_text(jc, (lesson ? "DIRECTIONS FOLLOW YOUR CURRENT FACING." : "BOTH FINISHERS: DURING SETTLE UP!"), 12, 207, 4, 1);
        } else {
            con_text(jc, (lesson ? "DIRECTIONS FOLLOW YOUR CURRENT FACING." : (bossGuide ? "C GUARDS HIGH. DOWN+C GUARDS LOW." : "FWD/BACK FACE YOUR OPPONENT. DF: DOWN-FWD")), 12, 191, 4, 1);
            con_text(jc, (lesson ? "RELEASE BETWEEN REPEATED DIRECTIONS." : (bossGuide ? "GRABS IGNORE GUARD. JUMP OR INTERRUPT." : "RELEASE BETWEEN REPEATS. FINISH: SETTLE UP!")), 12, 202, 4, 1);
        }
    }
    if (paused && (S.kind != 2)) {
        con_rect(jc, 0, 218, 320, 22, 1);
        con_hline(jc, 10, 218, 300, 5);
        con_text_c(jc, "UP/DOWN RIVAL  LEFT/RIGHT PAGE", 160, 221, 10, 1);
        con_text_c(jc, "START RESUME   SELECT FIGHTERS", 160, 231, 4, 1);
    } else {
        footer((lesson ? "A PRACTISE  B CLEAR GUIDE  START RESUME" : (paused ? "L/R PAGE  START RESUME  SELECT FIGHTERS" : ((S.mode == 5) ? "L/R PAGE  B/C BACK  A/START FIGHT" : "L/R PAGE   B OR C BACK"))));
    }
}

/* paragraph, games/final-demand/game.js:3416 */
static int32_t paragraph(const char *text_2, int32_t x_2, int32_t y, int32_t columns, int32_t colour, int32_t spacing)
{
    const char *line = "";
    int32_t start = 0;
    for (int32_t i = 0; i <= jsc_strlen(text_2); i++) {
        if ((i < jsc_strlen(text_2)) && (jsc_char_code(text_2, i) != 32)) {
            continue;
        }
        const char *word = jsc_slice(text_2, start, i);
        start = (i + 1);
        const char *next = (jsc_truthy_s(line) ? jsc_fmt("%s %s", line, word) : word);
        if ((jsc_strlen(next) > columns) && jsc_truthy_s(line)) {
            con_text(jc, line, x_2, y, colour, 1);
            y += spacing;
            line = word;
        } else {
            line = next;
        }
    }
    if (jsc_truthy_s(line)) {
        con_text(jc, line, x_2, y, colour, 1);
        y += spacing;
    }
    return y;
}

/* fbank, games/final-demand/game.js:235 */
static const struct tk_items *fbank(struct tkg_newFighter_ret *f_8)
{
    return ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_sval(&f_8->id), jc->tick));
}

/* drawIntroduction, games/final-demand/game.js:3588 */
static void drawIntroduction(const char *id_9, int32_t slot_5, int32_t x_3, int32_t face_2)
{
    const struct tk_items *bank = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, id_9, jc->tick));
    int32_t pose = introPose(slot_5);
    const struct tk_spr *frame = (&bank->frames[((pose < 0) ? FINAL_DEMAND_ASSETS.anims[0].frames[((S.t >> 3) % 8)] : pose)]);
    con_blit(jc, (const con_sprite_t *)(frame), x_3, 228, (face_2 < 0), tk_K_REMAP.items[slot_5]);
    con_shade(jc, (const con_sprite_t *)(frame), x_3, 228, (face_2 < 0), (const uint8_t *const *)(((face_2 < 0) ? LIGHT_L : LIGHT_R)));
}

/* prepareView, games/final-demand/game.js:2347 */
static void prepareView(void)
{
    VIEW.rise = fightViewRise();
    VIEW.scale = fightViewScale();
    VIEW.inv = cdiv(16777216, VIEW.scale);
    int32_t half = cdiv(40960, VIEW.scale);
    VIEW.center = (FT.camX + 160);
    if (((int64_t)half * 2) > 480) {
        VIEW.center = 240;
    } else {
        if (VIEW.center < half) {
            VIEW.center = half;
        }
        if (VIEW.center > (480 - half)) {
            VIEW.center = (480 - half);
        }
    }
}

/* drawWideStage, games/final-demand/game.js:2413 */
static void drawWideStage(const char *id_10, int32_t camX_2, int32_t oy_2)
{
    const struct tk_items *b = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", id_10), jc->tick));
    if (!((b != NULL))) {
        con_clear(jc, 5);
        return;
    }
    int32_t scale = VIEW.scale;
    int32_t inv = VIEW.inv;
    int32_t center = VIEW.center;
    int32_t rise = VIEW.rise;
    if (VIEW.scale < 171) {
        VIEW.scale = 171;
    }
    VIEW.inv = cdiv(16777216, VIEW.scale);
    int32_t half = cdiv(((40960 + VIEW.scale) - 1), VIEW.scale);
    if (VIEW.center < half) {
        VIEW.center = half;
    }
    if (VIEW.center > (480 - half)) {
        VIEW.center = (480 - half);
    }
    int32_t minRise = (((228 + (JSC_I32(((int64_t)11 * VIEW.inv)) >> 16)) - oy_2) - (b->surface->h - 1));
    int32_t maxRise = (((228 + (JSC_I32(((int64_t)((-188)) * VIEW.inv)) >> 16)) - oy_2) + ((b->ceiling != NULL) ? b->ceiling->h : 0));
    VIEW.rise = ((rise < minRise) ? minRise : ((rise > maxRise) ? maxRise : rise));
    for (int32_t x = 0; x < 320; x++) {
        int32_t sx = (VIEW.center + (JSC_I32(((int64_t)((x - 160)) * VIEW.inv)) >> 16));
        if (sx < 0) {
            sx = 0;
        }
        if (sx >= 480) {
            sx = 479;
        }
        VIEW_COL[x] = (uint16_t)(sx);
    }
    VIEW_ROW.w = 320;
    for (int32_t y = 0; y < 240; y++) {
        int32_t sy = (((228 - VIEW.rise) + (JSC_I32(((int64_t)((y - 228)) * VIEW.inv)) >> 16)) - oy_2);
        const struct tk_items_surface *surface = b->surface;
        if ((sy < 0) && (b->ceiling != NULL)) {
            surface = b->ceiling;
            sy += surface->h;
        }
        if (sy < 0) {
            sy = 0;
        }
        if (sy >= surface->h) {
            sy = (surface->h - 1);
        }
        int32_t offset = JSC_N(((int64_t)sy * surface->w), 2438);
        for (int32_t x = 0; x < 320; x++) {
            VIEW_ROW_DATA[x] = (uint8_t)(surface->data[(offset + VIEW_COL[x])]);
        }
        con_layer(jc, &(con_surface_t){ (int16_t)(VIEW_ROW.w), (int16_t)(VIEW_ROW.h), VIEW_ROW.data }, 0, 0, 0, y, 320, 1);
    }
    drawAmbience(id_10, camX_2, oy_2);
    VIEW.scale = scale;
    VIEW.inv = inv;
    VIEW.center = center;
    VIEW.rise = rise;
}

/* drawRoundCall, games/final-demand/game.js:3031 */
static void drawRoundCall(void)
{
    if (!(roundCallVisible())) {
        return;
    }
    int32_t ready = ((FT.phase == 0) && (FT.pt >= 70));
    int32_t live = (FT.phase == 1);
    int32_t age = (live ? (24 - FT.bannerT) : (ready ? (FT.pt - 70) : FT.pt));
    int32_t spread = ((age < 10) ? (JSC_I32(((int64_t)((10 - age)) * (10 - age))) >> 2) : 0);
    int32_t size = ((jsc_strlen(jsc_sval(&FT.banner)) > 10) ? 2 : 3);
    int32_t width = JSC_N((((int64_t)((((int64_t)(jsc_strlen(jsc_sval(&FT.banner))) * 6) - 1)) * size) + 30), 3036);
    int32_t left = ((160 - (width >> 1)) - spread);
    int32_t right = JSC_N((((left + width) + ((int64_t)spread * 2)) - 1), 3037);
    int32_t colour = (live ? 3 : 10);
    con_rect(jc, left, 41, ((right - left) + 1), 31, 1);
    con_hline(jc, left, 41, ((right - left) + 1), 5);
    con_hline(jc, left, 71, ((right - left) + 1), 5);
    con_vline(jc, left, 44, 24, colour);
    con_vline(jc, right, 44, 24, colour);
    con_text_c(jc, jsc_sval(&FT.banner), 160, JSC_I32(((ready ? 44 : 46) + ((int64_t)((3 - size)) * 3))), colour, size);
    if (ready) {
        for (int32_t i = 0; i < 3; i++) {
            con_rect(jc, JSC_I32((144 + ((int64_t)i * 12))), 68, 8, 2, ((FT.pt >= (70 + ((int64_t)i * 10))) ? 10 : 5));
        }
    }
}

/* drawBanner, games/final-demand/game.js:3045 */
static void drawBanner(void)
{
    if ((FT.bannerT <= 0) || !(jsc_truthy_s(jsc_sval(&FT.banner)))) {
        return;
    }
    if (roundCallVisible()) {
        return;
    }
    if (((S.kind == 2) && TRAIN.drill) && (FT.phase == 4)) {
        return;
    }
    int32_t finish = (FT.phase == 4);
    const char *sub = (finish ? ((P[FT.winner]->d->finisher != NULL) ? "FINAL NOTICE" : "LAST STRIKE") : jsc_sval(&FT.banner2));
    int32_t colour = ((FT.phase == 2) ? 3 : 10);
    int32_t width = JSC_N((((int64_t)((((int64_t)(jsc_strlen(jsc_sval(&FT.banner))) * 6) - 1)) * 3) + 28), 3051);
    if (width < 140) {
        width = 140;
    }
    int32_t spread = JSC_N(((FT.pt < 8) ? ((int64_t)((8 - FT.pt)) * 2) : 0), 3053);
    width = JSC_N((width + ((int64_t)spread * 2)), 3054);
    int32_t left = (160 - (width >> 1));
    int32_t right = ((left + width) - 1);
    int32_t height = (jsc_truthy_s(sub) ? 38 : 31);
    con_rect(jc, left, 41, width, height, 1);
    con_hline(jc, left, 41, width, 5);
    con_hline(jc, left, (40 + height), width, 5);
    con_vline(jc, left, 44, (height - 6), colour);
    con_vline(jc, right, 44, (height - 6), colour);
    con_text_c(jc, jsc_sval(&FT.banner), 160, 45, colour, 3);
    if (jsc_truthy_s(sub)) {
        con_text_c(jc, sub, 160, 70, (jsc_streq(sub, "CLEAN AUDIT") ? 11 : 3), 1);
    }
    if (finish) {
        int32_t remaining = (150 - FT.pt);
        con_hline(jc, (left + 1), (40 + height), cdiv(JSC_N(((int64_t)((width - 2)) * remaining), 3065), 150), 10);
    }
}

/* drawArenaFinale, games/final-demand/game.js:2770 */
static void drawArenaFinale(int32_t camX_3, int32_t front)
{
    int32_t t = FT.pt;
    struct tkg_newFighter_ret *l = P[(1 - FT.winner)];
    const struct tk_items_arena *prop = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_fmt("stage:%s", jsc_sval(&S.stage)), jc->tick))->arena;
    int32_t left = prop->back.ax;
    int32_t right = ((prop->back.w - prop->back.ax) - 1);
    static const int32_t poses[4] = { 28, 29, 23, 24 };
    for (int32_t i = 0; i < 4; i++) {
        const struct tk_spr *fr = (&fbank(l)->frames[poses[i]]);
        int32_t a = ((l->face < 0) ? ((fr->w - fr->ax) - 1) : fr->ax);
        int32_t b = ((fr->w - a) - 1);
        if (a > left) {
            left = a;
        }
        if (b > right) {
            right = b;
        }
    }
    int32_t x = ((l->x >> 8) - camX_3);
    if (x < (8 + left)) {
        x = (8 + left);
    }
    if (x > (312 - right)) {
        x = (312 - right);
    }
    int32_t lip = (216 - prop->front.ay);
    if (!front) {
        if (t >= 18) {
            con_blit(jc, (const con_sprite_t *)((&prop->back)), x, 216, 0, NULL);
        }
        if (t < 84) {
            int32_t age = (t - 18);
            const struct tk_spr *fr = (&fbank(l)->frames[((t < 18) ? ((t < 14) ? 28 : 29) : ((age < 18) ? 23 : 24))]);
            int32_t sy = 228;
            if ((t >= 18) && (t < 50)) {
                sy -= (JSC_I32(((int64_t)(((int64_t)age * (32 - age))) * 70)) >> 8);
            } else if (t >= 50) {
                sy = JSC_N((sy + ((int64_t)((t - 50)) * 6)), 2787);
            }
            if ((sy - fr->ay) < 48) {
                sy = (48 + fr->ay);
            }
            int32_t top = (sy - fr->ay);
            struct tkg_newFighter_ret *w = P[FT.winner];
            int32_t origin = JSC_N((((w->x >> 8) - camX_3) + ((int64_t)(w->face) * ((w->d->width + l->d->width) + 4))), 2790);
            int32_t victimX = ((t < 18) ? origin : ((t < 50) ? (origin + (JSC_I32(((int64_t)((x - origin)) * (t - 18))) >> 5)) : x));
            int32_t h = fr->h;
            if ((t >= 50) && ((top + h) > lip)) {
                h = (lip - top);
            }
            if (h > 0) {
                struct tk_spr cut = (struct tk_spr){ .w = fr->w, .h = h, .ax = fr->ax, .ay = fr->ay, .data = fr->data, .data_len = fr->data_len };
                con_blit(jc, (const con_sprite_t *)((&cut)), victimX, sy, (l->face < 0), tk_K_REMAP.items[l->slot]);
                con_shade(jc, (const con_sprite_t *)((&cut)), victimX, sy, (l->face < 0), (const uint8_t *const *)(((l->face < 0) ? LIGHT_L : LIGHT_R)));
            }
        }
        return;
    }
    if (t >= 18) {
        con_blit(jc, (const con_sprite_t *)((&prop->front)), x, 216, 0, NULL);
    }
    if (t < 60) {
        return;
    }
    int32_t age = (t - 60);
    for (int32_t i = 0; i < 24; i++) {
        int32_t life = JSC_N((age - ((int64_t)i * 2)), 2806);
        if ((life < 0) || (life > 72)) {
            continue;
        }
        int32_t dx = JSC_N(((((int64_t)i * 23) % 85) - 42), 2808);
        int32_t px = ((x + dx) + (JSC_I32(((int64_t)dx * life)) >> 7));
        int32_t py = (217 - (JSC_I32(((int64_t)life * (72 - life))) >> 5));
        if (FT.finFx == 6) {
            finalePaper(px, py, (3 + (i & 3)), (5 + (i & 3)));
        } else {
            int32_t r = (2 + (i & 3));
            con_frame(jc, (px - r), (py - r), JSC_I32(((int64_t)r * 2)), JSC_I32(((int64_t)r * 2)), ((i & 1) ? 28 : 30));
            con_rect(jc, (px - 1), ((py - r) + 1), 2, 2, 17);
        }
    }
    if ((FT.finFx == 7) && (age < 110)) {
        finaleRing(x, 218, 46, 5, 29, JSC_N(((int64_t)t * 3), 2817));
    }
}

/* drawClerk, games/final-demand/game.js:3134 */
static void drawClerk(void)
{
    if (!(CLERK.t) || (FT.phase != 1)) {
        return;
    }
    int32_t t = (96 - CLERK.t);
    int32_t slide = JSC_N(((t < 12) ? (72 - ((int64_t)t * 6)) : ((t > 84) ? ((int64_t)((t - 84)) * 6) : 0)), 3136);
    int32_t x = (CLERK.side ? (286 + slide) : (34 - slide));
    int32_t frame = ((t < 16) ? 0 : ((t < 36) ? 1 : 2));
    con_blit(jc, (const con_sprite_t *)((&FINAL_DEMAND_ASSETS.effects.clerk[frame])), x, 228, !(!(CLERK.side)), NULL);
    if ((t >= 36) && (t <= 84)) {
        con_rect(jc, (x - 33), 151, 66, 13, 1);
        con_text_c(jc, "DULY NOTED.", x, 154, 10, 1);
    }
}

/* drawShadow, games/final-demand/game.js:2521 */
static void drawShadow(struct tkg_newFighter_ret *f_9, int32_t camX_4, int32_t oy_3)
{
    if ((f_9->vanish > 0) || (f_9->s == 20)) {
        return;
    }
    int32_t h = (f_9->y >> 8);
    int32_t sc = ((h > 60) ? 1 : ((h > 25) ? 2 : 3));
    int32_t sx = fighterScreenX(f_9, camX_4);
    for (int32_t r = 0; r < 4; r++) {
        int32_t w = (JSC_I32(((int64_t)(tk_K_SHADOW.items[(r + 2)]) * sc)) >> 1);
        wgHline((sx - w), (((227 + r) + oy_3) - 1), JSC_N(((int64_t)w * 2), 2526), 24);
    }
}

/* drawFighter, games/final-demand/game.js:2445 */
static void drawFighter(struct tkg_newFighter_ret *f_10, int32_t camX_5, int32_t oy_4)
{
    if ((f_10->vanish > 0) || (f_10->s == 20)) {
        return;
    }
    const struct tk_spr *spr = sprite(f_10);
    int32_t sx = fighterScreenX(f_10, camX_5);
    int32_t sy = ((228 - (f_10->y >> 8)) + oy_4);
    int32_t flash = ((f_10->flash > 0) ? (f_10->flash & 1) : (f_10->flash > 0));
    sceneSprite(spr, sx, sy, (f_10->face < 0), (flash ? FLASH : tk_K_REMAP.items[f_10->slot]), (flash ? NULL : ((f_10->face < 0) ? LIGHT_L : LIGHT_R)));
    if (enquiryHeld(f_10)) {
        drawEnquiry(f_10, spr, sx, sy);
    }
    if (trustPhase(f_10) == 1) {
        drawTrust(f_10, sx, sy);
    }
    if (armourPhase(f_10) == 1) {
        drawArmour(f_10, sx, sy);
    }
}

/* drawBossCharge, games/final-demand/game.js:2531 */
static void drawBossCharge(struct tkg_newFighter_ret *f_11, int32_t camX_6, int32_t oy_5)
{
    if (((((!(f_11->d->boss) || (f_11->s != 6)) || !((f_11->special != NULL))) || (f_11->si != 0)) || f_11->seq[2]) || f_11->vanish) {
        return;
    }
    const struct tk_fighters_specials *sp = f_11->special;
    int32_t p = cdiv(JSC_N(((int64_t)((f_11->sk + 1)) * 16), 2533), f_11->seq[1]);
    int32_t face = f_11->face;
    int32_t x = ((f_11->x >> 8) - camX_6);
    int32_t y = ((228 - (f_11->y >> 8)) + oy_5);
    if (jsc_streq(jsc_sval(&f_11->id), "redacted")) {
        if (sp->kind == 1) {
            x = JSC_N((x + ((int64_t)face * sp->chargeX)), 2537);
            y -= sp->spawnY;
            wgFrame((x - 8), (y - 11), 17, 22, 26);
            wgHline((x - 5), (y - 5), 11, 25);
            wgHline((x - 5), y, 11, 24);
            wgRect((x - 1), (y + 5), 3, 3, ((p > 10) ? 19 : 27));
        }
        return;
    }
    int32_t col = (jsc_streq(jsc_sval(&f_11->id), "vat") ? 30 : 28);
    if (sp->kind == 4) {
        x = JSC_N((x + ((int64_t)face * (f_11->d->width + 3))), 2547);
        y -= 5;
        for (int32_t j = 0; j < 3; j++) {
            for (int32_t r = 0; r < 4; r++) {
                int32_t c = ((p > ((int64_t)j * 5)) ? 18 : 23);
                wgRect(JSC_N((x + ((int64_t)face * ((((int64_t)j * 9) + 3) - r))), 2550), (y - r), 1, 1, c);
                wgRect(JSC_N((x + ((int64_t)face * ((((int64_t)j * 9) + 3) - r))), 2551), (y + r), 1, 1, c);
            }
        }
    } else if (sp->kind == 6) {
        x = JSC_N((x + ((int64_t)face * 35)), 2554);
        y -= 92;
        int32_t r = (17 - (p >> 1));
        wgVline((x - r), (y - 6), 13, col);
        wgVline((x + r), (y - 6), 13, col);
        wgHline((x - r), (y - 6), 5, col);
        wgHline((x - r), (y + 6), 5, col);
        wgHline(((x + r) - 4), (y - 6), 5, col);
        wgHline(((x + r) - 4), (y + 6), 5, col);
    } else if ((sp->kind == 1) && sp->low) {
        x = JSC_N((x + ((int64_t)face * sp->chargeX)), 2560);
        y -= sp->spawnY;
        for (int32_t j = 0; j < 3; j++) {
            int32_t w = JSC_N(((4 + p) + ((int64_t)j * 5)), 2562);
            wgHline((x - (w >> 1)), JSC_N(((y - 4) + ((int64_t)j * 3)), 2563), w, ((j == 1) ? col : 29));
        }
        wgRect((x - 1), (y - 3), 3, 6, ((f_11->sk & 2) ? col : 16));
    } else if (sp->kind == 1) {
        x = JSC_N((x + ((int64_t)face * sp->chargeX)), 2567);
        y -= sp->spawnY;
        int32_t r = (22 - p);
        for (int32_t j = 0; j < 6; j++) {
            int32_t a = (JSC_I32((((int64_t)j * 43) + ((int64_t)(f_11->sk) * 9))) & 255);
            int32_t px = (x + (JSC_I32(((int64_t)(fx_sin(a)) * r)) >> 8));
            int32_t py = (y + (JSC_I32(((int64_t)(fx_sin(((a + 64) & 255))) * r)) >> 8));
            if (jsc_streq(jsc_sval(&f_11->id), "vat")) {
                wgRect(px, py, 2, 2, col);
            } else {
                wgFrame((px - 1), (py - 1), 3, 3, col);
            }
        }
        int32_t n = (2 + (p >> 2));
        wgHline((x - n), y, JSC_N((((int64_t)n * 2) + 1), 2576), 16);
        wgVline(x, (y - n), JSC_N((((int64_t)n * 2) + 1), 2576), col);
    } else if (sp->kind == 3) {
        y -= 86;
        int32_t r = (23 - p);
        wgVline((x - r), (y - 14), 29, col);
        wgVline((x + r), (y - 14), 29, col);
        wgHline((x - r), (y - 14), 6, col);
        wgHline(((x + r) - 5), (y + 14), 6, col);
        wgHline((x - 4), (y - r), 9, 20);
        wgHline((x - 4), (y + r), 9, 20);
    }
}

/* drawShot, games/final-demand/game.js:2588 */
static void drawShot(struct tkg_SHOTS *s_2, int32_t camX_7, int32_t oy_6)
{
    int32_t x = ((s_2->x >> 8) - camX_7);
    int32_t y = ((228 - s_2->y) + oy_6);
    int32_t ph = ((s_2->t >> 2) & 1);
    const struct tk_items *own = fbank(P[s_2->o]);
    int32_t k = s_2->mv->shotArt;
    const struct tk_items_shots *art = (((((own != NULL) && (own->shots != NULL)) && (k >= 0)) && (k < own->shots_len)) ? (&own->shots[k]) : NULL);
    const struct tk_spr *spr = ((art != NULL) ? (&art->flight[((s_2->t >> 2) & 3)]) : ((own != NULL) ? (&own->frames[tk_K_SHOT_F.items[((s_2->t >> 2) & 3)]]) : NULL));
    if ((spr != NULL) && (spr->w > 1)) {
        sceneSprite(spr, x, y, (s_2->vx < 0), tk_K_REMAP.items[s_2->o], NULL);
        return;
    }
    switch (s_2->shot) {
    case 0: {
        wgRect((x - 10), (y - 6), 20, 12, 29);
        wgFrame((x - 10), (y - 6), 20, 12, 28);
        wgText("!", (x - 2), (y - 3), (ph ? 16 : 17), 1);
        break;
    }
    case 1: {
        wgRect((x - 14), (y - 2), 28, 4, 20);
        wgRect((x - 8), (y - 4), 16, 8, (ph ? 16 : 21));
        break;
    }
    case 2: {
        for (int32_t i = 0; i < 3; i++) {
            wgRect(JSC_N(((x - 9) + ((int64_t)i * 6)), 2599), JSC_N(((y - 4) - ((int64_t)(((ph + i) & 1)) * 3)), 2599), 4, JSC_N((6 + ((int64_t)(((ph + i) & 1)) * 3)), 2599), 18);
        }
        break;
    }
    case 3: {
        wgRect((x - 7), (y - 4), 14, 8, (s_2->decoy ? 23 : 25));
        wgRect((x - 5), (y - 2), 10, 4, 22);
        break;
    }
    case 4: {
        if (ph) {
            wgRect((x - 9), (y - 2), 18, 4, 25);
        } else {
            wgRect((x - 2), (y - 9), 4, 18, 25);
        }
        break;
    }
    case 5: {
        wgRect((x - 7), (y - 7), 14, 14, 30);
        wgRect((x - 5), (y - 5), 10, 10, 25);
        wgVline(x, (y - 4), 4, 24);
        wgHline(x, y, 4, 24);
        break;
    }
    case 7: {
        wgRect((x - 9), (y - 6), 18, 12, 26);
        wgRect((x - 8), (y - 5), 16, 10, 25);
        wgHline((x - 5), (y - 2), 10, 24);
        wgRect((x + (ph ? 3 : 2)), (y + 1), 3, 3, 27);
        break;
    }
    default: {
        for (int32_t i = 0; i < 4; i++) {
            wgRect(JSC_N(((x - 12) + ((int64_t)i * 6)), 2607), ((y - 3) + ((s_2->t + i) & 3)), 4, 4, ((i & 1) ? 28 : 29));
        }
        break;
    }
    }
}

/* drawFx, games/final-demand/game.js:2636 */
static void drawFx(struct tkg_FXL *e, int32_t camX_8, int32_t oy_7)
{
    int32_t x = (e->x - camX_8);
    int32_t y = (e->y + oy_7);
    int32_t t = e->t;
    if (e->k == 9) {
        int32_t col = ((t < 4) ? 3 : 11);
        for (int32_t side = (-1); side <= 1; side += 2) {
            int32_t px = JSC_N((x + ((int64_t)side * (4 + ((int64_t)t * 2)))), 2641);
            wgVline(px, (y - 6), 13, col);
            wgHline(((side < 0) ? px : (px - 4)), (y - 7), 5, col);
            wgHline(((side < 0) ? px : (px - 4)), (y + 7), 5, col);
            wgHline(JSC_N(((px + ((int64_t)side * 5)) - 1), 2644), (y - t), 3, col);
        }
        return;
    }
    if (e->k == 8) {
        int32_t radius = JSC_N((5 + ((int64_t)t * (e->broken ? 3 : 2))), 2649);
        int32_t col = ((t < 3) ? 17 : ((t < 7) ? 30 : 19));
        for (int32_t i = 0; i < 8; i++) {
            int32_t angle = JSC_N((((int64_t)i * 32) + 16), 2651);
            int32_t px = JSC_N(((x + (JSC_I32(((int64_t)(fx_sin(angle)) * radius)) >> 8)) + ((int64_t)(e->face) * t)), 2651);
            int32_t py = ((y + (JSC_I32(((int64_t)(fx_sin(((angle + 64) & 255))) * radius)) >> 8)) + (JSC_I32(((int64_t)t * t)) >> 4));
            wgHline((px - 1), py, 3, col);
            wgPixel(px, (py - 1), col);
        }
        if (t < 7) {
            for (int32_t side = (-1); side <= 1; side += 2) {
                int32_t split = (e->broken ? (t + 2) : 0);
                int32_t px = JSC_N((x + ((int64_t)side * (5 + split))), 2655);
                wgVline(px, (y - 5), 11, col);
                wgHline(((side < 0) ? px : (px - 3)), (y - 7), 4, col);
                wgHline(((side < 0) ? px : (px - 3)), (y + 7), 4, col);
            }
        }
        return;
    }
    if (e->k == 7) {
        int32_t spread = (e->arrival ? (14 - t) : t);
        int32_t bright = (t < 8);
        if (e->style == 0) {
            for (int32_t i = 0; i < 12; i++) {
                int32_t px = JSC_N((x + ((int64_t)(((i % 3) - 1)) * (9 + ((int64_t)spread * 2)))), 2667);
                int32_t py = JSC_N(((((y - e->h) + 12) + ((int64_t)(cdiv(i, 3)) * 25)) - spread), 2667);
                wgRect((px - 3), py, 6, 4, (bright ? 25 : 26));
                wgHline((px - 2), (py + 2), 4, 30);
            }
        } else if (e->style == 1) {
            int32_t radius = JSC_N((10 + ((int64_t)spread * 2)), 2672);
            for (int32_t ring = 0; ring < 2; ring++) {
                for (int32_t i = 0; i < 24; i++) {
                    int32_t angle = cdiv(JSC_N(((int64_t)i * 256), 2674), 24);
                    int32_t px = (x + (JSC_I32(((int64_t)(fx_sin(angle)) * radius)) >> 8));
                    int32_t py = JSC_N((((y - 3) - ((int64_t)ring * 20)) + (JSC_I32(((int64_t)(fx_sin(((angle + 64) & 255))) * (4 + (spread >> 2)))) >> 8)), 2674);
                    wgHline(px, py, 2, (bright ? 20 : 21));
                }
            }
            for (int32_t i = 0; i < 6; i++) {
                int32_t side = ((i & 1) ? 1 : (-1));
                int32_t px = JSC_N((x + ((int64_t)side * ((8 + spread) + ((int64_t)i * 2)))), 2678);
                int32_t py = JSC_N((((y - 12) - ((int64_t)i * 14)) - ((int64_t)spread * 2)), 2678);
                wgFrame((px - 1), (py - 1), 3, 3, (bright ? 20 : 21));
            }
        } else if (e->style == 2) {
            for (int32_t i = 0; i < 6; i++) {
                int32_t side = ((i & 1) ? 1 : (-1));
                int32_t px = JSC_N((x + ((int64_t)side * ((8 + ((int64_t)spread * 2)) + ((int64_t)i * 2)))), 2683);
                int32_t py = JSC_N((((y - 22) - ((int64_t)i * 16)) - spread), 2683);
                int32_t wing = (((t + i) & 2) ? 2 : (-2));
                wgRect((px - 1), (py - 1), 3, 3, 27);
                wgHline((px - 5), (py + wing), 4, (bright ? 30 : 27));
                wgHline((px + 2), (py + wing), 4, (bright ? 30 : 27));
            }
        } else if (e->style == 4) {
            for (int32_t i = 0; i < 6; i++) {
                int32_t side = ((i & 1) ? 1 : (-1));
                int32_t px = JSC_N((x + ((int64_t)(((int64_t)side * spread)) * 2)), 2690);
                int32_t py = JSC_N((((y - e->h) + 10) + ((int64_t)i * 19)), 2690);
                wgRect((px - 14), py, 28, 5, (bright ? 25 : 26));
                wgHline((px - 11), (py + 2), 22, 24);
                wgPixel((px + 12), (py + 4), 27);
            }
        } else {
            for (int32_t i = 0; i < 5; i++) {
                int32_t px = JSC_N((x + ((int64_t)((i - 2)) * (7 + spread))), 2697);
                int32_t py = JSC_N((((y - e->h) + 10) + ((((int64_t)i * 23) + ((int64_t)spread * 5)) % (e->h - 20))), 2697);
                wgRect(px, py, 2, 8, (bright ? 28 : 29));
                wgHline((px - 3), (py + 3), 8, (bright ? 20 : 29));
            }
            wgFrame(((x - 16) - spread), (y - 7), JSC_N((33 + ((int64_t)spread * 2)), 2701), 5, (bright ? 28 : 29));
        }
        return;
    }
    if (e->k == 6) {
        int32_t radius = JSC_N((8 + ((int64_t)t * 3)), 2706);
        int32_t colour = ((t < 3) ? 17 : ((t < 7) ? 30 : 27));
        for (int32_t i = 0; i < 8; i++) {
            int32_t angle = JSC_N((((int64_t)i * 32) + 16), 2708);
            int32_t dx = (JSC_I32(((int64_t)(fx_sin(angle)) * radius)) >> 8);
            int32_t dy = (JSC_I32(((int64_t)(fx_sin(((angle + 64) & 255))) * radius)) >> 8);
            wgPixel((x + dx), ((y + dy) - 2), colour);
            wgPixel((x + dx), ((y + dy) + 2), colour);
            wgPixel(((x + dx) - 2), (y + dy), colour);
            wgPixel(((x + dx) + 2), (y + dy), colour);
        }
        int32_t tail = JSC_N((x - ((int64_t)(e->face) * (radius >> 1))), 2712);
        wgHline(((e->face > 0) ? tail : (tail - 7)), y, 8, colour);
        return;
    }
    if (e->k == 5) {
        enquiryBrackets((x - t), (y - (t >> 1)), JSC_N((e->w + ((int64_t)t * 2)), 2717), JSC_N((e->h + ((int64_t)((t >> 1)) * 2)), 2717), ((t < 4) ? 20 : 21));
        return;
    }
    if (e->k == 4) {
        int32_t spread = JSC_N(((e->w >> 1) + ((int64_t)t * (((e->heavy || (e->style == 1)) || (e->style == 3)) ? 2 : 1))), 2721);
        if (e->style == 2) {
            int32_t c = ((t < 4) ? 28 : 29);
            int32_t len = ((t < 8) ? (8 - (t >> 1)) : 2);
            for (int32_t side = (-1); side <= 1; side += 2) {
                int32_t px = JSC_N((x + ((int64_t)side * spread)), 2726);
                wgHline(((side < 0) ? ((px - len) + 1) : px), y, len, c);
                if (t < 7) {
                    wgVline(px, (y - 2), 2, c);
                }
                if (t < 10) {
                    wgPixel(JSC_N((x + ((int64_t)side * (spread - 4))), 2729), ((y - 3) - (t >> 2)), 29);
                }
            }
        } else {
            int32_t count = (((e->heavy || (e->style == 1)) || (e->style == 3)) ? 3 : 2);
            for (int32_t side = (-1); side <= 1; side += 2) {
                for (int32_t i = 0; i < count; i++) {
                    int32_t size = ((t < 5) ? 3 : ((t < 10) ? 2 : 1));
                    int32_t reach = JSC_N((spread + ((int64_t)i * 5)), 2734);
                    int32_t lift = ((JSC_I32(((int64_t)t * (14 - t))) >> 4) + i);
                    wgRect(((side < 0) ? (((x - reach) - size) + 1) : (x + reach)), ((y - lift) - size), size, size, ((t < 5) ? 22 : 23));
                }
            }
            if ((e->style == 1) && (t < 5)) {
                wgHline((x - spread), y, JSC_N((((int64_t)spread * 2) + 1), 2738), 23);
            }
            if ((e->style == 3) && (t < 4)) {
                int32_t heel = ((e->w >> 1) - 2);
                wgHline(((x - heel) - 3), y, 7, 23);
                wgHline(((x + heel) - 3), y, 7, 23);
            }
        }
        return;
    }
    if (e->k == 3) {
        const struct tk_items_shots *art = (&fbank(P[e->o])->shots[e->art]);
        int32_t k = ((t < 3) ? 0 : ((t < 5) ? 1 : ((t < 8) ? 2 : 3)));
        sceneSprite((&art->burst[k]), x, y, (e->face < 0), tk_K_REMAP.items[e->o], NULL);
        return;
    }
    if (1 && (e->k < 2)) {
        int32_t k = ((t > 10) ? 10 : t);
        drawContact(e, x, y);
        if (e->k == 0) {
            sceneSprite((&FINAL_DEMAND_ASSETS.effects.spark[(e->face ? (e->strong ? tk_K_CONTACT_HEAVY.items : tk_K_CONTACT_HIT.items) : tk_K_SPARK_HIT.items)[k]]), x, y, (e->face < 0), 0, NULL);
        } else {
            sceneSprite((&FINAL_DEMAND_ASSETS.effects.spark[tk_K_SPARK_BLOCK.items[k]]), x, y, (e->face < 0), BLOCKED, NULL);
        }
        return;
    }
    if (e->k == 0) {
        int32_t r = JSC_N((3 + ((int64_t)t * 2)), 2760);
        int32_t c = ((t < 3) ? 16 : ((t < 6) ? 17 : 18));
        wgHline((x - r), y, JSC_N((((int64_t)r * 2) + 1), 2761), c);
        wgVline(x, (y - r), JSC_N((((int64_t)r * 2) + 1), 2761), c);
        if (t > 1) {
            for (int32_t i = 1; i < r; i += 2) {
                wgPixel((x - i), (y - i), c);
                wgPixel((x + i), (y - i), c);
                wgPixel((x - i), (y + i), c);
                wgPixel((x + i), (y + i), c);
            }
        }
    } else if (e->k == 1) {
        int32_t r = (2 + t);
        wgFrame((x - r), (y - r), JSC_N((((int64_t)r * 2) + 1), 2765), JSC_N((((int64_t)r * 2) + 1), 2765), ((t < 4) ? 16 : 20));
    } else {
        for (int32_t i = 0; i < 4; i++) {
            wgRect(JSC_N((((x - 14) + ((int64_t)i * 8)) - t), 2767), ((y - 2) - (t >> 1)), 3, 2, 22);
        }
    }
}

/* drawSettlement, games/final-demand/game.js:2954 */
static void drawSettlement(int32_t camX_9)
{
    if (FT.pt < 72) {
        return;
    }
    struct tkg_newFighter_ret *f = P[FT.winner];
    int32_t x = JSC_N((((f->x >> 8) - camX_9) + ((int64_t)(f->face) * 40)), 2956);
    int32_t age = (FT.pt - 72);
    for (int32_t i = 0; i < 8; i++) {
        int32_t t = JSC_N(((age + ((int64_t)i * 13)) % 96), 2959);
        if (t < 64) {
            con_pixel(jc, (x + (JSC_I32(((int64_t)(fx_sin((JSC_I32((((int64_t)i * 32) + age)) & 255))) * (18 + (t >> 2)))) >> 8)), (166 - (t >> 1)), ((i & 1) ? 11 : 10));
        }
    }
}

/* drawFinale, games/final-demand/game.js:2819 */
static void drawFinale(int32_t camX_10)
{
    int32_t t = FT.pt;
    struct tkg_newFighter_ret *l = P[(1 - FT.winner)];
    int32_t x = ((l->x >> 8) - camX_10);
    int32_t impact = (t >= 72);
    int32_t settle = ((t > 88) ? 0 : ((88 - t) & 3));
    const struct tk_spr *prop = fbank(P[FT.winner])->finale;
    int32_t base = (222 + (impact ? settle : 0));
    switch (FT.finFx) {
    case 0: {
        {
            for (int32_t i = 0; i < 18; i++) {
                int32_t age = JSC_N(((t + ((int64_t)i * 11)) % 100), 2826);
                int32_t angle = (JSC_I32((((int64_t)i * 43) + ((int64_t)t * 3))) & 255);
                if (!impact || (age < 24)) {
                    int32_t px = (x + (JSC_I32(((int64_t)(fx_sin(angle)) * (impact ? 46 : 62))) >> 8));
                    int32_t py = JSC_N(((55 + age) + (((int64_t)i * 13) % 45)), 2829);
                    finalePaper(px, py, 10, 8);
                }
            }
            if (t >= 48) {
                con_blit(jc, (const con_sprite_t *)(prop), x, JSC_I32((base + (impact ? 0 : ((int64_t)((72 - t)) * 5)))), 0, NULL);
            }
            if (impact) {
                con_text_c(jc, "FILED", x, ((base - prop->ay) + 56), 27, 1);
            }
            break;
        }
    }
    case 1: {
        {
            if (!impact) {
                int32_t scan = JSC_N((95 + (((int64_t)t * 3) % 118)), 2839);
                con_hline(jc, (x - 48), scan, 96, 27);
                con_hline(jc, (x - 48), (scan + 1), 96, 19);
                for (int32_t i = 0; i < 4; i++) {
                    int32_t px = (x + ((i & 1) ? 42 : (-52)));
                    int32_t py = JSC_N((108 + ((int64_t)((i >> 1)) * 65)), 2842);
                    con_frame(jc, px, py, 10, 14, 27);
                    con_rect(jc, (px + 3), (py + 4), 4, 4, 19);
                }
            }
            if (t >= 36) {
                int32_t y = JSC_N((impact ? base : (42 + ((int64_t)((t - 36)) * 5))), 2847);
                con_blit(jc, (const con_sprite_t *)(prop), x, y, 0, NULL);
                if (impact) {
                    con_text_c(jc, "AUDITED", x, ((y - prop->ay) + 59), 27, 1);
                    con_text_c(jc, "NO EXCEPTIONS", x, ((y - prop->ay) + 91), 24, 1);
                }
            }
            break;
        }
    }
    case 2: {
        {
            int32_t open = (impact ? 43 : (43 + ((72 - t) >> 1)));
            if (impact) {
                con_blit(jc, (const con_sprite_t *)(prop), x, base, 0, NULL);
                con_text_c(jc, "SEIZED", x, ((base - prop->ay) + 82), 27, 1);
                break;
            }
            for (int32_t side = (-1); side <= 1; side += 2) {
                int32_t px = JSC_N(((x + ((int64_t)side * open)) - 9), 2861);
                con_rect(jc, px, 116, 18, 104, 24);
                con_frame(jc, px, 116, 18, 104, 22);
                for (int32_t j = 0; j < 6; j++) {
                    con_rect(jc, (px + 3), JSC_I32((122 + ((int64_t)j * 16))), 12, 7, ((j & 1) ? 30 : 23));
                }
                con_rect(jc, ((side < 0) ? (px + 12) : (px - 8)), 117, 14, 10, 22);
                con_rect(jc, ((side < 0) ? (px + 12) : (px - 8)), 208, 14, 10, 22);
            }
            break;
        }
    }
    case 3: {
        {
            int32_t radius = (impact ? (58 - ((t - 72) >> 2)) : (22 + (t >> 1)));
            int32_t r = ((radius < 24) ? 24 : radius);
            for (int32_t j = 0; j < 4; j++) {
                finaleRing(x, JSC_N((210 - ((int64_t)j * 3)), 2871), JSC_N((r + ((int64_t)j * 3)), 2871), JSC_N((9 + ((int64_t)j * 2)), 2871), ((j & 1) ? 20 : 29), JSC_N((t + ((int64_t)j * 12)), 2871));
            }
            for (int32_t i = 0; i < 16; i++) {
                int32_t angle = (JSC_I32((((int64_t)i * 16) + ((int64_t)t * 3))) & 255);
                int32_t px = (x + (JSC_I32(((int64_t)(fx_sin(angle)) * 51)) >> 8));
                int32_t py = (149 + (JSC_I32(((int64_t)(fx_sin(((angle + 64) & 255))) * 52)) >> 8));
                if (!impact || (t < 106)) {
                    finalePaper(px, py, 7, 5);
                }
            }
            if (impact) {
                int32_t lift = ((t < 100) ? (100 - t) : 0);
                int32_t y = (base + lift);
                con_blit(jc, (const con_sprite_t *)(prop), x, y, 0, NULL);
                con_text_c(jc, "STRUCK", x, ((y - prop->ay) + 55), 27, 1);
                con_text_c(jc, "OFF", x, ((y - prop->ay) + 66), 27, 1);
            }
            break;
        }
    }
    case 4: {
        {
            if (t < 24) {
                break;
            }
            int32_t y = JSC_N((base + (impact ? 0 : ((int64_t)((72 - t)) * 2))), 2888);
            int32_t left = (x - 33);
            int32_t top = ((y - prop->ay) + 27);
            con_blit(jc, (const con_sprite_t *)(prop), x, y, 0, NULL);
            for (int32_t i = 1; i < 4; i++) {
                con_hline(jc, left, JSC_I32((top + ((int64_t)i * 11))), 66, 5);
            }
            for (int32_t i = 1; i < 5; i++) {
                con_vline(jc, JSC_I32((left + ((int64_t)i * 13))), top, 43, 5);
            }
            for (int32_t i = 0; i < 8; i++) {
                if (t < ((int64_t)i * 6)) {
                    continue;
                }
                int32_t high = JSC_N((5 + ((int64_t)i * 4)), 2894);
                int32_t px = JSC_N(((left + 3) + ((int64_t)i * 8)), 2894);
                int32_t bottom = (top + 43);
                int32_t h = (impact ? (2 + (7 - i)) : high);
                con_vline(jc, (px + 1), ((bottom - h) - 3), (h + 4), (impact ? 27 : 28));
                con_rect(jc, px, (bottom - h), 3, h, (impact ? 27 : 29));
            }
            if (impact) {
                con_rect(jc, (x - 12), (top + 2), 24, 27, 24);
                con_text_c(jc, "0", x, (top + 5), 19, 3);
                for (int32_t i = 0; i < 16; i++) {
                    int32_t age = JSC_N(((t - 72) + ((int64_t)i * 3)), 2902);
                    if (age < 90) {
                        int32_t px = JSC_N(((x - 58) + (((int64_t)i * 23) % 116)), 2903);
                        int32_t py = (86 + (JSC_I32(((int64_t)age * age)) >> 5));
                        con_rect(jc, px, py, 4, 5, ((i & 1) ? 30 : 18));
                    }
                }
            }
            break;
        }
    }
    case 5: {
        {
            if (!impact) {
                for (int32_t i = 0; i < 7; i++) {
                    con_hline(jc, JSC_I32(((x - 39) + ((int64_t)i * 4))), JSC_I32((101 - ((int64_t)i * 5))), JSC_I32((78 - ((int64_t)i * 8))), 30);
                }
                con_rect(jc, (x - 43), 101, 5, 121, 23);
                con_rect(jc, (x + 38), 101, 5, 121, 23);
                int32_t w = (JSC_I32(((int64_t)t * 139)) >> 8);
                con_rect(jc, (x - 38), 101, w, 120, 24);
                con_frame(jc, (x - 38), 101, w, 120, 30);
                con_rect(jc, ((x + 38) - w), 101, w, 120, 24);
                con_frame(jc, ((x + 38) - w), 101, w, 120, 30);
            }
            if (impact) {
                con_blit(jc, (const con_sprite_t *)(prop), x, base, 0, NULL);
                con_text_c(jc, "TRUST", x, ((base - prop->ay) + 52), 24, 1);
                con_text_c(jc, "REVOKED", x, ((base - prop->ay) + 62), 27, 1);
                for (int32_t i = 0; i < 6; i++) {
                    int32_t age = JSC_N(((t - 72) + ((int64_t)i * 5)), 2921);
                    int32_t px = (x + (JSC_I32(((int64_t)(((i & 1) ? 1 : (-1))) * age)) >> 1));
                    int32_t py = (108 - (JSC_I32((age + ((int64_t)i * 9))) >> 2));
                    if (age < 110) {
                        int32_t wing = ((JSC_I32((t + ((int64_t)i * 3))) & 8) ? 2 : (-2));
                        con_rect(jc, (px - 1), py, 3, 4, 23);
                        con_hline(jc, (px - 6), (py + wing), 5, 23);
                        con_hline(jc, (px + 2), (py + wing), 5, 23);
                    }
                }
            }
            break;
        }
    }
    default: {
        break;
    }
    }
}

/* drawFinaleTitles, games/final-demand/game.js:2942 */
static void drawFinaleTitles(void)
{
    struct tkg_newFighter_ret *f = P[FT.winner];
    const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&f->id)));
    const struct tk_fighters_finisher *settlement = ((FT.finFx >= 8) ? f->d->settlement : NULL);
    const struct tk_fighters_finisher *arena = (((FT.finFx >= 6) && (FT.finFx < 8)) ? stageById(jsc_sval(&S.stage))->finisher : NULL);
    static const char *const setup[6] = { "ONE LAST RETURN.", "THE EVIDENCE IS COMPLETE.", "THIS PROPERTY HAS BEEN SEIZED.", "NO FORWARDING ADDRESS.", "PAST PERFORMANCE GUARANTEES NOTHING.", "YOUR NAME IS NO LONGER ON THE DEED." };
    con_rect(jc, 0, 0, 320, 41, 1);
    con_hline(jc, 8, 40, 304, 10);
    con_text_c(jc, ((settlement != NULL) ? "SETTLEMENT" : ((arena != NULL) ? "ARENA DEMAND" : "FINAL NOTICE")), 160, 6, ((settlement != NULL) ? 11 : 4), 1);
    int32_t impact = (FT.pt >= ((arena != NULL) ? 84 : 72));
    con_text_c(jc, jsc_sval(&FT.finName), 160, 20, (impact ? 10 : 3), 2);
    if (settlement != NULL) {
        con_rect(jc, 0, 41, 320, 20, 1);
        con_text_c(jc, (impact ? settlement->victory : settlement->setup), 160, 48, 4, 1);
    } else {
        footer(((arena != NULL) ? (impact ? arena->victory : arena->setup) : (impact ? lore->victory : setup[FT.finFx])));
    }
}

/* drawHud, games/final-demand/game.js:2987 */
static void drawHud(void)
{
    int32_t lab = ((S.kind == 2) ? ((((TRAIN.drill ? TRAIN.drill : TRAIN.display) ? (TRAIN.drill ? TRAIN.drill : TRAIN.display) : (TRAIN.guide >= 0)) ? ((TRAIN.drill ? TRAIN.drill : TRAIN.display) ? (TRAIN.drill ? TRAIN.drill : TRAIN.display) : (TRAIN.guide >= 0)) : (TRAIN.pattern >= 0)) ? (((TRAIN.drill ? TRAIN.drill : TRAIN.display) ? (TRAIN.drill ? TRAIN.drill : TRAIN.display) : (TRAIN.guide >= 0)) ? ((TRAIN.drill ? TRAIN.drill : TRAIN.display) ? (TRAIN.drill ? TRAIN.drill : TRAIN.display) : (TRAIN.guide >= 0)) : (TRAIN.pattern >= 0)) : (TRIAL.index >= 0)) : (S.kind == 2));
    int32_t airborne = ((P[0]->y > 0) || (P[1]->y > 0));
    con_rect(jc, 0, 0, 320, 40, 1);
    con_hline(jc, 8, 39, 304, 5);
    bar(8, 132, P[0], 0);
    bar(180, 132, P[1], 1);
    con_text(jc, P[0]->d->short_, 8, 22, 3, 1);
    con_text_r(jc, P[1]->d->short_, 312, 22, 3, 1);
    for (int32_t i = 0; i < 2; i++) {
        for (int32_t k = 0; k < P[i]->wins; k++) {
            int32_t x = JSC_N((i ? (306 - ((int64_t)k * 10)) : (8 + ((int64_t)k * 10))), 2997);
            con_rect(jc, x, 31, 7, 7, 1);
            con_rect(jc, (x + 1), 32, 5, 5, 10);
        }
        struct tkg_newFighter_ret *f = P[i];
        if ((!lab && (f->comboT > 0)) && (f->comboShow > 1)) {
            const char *s = jsc_fmt("%d HITS / %d", (int)(f->comboShow), (int)(f->comboDamage));
            combatLabel(s, i, (airborne ? 200 : 44), 14);
        }
        struct tkg_newFighter_ret *grip = P[(1 - i)];
        if ((f->s == 13) && (grip->partner == f)) {
            int32_t open = (grip->throwBreak > 0);
            int32_t y = (lab ? 31 : (airborne ? 213 : 57));
            combatLabel((open ? ((f->pad->ai != NULL) ? "BREAK WINDOW" : "D: BREAK") : ((grip->throwKind == 2) ? "COMMAND GRAB" : "GRAB LOCKED")), i, y, (open ? 11 : 4));
            if (open) {
                con_hline(jc, (i ? 264 : 8), (y + 8), cdiv(JSC_N(((int64_t)(grip->throwBreak) * 48), 3009), 10), 11);
            }
        } else if (enquiryHeld(f)) {
            combatLabel("ENQUIRY HOLD", i, (lab ? 31 : (airborne ? 213 : 57)), 20);
        } else if (trustPhase(f)) {
            combatLabel(jsc_fmt("%s%s", f->special->name, ((trustPhase(f) == 1) ? " READY" : " RECOVERY")), i, (lab ? 31 : (airborne ? 213 : 57)), ((trustPhase(f) == 1) ? 30 : 4));
        } else if (armourPhase(f)) {
            combatLabel(((armourPhase(f) == 1) ? jsc_fmt("ARMOUR %d", (int)(f->armor)) : "ARMOUR SPENT"), i, (lab ? 31 : (airborne ? 213 : 57)), ((armourPhase(f) == 1) ? 30 : 4));
        } else if (f->impactT > 0) {
            combatLabel(jsc_sval(&f->impact), i, (lab ? 31 : (airborne ? 213 : 57)), 3);
        }
    }
    int32_t days = daysLeft(FT.ticks, 60);
    const char *ds = ((days < 10) ? jsc_fmt("0%d", (int)days) : jsc_fmt("%d", (int)days));
    int32_t pulse = (((((S.kind != 2) && (FT.phase == 1)) && (FT.ticks > 0)) && (days <= 10)) && (((FT.ticks - 1) % 60) >= 54));
    if (pulse) {
        con_frame(jc, 144, 3, 32, 34, 13);
    }
    con_text_c(jc, ((S.kind == 2) ? "--" : ds), 160, 8, 1, 2);
    con_text_c(jc, ((S.kind == 2) ? "--" : ds), 160, 7, (pulse ? 3 : ((days <= 10) ? 13 : 10)), 2);
    con_text_c(jc, "DAYS", 160, 23, 4, 1);
}

/* drawTrainingHud, games/final-demand/game.js:3249 */
static void drawTrainingHud(int32_t camX_11)
{
    if (TRAIN.display & 2) {
        drawBoxes(camX_11);
    }
    if (TRAIN.drill) {
        const struct tk_fighters_finisher *fin = practiceFinisher();
        int32_t dx = (((P[1]->x > P[0]->x) ? (P[1]->x - P[0]->x) : (P[0]->x - P[1]->x)) >> 8);
        int32_t ready = (fin->far ? (dx >= 110) : (dx <= ((fin->fx >= 6) ? throwReach(P[0], P[1], 80) : 80)));
        combatLabel(jsc_fmt("%s: %s", fin->name, command(fin->motion, fin->motion_len, fin->button, 0, 0)), 0, 44, 10);
        combatLabel((ready ? "RANGE READY" : (fin->far ? "MOVE BACK" : "MOVE CLOSER")), 0, 57, (ready ? 11 : 14));
    } else if (TRAIN.display == 4) {
        drawTimingHud(camX_11);
    } else if (TRIAL.index >= 0) {
        drawTrialHud(camX_11);
    } else if (TRAIN.guide >= 0) {
        struct tkg_newFighter_ret *f = P[0];
        const struct tk_fighters_specials *m = (&f->d->specials[TRAIN.guide]);
        struct tkg_newFighter_ret *high = ((f->y >= P[1]->y) ? f : P[1]);
        int32_t airborne = (high->y > 0);
        int32_t side = ((airborne && (((high->x >> 8) - camX_11) > 160)) ? 1 : 0);
        int32_t ready = guideReady(f, m);
        const char *prompt = (TRAIN.guideT ? jsc_fmt("DONE %d: ", (int)(TRAIN.guideCount)) : (ready ? jsc_fmt("PRESS %s: ", jsc_upper(tk_K_BTN.items[m->button])) : ((m->airOnly && !(f->y)) ? "JUMP, THEN " : "TRY: ")));
        combatLabel(jsc_fmt("%s%s", prompt, m->name), side, (airborne ? 200 : 44), (TRAIN.guideT ? 11 : 10));
        combatLabel(command(m->motion, m->motion_len, m->button, m->airOnly, f->face), side, (airborne ? 213 : 57), (ready ? 11 : 3));
    } else if (TRAIN.pattern >= 0) {
        struct tkg_newFighter_ret *rival = P[1];
        const struct tk_fighters_specials *m = patternMove(rival);
        struct tkg_newFighter_ret *high = ((P[0]->y >= rival->y) ? P[0] : rival);
        int32_t airborne = (high->y > 0);
        int32_t side = ((airborne && (((high->x >> 8) - camX_11) > 160)) ? 1 : 0);
        int32_t ready = (actionable(rival) ? (TRAIN.patternWait > 0) : actionable(rival));
        combatLabel(jsc_fmt("%s%s / %d", (ready ? jsc_fmt("NEXT %dS: ", (int)(daysLeft(TRAIN.patternWait, 60))) : "RIVAL: "), m->name, (int)(TRAIN.patternCount)), side, (airborne ? 200 : 44), 10);
        const char *tip = ((TRAIN.pattern >= 4) ? ((m->zone == 2) ? "CROUCH-BLOCK OR JUMP. WATCH RECOVERY." : ((m->zone == 0) ? "STAND-BLOCK. PUNISH THE RECOVERY." : "BLOCK HIGH OR LOW. WATCH RECOVERY.")) : ((TRAIN.pattern == 3) ? "TAP D AFTER THE GRAB. HOLDING D FAILS." : ((m->kind == 6) ? "JUMP OR INTERRUPT THE GRAB." : ((m->kind == 8) ? "PROJECTILES AND GRABS BEAT THIS COUNTER." : (m->armor ? "SHOTS AND GRABS BYPASS ARMOUR." : ((m->kind == 1) ? (m->low ? "JUMP OR CROUCH-BLOCK THE LOW SHOT." : "DUCK OR BLOCK THE SHOT. WATCH RECOVERY.") : "BLOCK, EVADE OR INTERRUPT. WATCH RECOVERY."))))));
        combatLabel(tip, side, (airborne ? 213 : 57), 3);
    } else if (TRAIN.display) {
        struct tkg_newFighter_ret *high = ((P[0]->y >= P[1]->y) ? P[0] : P[1]);
        int32_t airborne = (high->y > 0);
        int32_t side = ((airborne && (((high->x >> 8) - camX_11) > 160)) ? 1 : 0);
        combatLabel(jsc_fmt("%s / %s", jsc_sval(&TRAIN.move), tk_K_ZONE_NAMES.items[TRAIN.zone]), side, (airborne ? 200 : 44), 11);
        combatLabel(jsc_fmt("LAST %d  BEST %d / %d%s", (int)(TRAIN.damage), (int)(TRAIN.best), (int)(TRAIN.hits), ((TRAIN.hits == 1) ? " HIT" : " HITS")), side, (airborne ? 213 : 57), 4);
    }
    con_rect(jc, 0, 230, 320, 10, 1);
    if (TRIAL.index >= 0) {
        drawTrialSteps();
    } else if ((TRAIN.display == 4) && !(TRAIN.drill)) {
        con_text(jc, "READY", 8, 232, 11, 1);
        con_text(jc, "STARTUP", 46, 232, 10, 1);
        con_text(jc, "ACTIVE", 98, 232, 13, 1);
        con_text(jc, "RECOVER", 144, 232, 12, 1);
        con_text(jc, "LOCKED", 196, 232, 4, 1);
        con_text(jc, "1F/DOT", 252, 232, 3, 1);
    } else if (TRAIN.display & 1) {
        const char *line = "";
        for (int32_t i = 0; i < TRAIN.count; i++) {
            const char *s = inputLabel(TRAIN.inputs[(((TRAIN.head - 1) - i) & 7)]);
            const char *next = jsc_fmt("%s%s", s, (jsc_truthy_s(line) ? jsc_fmt("  %s", line) : ""));
            if (jsc_strlen(next) > 50) {
                break;
            }
            line = next;
        }
        con_text(jc, jsc_or_s(line, "INPUT HISTORY / RELATIVE TO FACING"), 8, 232, 3, 1);
    } else {
        con_text_c(jc, "SELECT RESET   START TRAINING LAB", 160, 232, 4, 1);
    }
}

/* drawOverlay, games/final-demand/game.js:3338 */
static void drawOverlay(int32_t camX_12)
{
    drawBoxes(camX_12);
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        con_text(jc, jsc_fmt("S%d HP%d", (int)(f->s), (int)(f->hp)), (i ? 200 : 8), 56, 3, 1);
    }
}

/* drawTrainingMenu, games/final-demand/game.js:3300 */
static void drawTrainingMenu(void)
{
    con_clear(jc, 1);
    con_hline(jc, 10, 7, 300, 10);
    con_text(jc, "TRAINING LAB", 12, 16, 10, 2);
    con_text(jc, "C: FILES / MOVES / LAB", 12, 36, 11, 1);
    con_text_r(jc, "PAUSED", 308, 36, 4, 1);
    con_hline(jc, 10, 48, 300, 5);
    static const char *const labels[6] = { "DUMMY", "OPPONENT", "DRILL", "DISPLAY", "RIVAL MOVE", "RESET POSITIONS" };
    static const char *values[6];
    int32_t values_len = 6;
    values[0] = ((TRAIN.pattern >= 0) ? "REPEAT MOVE" : tk_K_DUMMIES.items[TRAIN.dummy]);
    values[1] = P[1]->d->short_;
    values[2] = ((TRIAL.index >= 0) ? jsc_fmt("TRIAL: %s", FINAL_DEMAND_ASSETS.trials[TRIAL.index].name) : ((TRAIN.guide >= 0) ? jsc_fmt("GUIDE: %s", P[0]->d->specials[TRAIN.guide].name) : ((TRAIN.drill == 3) ? "SETTLEMENT" : ((TRAIN.drill == 2) ? "ARENA DEMAND" : (TRAIN.drill ? "FINAL DEMAND" : "FREE PRACTICE")))));
    values[3] = tk_K_DISPLAYS.items[TRAIN.display];
    values[4] = ((TRAIN.pattern == 3) ? "THROW" : ((TRAIN.pattern >= 0) ? patternMove(P[1])->name : "OFF"));
    values[5] = "A TO RESET";
    for (int32_t i = 0; i < 6; i++) {
        int32_t y = JSC_N((61 + ((int64_t)i * 21)), 3308);
        int32_t selected = (TRAIN.row == i);
        if (selected) {
            con_rect(jc, 8, (y - 4), 304, 17, 5);
            con_rect(jc, 8, (y - 4), 2, 17, 10);
        }
        con_text(jc, labels[i], 16, y, (selected ? 3 : 4), 1);
        con_text_r(jc, values[i], 304, y, (selected ? 10 : 11), 1);
    }
    static const char *const dummyTips[6] = { "A STILL TARGET FOR MOTIONS AND COMBOS.", "DUCK HIGH SHOTS. TRY MIDS AND LOWS.", "BLOCKS HIGH AND MID. TRY A LOW ATTACK.", "BLOCKS LOW AND MID. TRY AN AIR ATTACK.", "GUARD AFTER HIT TESTS GAPS IN YOUR COMBO.", "A LEVEL-THREE RIVAL. HEALTH REPLENISHES." };
    const int32_t *jsc_t232 = availableRivals();
    int32_t jsc_t232__len = availableRivals__retlen;
    static const char *tips[6];
    int32_t tips_len = 6;
    tips[0] = ((TRAIN.pattern >= 0) ? "L/R RETURNS TO A STANDARD DUMMY." : dummyTips[TRAIN.dummy]);
    tips[1] = ((jsc_t232__len > 8) ? "NINE RIVALS. THE WITNESS FILE IS OPEN." : "ALL EIGHT FIGHTERS, INCLUDING BOTH BOSSES.");
    tips[2] = ((TRIAL.index >= 0) ? FINAL_DEMAND_ASSETS.trials[TRIAL.index].hint : "FINISHERS AND TWO GUIDED COMBO TRIALS.");
    tips[3] = ((TRAIN.display == 4) ? "BOTH FIGHTERS / LAST 64 LIVE FRAMES." : "MINT: VULNERABLE BODY. RED: ACTIVE ATTACK.");
    tips[4] = "REPEATS NORMALS, SPECIALS OR A THROW.";
    tips[5] = "SELECT RESETS INSTANTLY WHILE PLAYING.";
    con_text(jc, tips[TRAIN.row], 12, 188, 4, 1);
    con_text(jc, (((TRAIN.row == 2) && (TRIAL.index >= 0)) ? "HOLD L/R + SELECT TO SWAP FACING." : ((TRAIN.row == 3) ? ((TRAIN.display == 4) ? "ONE DOT PER FRAME. HIT-STOP PAUSES IT." : "ARROWS SHOW PROJECTILE TRAVEL.") : (((TRAIN.row == 2) && (stageById(jsc_sval(&S.stage))->finisher != NULL)) ? "THIS ARENA ALSO HAS A FINAL DEMAND." : "SETTINGS APPLY NOW. START RESUMES."))), 12, 201, 3, 1);
    footer("U/D OPTION  L/R CHANGE  C PAGES  START PLAY");
}

/* drawRunEnd, games/final-demand/game.js:3699 */
static void drawRunEnd(int32_t closed)
{
    drawStage(jsc_sval(&S.stage), 80, 0);
    const struct tk_items *bank = ((const struct tk_items *)jsc_bank_get(&FINAL_DEMAND_BANKS_CARD, jsc_sval(&S.p1), jc->tick));
    const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)));
    const struct tk_spr *spr = (&bank->frames[(closed ? 26 : FINAL_DEMAND_ASSETS.anims[19].frames[(cdiv(S.t, 14) % 2)])]);
    int32_t x = (closed ? 80 : 86);
    for (int32_t r = 0; r < 4; r++) {
        con_hline(jc, (x - tk_K_SHADOW.items[(r + 2)]), (200 + r), JSC_I32(((int64_t)(tk_K_SHADOW.items[(r + 2)]) * 2)), 24);
    }
    con_blit(jc, (const con_sprite_t *)(spr), x, 201, 0, tk_K_REMAP.items[0]);
    con_shade(jc, (const con_sprite_t *)(spr), x, 201, 0, (const uint8_t *const *)(LIGHT_R));
    con_rect(jc, 0, 0, 320, 60, 1);
    con_text_c(jc, (closed ? "CASE CLOSED" : "ONE MORE APPEAL?"), 160, 10, (closed ? 13 : 10), 2);
    con_text_c(jc, jsc_fmt("%s / %s", fighterById(jsc_sval(&S.p1))->short_, FINAL_DEMAND_ASSETS.ladder.rungs[S.rung].name), 160, 38, 3, 1);
    con_hline(jc, 12, 59, JSC_I32(((S.t < 12) ? ((int64_t)(S.t) * 24) : 296)), (closed ? 13 : 10));
    con_rect(jc, 174, 70, 134, 132, 1);
    con_frame(jc, 174, 70, 134, 132, 5);
    if (closed) {
        int32_t best = SAVE.best[fighterById(jsc_sval(&S.p1))->index];
        con_text_c(jc, "CASES WON", 241, 81, 4, 1);
        con_text_c(jc, jsc_fmt("%d / 8", (int)(S.rung)), 241, 97, 11, 2);
        con_text_c(jc, "BEST RUN", 241, 125, 4, 1);
        con_text_c(jc, jsc_fmt("%d / 8", (int)(((best > S.rung) ? best : S.rung))), 241, 141, 10, 2);
        con_text_c(jc, jsc_fmt("LAST: %s", fighterById(jsc_sval(&S.p2))->short_), 241, 181, 4, 1);
    } else {
        con_text_c(jc, "APPEALS LEFT", 241, 81, 4, 1);
        con_text_c(jc, jsc_fmt("%d", (int)(S.appeals)), 241, 97, 11, 2);
        con_text_c(jc, "TIME LEFT", 241, 124, 4, 1);
        con_text_c(jc, jsc_fmt("%d", (int)(cdiv(((600 - S.t) + 59), 60))), 241, 140, ((S.t >= 420) ? 13 : 10), 4);
        con_text_c(jc, "A OR START", 241, 181, 3, 1);
    }
    con_rect(jc, 0, 207, 320, 13, 1);
    con_text_c(jc, (closed ? lore->setback : lore->appeal), 160, 210, 3, 1);
    footer((closed ? "A / START NEW RUN   B TITLE" : "A / START RETRY   B CLOSE FILE"));
}

/* drawCampaign, games/final-demand/game.js:3616 */
static void drawCampaign(const char *header, const char *title, const char *text_3, int32_t count, const char *hint)
{
    const struct tk_items *b = campaignScene();
    con_clear(jc, 1);
    if (b != NULL) {
        con_layer(jc, &(con_surface_t){ (int16_t)(b->surface->w), (int16_t)(b->surface->h), b->surface->data }, 0, 0, 0, 16, 320, 144);
    } else {
        drawStage(fighterById(jsc_sval(&S.p1))->stage, 80, 0);
        drawIdle(jsc_sval(&S.p1), 0, 252, (-1), S.t, 160);
        const struct tk_story_fighters *lore = ((const struct tk_story_fighters *)jsc_dict_get(FINAL_DEMAND_ASSETS.story.fighters_keys, FINAL_DEMAND_ASSETS.story.fighters_len, FINAL_DEMAND_ASSETS.story.fighters, sizeof(struct tk_story_fighters), jsc_sval(&S.p1)));
        con_rect(jc, 8, 43, 186, 91, 1);
        con_hline(jc, 8, 43, 186, 10);
        paragraph(lore->role, 16, 54, 28, 11, 11);
        paragraph(lore->motive, 16, 83, 28, 3, 11);
    }
    int32_t shutter = JSC_N(((S.t < 12) ? ((int64_t)((12 - S.t)) * 6) : 0), 3632);
    if (shutter) {
        con_rect(jc, 0, 16, 320, shutter, 1);
        con_rect(jc, 0, (160 - shutter), 320, shutter, 1);
    }
    con_rect(jc, 0, 0, 320, 16, 1);
    con_text(jc, header, 10, 5, 10, 1);
    con_text_r(jc, jsc_fmt("0%d / 0%d", (int)((S.storyPage + 1)), (int)count), 310, 5, 11, 1);
    con_rect(jc, 0, 160, 320, 58, 1);
    con_hline(jc, 0, 160, 320, 10);
    con_text(jc, title, 10, 168, 11, 1);
    paragraph(text_3, 10, 181, 50, 3, 10);
    footer(hint);
}

/* releaseThrow, games/final-demand/game.js:976 */
static void releaseThrow(struct tkg_newFighter_ret *a_4)
{
    struct tkg_newFighter_ret *d = a_4->partner;
    a_4->partner = NULL;
    a_4->throwKind = 0;
    a_4->throwBreak = 0;
    a_4->breakAt = 0;
    if ((d != NULL) && (d->s == 13)) {
        knock(d, (-(a_4->face)), 600, 250, (d->hp <= 0));
    }
}

/* padDir, games/final-demand/game.js:600 */
static int32_t padDir(struct tkg_newPad_ret *pad_3, int32_t face_3)
{
    if (pad_3->holdDir >= 0) {
        return pad_3->holdDir;
    }
    if (!(pad_3->human)) {
        return ((pad_3->ai != NULL) ? numpad(pad_3->ai->fx, pad_3->ai->fy) : 5);
    }
    int32_t x = ((((jc->held & BTN_BIT(BTN_RIGHT)) != 0) ? 1 : 0) - (((jc->held & BTN_BIT(BTN_LEFT)) != 0) ? 1 : 0));
    int32_t y = ((((jc->held & BTN_BIT(BTN_UP)) != 0) ? 1 : 0) - (((jc->held & BTN_BIT(BTN_DOWN)) != 0) ? 1 : 0));
    if (face_3 < 0) {
        x = (-x);
    }
    return numpad(x, y);
}

/* patternAI, games/final-demand/game.js:1199 */
static void patternAI(struct tkg_newFighter_ret *f_12, struct tkg_newFighter_ret *o_3)
{
    struct tkg_newPad_ret *ai = f_12->pad->ai;
    const struct tk_fighters_specials *sp = patternMove(f_12);
    int32_t normal = (TRAIN.pattern >= 4);
    if (FT.hitstop > 0) {
        return;
    }
    ai->fx = 0;
    ai->fy = 0;
    ai->c = 0;
    for (int32_t b = 0; b < 3; b++) {
        if (ai->buf[b] > 0) {
            ai->buf[b]--;
        }
    }
    int32_t airMotion = (sp->airOnly ? ((f_12->s == 3) || (f_12->s == 4)) : sp->airOnly);
    if (((FT.phase != 1) || (f_12->freeze > 0)) || (!(actionable(f_12)) && !airMotion)) {
        ai->plan_len = 0;
        for (int32_t jsc_k233 = 0; jsc_k233 < ai->buf_len; jsc_k233++) ai->buf[jsc_k233] = 0;
        return;
    }
    if (ai->plan_len) {
        const int32_t *st = ai->plan[ai->pi];
        ai->fx = st[0];
        ai->fy = st[1];
        if ((ai->pt == 0) && (st[3] >= 0)) {
            ai->buf[st[3]] = 8;
        }
        ai->pt++;
        if (ai->pt >= st[4]) {
            ai->pt = 0;
            ai->pi++;
            if (ai->pi >= ai->plan_len) {
                ai->plan_len = 0;
            }
        }
        return;
    }
    if ((f_12->y > 0) || !(actionable(f_12))) {
        return;
    }
    if (TRAIN.patternWait > 0) {
        TRAIN.patternWait--;
        return;
    }
    if ((sp->kind == 1) && hasLiveShot(f_12->slot)) {
        return;
    }
    faceOpp(f_12, o_3);
    int32_t dx = (((o_3->x > f_12->x) ? (o_3->x - f_12->x) : (f_12->x - o_3->x)) >> 8);
    int32_t range = (normal ? (f_12->d->width + o_3->d->width) : (((TRAIN.pattern == 3) || (sp->kind == 6)) ? (throwReach(f_12, o_3, sp->throwRange) - 4) : ((((sp->kind == 2) || (sp->kind == 5)) || (sp->kind == 8)) ? ((f_12->d->width + o_3->d->width) + 12) : ((sp->kind == 4) ? 160 : (sp->airOnly ? ((f_12->d->width + o_3->d->width) + 12) : 0)))));
    if (range && (dx > range)) {
        ai->fx = 1;
        return;
    }
    const int32_t *p = (normal ? tk_K_AI_NORMAL_PADS.items[tk_K_PATTERN_NORMALS.items[(TRAIN.pattern - 4)]] : NULL);
    planStart(ai);
    if (sp->airOnly) {
        planStep(ai, 0, 1, 0, (-1), 5);
    }
    if (normal) {
        planStep(ai, p[0], p[1], 0, p[2], p[3]);
    } else if (TRAIN.pattern == 3) {
        planStep(ai, 1, 0, 0, 2, 1);
    } else {
        motionSteps(ai, sp->motion, sp->motion_len, sp->button);
    }
    if (TRAIN.pattern == 3) {
        ai->fx = 1;
    }
}

/* planStart, games/final-demand/game.js:1110 */
static void planStart(struct tkg_newPad_ret *ai)
{
    ai->plan_len = 0;
    ai->pi = 0;
    ai->pt = 0;
}

/* planStep, games/final-demand/game.js:1111 */
static void planStep(struct tkg_newPad_ret *ai_2, int32_t fx, int32_t fy, int32_t c, int32_t btn, int32_t ticks)
{
    static int32_t (*jsc_alit1111_66)[5];
    static int32_t jsc_alit1111_66_i;
    if (!jsc_alit1111_66) jsc_alit1111_66 = (int32_t (*)[5])jsc_alloc_zero(64 * sizeof jsc_alit1111_66[0]);
    int32_t *jsc_alit1111_66_p = jsc_alit1111_66[jsc_alit1111_66_i];
    jsc_alit1111_66_i = (jsc_alit1111_66_i + 1) % 64;
    memcpy(jsc_alit1111_66_p, ((const int32_t[5]){ fx, fy, c, btn, ticks }), sizeof jsc_alit1111_66[0]);
    (JSC_PUSH_GUARD(ai_2->plan_len, 16, "tkg_newPad_ret.plan (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1111), ai_2->plan[ai_2->plan_len] = jsc_alit1111_66_p, ai_2->plan_len++);
}

/* roll, games/final-demand/game.js:1272 */
static int32_t aiTick__roll(int32_t pct)
{
    return (con_range(jc, 100) < pct);
}

/* motionSteps, games/final-demand/game.js:1159 */
static void motionSteps(struct tkg_newPad_ret *ai_3, const int32_t *motion, int32_t motion__len, int32_t btn_2)
{
    for (int32_t i = 0; i < motion__len; i++) {
        if ((i > 0) && (motion[i] == motion[(i - 1)])) {
            planStep(ai_3, 0, 0, 0, (-1), 2);
        }
        const int32_t *v = tk_K_ND.items[motion[i]];
        planStep(ai_3, v[0], v[1], 0, ((i == (motion__len - 1)) ? btn_2 : (-1)), 2);
    }
    planStep(ai_3, 0, 0, 0, (-1), 6);
}

/* normalThreatens, games/final-demand/game.js:1141 */
static int32_t normalThreatens(struct tkg_newFighter_ret *f_13, struct tkg_newFighter_ret *o_4)
{
    if (((f_13->s != 6) || !((f_13->mv != NULL))) || f_13->hitDone) {
        return 0;
    }
    return moveFits(f_13, o_4, f_13->mv, f_13->face, JSC_N(((int64_t)(f_13->si) * 3), 1143));
}

/* liveShotNear, games/final-demand/game.js:285 */
static int32_t liveShotNear(int32_t slot_6, int32_t x_4, int32_t range)
{
    for (int32_t i = 0; i < SHOTS_len; i++) {
        struct tkg_SHOTS *s = (&SHOTS[i]);
        if (((s->o == slot_6) && !(s->decoy)) && ((((s->x > x_4) ? (s->x - x_4) : (x_4 - s->x)) >> 8) < range)) {
            return 1;
        }
    }
    return 0;
}

/* fitSpecial, games/final-demand/game.js:1183 */
static const struct tk_fighters_specials *fitSpecial(const struct tk_fighters_specials *sps, int32_t sps__len, int32_t w_2, int32_t dx)
{
    int32_t n = 0;
    for (int32_t i = 0; i < sps__len; i++) {
        const struct tk_fighters_specials *s = (&sps[i]);
        int32_t k = s->kind;
        if (s->airOnly) {
            continue;
        }
        int32_t ok = 0;
        if (w_2 == 0) {
            ok = ((k == 1) || (k == 3));
        } else if (w_2 == 1) {
            ok = ((((k == 1) && (dx > 100)) || (k == 4)) || (k == 7));
        } else if (w_2 == 2) {
            ok = (((((k == 2) && (dx < 56)) || ((k == 5) && (dx < (60 + s->reach)))) || ((k == 6) && (dx < s->throwRange))) || ((k == 4) && (dx < 60)));
        } else if (w_2 == 3) {
            ok = (k == 2);
        } else if (w_2 == 4) {
            ok = (k == 3);
        } else if (w_2 == 5) {
            ok = (k == 8);
        }
        if (ok && (n < 3)) {
            FIT[n++] = s;
        }
    }
    return (n ? FIT[con_range(jc, n)] : NULL);
}

/* special, games/final-demand/game.js:1269 */
static void aiTick__special(const struct tk_fighters_specials *s_3)
{
    aiTick__ai->spT = ((120 - aiTick__lv->special) + con_range(jc, 40));
    planStart(aiTick__ai);
    motionSteps(aiTick__ai, s_3->motion, s_3->motion_len, s_3->button);
}

/* hasLowShot, games/final-demand/game.js:284 */
static int32_t hasLowShot(int32_t slot_7)
{
    for (int32_t i = 0; i < SHOTS_len; i++) {
        if ((SHOTS[i].o == slot_7) && SHOTS[i].mv->low) {
            return 1;
        }
    }
    return 0;
}

/* normalFits, games/final-demand/game.js:1137 */
static int32_t normalFits(struct tkg_newFighter_ret *f_14, struct tkg_newFighter_ret *o_5, const struct tk_fighters_specials *mv)
{
    return moveFits(f_14, o_5, mv, ((o_5->x < f_14->x) ? (-1) : 1), 0);
}

/* pokeOrApproach, games/final-demand/game.js:1153 */
static void pokeOrApproach(struct tkg_newFighter_ret *f_15, struct tkg_newFighter_ret *o_6, int32_t preference)
{
    for (int32_t i = 0; i < 3; i++) {
        if (planNormal(f_15, o_6, tk_K_AI_POKES.items[((preference + i) % 3)])) {
            return;
        }
    }
    if (planNormal(f_15, o_6, 7) || planNormal(f_15, o_6, 6)) {
        return;
    }
    planStart(f_15->pad->ai);
    planStep(f_15->pad->ai, 1, 0, 0, (-1), 8);
}

/* throwReach, games/final-demand/game.js:944 */
static int32_t throwReach(struct tkg_newFighter_ret *a_5, struct tkg_newFighter_ret *d, int32_t range_2)
{
    int32_t touch = ((a_5->d->width + d->d->width) + 4);
    return ((range_2 > touch) ? range_2 : touch);
}

/* planNormal, games/final-demand/game.js:1145 */
static int32_t planNormal(struct tkg_newFighter_ret *f_16, struct tkg_newFighter_ret *o_7, int32_t n_2)
{
    if (!(normalFits(f_16, o_7, ((const struct tk_fighters_specials *)jsc_dict_get(f_16->d->moves_keys, f_16->d->moves_len, f_16->d->moves, sizeof(struct tk_fighters_specials), tk_K_AI_NORMALS.items[n_2]))))) {
        return 0;
    }
    const int32_t *p = tk_K_AI_NORMAL_PADS.items[n_2];
    planStart(f_16->pad->ai);
    if (n_2 == 0) {
        planStep(f_16->pad->ai, 0, 0, 0, 0, 7);
        planStep(f_16->pad->ai, 0, 0, 0, 0, 12);
    } else {
        planStep(f_16->pad->ai, p[0], p[1], 0, p[2], p[3]);
    }
    return 1;
}

/* padTake, games/final-demand/game.js:619 */
static int32_t padTake(struct tkg_newPad_ret *pad_4, int32_t b_4)
{
    if (pad_4->scripted) {
        if (b_4 != pad_4->press) {
            return 0;
        }
        pad_4->press = (-1);
        return 1;
    }
    if (!(pad_4->human)) {
        struct tkg_newPad_ret *ai = pad_4->ai;
        if (!((ai != NULL)) || (ai->buf[b_4] <= 0)) {
            return 0;
        }
        ai->buf[b_4] = 0;
        return 1;
    }
    return con_take(jc, jsc_btn(tk_K_BTN.items[b_4]));
}

/* breakThrow, games/final-demand/game.js:982 */
static void breakThrow(struct tkg_newFighter_ret *a_6, struct tkg_newFighter_ret *d_2)
{
    int32_t half = (JSC_I32(((int64_t)(((a_6->d->width + d_2->d->width) + 32)) * 256)) >> 1);
    int32_t centre = ((a_6->x + d_2->x) >> 1);
    if (centre < (6144 + half)) {
        centre = (6144 + half);
    }
    if (centre > (116736 - half)) {
        centre = (116736 - half);
    }
    a_6->x = JSC_N((centre - ((int64_t)(a_6->face) * half)), 987);
    d_2->x = JSC_N((centre + ((int64_t)(a_6->face) * half)), 987);
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = (i ? d_2 : a_6);
        f->partner = NULL;
        f->mv = NULL;
        f->seq = 0;
        f->special = NULL;
        f->y = 0;
        f->vx = 0;
        f->vy = 0;
        f->pushV = 0;
        f->freeze = 0;
        f->vanish = 0;
        f->armor = 0;
        f->counter = 0;
        f->throwKind = 0;
        f->throwBreak = 0;
        f->breakAt = 0;
        f->combo = 0;
        f->juggle = 0;
        f->crouching = 0;
        f->invul = 12;
        f->throwInvul = 18;
        for (int32_t jsc_k234 = 0; jsc_k234 < f->hist_len; jsc_k234++) f->hist[jsc_k234] = (uint8_t)(0);
        f->head = 0;
        for (int32_t b = 0; b < 3; b++) {
            padTake(f->pad, b);
        }
        if (f->pad->ai != NULL) {
            f->pad->ai->plan_len = 0;
            for (int32_t jsc_k235 = 0; jsc_k235 < f->pad->ai->buf_len; jsc_k235++) f->pad->ai->buf[jsc_k235] = 0;
            f->pad->ai->fx = 0;
            f->pad->ai->fy = 0;
            f->pad->ai->think = 12;
        }
        toState(f, 21);
        setAnim(f, "block", 0);
    }
    STATS.throwBreaks++;
    announce(d_2, "THROW BREAK");
    (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 999), FXL[FXL_len] = (struct tkg_FXL){ .k = 9, .x = (centre >> 8), .y = 144, .t = 0 }, FXL_len++);
    play("throwBreak");
    if (S.kind == 2) {
        TRAIN.quiet = 0;
        if (d_2->slot == 0) {
            TRAIN.move = jsc_str("THROW BREAK");
            TRAIN.zone = 4;
        }
    }
}

/* sprite, games/final-demand/game.js:2322 */
static const struct tk_spr *sprite(struct tkg_newFighter_ret *f_17)
{
    return (&fbank(f_17)->frames[f_17->frame]);
}

/* vanishEnd, games/final-demand/game.js:779 */
static void vanishEnd(struct tkg_newFighter_ret *f_18)
{
    struct tkg_newFighter_ret *o = P[(1 - f_18->slot)];
    const struct tk_fighters_specials *sp = f_18->special;
    int32_t nx = 0;
    if ((sp != NULL) && (sp->to == 1)) {
        nx = JSC_N((o->x + ((int64_t)(((o->x > f_18->x) ? 40 : (-40))) * 256)), 782);
    } else {
        nx = JSC_N((o->x + ((int64_t)(((o->face > 0) ? (-44) : 44)) * 256)), 783);
    }
    nx = clampX(nx);
    f_18->x = nx;
    faceOpp(f_18, o);
    teleportFeedback(f_18, 1);
}

/* think, games/final-demand/game.js:1348 */
static void think(struct tkg_newFighter_ret *f_19, struct tkg_newFighter_ret *o_8)
{
    if ((FT.phase != 1) && (FT.phase != 4)) {
        if (actionable(f_19) && (f_19->s != 0)) {
            standUp(f_19);
        }
        return;
    }
    if ((f_19->s == 4) && !(f_19->airUsed)) {
        if (trySpecial(f_19, 1)) {
            f_19->airUsed = 1;
            return;
        }
        struct tkg_newPad_ret *pd = f_19->pad;
        const struct tk_fighters_specials *mv = (padTake(pd, 0) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "jumppunch")) : (padTake(pd, 1) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "jumpkick")) : (padTake(pd, 2) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "jumpheavy")) : NULL)));
        if (mv != NULL) {
            f_19->airUsed = 1;
            int32_t vx = f_19->vx;
            int32_t vy = f_19->vy;
            startMove(f_19, mv, NULL);
            f_19->vx = vx;
            f_19->vy = vy;
        }
        return;
    }
    if (((((f_19->s == 6) && (f_19->mv != NULL)) && jsc_truthy_s(f_19->mv->chain)) && (f_19->si >= 1)) && padPeek(f_19->pad, 0)) {
        padTake(f_19->pad, 0);
        startMove(f_19, ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), f_19->mv->chain)), NULL);
        return;
    }
    if (!(actionable(f_19))) {
        return;
    }
    faceOpp(f_19, o_8);
    struct tkg_newPad_ret *pd = f_19->pad;
    int32_t d = padDir(pd, f_19->face);
    if (tryFinisher(f_19)) {
        return;
    }
    if (trySpecial(f_19, 0)) {
        return;
    }
    if ((padPeek(pd, 2) && ((d == 6) || (d == 4))) && tryThrow(f_19, o_8, ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "throw"))->throwRange, ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "throw"))->dmg, 1)) {
        padTake(pd, 2);
        return;
    }
    if (padTake(pd, 2)) {
        startMove(f_19, ((d <= 3) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "uppercut")) : (((d == 6) || (d == 4)) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "throw")) : ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "heavy")))), NULL);
        return;
    }
    if (padTake(pd, 1)) {
        startMove(f_19, ((d == 4) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "roundhouse")) : ((d == 1) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "sweep")) : ((d <= 3) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "lowkick")) : ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "frontkick"))))), NULL);
        return;
    }
    if (padTake(pd, 0)) {
        startMove(f_19, ((d <= 3) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "lowpunch")) : ((const struct tk_fighters_specials *)jsc_dict_get(f_19->d->moves_keys, f_19->d->moves_len, f_19->d->moves, sizeof(struct tk_fighters_specials), "jab"))), NULL);
        return;
    }
    if (padBlock(pd)) {
        f_19->crouching = (d <= 3);
        if (f_19->s != 7) {
            toState(f_19, 7);
        }
        setAnim(f_19, (f_19->crouching ? "crouchblock" : "block"), 0);
        f_19->vx = 0;
        return;
    }
    if (d >= 7) {
        toState(f_19, 3);
        setAnim(f_19, "jumpcrouch", 0);
        f_19->jdir = ((d == 9) ? 1 : ((d == 7) ? (-1) : 0));
        f_19->vx = 0;
        return;
    }
    if (d <= 3) {
        if (f_19->s != 2) {
            toState(f_19, 2);
            setAnim(f_19, "crouchdown", 0);
        }
        f_19->crouching = 1;
        f_19->vx = 0;
        return;
    }
    f_19->crouching = 0;
    if (d == 6) {
        if ((f_19->s != 1) || f_19->rev) {
            toState(f_19, 1);
            setAnim(f_19, "walk", 0);
        }
        f_19->vx = JSC_N(((int64_t)(f_19->face) * f_19->d->walkF), 1382);
        return;
    }
    if (d == 4) {
        if ((f_19->s != 1) || !(f_19->rev)) {
            toState(f_19, 1);
            setAnim(f_19, "walk", 1);
        }
        f_19->vx = JSC_N(((int64_t)((-(f_19->face))) * f_19->d->walkB), 1383);
        return;
    }
    if (f_19->s != 0) {
        toState(f_19, 0);
        setAnim(f_19, "idle", 0);
    }
    f_19->vx = 0;
}

/* tickAnim, games/final-demand/game.js:650 */
static void tickAnim(struct tkg_newFighter_ret *f_20)
{
    const struct tk_anims *an = f_20->an;
    if (!((an != NULL))) {
        return;
    }
    f_20->at++;
    if (f_20->at < an->ticks) {
        return;
    }
    f_20->at = 0;
    int32_t n = an->frames_len;
    if ((f_20->ai + 1) < n) {
        f_20->ai++;
    } else if (an->loop) {
        f_20->ai = 0;
    }
    f_20->frame = an->frames[(f_20->rev ? ((n - 1) - f_20->ai) : f_20->ai)];
}

/* standUp, games/final-demand/game.js:666 */
static void standUp(struct tkg_newFighter_ret *f_21)
{
    f_21->mv = NULL;
    f_21->seq = 0;
    f_21->special = NULL;
    f_21->vx = 0;
    f_21->armor = 0;
    f_21->counter = 0;
    f_21->throwKind = 0;
    f_21->throwBreak = 0;
    f_21->breakAt = 0;
    int32_t d = padDir(f_21->pad, f_21->face);
    if (d <= 3) {
        toState(f_21, 2);
        setAnim(f_21, "crouch", 0);
        f_21->crouching = 1;
    } else {
        toState(f_21, 0);
        setAnim(f_21, "idle", 0);
        f_21->crouching = 0;
    }
}

/* stepMove, games/final-demand/game.js:703 */
static void stepMove(struct tkg_newFighter_ret *f_22)
{
    f_22->sk++;
    if (f_22->sk < f_22->seq[JSC_N((((int64_t)(f_22->si) * 3) + 1), 705)]) {
        return;
    }
    f_22->sk = 0;
    f_22->si++;
    if (((int64_t)(f_22->si) * 3) >= f_22->seq_len) {
        endMove(f_22);
        return;
    }
    f_22->frame = f_22->seq[JSC_N(((int64_t)(f_22->si) * 3), 708)];
    if (f_22->special != NULL) {
        onSpecialStep(f_22);
    } else {
        swingSound(f_22);
    }
}

/* throwTick, games/final-demand/game.js:1012 */
static void throwTick(struct tkg_newFighter_ret *a_7)
{
    struct tkg_newFighter_ret *d = a_7->partner;
    a_7->sk++;
    if (a_7->sk >= a_7->seq[JSC_N((((int64_t)(a_7->si) * 3) + 1), 1015)]) {
        a_7->sk = 0;
        a_7->si++;
        if (((int64_t)(a_7->si) * 3) >= a_7->seq_len) {
            a_7->partner = NULL;
            standUp(a_7);
            return;
        }
        a_7->frame = a_7->seq[JSC_N(((int64_t)(a_7->si) * 3), 1018)];
        if ((a_7->si == 2) && (d != NULL)) {
            d->x = clampX(JSC_N((a_7->x - ((int64_t)(((int64_t)(a_7->face) * 28)) * 256)), 1021));
            d->y = 7680;
            int32_t lost = ((S.god && (d->slot == 0)) ? 0 : ((d->hp < a_7->throwDmg) ? d->hp : a_7->throwDmg));
            d->hp = (d->hp - lost);
            if (lost > 0) {
                d->perfect = 0;
                if (FT.firstHit < 0) {
                    FT.firstHit = a_7->slot;
                    announce(a_7, "FIRST STRIKE");
                }
            }
            if (d->combo == 0) {
                a_7->comboDamage = 0;
            }
            a_7->comboDamage = (a_7->comboDamage + lost);
            trainingDamage(a_7);
            if (S.kind == 2) {
                TRAIN.quiet = 0;
                if ((d->slot == 1) && (lost > 0)) {
                    TRAIN.guarded = 1;
                }
            }
            d->combo++;
            a_7->comboShow = d->combo;
            a_7->comboT = 60;
            d->flash = 4;
            if ((S.kind == 2) && (d->hp <= 0)) {
                d->hp = d->maxHp;
            }
            FT.hitstop = 10;
            FT.shake = 10;
            playHit("heavy");
            spark((d->x >> 8), 188, 0, (-(a_7->face)), 1);
            if (d->hp <= 0) {
                d->hp = 0;
            }
            knock(d, (-(a_7->face)), 600, 700, (d->hp <= 0));
        }
    }
    if ((d != NULL) && (d->s == 13)) {
        d->frame = ((a_7->si == 1) ? 60 : 49);
        if (a_7->si == 1) {
            d->x = clampX(JSC_N((a_7->x + ((int64_t)(((int64_t)(a_7->face) * (16 - (a_7->sk >> 1)))) * 256)), 1043));
            d->y = JSC_N(((int64_t)((12 + ((int64_t)(a_7->sk) * 2))) * 256), 1043);
        } else {
            d->y = 0;
        }
    }
}

/* padBlock, games/final-demand/game.js:609 */
static int32_t padBlock(struct tkg_newPad_ret *pad_5)
{
    if (pad_5->holdBlock >= 0) {
        return (pad_5->holdBlock > 0);
    }
    if (!(pad_5->human)) {
        return ((pad_5->ai != NULL) ? pad_5->ai->c : 0);
    }
    return !(!(((jc->held & BTN_BIT(BTN_C)) != 0)));
}

/* landed, games/final-demand/game.js:1446 */
static void landed(struct tkg_newFighter_ret *f_23)
{
    if (f_23->s == 10) {
        toState(f_23, 11);
        setAnim(f_23, "floor", 0);
        f_23->vx = 0;
        landingFeedback(f_23, 1);
        if (f_23->koFall) {
            f_23->s = 17;
        }
        return;
    }
    if (f_23->s == 13) {
        toState(f_23, 11);
        setAnim(f_23, "floor", 0);
        return;
    }
    if ((f_23->s == 6) || (f_23->s == 4)) {
        f_23->mv = NULL;
        f_23->seq = 0;
        f_23->special = NULL;
        f_23->vx = 0;
        toState(f_23, 5);
        setAnim(f_23, "land", 0);
        landingFeedback(f_23, 0);
        return;
    }
    f_23->vx = 0;
}

/* clampX, games/final-demand/game.js:1047 */
static int32_t clampX(int32_t x_5)
{
    return ((x_5 < 6144) ? 6144 : ((x_5 > 116736) ? 116736 : x_5));
}

/* active, games/final-demand/game.js:718 */
static int32_t active(struct tkg_newFighter_ret *f_24)
{
    return ((((f_24->s == 6) ? (f_24->seq != NULL) : (f_24->s == 6)) && (f_24->seq[JSC_N((((int64_t)(f_24->si) * 3) + 2), 718)] == 1)) && !(f_24->hitDone));
}

/* hittable, games/final-demand/game.js:805 */
static int32_t hittable(struct tkg_newFighter_ret *d_3)
{
    if (((S.kind == 2) && TRAIN.drill) && (d_3->slot == 1)) {
        return 0;
    }
    if ((d_3->invul > 0) || (d_3->vanish > 0)) {
        return 0;
    }
    if ((((((d_3->s == 11) || (d_3->s == 12)) || (d_3->s == 13)) || (d_3->s == 17)) || (d_3->s == 20)) || (d_3->s == 16)) {
        return 0;
    }
    if ((d_3->s == 10) && (d_3->juggle >= 3)) {
        return 0;
    }
    return 1;
}

/* boxOf, games/final-demand/game.js:796 */
static int32_t *boxOf(struct tkg_newFighter_ret *f_25, int32_t which, int32_t *out_3, int32_t out_3__len, int32_t reach)
{
    int32_t k = JSC_N(((int64_t)(f_25->frame) * 4), 797);
    const int16_t *src = (which ? fbank(f_25)->hit : fbank(f_25)->hurt);
    int32_t x0 = src[k];
    int32_t y0 = src[(k + 1)];
    int32_t x1 = src[(k + 2)];
    int32_t y1 = src[(k + 3)];
    if (reach) {
        x1 += reach;
    }
    int32_t px = (f_25->x >> 8);
    int32_t py = (228 - (f_25->y >> 8));
    if (f_25->face > 0) {
        out_3[0] = (px + x0);
        out_3[2] = (px + x1);
    } else {
        out_3[0] = (px - x1);
        out_3[2] = (px - x0);
    }
    out_3[1] = (py + y0);
    out_3[3] = (py + y1);
    boxOf__retlen = out_3__len;
    return out_3;
}

/* overlap, games/final-demand/game.js:186 */
static int32_t overlap(int32_t *a_8, int32_t *b_5)
{
    return ((((a_8[0] <= b_5[2]) && (b_5[0] <= a_8[2])) && (a_8[1] <= b_5[3])) && (b_5[1] <= a_8[3]));
}

/* strike, games/final-demand/game.js:841 */
static void strike(struct tkg_newFighter_ret *a_9, struct tkg_newFighter_ret *d_4, const struct tk_fighters_specials *mv_2, int32_t cx, int32_t cy, int32_t fromShot, int32_t shotFace)
{
    int32_t away = ((fromShot && shotFace) ? shotFace : ((a_9->x > d_4->x) ? (-1) : 1));
    if (((d_4->counter > 0) && !fromShot) && (a_9->s == 6)) {
        const struct tk_fighters_specials *sp = d_4->special;
        d_4->counter = 0;
        if ((sp != NULL) && (sp->strike != NULL)) {
            d_4->seq = sp->strike, d_4->seq_len = sp->strike_len;
            d_4->si = 0;
            d_4->sk = 0;
            d_4->frame = d_4->seq[0];
            d_4->hitDone = 1;
        }
        (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 850), FXL[FXL_len] = (struct tkg_FXL){ .k = 6, .x = cx, .y = cy, .t = 0, .face = d_4->face }, FXL_len++);
        land(a_9, d_4, sp, ((a_9->x + d_4->x) >> 9), cy, 0, 1, 0);
        return;
    }
    if (isBlocking(d_4, away)) {
        if (!(blocks(mv_2->zone, d_4->crouching))) {
            land(d_4, a_9, mv_2, cx, cy, fromShot, 0, shotFace);
            return;
        }
        if (a_9->slot == 0) {
            failTrial(3);
        }
        timingContact(a_9, fromShot);
        toState(d_4, 8);
        d_4->stun = mv_2->blockstun;
        d_4->throwInvul = 6;
        d_4->pushV = JSC_N(((int64_t)(((int64_t)away * mv_2->push)) * 48), 859);
        if (mv_2->chip && !((S.god && (d_4->slot == 0)))) {
            int32_t before = d_4->hp;
            d_4->hp = (d_4->hp - mv_2->chip);
            if (d_4->hp < 1) {
                d_4->hp = 1;
            }
            if (d_4->hp < before) {
                d_4->perfect = 0;
            }
        }
        spark(cx, cy, 1, away, 0);
        playHit(jsc_or_s(((const char *)jsc_dict_ptr(tk_K_GUARD_SOUNDS.items_keys, tk_K_GUARD_SOUNDS.items_len, (const void *const *)tk_K_GUARD_SOUNDS.items, jsc_sval(&d_4->id))), "block"));
        STATS.blocks++;
        if (S.kind == 2) {
            TRAIN.quiet = 0;
        }
        FT.hitstop = 3;
        return;
    }
    land(d_4, a_9, mv_2, cx, cy, fromShot, 0, shotFace);
}

/* spark, games/final-demand/game.js:817 */
static void spark(int32_t x_6, int32_t y_2, int32_t kind_2, int32_t face_4, int32_t strong)
{
    (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 817), FXL[FXL_len] = (struct tkg_FXL){ .k = kind_2, .x = x_6, .y = y_2, .t = 0, .face = (face_4 ? face_4 : 0), .strong = !(!strong) }, FXL_len++);
}

/* shotBox, games/final-demand/game.js:1058 */
static int32_t *shotBox(struct tkg_SHOTS *s_4, int32_t *out_4, int32_t out_4__len)
{
    int32_t x = (s_4->x >> 8);
    int32_t y = (228 - s_4->y);
    out_4[0] = (x - 9);
    out_4[2] = (x + 9);
    out_4[1] = (y - 7);
    out_4[3] = (y + 7);
    if ((s_4->t == 1) && (s_4->mv->spawnX > 34)) {
        int32_t ox = (s_4->originX >> 8);
        if ((ox - 9) < out_4[0]) {
            out_4[0] = (ox - 9);
        }
        if ((ox + 9) > out_4[2]) {
            out_4[2] = (ox + 9);
        }
    }
    shotBox__retlen = out_4__len;
    return out_4;
}

/* actionable, games/final-demand/game.js:1347 */
static int32_t actionable(struct tkg_newFighter_ret *f_26)
{
    return (((((f_26->s == 0) || (f_26->s == 1)) || (f_26->s == 2)) || (f_26->s == 7)) || ((f_26->s == 5) && (f_26->st > 1)));
}

/* stopRoundActions, games/final-demand/game.js:1774 */
static void stopRoundActions(void)
{
    CLERK.t = 0;
    SHOTS_len = 0;
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        if (f->partner != NULL) {
            releaseThrow(f);
        }
        if (f->s == 14) {
            standUp(f);
        }
    }
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        f->mv = NULL;
        f->seq = 0;
        f->special = NULL;
        f->vanish = 0;
        f->freeze = 0;
        f->counter = 0;
        f->armor = 0;
        f->invul = 0;
        f->pushV = 0;
        f->throwKind = 0;
        f->throwBreak = 0;
        f->breakAt = 0;
        if ((((f->s == 6) || (f->s == 3)) || (f->s == 1)) || (f->s == 21)) {
            if (f->y > 0) {
                toState(f, 4);
                setAnim(f, (jsc_streq(f->d->jumpAnim, "bound") ? "bound" : "jumpup"), 0);
            } else {
                toState(f, 0);
                setAnim(f, "idle", 0);
                f->vx = 0;
            }
        }
    }
    for (int32_t i = (FXL_len - 1); i >= 0; i--) {
        if (FXL[i].k == 7) {
            { int32_t jsc_k236 = i; if (jsc_k236 >= 0 && jsc_k236 < FXL_len) { memmove(&FXL[jsc_k236], &FXL[jsc_k236 + 1], sizeof FXL[0] * (size_t)(FXL_len - jsc_k236 - 1)); FXL_len--; } };
        }
    }
}

/* roundWon, games/final-demand/game.js:1742 */
static void roundWon(int32_t w_3, int32_t reason)
{
    FT.winner = w_3;
    if (w_3 >= 0) {
        P[w_3]->wins++;
    }
    STATS.rounds++;
    if (reason == 1) {
        STATS.timeouts++;
    }
    if ((((((((S.kind == 0) && !(S.secretBattle)) && !(S.god)) && !(S.secretCheated)) && (w_3 == 0)) && (reason == 0)) && P[0]->perfect) && (S.cleanAudits < 3)) {
        S.cleanAudits++;
    }
    int32_t matchOver = ((w_3 >= 0) && (P[w_3]->wins >= 2));
    if ((matchOver && (reason == 0)) && (S.kind != 2)) {
        stopRoundActions();
        struct tkg_newFighter_ret *l = P[(1 - w_3)];
        l->hp = 0;
        l->y = 0;
        l->vy = 0;
        l->vx = 0;
        l->koFall = 0;
        l->mv = NULL;
        l->seq = 0;
        l->special = NULL;
        l->vanish = 0;
        toState(l, 15);
        setAnim(l, "dizzy", 0);
        FT.phase = 4;
        FT.pt = 0;
        banner("SETTLE UP!", "", 150);
        play("banner");
        return;
    }
    endRound(reason);
}

/* knock, games/final-demand/game.js:939 */
static void knock(struct tkg_newFighter_ret *d_5, int32_t away, int32_t vy, int32_t vx, int32_t ko)
{
    toState(d_5, 10);
    d_5->mv = NULL;
    d_5->seq = 0;
    d_5->special = NULL;
    d_5->vanish = 0;
    d_5->vy = vy;
    d_5->vx = JSC_N(((int64_t)away * vx), 941);
    d_5->y = ((d_5->y > 0) ? d_5->y : 1);
    d_5->koFall = ko;
    d_5->crouching = 0;
    setAnim(d_5, "knockback", 0);
}

/* endRound, games/final-demand/game.js:1762 */
static void endRound(int32_t reason_2)
{
    if (FT.phase == 5) {
        loadStage(jsc_sval(&S.stage));
    }
    FT.phase = 3;
    FT.pt = 0;
    stopRoundActions();
    int32_t w = FT.winner;
    if (w >= 0) {
        struct tkg_newFighter_ret *f = P[w];
        banner(jsc_fmt("%s WINS", f->d->short_), ((reason_2 == 1) ? "DEADLINE" : (f->perfect ? "CLEAN AUDIT" : "")), 150);
    } else {
        banner("DRAW", ((reason_2 == 1) ? "DEADLINE" : ""), 150);
    }
    play("banner");
    status();
}

/* matchOver, games/final-demand/game.js:1895 */
static void matchOver(int32_t w_4)
{
    STATS.matches++;
    STATS.lastWinner = w_4;
    FT.phase = 6;
    if (S.kind == 3) {
        go(0);
        return;
    }
    if (S.kind == 1) {
        go(11);
        return;
    }
    if (S.kind == 0) {
        if (S.secretBattle) {
            S.secretOutcome = ((w_4 == 0) ? 1 : 2);
            if ((!(S.secretPreview) && !(S.secretCheated)) && !(S.god)) {
                SAVE.secret = (SAVE.secret | ((w_4 == 0) ? 3 : 1));
                saveWrite();
            }
            go(13);
            return;
        }
        if (w_4 == 0) {
            S.rung++;
            int32_t fi = fighterById(jsc_sval(&S.p1))->index;
            if (S.rung > SAVE.best[fi]) {
                SAVE.best[fi] = (uint8_t)(S.rung);
                saveWrite();
            }
            if (S.rung >= 8) {
                go(7);
                return;
            }
            int32_t tier = jsc_index_i32(FINAL_DEMAND_ASSETS.ladder.bonus.after, 2, S.rung);
            if ((tier >= 0) && !((S.bonusSeen & JSC_SHL(1, tier)))) {
                go(12);
                return;
            }
            go(5);
            return;
        }
        go(((S.appeals > 0) ? 6 : 8));
        return;
    }
}

/* failTrial, games/final-demand/game.js:1509 */
static void failTrial(int32_t reason_3)
{
    if (((S.kind != 2) || (TRIAL.index < 0)) || (TRIAL.step >= FINAL_DEMAND_ASSETS.trials[TRIAL.index].steps_len)) {
        return;
    }
    TRIAL.step = 0;
    TRIAL.fail = reason_3;
    TRIAL.t = 75;
}

/* timingState, games/final-demand/game.js:1601 */
static struct tkg_timingState_ret *timingState(struct tkg_newFighter_ret *f_27)
{
    if (f_27->freeze > 0) {
        static struct tkg_timingState_ret *jsc_ret1602;
        static int32_t jsc_ret1602_i;
        if (!jsc_ret1602) jsc_ret1602 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1602_p = &jsc_ret1602[jsc_ret1602_i];
        jsc_ret1602_i = (jsc_ret1602_i + 1) % 16;
        *jsc_ret1602_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("FROZEN"), .left = f_27->freeze };
        return jsc_ret1602_p;
    }
    if (f_27->vanish > 0) {
        static struct tkg_timingState_ret *jsc_ret1603;
        static int32_t jsc_ret1603_i;
        if (!jsc_ret1603) jsc_ret1603 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1603_p = &jsc_ret1603[jsc_ret1603_i];
        jsc_ret1603_i = (jsc_ret1603_i + 1) % 16;
        *jsc_ret1603_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("VANISH"), .left = f_27->vanish };
        return jsc_ret1603_p;
    }
    if ((f_27->s == 9) || (f_27->s == 8)) {
        static struct tkg_timingState_ret *jsc_ret1604;
        static int32_t jsc_ret1604_i;
        if (!jsc_ret1604) jsc_ret1604 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1604_p = &jsc_ret1604[jsc_ret1604_i];
        jsc_ret1604_i = (jsc_ret1604_i + 1) % 16;
        *jsc_ret1604_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str(((f_27->s == 9) ? "HITSTUN" : "BLOCKSTUN")), .left = f_27->stun };
        return jsc_ret1604_p;
    }
    if (f_27->s == 13) {
        static struct tkg_timingState_ret *jsc_ret1605;
        static int32_t jsc_ret1605_i;
        if (!jsc_ret1605) jsc_ret1605 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1605_p = &jsc_ret1605[jsc_ret1605_i];
        jsc_ret1605_i = (jsc_ret1605_i + 1) % 16;
        *jsc_ret1605_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("GRABBED"), .left = 0 };
        return jsc_ret1605_p;
    }
    if (f_27->s == 21) {
        static struct tkg_timingState_ret *jsc_ret1606;
        static int32_t jsc_ret1606_i;
        if (!jsc_ret1606) jsc_ret1606 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1606_p = &jsc_ret1606[jsc_ret1606_i];
        jsc_ret1606_i = (jsc_ret1606_i + 1) % 16;
        *jsc_ret1606_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("THROW BREAK"), .left = (12 - f_27->st) };
        return jsc_ret1606_p;
    }
    if (f_27->s == 14) {
        static struct tkg_timingState_ret *jsc_ret1607;
        static int32_t jsc_ret1607_i;
        if (!jsc_ret1607) jsc_ret1607 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1607_p = &jsc_ret1607[jsc_ret1607_i];
        jsc_ret1607_i = (jsc_ret1607_i + 1) % 16;
        *jsc_ret1607_p = (struct tkg_timingState_ret){ .kind = ((f_27->si < 2) ? 3 : 4), .label = jsc_str(((f_27->si < 2) ? "THROW" : "RECOVERY")), .left = sequenceLeft(f_27, ((f_27->si < 2) ? 6 : f_27->seq_len)) };
        return jsc_ret1607_p;
    }
    if (f_27->s == 10) {
        static struct tkg_timingState_ret *jsc_ret1608;
        static int32_t jsc_ret1608_i;
        if (!jsc_ret1608) jsc_ret1608 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1608_p = &jsc_ret1608[jsc_ret1608_i];
        jsc_ret1608_i = (jsc_ret1608_i + 1) % 16;
        *jsc_ret1608_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("FALLING"), .left = 0 };
        return jsc_ret1608_p;
    }
    if (f_27->s == 11) {
        static struct tkg_timingState_ret *jsc_ret1609;
        static int32_t jsc_ret1609_i;
        if (!jsc_ret1609) jsc_ret1609 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1609_p = &jsc_ret1609[jsc_ret1609_i];
        jsc_ret1609_i = (jsc_ret1609_i + 1) % 16;
        *jsc_ret1609_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("DOWN"), .left = (f_27->koFall ? 0 : (40 - f_27->st)) };
        return jsc_ret1609_p;
    }
    if (f_27->s == 12) {
        static struct tkg_timingState_ret *jsc_ret1610;
        static int32_t jsc_ret1610_i;
        if (!jsc_ret1610) jsc_ret1610 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1610_p = &jsc_ret1610[jsc_ret1610_i];
        jsc_ret1610_i = (jsc_ret1610_i + 1) % 16;
        *jsc_ret1610_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("GETUP"), .left = (20 - f_27->st) };
        return jsc_ret1610_p;
    }
    if (actionable(f_27)) {
        static struct tkg_timingState_ret *jsc_ret1611;
        static int32_t jsc_ret1611_i;
        if (!jsc_ret1611) jsc_ret1611 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1611_p = &jsc_ret1611[jsc_ret1611_i];
        jsc_ret1611_i = (jsc_ret1611_i + 1) % 16;
        *jsc_ret1611_p = (struct tkg_timingState_ret){ .kind = 1, .label = jsc_str("READY"), .left = 0 };
        return jsc_ret1611_p;
    }
    if (f_27->s == 3) {
        static struct tkg_timingState_ret *jsc_ret1612;
        static int32_t jsc_ret1612_i;
        if (!jsc_ret1612) jsc_ret1612 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1612_p = &jsc_ret1612[jsc_ret1612_i];
        jsc_ret1612_i = (jsc_ret1612_i + 1) % 16;
        *jsc_ret1612_p = (struct tkg_timingState_ret){ .kind = 2, .label = jsc_str("JUMP START"), .left = (3 - f_27->st) };
        return jsc_ret1612_p;
    }
    if (f_27->s == 4) {
        static struct tkg_timingState_ret *jsc_ret1613;
        static int32_t jsc_ret1613_i;
        if (!jsc_ret1613) jsc_ret1613 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1613_p = &jsc_ret1613[jsc_ret1613_i];
        jsc_ret1613_i = (jsc_ret1613_i + 1) % 16;
        *jsc_ret1613_p = (struct tkg_timingState_ret){ .kind = (f_27->airUsed ? 4 : 1), .label = jsc_str((f_27->airUsed ? "AIR RECOVERY" : "AIR READY")), .left = 0 };
        return jsc_ret1613_p;
    }
    if (f_27->s == 5) {
        static struct tkg_timingState_ret *jsc_ret1614;
        static int32_t jsc_ret1614_i;
        if (!jsc_ret1614) jsc_ret1614 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1614_p = &jsc_ret1614[jsc_ret1614_i];
        jsc_ret1614_i = (jsc_ret1614_i + 1) % 16;
        *jsc_ret1614_p = (struct tkg_timingState_ret){ .kind = 4, .label = jsc_str("LANDING"), .left = (2 - f_27->st) };
        return jsc_ret1614_p;
    }
    if (((f_27->s != 6) || !((f_27->seq != NULL))) || !((f_27->mv != NULL))) {
        static struct tkg_timingState_ret *jsc_ret1615;
        static int32_t jsc_ret1615_i;
        if (!jsc_ret1615) jsc_ret1615 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1615_p = &jsc_ret1615[jsc_ret1615_i];
        jsc_ret1615_i = (jsc_ret1615_i + 1) % 16;
        *jsc_ret1615_p = (struct tkg_timingState_ret){ .kind = 5, .label = jsc_str("WAIT"), .left = 0 };
        return jsc_ret1615_p;
    }
    const struct tk_fighters_specials *sp = f_27->special;
    int32_t at = JSC_N(((int64_t)(f_27->si) * 3), 1616);
    if (TRAIN.contactMask & JSC_SHL(1, f_27->slot)) {
        static struct tkg_timingState_ret *jsc_ret1617;
        static int32_t jsc_ret1617_i;
        if (!jsc_ret1617) jsc_ret1617 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1617_p = &jsc_ret1617[jsc_ret1617_i];
        jsc_ret1617_i = (jsc_ret1617_i + 1) % 16;
        *jsc_ret1617_p = (struct tkg_timingState_ret){ .kind = 3, .label = jsc_str("CONTACT"), .left = 0 };
        return jsc_ret1617_p;
    }
    if (f_27->counter > 0) {
        static struct tkg_timingState_ret *jsc_ret1618;
        static int32_t jsc_ret1618_i;
        if (!jsc_ret1618) jsc_ret1618 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1618_p = &jsc_ret1618[jsc_ret1618_i];
        jsc_ret1618_i = (jsc_ret1618_i + 1) % 16;
        *jsc_ret1618_p = (struct tkg_timingState_ret){ .kind = 3, .label = jsc_str("COUNTER"), .left = f_27->counter };
        return jsc_ret1618_p;
    }
    if ((sp != NULL) && (sp->kind == 8)) {
        static struct tkg_timingState_ret *jsc_ret1619;
        static int32_t jsc_ret1619_i;
        if (!jsc_ret1619) jsc_ret1619 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1619_p = &jsc_ret1619[jsc_ret1619_i];
        jsc_ret1619_i = (jsc_ret1619_i + 1) % 16;
        *jsc_ret1619_p = (struct tkg_timingState_ret){ .kind = 4, .label = jsc_str("RECOVERY"), .left = sequenceLeft(f_27, f_27->seq_len) };
        return jsc_ret1619_p;
    }
    if ((sp != NULL) && (sp->kind == 1)) {
        if (f_27->si < sp->spawnAt) {
            static struct tkg_timingState_ret *jsc_ret1621;
            static int32_t jsc_ret1621_i;
            if (!jsc_ret1621) jsc_ret1621 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
            struct tkg_timingState_ret *jsc_ret1621_p = &jsc_ret1621[jsc_ret1621_i];
            jsc_ret1621_i = (jsc_ret1621_i + 1) % 16;
            *jsc_ret1621_p = (struct tkg_timingState_ret){ .kind = 2, .label = jsc_str("STARTUP"), .left = sequenceLeft(f_27, JSC_N(((int64_t)(sp->spawnAt) * 3), 1621)) };
            return jsc_ret1621_p;
        }
        if ((f_27->si == sp->spawnAt) && (f_27->sk == 0)) {
            static struct tkg_timingState_ret *jsc_ret1622;
            static int32_t jsc_ret1622_i;
            if (!jsc_ret1622) jsc_ret1622 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
            struct tkg_timingState_ret *jsc_ret1622_p = &jsc_ret1622[jsc_ret1622_i];
            jsc_ret1622_i = (jsc_ret1622_i + 1) % 16;
            *jsc_ret1622_p = (struct tkg_timingState_ret){ .kind = 3, .label = jsc_str("RELEASE"), .left = 1 };
            return jsc_ret1622_p;
        }
        static struct tkg_timingState_ret *jsc_ret1623;
        static int32_t jsc_ret1623_i;
        if (!jsc_ret1623) jsc_ret1623 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1623_p = &jsc_ret1623[jsc_ret1623_i];
        jsc_ret1623_i = (jsc_ret1623_i + 1) % 16;
        *jsc_ret1623_p = (struct tkg_timingState_ret){ .kind = 4, .label = jsc_str("RECOVERY"), .left = sequenceLeft(f_27, f_27->seq_len) };
        return jsc_ret1623_p;
    }
    if ((sp != NULL) && (sp->kind == 3)) {
        static struct tkg_timingState_ret *jsc_ret1625;
        static int32_t jsc_ret1625_i;
        if (!jsc_ret1625) jsc_ret1625 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1625_p = &jsc_ret1625[jsc_ret1625_i];
        jsc_ret1625_i = (jsc_ret1625_i + 1) % 16;
        *jsc_ret1625_p = (struct tkg_timingState_ret){ .kind = ((f_27->si < sp->vanishAt) ? 2 : 4), .label = jsc_str(((f_27->si < sp->vanishAt) ? "STARTUP" : "RECOVERY")), .left = sequenceLeft(f_27, JSC_N(((f_27->si < sp->vanishAt) ? ((int64_t)(sp->vanishAt) * 3) : f_27->seq_len), 1625)) };
        return jsc_ret1625_p;
    }
    int32_t first = f_27->seq_len;
    for (int32_t i = 0; i < f_27->seq_len; i += 3) {
        if (f_27->seq[(i + 2)] == 1) {
            first = i;
            break;
        }
    }
    if (at < first) {
        static struct tkg_timingState_ret *jsc_ret1628;
        static int32_t jsc_ret1628_i;
        if (!jsc_ret1628) jsc_ret1628 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1628_p = &jsc_ret1628[jsc_ret1628_i];
        jsc_ret1628_i = (jsc_ret1628_i + 1) % 16;
        *jsc_ret1628_p = (struct tkg_timingState_ret){ .kind = 2, .label = jsc_str("STARTUP"), .left = sequenceLeft(f_27, first) };
        return jsc_ret1628_p;
    }
    if (f_27->mv->zone == 4) {
        static struct tkg_timingState_ret *jsc_ret1629;
        static int32_t jsc_ret1629_i;
        if (!jsc_ret1629) jsc_ret1629 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1629_p = &jsc_ret1629[jsc_ret1629_i];
        jsc_ret1629_i = (jsc_ret1629_i + 1) % 16;
        *jsc_ret1629_p = (struct tkg_timingState_ret){ .kind = 4, .label = jsc_str("GRAB MISS"), .left = sequenceLeft(f_27, f_27->seq_len) };
        return jsc_ret1629_p;
    }
    if ((f_27->seq[(at + 2)] == 1) && !(f_27->hitDone)) {
        int32_t end = (at + 3);
        while ((end < f_27->seq_len) && (f_27->seq[(end + 2)] == 1)) {
            end += 3;
        }
        static struct tkg_timingState_ret *jsc_ret1633;
        static int32_t jsc_ret1633_i;
        if (!jsc_ret1633) jsc_ret1633 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
        struct tkg_timingState_ret *jsc_ret1633_p = &jsc_ret1633[jsc_ret1633_i];
        jsc_ret1633_i = (jsc_ret1633_i + 1) % 16;
        *jsc_ret1633_p = (struct tkg_timingState_ret){ .kind = 3, .label = jsc_str(((f_27->y > 0) ? "AIR ATTACK" : "ACTIVE")), .left = ((f_27->y > 0) ? 0 : sequenceLeft(f_27, end)) };
        return jsc_ret1633_p;
    }
    static struct tkg_timingState_ret *jsc_ret1635;
    static int32_t jsc_ret1635_i;
    if (!jsc_ret1635) jsc_ret1635 = (struct tkg_timingState_ret *)jsc_alloc_zero(16 * sizeof(struct tkg_timingState_ret));
    struct tkg_timingState_ret *jsc_ret1635_p = &jsc_ret1635[jsc_ret1635_i];
    jsc_ret1635_i = (jsc_ret1635_i + 1) % 16;
    *jsc_ret1635_p = (struct tkg_timingState_ret){ .kind = 4, .label = jsc_str(((f_27->y > 0) ? "AIR RECOVERY" : "RECOVERY")), .left = ((f_27->y > 0) ? 0 : sequenceLeft(f_27, f_27->seq_len)) };
    return jsc_ret1635_p;
}

/* drawAmbience, games/final-demand/game.js:3086 */
static void drawAmbience(const char *id_11, int32_t camX_13, int32_t oy_8)
{
    const struct tk_stages_ambience *air = (&stageById(id_11)->ambience);
    if (!((air != NULL))) {
        return;
    }
    int32_t t = FT.ambienceT;
    int32_t c = jsc_dict_int(FINAL_DEMAND_ASSETS.ui_keys, FINAL_DEMAND_ASSETS.ui_len, FINAL_DEMAND_ASSETS.ui, air->colour);
    for (int32_t i = 0; i < air->count; i++) {
        int32_t x = JSC_N(((((((int64_t)i * 97) + 19) + (JSC_I32(((int64_t)t * ((i & 1) ? 1 : 2))) >> 4)) % 480) - (camX_13 >> 1)), 3091);
        int32_t life = JSC_N(((t + ((int64_t)i * 31)) % 180), 3092);
        int32_t y = 0;
        if (jsc_streq(air->kind, "data")) {
            y = JSC_N(((34 + ((t + ((int64_t)i * 13)) % 150)) + oy_8), 3095);
            x = JSC_N((((((int64_t)i * 31) + 23) % 480) - camX_13), 3096);
            for (int32_t j = 0; j < 4; j++) {
                wgHline((x + (j & 1)), JSC_N((y - ((int64_t)j * 6)), 3097), (2 + ((i + j) & 1)), (j ? 5 : c));
            }
        } else if (jsc_streq(air->kind, "bubbles")) {
            y = ((191 - life) + oy_8);
            x += (fx_sin((JSC_I32((t + ((int64_t)i * 29))) & 255)) >> 6);
            if ((life < 150) && ((i & 3) == 0)) {
                wgFrame(x, y, 3, 3, c);
            } else if (life < 165) {
                wgRect(x, y, 1, 1, c);
            }
        } else if (jsc_streq(air->kind, "snow")) {
            y = ((26 + life) + oy_8);
            x += (life >> 2);
            wgRect(x, y, (1 + (i & 1)), 1, c);
        } else {
            y = ((190 - life) + oy_8);
            x += (fx_sin((JSC_I32((t + ((int64_t)i * 19))) & 255)) >> 5);
            if ((life < 145) && ((JSC_I32((t + ((int64_t)i * 7))) & 31) < 24)) {
                wgRect(x, y, 1, ((jsc_streq(air->kind, "embers") && (i & 1)) ? 2 : 1), c);
            }
        }
    }
}

/* command, games/final-demand/game.js:3435 */
static const char *command(const int32_t *motion_2, int32_t motion_2__len, int32_t button, int32_t airOnly, int32_t face_5)
{
    const char *forward = ((face_5 < 0) ? "LEFT" : "RIGHT");
    const char *back = ((face_5 < 0) ? "RIGHT" : "LEFT");
    const char *const *dirs = (face_5 ? ((const char *const[10]){ "", jsc_fmt("DOWN+%s", back), "DOWN", jsc_fmt("DOWN+%s", forward), back, "", forward, jsc_fmt("UP+%s", back), "UP", jsc_fmt("UP+%s", forward) }) : ((const char *const[10]){ "", "DB", "DOWN", "DF", "BACK", "", "FWD", "UB", "UP", "UF" }));
    const char *line = (airOnly ? "AIR: " : "");
    for (int32_t i = 0; i < motion_2__len; i++) {
        line = jsc_fmt("%s%s%s", line, (i ? "," : ""), dirs[motion_2[i]]);
    }
    return jsc_fmt("%s + %s", line, jsc_upper(tk_K_BTN.items[button]));
}

/* introPose, games/final-demand/game.js:3583 */
static int32_t introPose(int32_t slot_8)
{
    int32_t arcade = (S.kind == 0);
    int32_t t = (S.t - (slot_8 ? (arcade ? 180 : 66) : 0));
    if ((t < (arcade ? 18 : 12)) || (t >= (arcade ? 144 : 84))) {
        return (-1);
    }
    return (((t < (arcade ? 42 : 30)) || (t >= (arcade ? 132 : 72))) ? 69 : 70);
}

/* fightViewRise, games/final-demand/game.js:3115 */
static int32_t fightViewRise(void)
{
    if (FT.phase == 5) {
        return 0;
    }
    return (((P[0]->y < P[1]->y) ? P[0]->y : P[1]->y) >> 8);
}

/* fightViewScale, games/final-demand/game.js:3120 */
static int32_t fightViewScale(void)
{
    if (FT.phase == 5) {
        return 256;
    }
    int32_t height = 184;
    int32_t rise = fightViewRise();
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        if (f->vanish || (f->s == 20)) {
            continue;
        }
        int32_t body = 0;
        for (int32_t k = 0; k < 7; k++) {
            if (fbank(f)->frames[tk_K_VIEW_FRAMES.items[k]].ay > body) {
                body = fbank(f)->frames[tk_K_VIEW_FRAMES.items[k]].ay;
            }
        }
        int32_t need = (((f->y >> 8) + body) - rise);
        if (need > height) {
            height = need;
        }
    }
    return cdiv(47104, height);
}

/* roundCallVisible, games/final-demand/game.js:3028 */
static int32_t roundCallVisible(void)
{
    return ((FT.phase == 0) || (((FT.phase == 1) && jsc_streq(jsc_sval(&FT.banner), "FIGHT!")) && (FT.bannerT > 0)));
}

/* finalePaper, games/final-demand/game.js:2930 */
static void finalePaper(int32_t x_7, int32_t y_3, int32_t w_5, int32_t h_2)
{
    int32_t left = (x_7 - (w_5 >> 1));
    con_rect(jc, left, y_3, w_5, h_2, 25);
    con_frame(jc, left, y_3, w_5, h_2, 26);
    if (w_5 < 20) {
        con_hline(jc, (left + 2), (y_3 + 3), (w_5 - 4), 26);
        return;
    }
    for (int32_t row = 8; row < (h_2 - 5); row += 11) {
        con_hline(jc, (left + 7), (y_3 + row), (w_5 - 14), 26);
    }
}

/* finaleRing, games/final-demand/game.js:2936 */
static void finaleRing(int32_t x_8, int32_t y_4, int32_t rx, int32_t ry, int32_t colour_2, int32_t phase)
{
    for (int32_t i = 0; i < 64; i++) {
        int32_t a = (JSC_I32((((int64_t)i * 4) + phase)) & 255);
        con_rect(jc, (x_8 + (JSC_I32(((int64_t)(fx_sin(a)) * rx)) >> 8)), (y_4 + (JSC_I32(((int64_t)(fx_sin(((a + 64) & 255))) * ry)) >> 8)), 2, 1, colour_2);
    }
}

/* fighterScreenX, games/final-demand/game.js:2323 */
static int32_t fighterScreenX(struct tkg_newFighter_ret *f_28, int32_t camX_14)
{
    int32_t x = ((f_28->x >> 8) - camX_14);
    if (f_28->s == 16) {
        int32_t left = 0;
        int32_t right = 0;
        for (int32_t i = 0; i < 2; i++) {
            const struct tk_spr *spr = (&fbank(f_28)->frames[FINAL_DEMAND_ASSETS.anims[20].frames[i]]);
            int32_t ax = ((f_28->face < 0) ? ((spr->w - 1) - spr->ax) : spr->ax);
            if (ax > left) {
                left = ax;
            }
            if ((spr->w - ax) > right) {
                right = (spr->w - ax);
            }
        }
        if (x < (left + 8)) {
            x = (left + 8);
        }
        if (x > ((320 - right) - 8)) {
            x = ((320 - right) - 8);
        }
    }
    return x;
}

/* wgHline, games/final-demand/game.js:2409 */
static void wgHline(int32_t x_9, int32_t y_5, int32_t w_6, int32_t c_2)
{
    sceneRect(x_9, y_5, w_6, 1, c_2, 2);
}

/* sceneSprite, games/final-demand/game.js:2359 */
static void sceneSprite(const struct tk_spr *spr, int32_t x_10, int32_t y_6, int32_t flip, const uint8_t *map, uint8_t **luts)
{
    if (!(VIEW.active) || ((VIEW.scale == 256) && !(VIEW.rise))) {
        con_blit(jc, (const con_sprite_t *)(spr), x_10, y_6, flip, map);
        if (luts != NULL) {
            con_shade(jc, (const con_sprite_t *)(spr), x_10, y_6, flip, (const uint8_t *const *)(luts));
        }
        return;
    }
    if (((!((spr != NULL)) || !((spr->data != NULL))) || (spr->w <= 0)) || (spr->h <= 0)) {
        return;
    }
    int32_t ax = (flip ? ((spr->w - 1) - spr->ax) : spr->ax);
    int32_t x0 = viewX((x_10 - ax));
    int32_t y0 = viewY((y_6 - spr->ay));
    int32_t x1 = viewX(((x_10 - ax) + spr->w));
    int32_t y1 = viewY(((y_6 - spr->ay) + spr->h));
    int32_t left = ((x0 < 0) ? 0 : x0);
    int32_t right = ((x1 > 320) ? 320 : x1);
    int32_t top = ((y0 < 0) ? 0 : y0);
    int32_t bottom = ((y1 > 240) ? 240 : y1);
    int32_t width = (right - left);
    if ((width <= 0) || (bottom <= top)) {
        return;
    }
    VIEW_ROW.w = width;
    for (int32_t py = top; py < bottom; py++) {
        int32_t sy = (JSC_I32(((int64_t)((py - y0)) * VIEW.inv)) >> 16);
        int32_t offset = JSC_N(((int64_t)sy * spr->w), 2375);
        for (int32_t px = left; px < right; px++) {
            int32_t dx = (px - left);
            int32_t sample = (JSC_I32(((int64_t)((px - x0)) * VIEW.inv)) >> 16);
            int32_t sx = (flip ? ((spr->w - 1) - sample) : sample);
            int32_t source = spr->data[(offset + sx)];
            int32_t colour = (source ? ((map != NULL) ? map[source] : source) : 0);
            if (source && (luts != NULL)) {
                int32_t tag = (source >> 6);
                int32_t k = ((tag == 1) ? 0 : ((tag == 2) ? 2 : (((sx > 0) && ((spr->data[((offset + sx) - 1)] >> 6) == 1)) ? 1 : 3)));
                if (tag && (luts[k] != NULL)) {
                    colour = luts[k][colour];
                }
            }
            VIEW_ROW_DATA[dx] = (uint8_t)(colour);
            VIEW_ZERO[dx] = (uint8_t)(((source && !colour) ? 1 : 0));
        }
        con_blit(jc, (const con_sprite_t *)((&VIEW_ROW)), left, py, 0, NULL);
        for (int32_t px = 0; px < width; px++) {
            if (VIEW_ZERO[px]) {
                con_pixel(jc, (left + px), py, 0);
            }
        }
    }
    VIEW_ROW.w = 320;
}

/* enquiryHeld, games/final-demand/game.js:2502 */
static int32_t enquiryHeld(struct tkg_newFighter_ret *f_29)
{
    return (((f_29->freeze > 0) && (f_29->hp > 0)) && (FT.phase == 1));
}

/* drawEnquiry, games/final-demand/game.js:2510 */
static void drawEnquiry(struct tkg_newFighter_ret *f_30, const struct tk_spr *spr_2, int32_t sx, int32_t sy)
{
    int32_t flip = (f_30->face < 0);
    int32_t x = (sx - (flip ? ((spr_2->w - 1) - spr_2->ax) : spr_2->ax));
    int32_t y = (sy - spr_2->ay);
    for (int32_t band = 0; band < 2; band++) {
        for (int32_t r = 0; r < 3; r++) {
            int32_t row = JSC_N((((((int64_t)(f_30->st) * 3) + ((int64_t)band * (spr_2->h >> 1))) + r) % spr_2->h), 2514);
            for (int32_t col = 0; col < spr_2->w; col++) {
                if (spr_2->data[JSC_N((((int64_t)row * spr_2->w) + col), 2515)] & 63) {
                    wgPixel((x + (flip ? ((spr_2->w - 1) - col) : col)), (y + row), ((r == 1) ? 20 : 21));
                }
            }
        }
    }
    enquiryBrackets((x - 3), (y + 3), (spr_2->w + 6), (spr_2->h - 6), 20);
}

/* trustPhase, games/final-demand/game.js:2473 */
static int32_t trustPhase(struct tkg_newFighter_ret *f_31)
{
    if ((((((FT.phase != 1) || (f_31->hp <= 0)) || (f_31->s != 6)) || !((f_31->special != NULL))) || (f_31->special->kind != 8)) || f_31->hitDone) {
        return 0;
    }
    return ((f_31->counter > 0) ? 1 : 2);
}

/* drawTrust, games/final-demand/game.js:2477 */
static void drawTrust(struct tkg_newFighter_ret *f_32, int32_t sx_2, int32_t sy_2)
{
    int32_t x = JSC_N((sx_2 + ((int64_t)(f_32->face) * (f_32->d->width + 7))), 2478);
    int32_t y = (sy_2 - 84);
    if (jsc_streq(jsc_sval(&f_32->id), "redacted")) {
        wgVline((x - 8), (y - 24), 49, 26);
        wgVline((x + 8), (y - 24), 49, 26);
        wgHline((x - 8), (y - 24), 17, 25);
        wgHline((x - 8), (y + 24), 17, 25);
        for (int32_t i = 0; i < cdiv((f_32->counter + 5), 6); i++) {
            wgRect((x - 5), JSC_N(((y - 14) + ((int64_t)i * 12)), 2483), 11, 4, 25);
            wgHline((x - 3), JSC_N(((y - 12) + ((int64_t)i * 12)), 2484), 7, 27);
        }
        return;
    }
    for (int32_t row = (-32); row <= 32; row++) {
        int32_t bend = (11 - cdiv(JSC_N(((int64_t)(((int64_t)row * row)) * 11), 2491), 1024));
        int32_t px = JSC_N((x + ((int64_t)(f_32->face) * bend)), 2491);
        wgPixel(px, (y + row), 30);
        if ((row > (-24)) && (row < 24)) {
            wgPixel(JSC_N((px - ((int64_t)(f_32->face) * 3)), 2493), (y + row), 27);
        }
    }
    int32_t marks = cdiv((f_32->counter + 5), 6);
    for (int32_t i = 0; i < marks; i++) {
        int32_t py = JSC_N(((y - 15) + ((int64_t)i * 10)), 2497);
        int32_t px = JSC_N((x + ((int64_t)(f_32->face) * 15)), 2497);
        wgPixel(px, (py - 2), 17);
        wgPixel(px, (py + 2), 17);
        wgPixel((px - 2), py, 17);
        wgPixel((px + 2), py, 17);
    }
}

/* armourPhase, games/final-demand/game.js:2455 */
static int32_t armourPhase(struct tkg_newFighter_ret *f_33)
{
    if ((((((FT.phase != 1) && (FT.phase != 4)) || (f_33->hp <= 0)) || (f_33->s != 6)) || !((f_33->special != NULL))) || !(f_33->special->armor)) {
        return 0;
    }
    return ((f_33->armor > 0) ? 1 : 2);
}

/* drawArmour, games/final-demand/game.js:2459 */
static void drawArmour(struct tkg_newFighter_ret *f_34, int32_t sx_3, int32_t sy_3)
{
    int32_t x = JSC_N((sx_3 + ((int64_t)(f_34->face) * (f_34->d->width + 9))), 2462);
    int32_t y = (sy_3 - 90);
    for (int32_t i = 0; i < f_34->armor; i++) {
        int32_t py = JSC_N((y - ((int64_t)i * 16)), 2464);
        wgVline((x - 4), (py - 4), 9, 30);
        wgVline((x + 4), (py - 4), 9, 30);
        wgHline((x - 2), (py - 6), 5, 30);
        wgHline((x - 2), (py + 6), 5, 30);
        for (int32_t side = (-1); side <= 1; side += 2) {
            wgPixel(JSC_N((x + ((int64_t)side * 3)), 2468), (py - 5), 30);
            wgPixel(JSC_N((x + ((int64_t)side * 3)), 2468), (py + 5), 30);
        }
        wgVline(x, (py - 3), 7, 18);
        wgPixel(x, (py - 4), 17);
        wgPixel(x, (py + 4), 17);
    }
}

/* wgFrame, games/final-demand/game.js:2408 */
static void wgFrame(int32_t x_11, int32_t y_7, int32_t w_7, int32_t h_3, int32_t c_3)
{
    sceneRect(x_11, y_7, w_7, h_3, c_3, 1);
}

/* wgRect, games/final-demand/game.js:2407 */
static void wgRect(int32_t x_12, int32_t y_8, int32_t w_8, int32_t h_4, int32_t c_4)
{
    sceneRect(x_12, y_8, w_8, h_4, c_4, 0);
}

/* wgVline, games/final-demand/game.js:2410 */
static void wgVline(int32_t x_13, int32_t y_9, int32_t h_5, int32_t c_5)
{
    sceneRect(x_13, y_9, 1, h_5, c_5, 3);
}

/* wgText, games/final-demand/game.js:2412 */
static void wgText(const char *s_5, int32_t x_14, int32_t y_10, int32_t c_6, int32_t size)
{
    con_text(jc, s_5, (VIEW.active ? viewX(x_14) : x_14), (VIEW.active ? viewY(y_10) : y_10), c_6, size);
}

/* wgPixel, games/final-demand/game.js:2411 */
static void wgPixel(int32_t x_15, int32_t y_11, int32_t c_7)
{
    sceneRect(x_15, y_11, 1, 1, c_7, 4);
}

/* enquiryBrackets, games/final-demand/game.js:2503 */
static void enquiryBrackets(int32_t x_16, int32_t y_12, int32_t w_9, int32_t h_6, int32_t colour_3)
{
    for (int32_t side = 0; side < 2; side++) {
        for (int32_t end = 0; end < 2; end++) {
            int32_t px = JSC_N((x_16 + ((int64_t)side * (w_9 - 1))), 2505);
            int32_t py = JSC_N((y_12 + ((int64_t)end * (h_6 - 1))), 2505);
            wgHline(JSC_N((px - ((int64_t)side * 5)), 2506), py, 6, colour_3);
            wgVline(px, JSC_N((py - ((int64_t)end * 5)), 2507), 6, colour_3);
        }
    }
}

/* drawContact, games/final-demand/game.js:2618 */
static void drawContact(struct tkg_FXL *e_2, int32_t x_17, int32_t y_13)
{
    int32_t t = e_2->t;
    int32_t face = e_2->face;
    if (!face) {
        return;
    }
    if ((e_2->k == 1) && (t < 5)) {
        int32_t radius = JSC_N((12 + ((int64_t)t * 2)), 2622);
        int32_t colour = ((t < 2) ? 20 : 21);
        for (int32_t row = (-18); row <= 18; row++) {
            int32_t bend = cdiv(JSC_N(((int64_t)((324 - ((int64_t)row * row))) * radius), 2624), 324);
            int32_t px = JSC_N((x_17 + ((int64_t)face * bend)), 2624);
            wgHline((px - ((face < 0) ? 1 : 0)), (y_13 + row), 2, colour);
        }
    } else if (((e_2->k == 0) && e_2->strong) && (t < 9)) {
        int32_t colour = ((t < 3) ? 17 : ((t < 6) ? 18 : 19));
        int32_t length = ((t < 4) ? 5 : 3);
        for (int32_t i = 0; i < 4; i++) {
            int32_t row = ((i < 2) ? (i - 2) : (i - 1));
            int32_t px = JSC_N((x_17 + ((int64_t)face * ((12 + ((int64_t)t * 3)) + ((int64_t)((i & 1)) * 4)))), 2630);
            int32_t py = JSC_N(((y_13 + ((int64_t)row * (3 + t))) + (JSC_I32(((int64_t)t * t)) >> 3)), 2631);
            wgHline((px - ((face < 0) ? (length - 1) : 0)), py, length, colour);
        }
    }
}

/* bar, games/final-demand/game.js:2973 */
static void bar(int32_t x_18, int32_t w_10, struct tkg_newFighter_ret *f_35, int32_t right)
{
    con_rect(jc, (x_18 - 1), 9, (w_10 + 2), 10, 1);
    con_rect(jc, x_18, 10, w_10, 8, 6);
    int32_t sw = cdiv(JSC_N(((int64_t)(f_35->shownHp) * w_10), 2976), f_35->maxHp);
    int32_t cw = cdiv(JSC_N(((int64_t)(f_35->hp) * w_10), 2976), f_35->maxHp);
    if (right) {
        con_rect(jc, ((x_18 + w_10) - sw), 10, sw, 8, 9);
        con_rect(jc, ((x_18 + w_10) - cw), 10, cw, 8, 7);
        con_rect(jc, ((x_18 + w_10) - cw), 16, cw, 2, 8);
    } else {
        con_rect(jc, x_18, 10, sw, 8, 9);
        con_rect(jc, x_18, 10, cw, 8, 7);
        con_rect(jc, x_18, 16, cw, 2, 8);
    }
    if ((sw > cw) && (f_35->healthHold > 18)) {
        con_vline(jc, (right ? ((x_18 + w_10) - sw) : ((x_18 + sw) - 1)), 10, 8, 3);
    }
}

/* combatLabel, games/final-demand/game.js:2982 */
static void combatLabel(const char *text_4, int32_t side, int32_t y_14, int32_t colour_4)
{
    int32_t width = JSC_N((((int64_t)(jsc_strlen(text_4)) * 6) - 1), 2983);
    int32_t x = (side ? (312 - width) : 8);
    con_rect(jc, (x - 3), (y_14 - 2), (width + 6), 11, 1);
    con_text(jc, text_4, x, y_14, colour_4, 1);
}

/* daysLeft, games/final-demand/game.js:192 */
static int32_t daysLeft(int32_t ticks_2, int32_t perDay)
{
    int32_t d = 0;
    int32_t t = ticks_2;
    while (t >= perDay) {
        t -= perDay;
        d++;
    }
    return ((t > 0) ? (d + 1) : d);
}

/* drawBoxes, games/final-demand/game.js:3319 */
static void drawBoxes(int32_t camX_15)
{
    VIEW.active = 1;
    int32_t oy = ((FT.shake > 0) ? ((FT.shake & 2) ? 2 : (-2)) : 0);
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        int32_t shift = (fighterScreenX(f, camX_15) - ((f->x >> 8) - camX_15));
        int32_t *jsc_t237 = boxOf(f, 0, RA, RA_len, 0);
        int32_t jsc_t237__len = boxOf__retlen;
        wgFrame(((RA[0] - camX_15) + shift), (RA[1] + oy), ((RA[2] - RA[0]) + 1), ((RA[3] - RA[1]) + 1), 11);
        if (active(f)) {
            int32_t *jsc_t238 = boxOf(f, 1, RB, RB_len, (f->mv->reach ? f->mv->reach : 0));
            int32_t jsc_t238__len = boxOf__retlen;
            wgFrame(((RB[0] - camX_15) + shift), (RB[1] + oy), ((RB[2] - RB[0]) + 1), ((RB[3] - RB[1]) + 1), 13);
        }
    }
    for (int32_t i = 0; i < SHOTS_len; i++) {
        struct tkg_SHOTS *s = (&SHOTS[i]);
        if (s->dead || s->decoy) {
            continue;
        }
        int32_t *jsc_t239 = shotBox(s, RA, RA_len);
        int32_t jsc_t239__len = shotBox__retlen;
        wgFrame((RA[0] - camX_15), (RA[1] + oy), ((RA[2] - RA[0]) + 1), ((RA[3] - RA[1]) + 1), 13);
        int32_t x = ((s->x >> 8) - camX_15);
        int32_t y = ((RA[1] + oy) - 4);
        int32_t dir = ((s->vx < 0) ? (-1) : 1);
        wgHline((x - 3), y, 7, 13);
        wgPixel(JSC_N((x + ((int64_t)dir * 2)), 3333), (y - 1), 13);
        wgPixel(JSC_N((x + ((int64_t)dir * 2)), 3333), (y + 1), 13);
        wgPixel((x + dir), (y - 2), 13);
        wgPixel((x + dir), (y + 2), 13);
    }
    VIEW.active = 0;
}

/* drawTimingHud, games/final-demand/game.js:3210 */
static void drawTimingHud(int32_t camX_16)
{
    for (int32_t slot = 0; slot < 2; slot++) {
        struct tkg_newFighter_ret *f = P[slot];
        struct tkg_timingState_ret *info = timingState(f);
        int32_t x = (slot ? 180 : 8);
        int32_t y = timingPanelY(slot, camX_16);
        const char *line = jsc_fmt("%s%s", jsc_sval(&info->label), ((info->left > 0) ? jsc_fmt(" %dF", (int)(info->left)) : ""));
        const char *move = ((f->mv != NULL) ? jsc_fmt("%s%s", f->mv->name, ((jsc_truthy_s(f->mv->chain) && (f->si >= 1)) ? " / A:CHAIN" : "")) : ((f->s == 14) ? ((f->throwKind == 2) ? "COMMAND GRAB" : "THROW") : ((info->kind == 1) ? ((f->s == 4) ? "AIR ATTACK READY" : "MOVE OR ATTACK") : "WAIT FOR CONTROL")));
        combatLabel(line, slot, y, tk_K_TIMING_COLOURS.items[info->kind]);
        combatLabel(move, slot, (y + 13), 3);
        con_rect(jc, (x - 2), (y + 22), 132, 7, 1);
        uint8_t *history = (slot ? TRAIN.time1 : TRAIN.time0);
        for (int32_t i = 0; i < 64; i++) {
            int32_t ago = (64 - i);
            int32_t index_ = (((TRAIN.timeHead - ago) + 64) & 63);
            int32_t kind = ((ago <= TRAIN.timeCount) ? history[index_] : 0);
            con_rect(jc, JSC_I32((x + ((int64_t)i * 2))), (y + 23), 1, 4, tk_K_TIMING_COLOURS.items[kind]);
        }
        con_vline(jc, (x + 127), (y + 22), 6, 3);
    }
}

/* drawTrialHud, games/final-demand/game.js:3228 */
static void drawTrialHud(int32_t camX_17)
{
    const struct tk_trials *lesson = (&FINAL_DEMAND_ASSETS.trials[TRIAL.index]);
    struct tkg_newFighter_ret *high = ((P[0]->y >= P[1]->y) ? P[0] : P[1]);
    int32_t airborne = (high->y > 0);
    int32_t side = ((airborne && (((high->x >> 8) - camX_17) > 160)) ? 1 : 0);
    int32_t done = (TRIAL.step == lesson->steps_len);
    static const char *const failures[5] = { "", "COMBO DROPPED", "WRONG MOVE", "BLOCKED", "INTERRUPTED" };
    const char *title = (done ? jsc_fmt("COMPLETE / %d", (int)(TRIAL.count)) : (TRIAL.fail ? failures[TRIAL.fail] : jsc_fmt("%s / %d OF %d", lesson->name, (int)(TRIAL.step), (int)(lesson->steps_len))));
    const char *hint = (done ? "SELECT RETRY. KEEP THE HITS CONNECTED." : lesson->hints[TRIAL.step]);
    int32_t apart = (((P[0]->x > P[1]->x) ? (P[0]->x - P[1]->x) : (P[1]->x - P[0]->x)) >> 8);
    if ((!done && !(TRIAL.step)) && (apart > ((P[0]->d->width + P[1]->d->width) + 18))) {
        hint = jsc_fmt("STEP CLOSER, THEN %s", lesson->command);
    }
    combatLabel(title, side, (airborne ? 200 : 44), (done ? 11 : (TRIAL.fail ? 14 : 10)));
    combatLabel(hint, side, (airborne ? 213 : 57), 3);
}

/* guideReady, games/final-demand/game.js:1655 */
static int32_t guideReady(struct tkg_newFighter_ret *f_36, const struct tk_fighters_specials *m_2)
{
    if (m_2->airOnly ? ((f_36->s != 4) ? (f_36->s != 4) : f_36->airUsed) : !(actionable(f_36))) {
        return 0;
    }
    if ((m_2->kind == 1) && hasLiveShot(f_36->slot)) {
        return 0;
    }
    return motionMatch(f_36->hist, f_36->head, m_2->motion, m_2->motion_len);
}

/* patternMove, games/final-demand/game.js:1117 */
static const struct tk_fighters_specials *patternMove(struct tkg_newFighter_ret *f_37)
{
    return ((TRAIN.pattern < 3) ? (&f_37->d->specials[TRAIN.pattern]) : ((TRAIN.pattern == 3) ? ((const struct tk_fighters_specials *)jsc_dict_get(f_37->d->moves_keys, f_37->d->moves_len, f_37->d->moves, sizeof(struct tk_fighters_specials), "throw")) : ((const struct tk_fighters_specials *)jsc_dict_get(f_37->d->moves_keys, f_37->d->moves_len, f_37->d->moves, sizeof(struct tk_fighters_specials), tk_K_AI_NORMALS.items[tk_K_PATTERN_NORMALS.items[(TRAIN.pattern - 4)]]))));
}

/* drawTrialSteps, games/final-demand/game.js:3239 */
static void drawTrialSteps(void)
{
    const struct tk_trials *lesson = (&FINAL_DEMAND_ASSETS.trials[TRIAL.index]);
    int32_t x = 8;
    const char *label = (TRIAL.fail ? "RETRY: " : "TRIAL: ");
    con_text(jc, label, x, 232, (TRIAL.fail ? 14 : 4), 1);
    x = JSC_N((x + ((int64_t)(jsc_strlen(label)) * 6)), 3242);
    for (int32_t i = 0; i < lesson->labels_len; i++) {
        if (i) {
            con_text(jc, " / ", x, 232, 4, 1);
            x += 18;
        }
        con_text(jc, lesson->labels[i], x, 232, ((i < TRIAL.step) ? 11 : ((i == TRIAL.step) ? 10 : 4)), 1);
        x = JSC_N((x + ((int64_t)(jsc_strlen(lesson->labels[i])) * 6)), 3245);
    }
    con_text_r(jc, "SELECT RETRY", 312, 232, 3, 1);
}

/* inputLabel, games/final-demand/game.js:1584 */
static const char *inputLabel(int32_t mask)
{
    static const char *const dirs[10] = { "", "DB", "DOWN", "DF", "BACK", "N", "FWD", "UB", "UP", "UF" };
    static const char *const keys[4] = { "A", "B", "C", "D" };
    const char *s = ((((mask & 15) == 5) && (mask & 240)) ? "" : dirs[(mask & 15)]);
    for (int32_t i = 0; i < 4; i++) {
        if (mask & JSC_SHL(1, (i + 4))) {
            s = jsc_fmt("%s%s%s", s, (jsc_truthy_s(s) ? "+" : ""), keys[i]);
        }
    }
    return s;
}

/* numpad, games/final-demand/game.js:156 */
static int32_t numpad(int32_t x_19, int32_t y_15)
{
    return JSC_N(((5 + x_19) + ((int64_t)3 * y_15)), 156);
}

/* hasLiveShot, games/final-demand/game.js:283 */
static int32_t hasLiveShot(int32_t slot_9)
{
    for (int32_t i = 0; i < SHOTS_len; i++) {
        if ((SHOTS[i].o == slot_9) && !(SHOTS[i].decoy)) {
            return 1;
        }
    }
    return 0;
}

/* faceOpp, games/final-demand/game.js:673 */
static void faceOpp(struct tkg_newFighter_ret *f_38, struct tkg_newFighter_ret *o_9)
{
    if (o_9->x > (f_38->x + 256)) {
        f_38->face = 1;
    } else if (o_9->x < (f_38->x - 256)) {
        f_38->face = (-1);
    }
}

/* moveFits, games/final-demand/game.js:1124 */
static int32_t moveFits(struct tkg_newFighter_ret *f_39, struct tkg_newFighter_ret *o_10, const struct tk_fighters_specials *mv_3, int32_t face_6, int32_t first)
{
    if (!(hittable(o_10))) {
        return 0;
    }
    int32_t *jsc_t240 = boxOf(o_10, 0, RB, RB_len, 0);
    int32_t jsc_t240__len = boxOf__retlen;
    int32_t px = (f_39->x >> 8);
    int32_t py = (228 - (f_39->y >> 8));
    const int16_t *hit = fbank(f_39)->hit;
    for (int32_t i = first; i < mv_3->seq_len; i += 3) {
        if (!((mv_3->seq[(i + 2)] & 1))) {
            continue;
        }
        int32_t k = JSC_N(((int64_t)(mv_3->seq[i]) * 4), 1130);
        int32_t x0 = hit[k];
        int32_t x1 = (hit[(k + 2)] + mv_3->reach);
        RA[0] = ((face_6 > 0) ? (px + x0) : (px - x1));
        RA[2] = ((face_6 > 0) ? (px + x1) : (px - x0));
        RA[1] = (py + hit[(k + 1)]);
        RA[3] = (py + hit[(k + 3)]);
        if (overlap(RA, RB)) {
            return 1;
        }
    }
    return 0;
}

/* announce, games/final-demand/game.js:838 */
static void announce(struct tkg_newFighter_ret *f_40, const char *text_5)
{
    f_40->impact = jsc_str(text_5);
    f_40->impactT = 72;
}

/* teleportFeedback, games/final-demand/game.js:788 */
static void teleportFeedback(struct tkg_newFighter_ret *f_41, int32_t arrival)
{
    int32_t style = (jsc_streq(jsc_sval(&f_41->id), "excel") ? 0 : (jsc_streq(jsc_sval(&f_41->id), "shell") ? 1 : (jsc_streq(jsc_sval(&f_41->id), "nondom") ? 2 : (jsc_streq(jsc_sval(&f_41->id), "redacted") ? 4 : 3))));
    (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 790), FXL[FXL_len] = (struct tkg_FXL){ .k = 7, .x = (f_41->x >> 8), .y = (228 - (f_41->y >> 8)), .h = sprite(f_41)->ay, .t = 0, .o = f_41->slot, .style = style, .arrival = arrival }, FXL_len++);
    if (arrival) {
        play(tk_K_TELEPORT_RETURN_SOUNDS.items[style]);
    }
}

/* trySpecial, games/final-demand/game.js:733 */
static int32_t trySpecial(struct tkg_newFighter_ret *f_42, int32_t air)
{
    const struct tk_fighters_specials *sps = f_42->d->specials;
    int32_t sps__len = f_42->d->specials_len;
    for (int32_t i = 0; i < sps__len; i++) {
        const struct tk_fighters_specials *sp = (&sps[i]);
        if (!(!(sp->airOnly)) != !(!air)) {
            continue;
        }
        if (!(padPeek(f_42->pad, sp->button))) {
            continue;
        }
        if (!(motionMatch(f_42->hist, f_42->head, sp->motion, sp->motion_len))) {
            continue;
        }
        if ((sp->kind == 1) && hasLiveShot(f_42->slot)) {
            continue;
        }
        padTake(f_42->pad, sp->button);
        startMove(f_42, sp, sp);
        return 1;
    }
    return 0;
}

/* startMove, games/final-demand/game.js:676 */
static void startMove(struct tkg_newFighter_ret *f_43, const struct tk_fighters_specials *mv_4, const struct tk_fighters_specials *special)
{
    toState(f_43, 6);
    f_43->mv = mv_4;
    f_43->seq = mv_4->seq, f_43->seq_len = mv_4->seq_len;
    f_43->si = 0;
    f_43->sk = 0;
    f_43->hitDone = 0;
    f_43->special = ((special != NULL) ? special : NULL);
    f_43->frame = f_43->seq[0];
    f_43->crouching = !(!(mv_4->crouching));
    if ((S.kind == 2) && (f_43->slot == 0)) {
        TRAIN.move = jsc_str(mv_4->name);
        TRAIN.zone = mv_4->zone;
        if ((TRAIN.guide >= 0) && (special == (&f_43->d->specials[TRAIN.guide]))) {
            TRAIN.guideCount++;
            TRAIN.guideT = 90;
        }
    }
    if ((((S.kind == 2) && (f_43->slot == 1)) && (TRAIN.pattern >= 0)) && (((TRAIN.pattern < 3) && (special == (&f_43->d->specials[TRAIN.pattern]))) || ((TRAIN.pattern >= 3) && (mv_4 == patternMove(f_43))))) {
        TRAIN.patternCount++;
        TRAIN.patternWait = 60;
    }
    if (!(mv_4->air) && !(((special != NULL) && special->airOnly))) {
        f_43->vx = 0;
    }
    if (special != NULL) {
        STATS.specials++;
        play(jsc_or_s((f_43->d->boss ? ((const char *)jsc_dict_ptr(tk_K_BOSS_CAST_SOUNDS.items_keys, tk_K_BOSS_CAST_SOUNDS.items_len, (const void *const *)tk_K_BOSS_CAST_SOUNDS.items, special->id)) : ((const char *)jsc_dict_ptr(tk_K_FIGHTER_CAST_SOUNDS.items_keys, tk_K_FIGHTER_CAST_SOUNDS.items_len, (const void *const *)tk_K_FIGHTER_CAST_SOUNDS.items, special->id))), "special"));
        onSpecialStep(f_43);
    } else {
        swingSound(f_43);
    }
}

/* padPeek, games/final-demand/game.js:614 */
static int32_t padPeek(struct tkg_newPad_ret *pad_6, int32_t b_6)
{
    if (pad_6->scripted) {
        return (b_6 == pad_6->press);
    }
    if (!(pad_6->human)) {
        return ((pad_6->ai != NULL) ? (pad_6->ai->buf[b_6] > 0) : 0);
    }
    return con_peek(jc, jsc_btn(tk_K_BTN.items[b_6]));
}

/* tryFinisher, games/final-demand/game.js:747 */
static int32_t tryFinisher(struct tkg_newFighter_ret *f_44)
{
    struct tkg_newFighter_ret *o = P[(1 - f_44->slot)];
    const struct tk_fighters_finisher *arena = stageById(jsc_sval(&S.stage))->finisher;
    const struct tk_fighters_finisher *fin = f_44->d->finisher;
    if ((((arena != NULL) && f_44->d->playable) && padPeek(f_44->pad, arena->button)) && motionMatch(f_44->hist, f_44->head, arena->motion, arena->motion_len)) {
        fin = arena;
    }
    const struct tk_fighters_finisher *offer = f_44->d->settlement;
    if (((offer != NULL) && padPeek(f_44->pad, offer->button)) && motionMatch(f_44->hist, f_44->head, offer->motion, offer->motion_len)) {
        fin = offer;
    }
    if ((!((fin != NULL)) || (FT.phase != 4)) || (o->s != 15)) {
        return 0;
    }
    if (!(padPeek(f_44->pad, fin->button)) || !(motionMatch(f_44->hist, f_44->head, fin->motion, fin->motion_len))) {
        return 0;
    }
    int32_t dx = (((o->x > f_44->x) ? (o->x - f_44->x) : (f_44->x - o->x)) >> 8);
    int32_t close = ((fin->fx >= 6) ? throwReach(f_44, o, 80) : 80);
    if (fin->far ? (dx < 110) : (dx > close)) {
        return 0;
    }
    padTake(f_44->pad, fin->button);
    FT.phase = 5;
    FT.pt = 0;
    FT.finFx = fin->fx;
    FT.finName = jsc_str(fin->name);
    FT.hitstop = 0;
    SHOTS_len = 0;
    FXL_len = 0;
    f_44->pushV = 0;
    o->pushV = 0;
    o->flash = 0;
    o->freeze = 0;
    int32_t settlement = (fin->fx >= 8);
    int32_t arenaFinish = ((fin->fx >= 6) && (fin->fx < 8));
    int32_t gap = ((arenaFinish || settlement) ? 66 : (fin->far ? 80 : 40));
    f_44->x = JSC_N(((int64_t)((240 - ((int64_t)(f_44->face) * gap))) * 256), 763);
    o->x = JSC_N(((int64_t)((240 + ((int64_t)(f_44->face) * gap))) * 256), 763);
    f_44->y = 0;
    o->y = 0;
    f_44->vy = 0;
    o->vy = 0;
    o->vx = 0;
    o->face = (-(f_44->face));
    FT.camX = 80;
    finaleLight();
    toState(f_44, 19);
    f_44->mv = NULL;
    f_44->seq = 0;
    f_44->frame = (settlement ? 71 : (arenaFinish ? 41 : 58));
    f_44->vx = 0;
    if (arenaFinish) {
        toState(o, 20);
    }
    STATS.finishers++;
    if (settlement) {
        STATS.settlements++;
        play("settlement");
        music(0);
    } else {
        play("finisher");
    }
    FT.bannerT = 0;
    if ((!arenaFinish && (S.kind == 0)) && (f_44->slot == 0)) {
        if (settlement) {
            if ((!(S.god) && !(S.secretCheated)) && !(S.secretPreview)) {
                SAVE.settlements = (SAVE.settlements | JSC_SHL(1, f_44->d->index));
            }
        } else {
            SAVE.fin = (SAVE.fin | JSC_SHL(1, f_44->d->index));
        }
        saveWrite();
    }
    return 1;
}

/* tryThrow, games/final-demand/game.js:950 */
static int32_t tryThrow(struct tkg_newFighter_ret *a_10, struct tkg_newFighter_ret *d_6, int32_t range_3, int32_t dmg, int32_t normal)
{
    if (((S.kind == 2) && TRAIN.drill) && (d_6->slot == 1)) {
        return 0;
    }
    if (((!(grounded(d_6)) || (d_6->throwInvul > 0)) || (d_6->invul > 0)) || (d_6->vanish > 0)) {
        return 0;
    }
    if (((((((d_6->s == 10) || (d_6->s == 11)) || (d_6->s == 12)) || (d_6->s == 13)) || (d_6->s == 17)) || (d_6->s == 9)) || (d_6->s == 8)) {
        return 0;
    }
    int32_t dx = (((d_6->x > a_10->x) ? (d_6->x - a_10->x) : (a_10->x - d_6->x)) >> 8);
    if (dx > throwReach(a_10, d_6, range_3)) {
        return 0;
    }
    toState(a_10, 14);
    a_10->seq = FINAL_DEMAND_ASSETS.throwSeq, a_10->seq_len = 9;
    a_10->si = 0;
    a_10->sk = 0;
    a_10->frame = a_10->seq[0];
    a_10->mv = NULL;
    a_10->special = NULL;
    a_10->throwDmg = dmg;
    a_10->vx = 0;
    toState(d_6, 13);
    d_6->mv = NULL;
    d_6->seq = 0;
    d_6->special = NULL;
    d_6->vx = 0;
    d_6->face = (-(a_10->face));
    d_6->crouching = 0;
    setAnim(d_6, "thrown", 0);
    d_6->x = clampX(JSC_N((a_10->x + ((int64_t)(((int64_t)(a_10->face) * 26)) * 256)), 959));
    a_10->partner = d_6;
    STATS.throws++;
    a_10->throwKind = (normal ? 1 : 2);
    a_10->throwBreak = ((normal && (FT.phase == 1)) ? 10 : 0);
    a_10->breakAt = 0;
    if (a_10->throwBreak) {
        padTake(d_6->pad, 2);
        struct tkg_newPad_ret *ai = d_6->pad->ai;
        if (((ai != NULL) && !(ai->idle)) && ((S.kind != 2) || ((TRAIN.dummy == 5) && (TRAIN.pattern < 0)))) {
            int32_t chance = JSC_N(((ai->level > 0) ? ((int64_t)(ai->level) * 5) : 0), 967);
            if (chance && (con_range(jc, 100) < chance)) {
                a_10->breakAt = (10 - ((ai->lv->react < 10) ? ai->lv->react : 9));
            }
        }
    }
    if (((normal && (S.kind == 2)) && (a_10->slot == 1)) && (TRAIN.pattern == 3)) {
        TRAIN.patternCount++;
        TRAIN.patternWait = 60;
    }
    if ((S.kind == 2) && (a_10->slot == 0)) {
        TRAIN.move = jsc_str("THROW");
        TRAIN.zone = 4;
    }
    play("throw");
    return 1;
}

/* endMove, games/final-demand/game.js:712 */
static void endMove(struct tkg_newFighter_ret *f_45)
{
    if (f_45->y > 0) {
        f_45->si = lastStep(f_45->seq, f_45->seq_len);
        f_45->sk = 0;
        return;
    }
    standUp(f_45);
}

/* onSpecialStep, games/final-demand/game.js:721 */
static void onSpecialStep(struct tkg_newFighter_ret *f_46)
{
    const struct tk_fighters_specials *sp = f_46->special;
    struct tkg_newFighter_ret *o = P[(1 - f_46->slot)];
    int32_t isH = (f_46->seq[JSC_N((((int64_t)(f_46->si) * 3) + 2), 723)] == 1);
    if (((sp->kind == 1) && (f_46->si == sp->spawnAt)) && (f_46->sk == 0)) {
        spawnShot(f_46, sp);
    } else if ((((sp->kind == 2) && isH) && (f_46->y == 0)) && (f_46->vy == 0)) {
        f_46->vy = sp->vy;
        f_46->vx = JSC_N(((int64_t)(f_46->face) * sp->vx), 725);
        f_46->invul = sp->invul;
        f_46->y = 1;
    } else if (sp->kind == 4) {
        f_46->vx = JSC_N((isH ? ((int64_t)(f_46->face) * sp->vx) : 0), 726);
    } else if (((sp->kind == 3) && (f_46->si == sp->vanishAt)) && (f_46->sk == 0)) {
        f_46->vanish = sp->vanish;
        f_46->invul = (sp->vanish + 4);
        teleportFeedback(f_46, 0);
    } else if (((sp->kind == 7) && isH) && (f_46->sk == 0)) {
        f_46->vx = JSC_N(((int64_t)(f_46->face) * sp->vx), 728);
        f_46->vy = sp->vy;
    } else if (((sp->kind == 6) && isH) && (f_46->sk == 0)) {
        if (tryThrow(f_46, o, sp->throwRange, sp->dmg, 0)) {
            return;
        }
    } else if (((sp->kind == 8) && (f_46->si == 0)) && (f_46->sk == 0)) {
        f_46->counter = f_46->seq[1];
    }
    if ((sp->armor && (f_46->si == 0)) && (f_46->sk == 0)) {
        f_46->armor = sp->armor;
    }
}

/* swingSound, games/final-demand/game.js:694 */
static void swingSound(struct tkg_newFighter_ret *f_47)
{
    if ((f_47->special != NULL) || (f_47->seq[JSC_N((((int64_t)(f_47->si) * 3) + 2), 695)] != 1)) {
        return;
    }
    for (int32_t i = 0; i < f_47->si; i++) {
        if (f_47->seq[JSC_N((((int64_t)i * 3) + 2), 696)] == 1) {
            return;
        }
    }
    const struct tk_fighters_specials *mv = f_47->mv;
    if ((mv == ((const struct tk_fighters_specials *)jsc_dict_get(f_47->d->moves_keys, f_47->d->moves_len, f_47->d->moves, sizeof(struct tk_fighters_specials), "heavy"))) && jsc_truthy_s(((const char *)jsc_dict_ptr(tk_K_HEAVY_SWING_SOUNDS.items_keys, tk_K_HEAVY_SWING_SOUNDS.items_len, (const void *const *)tk_K_HEAVY_SWING_SOUNDS.items, jsc_sval(&f_47->id))))) {
        play(((const char *)jsc_dict_ptr(tk_K_HEAVY_SWING_SOUNDS.items_keys, tk_K_HEAVY_SWING_SOUNDS.items_len, (const void *const *)tk_K_HEAVY_SWING_SOUNDS.items, jsc_sval(&f_47->id))));
        return;
    }
    play(((mv->zone == 4) ? "whoosh" : (mv->air ? "swingAir" : (mv->launch ? "swingRise" : (jsc_streq(mv->sound, "heavy") ? "swingHeavy" : (jsc_streq(mv->sound, "kick") ? "swingKick" : "swingPunch"))))));
}

/* trainingDamage, games/final-demand/game.js:1530 */
static void trainingDamage(struct tkg_newFighter_ret *a_11)
{
    if ((S.kind != 2) || (a_11->slot != 0)) {
        return;
    }
    TRAIN.damage = a_11->comboDamage;
    if (TRAIN.damage > TRAIN.best) {
        TRAIN.best = TRAIN.damage;
    }
    int32_t count = (P[1]->combo + 1);
    if (count > TRAIN.hits) {
        TRAIN.hits = count;
    }
}

/* playHit, games/final-demand/game.js:567 */
static void playHit(const char *name_3)
{
    if (sfxTick == ((int32_t)jc->tick)) {
        return;
    }
    sfxTick = ((int32_t)jc->tick);
    play(name_3);
}

/* landingFeedback, games/final-demand/game.js:1453 */
static void landingFeedback(struct tkg_newFighter_ret *f_48, int32_t heavy)
{
    int32_t style = (jsc_streq(jsc_sval(&f_48->id), "vat") ? 1 : (jsc_streq(jsc_sval(&f_48->id), "algorithm") ? 2 : (jsc_streq(jsc_sval(&f_48->id), "bailiff") ? 3 : 0)));
    int32_t shake = (heavy ? 4 : ((style == 1) ? 3 : (((style == 2) || (style == 3)) ? 2 : 0)));
    if (FT.shake < shake) {
        FT.shake = shake;
    }
    play(((style == 1) ? "vatLand" : ((style == 2) ? "algorithmLand" : ((style == 3) ? (heavy ? "bailiffFall" : "bailiffLand") : (heavy ? "bodyLand" : "land")))));
    (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1458), FXL[FXL_len] = (struct tkg_FXL){ .k = 4, .x = (f_48->x >> 8), .y = 227, .t = 0, .style = style, .heavy = heavy, .w = f_48->d->width }, FXL_len++);
}

/* land, games/final-demand/game.js:868 */
static void land(struct tkg_newFighter_ret *d_7, struct tkg_newFighter_ret *a_12, const struct tk_fighters_specials *mv_5, int32_t cx_2, int32_t cy_2, int32_t fromShot_2, int32_t counter, int32_t shotFace_2)
{
    timingContact(a_12, fromShot_2);
    int32_t away = ((fromShot_2 && shotFace_2) ? shotFace_2 : ((a_12->x > d_7->x) ? (-1) : 1));
    int32_t armoured = ((d_7->armor > 0) && !fromShot_2);
    int32_t protectedPlayer = (S.god ? (d_7->slot == 0) : S.god);
    int32_t dmg = (armoured ? (mv_5->dmg >> 1) : scaled(mv_5->dmg, d_7->combo, FINAL_DEMAND_ASSETS.rules.comboScale, 7));
    int32_t lost = (protectedPlayer ? 0 : ((d_7->hp < dmg) ? d_7->hp : dmg));
    if ((lost > 0) && ((((a_12->slot != 0) || armoured) || fromShot_2) || counter)) {
        failTrial(((a_12->slot == 0) ? 2 : 4));
    }
    if (!protectedPlayer) {
        d_7->hp = (d_7->hp - dmg);
    }
    if (lost > 0) {
        d_7->perfect = 0;
    }
    if (S.kind == 2) {
        TRAIN.quiet = 0;
        if ((d_7->slot == 1) && (lost > 0)) {
            TRAIN.guarded = 1;
        }
    }
    if ((FT.firstHit < 0) && (lost > 0)) {
        FT.firstHit = a_12->slot;
        announce(a_12, "FIRST STRIKE");
    }
    if (armoured) {
        d_7->armor--;
        d_7->flash = 6;
        (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 884), FXL[FXL_len] = (struct tkg_FXL){ .k = 8, .x = cx_2, .y = cy_2, .t = 0, .face = away, .broken = (d_7->armor == 0) }, FXL_len++);
        playHit((counter ? (jsc_streq(jsc_sval(&a_12->id), "redacted") ? "objectionReversal" : "trustReversal") : (d_7->armor ? "armourClang" : "armourBreak")));
        STATS.hits++;
        if ((S.kind == 2) && (a_12->slot == 0)) {
            TRAIN.damage = lost;
            if (lost > TRAIN.best) {
                TRAIN.best = lost;
            }
            if (TRAIN.hits < 1) {
                TRAIN.hits = 1;
            }
        }
        announce(d_7, "ARMOUR");
        FT.hitstop = 3;
        if (d_7->hp > 0) {
            return;
        }
        d_7->hp = 0;
        if (S.kind == 2) {
            d_7->hp = d_7->maxHp;
            return;
        }
        if ((FT.phase == 1) && ((P[(1 - d_7->slot)]->wins + 1) >= 2)) {
            STATS.kos++;
            play("ko");
            FT.winner = (1 - d_7->slot);
            roundWon((1 - d_7->slot), 0);
            return;
        }
        knock(d_7, away, 2400, 900, 1);
        return;
    }
    if (counter) {
        announce(a_12, "REVERSAL");
    } else if ((d_7->s == 6) && !fromShot_2) {
        int32_t recovering = 0;
        if (d_7->seq != NULL) {
            for (int32_t i = 0; i < d_7->si; i++) {
                if (d_7->seq[JSC_N((((int64_t)i * 3) + 2), 904)]) {
                    recovering = 1;
                }
            }
        }
        announce(a_12, ((recovering && (d_7->seq[JSC_N((((int64_t)(d_7->si) * 3) + 2), 905)] != 1)) ? "PUNISH" : "COUNTER HIT"));
    }
    if (d_7->combo == 0) {
        a_12->comboDamage = 0;
    }
    a_12->comboDamage = (a_12->comboDamage + lost);
    trainingDamage(a_12);
    if ((S.kind == 2) && (d_7->hp <= 0)) {
        d_7->hp = d_7->maxHp;
    }
    d_7->combo++;
    a_12->comboShow = d_7->combo;
    a_12->comboT = 60;
    if (d_7->combo > STATS.combosMax) {
        STATS.combosMax = d_7->combo;
    }
    d_7->flash = 4;
    d_7->throwInvul = 6;
    d_7->counter = 0;
    d_7->armor = 0;
    if (fromShot_2) {
        d_7->face = (-away);
    }
    STATS.hits++;
    noteUppercut(a_12, d_7, mv_5, lost, fromShot_2, counter, cx_2);
    recordTrialHit(a_12, d_7, mv_5, lost, fromShot_2, counter);
    int32_t heavy = (((mv_5->dmg >= 100) ? (mv_5->dmg >= 100) : mv_5->knockdown) ? ((mv_5->dmg >= 100) ? (mv_5->dmg >= 100) : mv_5->knockdown) : mv_5->launch);
    FT.hitstop = (heavy ? 10 : 6);
    if (heavy) {
        FT.shake = 8;
    }
    if (!fromShot_2 || !(shotImpact(a_12, mv_5, cx_2, cy_2, shotFace_2))) {
        spark(cx_2, cy_2, 0, away, heavy);
    }
    playHit((counter ? (jsc_streq(jsc_sval(&a_12->id), "redacted") ? "objectionReversal" : "trustReversal") : ((mv_5->freeze && (d_7->hp > 0)) ? "enquiryHold" : jsc_or_s(mv_5->sound, "punch"))));
    if (mv_5->freeze && (d_7->hp > 0)) {
        d_7->freeze = mv_5->freeze;
    }
    if ((d_7->special != NULL) && (d_7->s == 6)) {
        d_7->special = NULL;
    }
    if (d_7->hp <= 0) {
        d_7->hp = 0;
        if ((FT.phase == 1) && ((P[(1 - d_7->slot)]->wins + 1) >= 2)) {
            STATS.kos++;
            play("ko");
            FT.winner = (1 - d_7->slot);
            roundWon((1 - d_7->slot), 0);
            return;
        }
        knock(d_7, away, 2400, 900, 1);
        return;
    }
    if ((mv_5->launch || (d_7->y > 0)) || (d_7->s == 10)) {
        knock(d_7, away, (mv_5->launch ? mv_5->launch : 1600), 500, 0);
        d_7->juggle++;
        return;
    }
    if (mv_5->sweep) {
        knock(d_7, away, 900, 300, 0);
        return;
    }
    if (mv_5->knockdown) {
        knock(d_7, away, 1300, 900, 0);
        return;
    }
    toState(d_7, 9);
    d_7->stun = mv_5->hitstun;
    d_7->mv = NULL;
    d_7->seq = 0;
    d_7->vx = 0;
    d_7->pushV = JSC_N(((int64_t)(((int64_t)away * mv_5->push)) * 56), 936);
    setAnim(d_7, (d_7->crouching ? "hitcrouch" : (((mv_5->zone == 2) || (mv_5->zone == 1)) ? "hitbody" : "hithigh")), 0);
}

/* isBlocking, games/final-demand/game.js:812 */
static int32_t isBlocking(struct tkg_newFighter_ret *d_8, int32_t travel)
{
    if (!(((d_8->s == 7) || (d_8->s == 8))) || (d_8->y > 0)) {
        return 0;
    }
    if (!(padBlock(d_8->pad))) {
        return 0;
    }
    return (d_8->face == (-travel));
}

/* blocks, games/final-demand/game.js:190 */
static int32_t blocks(int32_t zone, int32_t crouching)
{
    if (zone == 1) {
        return 1;
    }
    if (zone == 2) {
        return crouching;
    }
    return !crouching;
}

/* timingContact, games/final-demand/game.js:1591 */
static void timingContact(struct tkg_newFighter_ret *f_49, int32_t fromShot_3)
{
    if (((!fromShot_3 && (S.kind == 2)) && (TRAIN.display == 4)) && !(TRAIN.drill)) {
        TRAIN.contactMask = (TRAIN.contactMask | JSC_SHL(1, f_49->slot));
    }
}

/* sequenceLeft, games/final-demand/game.js:1594 */
static int32_t sequenceLeft(struct tkg_newFighter_ret *f_50, int32_t end)
{
    int32_t n = (-(f_50->sk));
    for (int32_t i = JSC_N(((int64_t)(f_50->si) * 3), 1596); i < end; i += 3) {
        n += f_50->seq[(i + 1)];
    }
    return ((n > 0) ? n : 0);
}

/* sceneRect, games/final-demand/game.js:2393 */
static void sceneRect(int32_t x_20, int32_t y_16, int32_t w_11, int32_t h_7, int32_t colour_5, int32_t kind_3)
{
    if ((w_11 <= 0) || (h_7 <= 0)) {
        return;
    }
    if (VIEW.active && ((VIEW.scale < 256) || VIEW.rise)) {
        int32_t x1 = viewX((x_20 + w_11));
        int32_t y1 = viewY((y_16 + h_7));
        x_20 = viewX(x_20);
        y_16 = viewY(y_16);
        w_11 = (x1 - x_20);
        h_7 = (y1 - y_16);
        if (w_11 < 1) {
            w_11 = 1;
        }
        if (h_7 < 1) {
            h_7 = 1;
        }
    }
    if (kind_3 == 1) {
        con_frame(jc, x_20, y_16, w_11, h_7, colour_5);
    } else if (kind_3 == 2) {
        con_hline(jc, x_20, y_16, w_11, colour_5);
    } else if (kind_3 == 3) {
        con_vline(jc, x_20, y_16, h_7, colour_5);
    } else if (kind_3 == 4) {
        con_pixel(jc, x_20, y_16, colour_5);
    } else {
        con_rect(jc, x_20, y_16, w_11, h_7, colour_5);
    }
}

/* viewX, games/final-demand/game.js:2345 */
static int32_t viewX(int32_t x_21)
{
    return (160 + (JSC_I32(((int64_t)(((x_21 + FT.camX) - VIEW.center)) * VIEW.scale)) >> 8));
}

/* viewY, games/final-demand/game.js:2346 */
static int32_t viewY(int32_t y_17)
{
    return (228 + (JSC_I32(((int64_t)(((y_17 - 228) + VIEW.rise)) * VIEW.scale)) >> 8));
}

/* timingPanelY, games/final-demand/game.js:3191 */
static int32_t timingPanelY(int32_t slot_10, int32_t camX_18)
{
    int32_t left = (slot_10 ? 177 : 5);
    int32_t right = (left + 134);
    int32_t oy = ((FT.shake > 0) ? ((FT.shake & 2) ? 2 : (-2)) : 0);
    int32_t above = 0;
    int32_t below = 0;
    for (int32_t i = 0; i < 2; i++) {
        struct tkg_newFighter_ret *f = P[i];
        if ((f->vanish > 0) || (f->s == 20)) {
            continue;
        }
        const struct tk_spr *spr = sprite(f);
        int32_t ax = ((f->face < 0) ? ((spr->w - 1) - spr->ax) : spr->ax);
        int32_t sx = (fighterScreenX(f, camX_18) - ax);
        int32_t sy = (((228 - (f->y >> 8)) + oy) - spr->ay);
        int32_t x = viewX(sx);
        int32_t y = viewY(sy);
        int32_t w = (viewX((sx + spr->w)) - x);
        int32_t h = (viewY((sy + spr->h)) - y);
        int32_t x0 = ((x > left) ? x : left);
        int32_t x1 = (((x + w) < right) ? (x + w) : right);
        if (x1 <= x0) {
            continue;
        }
        int32_t top0 = ((y > 42) ? y : 42);
        int32_t top1 = (((y + h) < 73) ? (y + h) : 73);
        int32_t low0 = ((y > 198) ? y : 198);
        int32_t low1 = (((y + h) < 229) ? (y + h) : 229);
        if (top1 > top0) {
            above = JSC_N((above + ((int64_t)((x1 - x0)) * (top1 - top0))), 3205);
        }
        if (low1 > low0) {
            below = JSC_N((below + ((int64_t)((x1 - x0)) * (low1 - low0))), 3206);
        }
    }
    return ((below < above) ? 200 : 44);
}

/* motionMatch, games/final-demand/game.js:170 */
static int32_t motionMatch(uint8_t *hist, int32_t head, const int32_t *motion_3, int32_t motion_3__len)
{
    if (!motion_3__len) {
        return 0;
    }
    int32_t j = (motion_3__len - 1);
    int32_t needGap = 0;
    int32_t sawOther = 0;
    for (int32_t k = 0; k < 22; k++) {
        int32_t d = hist[(((head - 1) - k) & 31)];
        if ((j == (motion_3__len - 1)) && (k > 10)) {
            return 0;
        }
        if (needGap && !(stepOk(d, motion_3[(j + 1)]))) {
            sawOther = 1;
        }
        if ((!needGap || sawOther) && stepOk(d, motion_3[j])) {
            j--;
            if (j < 0) {
                return 1;
            }
            needGap = (motion_3[j] == motion_3[(j + 1)]);
            sawOther = 0;
        }
    }
    return 0;
}

/* grounded, games/final-demand/game.js:661 */
static int32_t grounded(struct tkg_newFighter_ret *f_51)
{
    return ((f_51->y <= 0) && (f_51->vy == 0));
}

/* lastStep, games/final-demand/game.js:717 */
static int32_t lastStep(const int32_t *seq, int32_t seq__len)
{
    int32_t n = 0;
    int32_t k = 0;
    while ((k + 3) < seq__len) {
        k += 3;
        n++;
    }
    return n;
}

/* spawnShot, games/final-demand/game.js:1050 */
static void spawnShot(struct tkg_newFighter_ret *f_52, const struct tk_fighters_specials *sp)
{
    int32_t n = (1 + (sp->decoys | 0));
    for (int32_t i = 0; i < n; i++) {
        (JSC_PUSH_GUARD(SHOTS_len, 16, "SHOTS (room 16; set capacity in tools/jsc/carts/final-demand.json)", 1053), SHOTS[SHOTS_len] = (struct tkg_SHOTS){ .o = f_52->slot, .mv = sp, .x = JSC_N((f_52->x + ((int64_t)(((int64_t)(f_52->face) * sp->spawnX)) * 256)), 1053), .originX = JSC_N((f_52->x + ((int64_t)(((int64_t)(f_52->face) * 34)) * 256)), 1053), .y = JSC_N((sp->spawnY + (sp->low ? 0 : ((int64_t)((i - (n >> 1))) * 18))), 1054), .vx = JSC_N(((int64_t)(f_52->face) * sp->speed), 1054), .life = sp->life, .t = 0, .decoy = (i != 0), .back = 0, .shot = sp->shot, .face = f_52->face }, SHOTS_len++);
    }
}

/* scaled, games/final-demand/game.js:188 */
static int32_t scaled(int32_t dmg_2, int32_t combo, const int32_t *table, int32_t table__len)
{
    int32_t k = ((combo < table__len) ? table[combo] : table[(table__len - 1)]);
    return (JSC_I32(((int64_t)(((int64_t)dmg_2 * k)) * 41)) >> 12);
}

/* noteUppercut, games/final-demand/game.js:818 */
static void noteUppercut(struct tkg_newFighter_ret *a_13, struct tkg_newFighter_ret *d_9, const struct tk_fighters_specials *mv_6, int32_t lost, int32_t fromShot_4, int32_t counter_2, int32_t x_22)
{
    if (((((((((FT.phase != 1) || (S.kind == 2)) || (S.kind == 3)) || (a_13->slot != 0)) || !(a_13->d->playable)) || fromShot_4) || counter_2) || (lost <= 0)) || (mv_6 != ((const struct tk_fighters_specials *)jsc_dict_get(a_13->d->moves_keys, a_13->d->moves_len, a_13->d->moves, sizeof(struct tk_fighters_specials), "uppercut")))) {
        return;
    }
    if (CLERK.hits < 3) {
        CLERK.hits++;
    }
    if (((CLERK.hits < 3) || CLERK.seen) || (d_9->hp <= 0)) {
        return;
    }
    CLERK.seen = 1;
    CLERK.t = 96;
    CLERK.side = (((x_22 - FT.camX) < 160) ? 1 : 0);
}

/* recordTrialHit, games/final-demand/game.js:1513 */
static void recordTrialHit(struct tkg_newFighter_ret *a_14, struct tkg_newFighter_ret *d_10, const struct tk_fighters_specials *mv_7, int32_t lost_2, int32_t fromShot_5, int32_t counter_3)
{
    if ((((((S.kind != 2) || (TRIAL.index < 0)) || (a_14->slot != 0)) || (lost_2 <= 0)) || fromShot_5) || counter_3) {
        return;
    }
    const struct tk_trials *lesson = (&FINAL_DEMAND_ASSETS.trials[TRIAL.index]);
    if (d_10->combo == 1) {
        if (TRIAL.step && (TRIAL.step < lesson->steps_len)) {
            failTrial(1);
        }
        TRIAL.step = 0;
    } else if (TRIAL.step == lesson->steps_len) {
        return;
    }
    if ((d_10->combo != (TRIAL.step + 1)) || (mv_7 != ((const struct tk_fighters_specials *)jsc_dict_get(a_14->d->moves_keys, a_14->d->moves_len, a_14->d->moves, sizeof(struct tk_fighters_specials), lesson->steps[TRIAL.step])))) {
        failTrial(2);
        return;
    }
    TRIAL.fail = 0;
    TRIAL.t = 0;
    TRIAL.step++;
    if (TRIAL.step == lesson->steps_len) {
        TRIAL.count++;
        TRIAL.t = 120;
        queueSound(tk_K_TRIAL_SOUND.items, 3);
    }
}

/* shotImpact, games/final-demand/game.js:833 */
static int32_t shotImpact(struct tkg_newFighter_ret *a_15, const struct tk_fighters_specials *mv_8, int32_t x_23, int32_t y_18, int32_t face_7)
{
    if ((!((mv_8->shotArt >= 0)) || !((fbank(a_15)->shots != NULL))) || (mv_8->shotArt >= fbank(a_15)->shots_len)) {
        return 0;
    }
    (JSC_PUSH_GUARD(FXL_len, 16, "FXL (room 16; set capacity in tools/jsc/carts/final-demand.json)", 835), FXL[FXL_len] = (struct tkg_FXL){ .k = 3, .x = x_23, .y = y_18, .t = 0, .o = a_15->slot, .art = mv_8->shotArt, .face = (face_7 ? face_7 : a_15->face) }, FXL_len++);
    return 1;
}

/* stepOk, games/final-demand/game.js:158 */
static int32_t stepOk(int32_t d_11, int32_t s_6)
{
    if (d_11 == s_6) {
        return 1;
    }
    if (s_6 == 2) {
        return ((d_11 == 1) || (d_11 == 3));
    }
    if (s_6 == 4) {
        return ((d_11 == 1) || (d_11 == 7));
    }
    if (s_6 == 6) {
        return ((d_11 == 3) || (d_11 == 9));
    }
    if (s_6 == 8) {
        return ((d_11 == 7) || (d_11 == 9));
    }
    return 0;
}

static int jsc_module_ready;
static void jsc_module_init(void)
{
    if (jsc_module_ready) return;
    jsc_module_ready = 1;
    memset(FLARE, 0, sizeof FLARE);
    fillFlare();
}

static void jsc_init(con_t *c)
{
    jc = c;
    jsc_module_init();
    S = (struct tkg_S){ .mode = 0, .t = 0, .idle = 0, .menu = 0, .kind = 0, .cur = { 0, 1 }, .cur_len = 2, .pick = 0, .stageSel = 0, .p1 = jsc_str("excel"), .p2 = jsc_str("audit"), .stage = jsc_str("temple"), .rung = 0, .order_len = 0, .appeals = 0, .paused = 0, .pauseRival = 0, .over = 0, .god = 0, .auto_ = 0, .endT = 0, .storyPage = 0, .dossier = (-1), .setupRow = 0, .vsLevel = 3, .setupOpponent = (-1), .resultRow = 0, .bonusSeen = 0, .flowReady = 0, .cleanAudits = 0, .appealed = 0, .secretOffered = 0, .secretBattle = 0, .secretOutcome = 0, .secretCheated = 0, .secretPreview = 0, .devReveal = 0 };
    FT = (struct tkg_FT){ .phase = 0, .pt = 0, .round = 1, .ticks = 0, .hitstop = 0, .shake = 0, .banner = jsc_str(""), .banner2 = jsc_str(""), .bannerT = 0, .camX = 80, .winner = (-1), .finFx = (-1), .finT = 0, .finName = jsc_str(""), .stats = 0, .firstHit = (-1), .ambienceT = 0 };
    CLERK = (struct tkg_CLERK){ .hits = 0, .t = 0, .seen = 0, .side = 0 };
    TRIAL = (struct tkg_TRIAL){ .index = (-1), .step = 0, .count = 0, .t = 0, .fail = 0, .face = 1 };
    GALLERY = (struct tkg_GALLERY){ .pick = 0, .replay = 0, .savedFighter = jsc_str("excel") };
    P_len = 0;
    P[0] = NULL;
    P_len = 1;
    P[1] = NULL;
    P_len = 2;
    SHOTS_len = 0;
    FXL_len = 0;
    STATS = (struct tkg_STATS){ .fights = 0, .rounds = 0, .hits = 0, .blocks = 0, .throws = 0, .throwBreaks = 0, .specials = 0, .finishers = 0, .settlements = 0, .timeouts = 0, .kos = 0, .combosMax = 0, .stuck = 0, .matches = 0, .lastWinner = (-1) };
    TRAIN = (struct tkg_TRAIN){ .dummy = 0, .drill = 0, .display = 1, .row = 0, .guarded = 0, .inputs_len = 8, .head = 0, .count = 0, .last = (-1), .move = jsc_str("READY"), .zone = 1, .damage = 0, .best = 0, .hits = 0, .quiet = 0, .guide = (-1), .pick = 0, .guideCount = 0, .guideT = 0, .pattern = (-1), .patternWait = 0, .patternCount = 0, .time0_len = 64, .time1_len = 64, .timeHead = 0, .timeCount = 0, .contactMask = 0 };
    BONUS = (struct tkg_BONUS){ .tier = 0, .t = 0, .time = 0, .opened = 0, .phase = 0, .power = 0, .charging = 0, .ready = 0, .started = 0, .strike = 0, .attack = 0, .hitY = 0, .message = jsc_str(""), .done = 0, .resultT = 0, .x = 112 };
    memset(FLASH, 0, sizeof FLASH);
    for (int32_t i = 1; i < 256; i++) {
        FLASH[i] = (uint8_t)(16);
    }
    memset(PAL, 0, sizeof PAL);
    memset(LIT0, 0, sizeof LIT0);
    memset(LIT1, 0, sizeof LIT1);
    memset(LIT2, 0, sizeof LIT2);
    memset(LIT3, 0, sizeof LIT3);
    LIT_len = 0;
    LIT[0] = LIT0;
    LIT_len = 1;
    LIT[1] = LIT1;
    LIT_len = 2;
    LIT[2] = LIT2;
    LIT_len = 3;
    LIT[3] = LIT3;
    LIT_len = 4;
    LIGHT_R_len = 0;
    LIGHT_R[0] = LIT[0];
    LIGHT_R_len = 1;
    LIGHT_R[1] = LIT[1];
    LIGHT_R_len = 2;
    LIGHT_R[2] = LIT[2];
    LIGHT_R_len = 3;
    LIGHT_R[3] = LIT[3];
    LIGHT_R_len = 4;
    LIGHT_L_len = 0;
    LIGHT_L[0] = LIT[2];
    LIGHT_L_len = 1;
    LIGHT_L[1] = LIT[3];
    LIGHT_L_len = 2;
    LIGHT_L[2] = LIT[0];
    LIGHT_L_len = 3;
    LIGHT_L[3] = LIT[1];
    LIGHT_L_len = 4;
    memset(FX_PAL, 0, sizeof FX_PAL);
    for (int32_t i = 0; i < 48; i++) {
        FX_PAL[i] = (uint8_t)(FINAL_DEMAND_ASSETS.palette[(48 + i)]);
    }
    logoBand = 0;
    con_pal_load(jc, FINAL_DEMAND_ASSETS.palette);
    memcpy(PAL + (0), FINAL_DEMAND_ASSETS.palette + (0), (size_t)(768) * sizeof *PAL);
    memset(soundUntil, 0, sizeof soundUntil);
    sfxTick = (-1);
    musicNow = jsc_str(NULL);
    RA_len = 0;
    RA[0] = 0;
    RA_len = 1;
    RA[1] = 0;
    RA_len = 2;
    RA[2] = 0;
    RA_len = 3;
    RA[3] = 0;
    RA_len = 4;
    RB_len = 0;
    RB[0] = 0;
    RB_len = 1;
    RB[1] = 0;
    RB_len = 2;
    RB[2] = 0;
    RB_len = 3;
    RB[3] = 0;
    RB_len = 4;
    FIT_len = 0;
    FIT[0] = NULL;
    FIT_len = 1;
    FIT[1] = NULL;
    FIT_len = 2;
    FIT[2] = NULL;
    FIT_len = 3;
    HIT_AT_len = 0;
    HIT_AT[0] = 0;
    HIT_AT_len = 1;
    HIT_AT[1] = 0;
    HIT_AT_len = 2;
    HIT_AT[2] = 0;
    HIT_AT_len = 3;
    HIT_AT[3] = 0;
    HIT_AT_len = 4;
    HIT_ON_len = 0;
    HIT_ON[0] = 0;
    HIT_ON_len = 1;
    HIT_ON[1] = 0;
    HIT_ON_len = 2;
    SAVE = (struct tkg_SAVE){ .best_len = 8, .fin = 0, .secret = 0, .settlements = 0, .clerk = 0, .arcade = 0 };
    saveRead();
    VIEW = (struct tkg_VIEW){ .rise = 0, .scale = 256, .center = 160, .inv = 65536, .active = 0 };
    memset(VIEW_ROW_DATA, 0, sizeof VIEW_ROW_DATA);
    VIEW_ROW = (struct tk_spr){ .w = 320, .h = 1, .ax = 0, .ay = 0, .data = VIEW_ROW_DATA, .data_len = 320 };
    memset(VIEW_ZERO, 0, sizeof VIEW_ZERO);
    memset(VIEW_COL, 0, sizeof VIEW_COL);
    memset(BLOCKED, 0, sizeof BLOCKED);
    for (int32_t i = 0; i < 256; i++) {
        BLOCKED[i] = (uint8_t)(i);
    }
    BLOCKED[17] = (uint8_t)(20);
    BLOCKED[30] = (uint8_t)(20);
    BLOCKED[18] = (uint8_t)(21);
    BLOCKED[19] = (uint8_t)(21);
    seedArg = jsc_str((con_dev() ? con_arg("seed") : NULL));
    con_seed(jc, (uint32_t)((jsc_truthy_s(jsc_sval(&seedArg)) ? JSC_USHR(JSC_I32(jsc_parse_int(jsc_sval(&seedArg))), 0) : 20261108)));
    if (con_dev()) {
        S.over = jsc_streq(con_arg("over"), "1");
        S.auto_ = jsc_streq(con_arg("auto"), "1");
        const char *start = con_arg("start");
        S.devReveal = ((jsc_streq(con_arg("reveal"), "1") || jsc_streq(con_arg("p1"), "redacted")) || jsc_streq(con_arg("p2"), "redacted"));
        const char *p1 = ((fighterById(con_arg("p1")) != NULL) ? con_arg("p1") : "excel");
        const char *p2 = ((fighterById(con_arg("p2")) != NULL) ? con_arg("p2") : "audit");
        const char *stg = ((stageById(con_arg("stage")) != NULL) ? con_arg("stage") : fighterById(p2)->stage);
        const char *lvA = con_arg("level");
        int32_t level = (jsc_truthy_s(lvA) ? (JSC_I32(jsc_parse_int(lvA)) | 0) : 3);
        if (jsc_streq(start, "secret")) {
            S.kind = 0;
            S.p1 = jsc_str((fighterById(p1)->playable ? p1 : "excel"));
            const char **jsc_t196 = arcadeOrder(jsc_sval(&S.p1));
            int32_t jsc_t196__len = arcadeOrder__retlen;
            (JSC_PUSH_GUARD((jsc_t196__len) - 1, 16, "tkg_S.order", 3871), S.order_len = jsc_t196__len, memcpy(S.order, jsc_t196, sizeof S.order[0] * (size_t)S.order_len));
            S.rung = 3;
            S.appeals = 3;
            S.bonusSeen = 1;
            S.cleanAudits = 3;
            S.secretOffered = 1;
            S.secretPreview = 1;
            go(13);
        } else if (jsc_streq(start, "margin")) {
            go(14);
        } else if (jsc_streq(start, "fight")) {
            startFight(p1, p2, stg, 1, level);
        } else if (jsc_streq(start, "practice")) {
            startFight(p1, p2, stg, 2, (-1));
        } else if (jsc_streq(start, "ladder") || jsc_streq(start, "laddercard")) {
            S.kind = 0;
            S.p1 = jsc_str(p1);
            S.appeals = 3;
            const char **jsc_t197 = arcadeOrder(p1);
            int32_t jsc_t197__len = arcadeOrder__retlen;
            (JSC_PUSH_GUARD((jsc_t197__len) - 1, 16, "tkg_S.order", 3878), S.order_len = jsc_t197__len, memcpy(S.order, jsc_t197, sizeof S.order[0] * (size_t)S.order_len));
            S.rung = (jsc_truthy_s(con_arg("rung")) ? (JSC_I32(jsc_parse_int(con_arg("rung"))) | 0) : 0);
            if (jsc_streq(start, "laddercard")) {
                go(5);
            } else {
                startRung();
            }
        } else if (jsc_streq(start, "bonus")) {
            S.kind = 0;
            S.p1 = jsc_str((fighterById(p1)->playable ? p1 : "excel"));
            S.stage = jsc_str(((stageById(con_arg("stage")) != NULL) ? con_arg("stage") : fighterById(jsc_sval(&S.p1))->stage));
            const char **jsc_t198 = arcadeOrder(jsc_sval(&S.p1));
            int32_t jsc_t198__len = arcadeOrder__retlen;
            (JSC_PUSH_GUARD((jsc_t198__len) - 1, 16, "tkg_S.order", 3879), S.order_len = jsc_t198__len, memcpy(S.order, jsc_t198, sizeof S.order[0] * (size_t)S.order_len));
            S.appeals = 3;
            S.rung = FINAL_DEMAND_ASSETS.ladder.bonus.after[(jsc_streq(con_arg("tier"), "1") ? 1 : 0)];
            go(12);
        } else if (jsc_streq(start, "continue") || jsc_streq(start, "over")) {
            S.kind = 0;
            S.p1 = jsc_str((fighterById(p1)->playable ? p1 : "excel"));
            const char **jsc_t199 = arcadeOrder(jsc_sval(&S.p1));
            int32_t jsc_t199__len = arcadeOrder__retlen;
            (JSC_PUSH_GUARD((jsc_t199__len) - 1, 16, "tkg_S.order", 3881), S.order_len = jsc_t199__len, memcpy(S.order, jsc_t199, sizeof S.order[0] * (size_t)S.order_len));
            S.rung = (jsc_truthy_s(con_arg("rung")) ? (JSC_I32(jsc_parse_int(con_arg("rung"))) | 0) : 0);
            if (S.rung < 0) {
                S.rung = 0;
            }
            if (S.rung > 7) {
                S.rung = 7;
            }
            S.appeals = ((con_arg("appeals") == NULL) ? 3 : (JSC_I32(jsc_parse_int(con_arg("appeals"))) | 0));
            if (S.appeals < 0) {
                S.appeals = 0;
            }
            if (S.appeals > 5) {
                S.appeals = 5;
            }
            S.p2 = jsc_str(rungOpponent());
            S.stage = jsc_str(((stageById(con_arg("stage")) != NULL) ? con_arg("stage") : fighterById(jsc_sval(&S.p2))->stage));
            go(((jsc_streq(start, "continue") && (S.appeals > 0)) ? 6 : 8));
        } else if (jsc_streq(start, "story") || jsc_streq(start, "ending")) {
            S.p1 = jsc_str((fighterById(p1)->playable ? p1 : "excel"));
            const char **jsc_t200 = arcadeOrder(jsc_sval(&S.p1));
            int32_t jsc_t200__len = arcadeOrder__retlen;
            (JSC_PUSH_GUARD((jsc_t200__len) - 1, 16, "tkg_S.order", 3888), S.order_len = jsc_t200__len, memcpy(S.order, jsc_t200, sizeof S.order[0] * (size_t)S.order_len));
            S.appeals = 3;
            go((jsc_streq(start, "story") ? 9 : 7));
        } else if (jsc_streq(start, "gallery")) {
            go(15);
        } else if (jsc_streq(start, "select")) {
            S.kind = 1;
            go(2);
        } else {
            go(0);
        }
    } else {
        go(0);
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
    return stateDigest(out);
}

const cart_t FINAL_DEMAND_CART = {
    .id = "final-demand",
    .title = "FINAL DEMAND",
    .tagline = "SETTLE IT ON THE FLOOR",
    .blurb = "ONE ON ONE AGAINST THE SHOEBOX'S FINEST AND THE SCHEMES HE CHASES. SIX FIGHTERS, THREE SPECIALS EACH, A FINAL NOTICE FOR THE LAST ROUND, AND HMRC'S ALGORITHM AT THE TOP OF THE LADDER.",
    .init = jsc_init,
    .update = jsc_update,
    .draw = jsc_draw,
    .cover = jsc_cover,
    .digest = jsc_digest,
};
