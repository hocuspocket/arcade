/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-paper-storm.js from
   games/paper-storm/src, in the same run that writes games/paper-storm/assets.js,
   so the emulator and the firmware carry the same bytes. Edit the sources and run
   the tool; a hand edit is overwritten and cannot be reviewed. */
#ifndef PAPER_STORM_ASSETS_H
#define PAPER_STORM_ASSETS_H
#include <stdint.h>
#include "console.h"

/* The tool's shared numbers; the cartridge checks its own against these when it compiles. */
#define TE_ASSET_ONE 256
#define TE_ASSET_SEG_LINE 1
#define TE_ASSET_SEG_ARC 2
#define TE_ASSET_SEG_WAVE 3
#define TE_ASSET_SEG_HOLD 4
#define TE_ASSET_SEG_HOME 5
#define TE_ASSET_SEG_LEAVE 6
#define TE_ASSET_SEG_STRIDE 8
#define TE_ASSET_SFLAG_F 1
#define TE_ASSET_SFLAG_V 2
#define TE_ASSET_SFLAG_D 4
#define TE_ASSET_OP_END 0
#define TE_ASSET_OP_SPAWN 1
#define TE_ASSET_OP_MIDBOSS 2
#define TE_ASSET_OP_BOSS 3
#define TE_ASSET_OP_SPEED 4
#define TE_ASSET_OP_CHECK 5
#define TE_ASSET_OP_TEXT 6
#define TE_ASSET_OP_MUSIC 7
#define TE_ASSET_OP_PALETTE 8
#define TE_ASSET_EV_STRIDE 10
#define TE_ASSET_EFLAG_MIRROR 1
#define TE_ASSET_EFLAG_BOTH 2

/* Table sizes: the C form of each JS .length. */
#define PAPER_STORM_STAGE_COUNT 4
#define PAPER_STORM_ENEMY_COUNT 8
#define PAPER_STORM_BOSS_COUNT 9
#define PAPER_STORM_PATTERN_COUNT 14
#define PAPER_STORM_SEG_COUNT 47
#define PAPER_STORM_TEXT_COUNT 28
#define PAPER_STORM_RANK_COUNT 4
#define PAPER_STORM_SCENERY_BLOCKS 5
#define PAPER_STORM_SCENERY_SLOTS 48
#define PAPER_STORM_MUSIC_SLOTS 6
#define PAPER_STORM_PALETTE_BYTES 768
#define PAPER_STORM_BG_W 320
#define PAPER_STORM_BG_H 480
#define PAPER_STORM_EN_POOL 32

/* Palette indices by name, one struct per group. */
typedef struct { uint8_t ink, white, mint, amber, dim, bg, red, green, greyL, greyM, greyD, blue, orange, shadow, panel; } te_ui_t;
typedef struct { uint8_t body, bodyHi, bodyDark, glass, glassHi, thrust1, thrust2, rotor, wingBody, wingHi, wingDark, wingGlass, aura1, aura2, aura3; } te_player_t;
typedef struct { uint8_t heliBody, heliHi, heliDark, heliGlass, heliGlassHi, heliRotor, heliLogo, heliRed, heliSkid, jetBody, jetHi, jetShade, jetDark, jetWindow, jetStripe, jetFlame, jetFlameHi, jetWeak, gliderWing, gliderStripe, gliderShade, zepBody, zepHi, zepLo, zepGold, zepGondola, seaBody, seaHi, seaLo, seaFloat, rocBody, rocHi, rocLo, rocFin, rocBell, phxBody, phxHi, phxLo, phxFlame, phxAsh, balA, balB, balC, balBasket, balBasketLo; } te_bosscol_t;
typedef struct { uint8_t shot, shotHi, shotLo, notice, noticePaper, noticeInk, letter, letterInk, letterSeal, pellet, pelletHi, boom1, boom2, boom3, boom4, boom5, beam, beamLo, beamCore, coin, coinDark, freeze, freezeLo, smallShell, smallShellLo, pickBg, pickS, pickV, pickE, pickH, pickHi, hpGreen, hpAmber, hpRed, hpBack; } te_fx_t;
typedef struct { uint8_t ground0, ground1, ground2, ground3, lane, laneLo, laneLine, kerb, blockA, blockAHi, blockALo, blockB, blockBHi, blockBLo, blockC, blockCHi, blockCLo, detail0, detail1, detail2, detail3, glass, glassLit, glassLitWarm, tree, treeHi, treeLo, treeShadow, water0, water1, water2, water3, edge, edgeHi, light, lightWarm, lightRed, shadow, accent0, accent1, accent2, accent3, snow, snowLo, snowShade, special0, special1, special2; } te_sc_t;
typedef struct { const char *const *names; int32_t base, count, nblocks; const uint8_t *const *blocks; } te_scenery_t;
typedef struct { const char *key, *name; int32_t points, hp, speed, shotKind, shotEvery, shotSpeed, shotN, contact, dropChance; int32_t drop[4]; int32_t capturable; } te_enemy_t;
typedef struct { int32_t count; const char *const *names; const int32_t *off, *len, *life, *side, *homes, *bounds, *segs; } te_patterns_t;
/* frames is the C form of SPR[bs.spr]: the named sprite's frames. */
typedef struct { const char *key, *name, *spr; const con_sprite_t *frames; int32_t hp, points, y, move, sweepMin, sweepMax, speed, bobAmp, bobPeriod, openEvery, openFor, steel, weakY0, weakY1, fireKind, fireEvery, fireN, fireSpeed, fireOpen, spawnEvery, spawnCount, shells, shellEvery, lift, lowY, contact, phase2Bonus, landY, spawnType, spawnPat, phase2, hw, hh; } te_boss_t;
typedef struct { const char *name, *quarter; int32_t lengthPx, baseSpeed, scenery, theme, evCount; const int32_t *events; } te_stage_t;
typedef struct { int32_t min; const char *name; } te_rank_t;
typedef struct { const con_sprite_t *drone, *wing, *heli, *jet, *smallShell, *shot, *notice, *boom, *coin, *glider, *zeppelin, *seaplane, *rocket, *phoenix, *balloon, *pickup, *letter, *pellet, *aura; const con_sprite_t (*evaders)[2]; } te_sprites_t;
typedef struct { const char *const *slots; const char *const *files; } te_music_t;
typedef struct { const char *name; int32_t stages, enemies, bosses, patterns; } te_meta_t;
typedef struct {
    int32_t ONE;
    const uint8_t *palette;
    te_ui_t ui;
    te_player_t player;
    te_bosscol_t boss;
    te_fx_t fx;
    te_sc_t sc;
    te_scenery_t scenery;
    const int32_t *evaderBase;
    const te_enemy_t *enemies;
    te_patterns_t patterns;
    const te_boss_t *bosses;
    const te_stage_t *stages;
    const char *const *texts;
    const te_rank_t *ranks;
    te_sprites_t sprites;
    te_music_t music;
    te_meta_t meta;
} te_assets_t;

extern const te_assets_t PAPER_STORM_ASSETS;

#endif
