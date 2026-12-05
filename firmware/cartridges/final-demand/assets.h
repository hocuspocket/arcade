/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/final-demand/assets.js, games/final-demand/banks/algorithm.js, games/final-demand/banks/audit.js, games/final-demand/banks/bailiff.js, games/final-demand/banks/bonus.js, games/final-demand/banks/excel.js, games/final-demand/banks/hodl.js, games/final-demand/banks/nondom.js, games/final-demand/banks/redacted.js, games/final-demand/banks/scene-ending-audit-0.js, games/final-demand/banks/scene-ending-audit-1.js, games/final-demand/banks/scene-ending-bailiff-0.js, games/final-demand/banks/scene-ending-bailiff-1.js, games/final-demand/banks/scene-ending-excel-0.js, games/final-demand/banks/scene-ending-excel-1.js, games/final-demand/banks/scene-ending-hodl-0.js, games/final-demand/banks/scene-ending-hodl-1.js, games/final-demand/banks/scene-ending-nondom-0.js, games/final-demand/banks/scene-ending-nondom-1.js, games/final-demand/banks/scene-ending-shell-0.js, games/final-demand/banks/scene-ending-shell-1.js, games/final-demand/banks/scene-prologue-ledger.js, games/final-demand/banks/scene-prologue-summons.js, games/final-demand/banks/shell.js, games/final-demand/banks/stage-abyss.js, games/final-demand/banks/stage-archive.js, games/final-demand/banks/stage-castle.js, games/final-demand/banks/stage-core.js, games/final-demand/banks/stage-pit.js, games/final-demand/banks/stage-temple.js, games/final-demand/banks/stage-vat.js, games/final-demand/banks/stage-vault.js, games/final-demand/banks/stage-wastes.js, games/final-demand/banks/vat.js. */
#ifndef TK_ASSETS_H
#define TK_ASSETS_H
#include <stdint.h>
#include "console.h"
#include "jsc_rt.h"

struct tk_spr {
    int16_t w;
    int16_t h;
    int16_t ax;
    int16_t ay;
    const uint8_t *data;
    int32_t data_len;
    int32_t x;
    int32_t y;
    int32_t n;
    const uint8_t *band;
    int32_t band_len;
};
struct tk_bands {
    int32_t ui;
    int32_t fx;
    int32_t p1;
    int32_t p2;
    int32_t stage;
};
struct tk_rules {
    int32_t health;
    int32_t roundTicks;
    int32_t dayTicks;
    int32_t hitstopLight;
    int32_t hitstopHeavy;
    int32_t chipPercent;
    int32_t juggleMax;
    const int32_t *comboScale;
    int32_t comboScale_len;
    int32_t getupInvul;
    int32_t knockdownTicks;
    int32_t dizzyTicks;
    int32_t gravity;
    int32_t throwInvul;
    int32_t throwBreakTicks;
    int32_t throwBreakRecover;
    int32_t rimOuter;
    int32_t rimInner;
    int32_t crouchTop;
    int32_t shotY;
    int32_t stageW;
    int32_t floorY;
    int32_t margin;
    int32_t maxSpread;
};
struct tk_ladder_bonus {
    const int32_t *after;
    int32_t after_len;
    int32_t ticks;
    int32_t seals;
    int32_t maxAppeals;
    const int32_t * const *windows;
    int32_t windows_len;
    const int32_t *speed;
    int32_t speed_len;
};
struct tk_ladder {
    const struct tk_ladder_rungs *rungs;
    int32_t rungs_len;
    int32_t appeals;
    struct tk_ladder_bonus bonus;
    const struct tk_ladder_ai *ai;
    int32_t ai_len;
};
struct tk_story_clerk {
    const char *name;
    const char *role;
    const char *caption;
    const char *origin;
    const char *motive;
};
struct tk_story {
    const char *title;
    struct tk_story_clerk clerk;
    const struct tk_story_prologue *prologue;
    int32_t prologue_len;
    const struct tk_story_fighters *fighters;
    const char *const *fighters_keys;
    int32_t fighters_len;
    const char * const * const *rivals;
    const char *const *rivals_keys;
    const int32_t *rivals_lens;
    int32_t rivals_len;
    const char * const *mirror;
    int32_t mirror_len;
};
struct tk_cover {
    struct tk_spr art;
    const int32_t * const *pal;
    int32_t pal_len;
    struct tk_spr flash;
    const int32_t *flare;
    int32_t flare_len;
};
struct tk_effects {
    const struct tk_spr *clerk;
    int32_t clerk_len;
    const struct tk_spr *spark;
    int32_t spark_len;
};
struct tk_root {
    int32_t VERSION;
    struct tk_bands bands;
    const uint8_t *palette;
    int32_t palette_len;
    int32_t const *ui;
    const char *const *ui_keys;
    int32_t ui_len;
    int32_t const *fx;
    const char *const *fx_keys;
    int32_t fx_len;
    const char * const *frames;
    int32_t frames_len;
    const struct tk_anims *anims;
    const char *const *anims_keys;
    int32_t anims_len;
    const int32_t *throwSeq;
    int32_t throwSeq_len;
    struct tk_rules rules;
    const struct tk_fighters *fighters;
    int32_t fighters_len;
    const struct tk_stages *stages;
    int32_t stages_len;
    struct tk_ladder ladder;
    struct tk_story story;
    const struct tk_trials *trials;
    int32_t trials_len;
    const uint8_t *portraitPal;
    int32_t portraitPal_len;
    const struct tk_spr *portraits;
    int32_t portraits_len;
    const struct tk_spr *portraitHeads;
    int32_t portraitHeads_len;
    struct tk_cover cover;
    struct tk_spr logo;
    struct tk_effects effects;
    const char * const *music;
    const char *const *music_keys;
    int32_t music_len;
    const char * const *load;
    int32_t load_len;
};
struct tk_anims {
    const int32_t *frames;
    int32_t frames_len;
    int32_t ticks;
    int32_t loop;
};
struct tk_fighters_finisher {
    const char *name;
    const int32_t *motion;
    int32_t motion_len;
    int32_t button;
    int32_t far;
    int32_t fx;
    const char *setup;
    const char *victory;
};
struct tk_fighters_ai {
    int32_t aggression;
    int32_t zoning;
    int32_t antiair;
    int32_t combo;
};
struct tk_fighters {
    const char *id;
    const char *name;
    const char *short_;
    const char *stage;
    int32_t playable;
    int32_t boss;
    int32_t secret;
    const char *bio;
    int32_t walkF;
    int32_t walkB;
    int32_t jumpV;
    int32_t jumpX;
    const char *jumpAnim;
    int32_t width;
    int32_t health;
    const struct tk_fighters_specials *moves;
    const char *const *moves_keys;
    int32_t moves_len;
    const struct tk_fighters_specials *specials;
    int32_t specials_len;
    const struct tk_fighters_finisher *finisher;
    const struct tk_fighters_finisher *settlement;
    struct tk_fighters_ai ai;
    int32_t index;
};
struct tk_fighters_specials {
    const int32_t *seq;
    int32_t seq_len;
    int32_t dmg;
    int32_t hitstun;
    int32_t blockstun;
    int32_t push;
    int32_t zone;
    int32_t knockdown;
    int32_t sweep;
    int32_t launch;
    int32_t crouching;
    int32_t air;
    int32_t throwRange;
    int32_t reach;
    const char *sound;
    int32_t shotArt;
    const char *name;
    const char *chain;
    const char *id;
    int32_t kind;
    int32_t button;
    const int32_t *motion;
    int32_t motion_len;
    int32_t spawnAt;
    int32_t speed;
    int32_t life;
    int32_t shot;
    int32_t spawnX;
    int32_t spawnY;
    int32_t chargeX;
    int32_t decoys;
    int32_t boomerang;
    int32_t freeze;
    int32_t low;
    int32_t vx;
    int32_t vy;
    int32_t invul;
    int32_t vanish;
    int32_t to;
    int32_t vanishAt;
    int32_t armor;
    int32_t airOnly;
    const int32_t *strike;
    int32_t strike_len;
    int32_t chip;
};
struct tk_stages_ambience {
    const char *kind;
    const char *colour;
    int32_t count;
};
struct tk_stages_glow {
    int32_t period;
    int32_t depth;
    const int32_t *colours;
    int32_t colours_len;
    int32_t curve;
};
struct tk_stages {
    const char *id;
    const char *name;
    const char *music;
    const char *finalMusic;
    const int32_t *light;
    int32_t light_len;
    struct tk_stages_ambience ambience;
    struct tk_stages_glow glow;
    const struct tk_fighters_finisher *finisher;
    int32_t secret;
    int32_t index;
};
struct tk_ladder_rungs {
    const char *name;
    int32_t level;
    const char *boss;
};
struct tk_ladder_ai {
    int32_t react;
    int32_t block;
    int32_t punish;
    int32_t antiair;
    int32_t special;
    int32_t throwChance;
};
struct tk_story_prologue {
    const char *scene;
    const char *title;
    const char *text;
};
struct tk_story_fighters {
    const char * const *endingScenes;
    int32_t endingScenes_len;
    const char *role;
    const char *style;
    const char *origin;
    const char *motive;
    const char *tip;
    const char *opening;
    const char *challenge;
    const char *reply;
    const char *victory;
    const char *appeal;
    const char *setback;
    const char *endingTitle;
    const char * const *ending;
    int32_t ending_len;
    const char * const *counters;
    const char *const *counters_keys;
    int32_t counters_len;
};
struct tk_trials {
    const char *id;
    const char *name;
    const char * const *steps;
    int32_t steps_len;
    const char * const *labels;
    int32_t labels_len;
    const char * const *hints;
    int32_t hints_len;
    const char *command;
    const char *hint;
    const char *ready;
};
struct tk_items_surface {
    int32_t w;
    int32_t h;
    const uint8_t *data;
    int32_t data_len;
};
struct tk_items_arena {
    struct tk_spr back;
    struct tk_spr front;
};
struct tk_items {
    const char *id;
    const char *from;
    const uint8_t *pal;
    int32_t pal_len;
    const uint8_t *alt;
    int32_t alt_len;
    const struct tk_spr *frames;
    int32_t frames_len;
    const int16_t *hurt;
    int32_t hurt_len;
    const int16_t *hit;
    int32_t hit_len;
    const struct tk_spr *finale;
    const struct tk_items_shots *shots;
    int32_t shots_len;
    const struct tk_items_surface *surface;
    const struct tk_items_surface *ceiling;
    const struct tk_items_arena *arena;
};
struct tk_items_shots {
    const struct tk_spr *flight;
    int32_t flight_len;
    const struct tk_spr *burst;
    int32_t burst_len;
};
struct final_demand_banks_t {
    const struct tk_items *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_K_MANUAL_HEADS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_MANUAL_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_root_2 {
    int32_t idle1;
    int32_t idle2;
    int32_t idle3;
    int32_t idle4;
    int32_t idle5;
    int32_t stance;
    int32_t walk1;
    int32_t walk2;
    int32_t walk3;
    int32_t walk4;
    int32_t walk5;
    int32_t walk6;
    int32_t crouchdown;
    int32_t crouch;
    int32_t jumpcrouch;
    int32_t jumpup;
    int32_t flip1;
    int32_t flip2;
    int32_t block;
    int32_t crouchblock;
    int32_t hithigh;
    int32_t hitbody;
    int32_t hitcrouch;
    int32_t knockback;
    int32_t fall;
    int32_t floor;
    int32_t getup1;
    int32_t getup2;
    int32_t dizzy1;
    int32_t dizzy2;
    int32_t pchamber;
    int32_t jab;
    int32_t cross;
    int32_t lowpunch;
    int32_t kchamber;
    int32_t frontkick;
    int32_t roundhouse;
    int32_t lowkick;
    int32_t sweep;
    int32_t heavywind;
    int32_t heavy;
    int32_t coil;
    int32_t uppercut;
    int32_t uppertop;
    int32_t jumppunch;
    int32_t jumpkick;
    int32_t grab;
    int32_t heave;
    int32_t toss;
    int32_t thrown1;
    int32_t sp1a;
    int32_t sp1b;
    int32_t sp2a;
    int32_t sp2b;
    int32_t sp3a;
    int32_t sp3b;
    int32_t win1;
    int32_t win2;
    int32_t fin1;
    int32_t fin2;
    int32_t thrown2;
    int32_t beaten;
    int32_t shot1;
    int32_t shot2;
    int32_t shot3;
    int32_t shot4;
    int32_t idle6;
    int32_t idle7;
    int32_t idle8;
    int32_t intro1;
    int32_t intro2;
    int32_t settle1;
    int32_t settle2;
    int32_t flip3;
};
struct tk_K_ALL_FIGHTERS_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_ALL_STAGES_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_PLAYABLE_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_PUBLIC_RIVALS_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_PUBLIC_STAGES_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_BTN_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_DUMMIES_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_DISPLAYS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_TIMING_COLOURS_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_ZONE_NAMES_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_BONUS_STRIKE_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_REMAP_t {
    const uint8_t * const *items;
    int32_t items_len;
};
struct tk_K_GLOW_WAVE_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_LANTERN_WAVE_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_k_sfx_t {
    const int32_t * const * const *items;
    const char *const *items_keys;
    const int32_t *items_lens;
    int32_t items_len;
};
struct tk_K_TRIAL_SOUND_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tk_K_CLERK_SOUND_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tk_K_SETTLEMENT_SOUNDS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_FIN_SOUNDS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_k_boss_cast_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_k_fighter_cast_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_K_TELEPORT_RETURN_SOUNDS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_k_intro_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_k_step_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_k_heavy_swing_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_k_guard_sounds_t {
    const char * const *items;
    const char *const *items_keys;
    int32_t items_len;
};
struct tk_K_AI_NORMALS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_AI_NORMAL_PADS_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tk_K_PATTERN_NORMALS_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_PATTERN_ORDER_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_AI_POKES_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_ND_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tk_K_MENU_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_DIFFICULTY_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_ARCADE_NAMES_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_ARCADE_ORDER_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_ARCADE_HINTS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_RESULT_OPTIONS_t {
    const char * const *items;
    int32_t items_len;
};
struct tk_K_SHADOW_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_VIEW_FRAMES_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_SHOT_F_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_SPARK_HIT_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_SPARK_BLOCK_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_CONTACT_HIT_t {
    const int32_t *items;
    int32_t items_len;
};
struct tk_K_CONTACT_HEAVY_t {
    const int32_t *items;
    int32_t items_len;
};
extern const struct tk_root FINAL_DEMAND_ASSETS;
extern jsc_bankset_t FINAL_DEMAND_BANKS_CARD;
extern const struct tk_K_MANUAL_HEADS_t tk_K_MANUAL_HEADS;
extern const struct tk_K_MANUAL_t tk_K_MANUAL;
extern const struct tk_root_2 tk_K_FI;
extern const struct tk_K_ALL_FIGHTERS_t tk_K_ALL_FIGHTERS;
extern const struct tk_K_ALL_STAGES_t tk_K_ALL_STAGES;
extern const struct tk_K_PLAYABLE_t tk_K_PLAYABLE;
extern const struct tk_K_PUBLIC_RIVALS_t tk_K_PUBLIC_RIVALS;
extern const struct tk_K_PUBLIC_STAGES_t tk_K_PUBLIC_STAGES;
extern const struct tk_K_BTN_t tk_K_BTN;
extern const struct tk_K_DUMMIES_t tk_K_DUMMIES;
extern const struct tk_K_DISPLAYS_t tk_K_DISPLAYS;
extern const struct tk_K_TIMING_COLOURS_t tk_K_TIMING_COLOURS;
extern const struct tk_K_ZONE_NAMES_t tk_K_ZONE_NAMES;
extern const struct tk_K_BONUS_STRIKE_t tk_K_BONUS_STRIKE;
extern const struct tk_K_REMAP_t tk_K_REMAP;
extern const struct tk_K_GLOW_WAVE_t tk_K_GLOW_WAVE;
extern const struct tk_K_LANTERN_WAVE_t tk_K_LANTERN_WAVE;
extern const struct tk_k_sfx_t tk_K_SFX;
extern const struct tk_K_TRIAL_SOUND_t tk_K_TRIAL_SOUND;
extern const struct tk_K_CLERK_SOUND_t tk_K_CLERK_SOUND;
extern const struct tk_K_SETTLEMENT_SOUNDS_t tk_K_SETTLEMENT_SOUNDS;
extern const struct tk_K_FIN_SOUNDS_t tk_K_FIN_SOUNDS;
extern const struct tk_k_boss_cast_sounds_t tk_K_BOSS_CAST_SOUNDS;
extern const struct tk_k_fighter_cast_sounds_t tk_K_FIGHTER_CAST_SOUNDS;
extern const struct tk_K_TELEPORT_RETURN_SOUNDS_t tk_K_TELEPORT_RETURN_SOUNDS;
extern const struct tk_k_intro_sounds_t tk_K_INTRO_SOUNDS;
extern const struct tk_k_step_sounds_t tk_K_STEP_SOUNDS;
extern const struct tk_k_heavy_swing_sounds_t tk_K_HEAVY_SWING_SOUNDS;
extern const struct tk_k_guard_sounds_t tk_K_GUARD_SOUNDS;
extern const struct tk_K_AI_NORMALS_t tk_K_AI_NORMALS;
extern const struct tk_K_AI_NORMAL_PADS_t tk_K_AI_NORMAL_PADS;
extern const struct tk_K_PATTERN_NORMALS_t tk_K_PATTERN_NORMALS;
extern const struct tk_K_PATTERN_ORDER_t tk_K_PATTERN_ORDER;
extern const struct tk_K_AI_POKES_t tk_K_AI_POKES;
extern const struct tk_K_ND_t tk_K_ND;
extern const struct tk_K_MENU_t tk_K_MENU;
extern const struct tk_K_DIFFICULTY_t tk_K_DIFFICULTY;
extern const struct tk_K_ARCADE_NAMES_t tk_K_ARCADE_NAMES;
extern const struct tk_K_ARCADE_ORDER_t tk_K_ARCADE_ORDER;
extern const struct tk_K_ARCADE_HINTS_t tk_K_ARCADE_HINTS;
extern const struct tk_K_RESULT_OPTIONS_t tk_K_RESULT_OPTIONS;
extern const struct tk_K_SHADOW_t tk_K_SHADOW;
extern const struct tk_K_VIEW_FRAMES_t tk_K_VIEW_FRAMES;
extern const struct tk_K_SHOT_F_t tk_K_SHOT_F;
extern const struct tk_K_SPARK_HIT_t tk_K_SPARK_HIT;
extern const struct tk_K_SPARK_BLOCK_t tk_K_SPARK_BLOCK;
extern const struct tk_K_CONTACT_HIT_t tk_K_CONTACT_HIT;
extern const struct tk_K_CONTACT_HEAVY_t tk_K_CONTACT_HEAVY;

#endif
