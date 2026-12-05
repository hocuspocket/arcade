/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-goal-seek.js from
   games/goal-seek/src, in the same run that writes games/goal-seek/assets.js,
   so the emulator and the firmware carry the same bytes. Edit the sources and run
   the tool; a hand edit is overwritten and cannot be reviewed. */
#ifndef GOAL_SEEK_ASSETS_H
#define GOAL_SEEK_ASSETS_H
#include <stdint.h>
#include "console.h"

/* The tool's shared numbers; the cartridge checks its own against these when it compiles. */
#define GS_ASSET_VERSION 1
#define GS_ASSET_ONE 256
#define GS_ASSET_SEG_TRAVEL 1
#define GS_ASSET_SEG_MOVE 2
#define GS_ASSET_SEG_LOOP 3
#define GS_ASSET_SEG_HOLD 4
#define GS_ASSET_SEG_STRIDE 8
#define GS_ASSET_SF_A 1
#define GS_ASSET_SF_B 2
#define GS_ASSET_SF_W 4
#define GS_ASSET_SF_K 8
#define GS_ASSET_SF_P 16
#define GS_ASSET_SF_G 32
#define GS_ASSET_SF_S 64
#define GS_ASSET_SF_R 128
#define GS_ASSET_SF_F 256
#define GS_ASSET_SF_I 512
#define GS_ASSET_SF_T 1024
#define GS_ASSET_POS_GK 0
#define GS_ASSET_POS_DEF 1
#define GS_ASSET_POS_MID 2
#define GS_ASSET_POS_FWD 3

/* Table sizes: the C form of each JS .length. */
#define GS_TEAM_COUNT 9
#define GS_VENUE_COUNT 9
#define GS_SURFACE_COUNT 6
#define GS_WEATHER_COUNT 6
#define GS_SHOT_COUNT 20
#define GS_SHOT_SEGS 368
#define GS_SCENERY_BLOCKS 9
#define GS_SCENERY_SLOTS 40
#define GS_CLASH_BYTES 243
#define GS_FIXTURE_BYTES 56
#define GS_LEAGUE_TEAMS 8
#define GS_APPEALS 3
#define GS_HALVES 3
#define GS_MONTHS 12
#define GS_BACKDROPS 10
#define GS_BODY_FRAMES 18
#define GS_WIDE_FRAMES 4
#define GS_HEAD_STYLES 10
#define GS_HEAD_VIEWS 3
#define GS_MUSIC_SLOTS 3
#define GS_PALETTE_BYTES 768
#define GS_SPR_BALL_N 4
#define GS_SPR_BIGBALL_N 2
#define GS_SPR_SHADOW_N 2
#define GS_SPR_FLAT_SHADOW_N 2
#define GS_SPR_BALL_SHADOW_N 2
#define GS_SPR_DUST_N 3
#define GS_SPR_SPLASH_N 3
#define GS_SPR_STARS_N 2
#define GS_SPR_SPARK_N 2
#define GS_SPR_CURSOR_N 1
#define GS_SPR_PIP_N 3
#define GS_SPR_TROPHY_N 1

/* Palette indices by name, one struct per group. */
typedef struct { uint8_t ink, white, panel, panelHi, grey, greyD, mint, amber, red, gold, blue, black, cream, green; } gs_pal_ui_t;
typedef struct { uint8_t shirtHi, shirt, shirtLo, shorts, shortsLo, socks, skinHi, skin, skinLo, hair, hairLo, boot, eye; } gs_pal_ph_t;
typedef struct { uint8_t ballHi, ball, ballLo, ballSpot, fire, fireHi, ice, iceHi, spark, dust, dustD, rain, snow, bolt, stam, stamLo, ghost; } gs_pal_fx_t;
typedef struct { uint8_t ground0, ground1, ground2, ground3, line, lineD, apron, apronD, wall, wallD, wallHi, stand0, stand1, stand2, seat0, seat1, crowd0, crowd1, crowd2, crowd3, crowd4, crowd5, crowd6, crowd7, board0, board1, board2, board3, net, netD, post, postD, puddle, puddleHi, shade, sky0, sky1, tex0, tex1, tex2; } gs_pal_sc_t;
typedef struct { int32_t base, count; const char *const *names; const uint8_t *const *blocks; } gs_scenery_t;
typedef struct { const char *key; const char *name; const char *short_; int32_t rating; int32_t venue; int32_t shot; int32_t pace; int32_t passRate; int32_t shootDist; int32_t dirty; int32_t press; int32_t line; int32_t rush; int32_t superUse; } gs_team_t;
typedef struct { const char *name; const char *tag; int32_t pos; int32_t head; int32_t skin; int32_t hair; int32_t spd; int32_t pow; int32_t ctl; int32_t tkl; int32_t sta; int32_t kpr; int32_t shot; int32_t captain; } gs_pdef_t;
typedef struct { const char *key; int32_t roll; int32_t air; int32_t bounce; int32_t accel; int32_t top; int32_t slide; int32_t puddle; } gs_surface_t;
typedef struct { const char *key; int32_t rain; int32_t snow; int32_t windMin; int32_t windMax; int32_t gust; int32_t puddles; int32_t boltMin; int32_t boltMax; int32_t tr; int32_t tg; int32_t tb; } gs_weather_t;
typedef struct { const char *key; const char *name; int32_t surface; int32_t weather; int32_t backdrop; int32_t stripes; int32_t index; } gs_venue_t;
typedef struct { int32_t count; const char *const *keys, *const *names; const int32_t *power, *tz, *flags, *ghosts, *off, *len, *ticks, *peak, *segs; } gs_shots_t;
typedef struct { const int32_t *league; int32_t finalist; const uint8_t *fixtures; int32_t win, draw, loss; const char *const *appeals; int32_t lateAppeals,
    threshold, foul, box, expireMonths, allowance; const int32_t *halves; int32_t kicks; const char *const *months; } gs_season_t;
/* A body frame: the console sprite and the neck, where the head is drawn, with hv the head's view. */
typedef struct { con_sprite_t s; int16_t nx, ny, hv; } gs_body_t;
typedef struct { const char *const *bodyNames; const gs_body_t *body; const char *const *wideNames; const con_sprite_t *wide;
    const con_sprite_t *const *heads; const con_sprite_t *ball, *bigball, *shadow, *flatShadow, *ballShadow, *dust, *splash, *stars, *spark, *cursor, *pip, *trophy; } gs_sprites_t;
typedef struct { const char *const *slots; const char *const *files; } gs_music_t;
typedef struct { const char *name; int32_t teams, venues, shots; } gs_meta_t;
typedef struct {
    int32_t VERSION, ONE;
    const char *const *BACKDROPS;
    const uint8_t *palette;
    gs_pal_ui_t ui;
    gs_pal_ph_t ph;
    gs_pal_fx_t fx;
    gs_pal_sc_t sc;
    int32_t kitBase, gkBase, skinBase, hairBase;
    gs_scenery_t scenery;
    const gs_team_t *teams;
    const uint8_t *clash;
    const gs_pdef_t *const *players;
    const int32_t *squadLen;
    const gs_surface_t *surfaces;
    const gs_weather_t *weathers;
    const gs_venue_t *venues;
    gs_shots_t shots;
    gs_season_t season;
    gs_sprites_t sprites;
    gs_music_t music;
    gs_meta_t meta;
} gs_assets_t;

extern const gs_assets_t GOAL_SEEK_ASSETS;

#endif
