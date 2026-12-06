/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/tax-patrol/assets.js, games/tax-patrol/banks/world.js, games/tax-patrol/banks/city.js, games/tax-patrol/banks/dorset.js. */
#ifndef TP_ASSETS_H
#define TP_ASSETS_H
#include <stdint.h>
#include "console.h"

struct tp_spr {
    int16_t w;
    int16_t h;
    int16_t ax;
    int16_t ay;
    const uint8_t *data;
    int32_t data_len;
    const int32_t *pts;
    int32_t pts_len;
};
struct tp_idx_land {
    int32_t sand;
    int32_t meadow;
    int32_t orange;
    int32_t crimson;
    int32_t gold;
    int32_t conifer;
    int32_t rock;
    int32_t snow;
};
struct tp_idx_town {
    int32_t asphalt;
    int32_t concrete;
    int32_t brick;
    int32_t slate;
    int32_t glass;
};
struct tp_idx_logo {
    int32_t shadow;
    int32_t sheen;
    int32_t sky;
    int32_t horizon;
    int32_t lake;
    int32_t stripe;
    int32_t plate;
    int32_t plateDark;
    int32_t wing;
    int32_t wingDark;
};
struct tp_idx {
    int32_t ink;
    int32_t white;
    int32_t neon;
    int32_t amber;
    int32_t dim;
    int32_t panel;
    int32_t red;
    int32_t green;
    int32_t panelHi;
    int32_t gold;
    int32_t grey;
    int32_t shadow;
    int32_t lilac;
    int32_t cream;
    int32_t radar;
    int32_t water;
    int32_t foam;
    int32_t glint;
    int32_t cloud;
    int32_t jet;
    int32_t paper;
    int32_t fx;
    struct tp_idx_land land;
    struct tp_idx_town town;
    struct tp_idx_logo logo;
    int32_t sky;
    int32_t sun;
    int32_t streak;
    int32_t haze;
};
struct tp_proj {
    int32_t focal;
    int32_t vs;
    int32_t hu;
    int32_t uh;
    int32_t cols;
    int32_t count;
    int32_t bin;
    const int32_t *z;
    int32_t z_len;
    const int32_t *inv;
    int32_t inv_len;
    const int32_t *zd;
    int32_t zd_len;
    const uint8_t *fog;
    int32_t fog_len;
    const int16_t *ang;
    int32_t ang_len;
};
struct tp_world_cloud_high {
    int32_t z;
    int32_t n;
    const int32_t *w;
    int32_t w_len;
};
struct tp_world_cloud {
    int32_t zLo;
    int32_t zHi;
    const int32_t *puffs;
    int32_t puffs_len;
    const int32_t *radius;
    int32_t radius_len;
    struct tp_world_cloud_high high;
};
struct tp_world {
    int32_t size;
    int32_t water;
    const int32_t * const *mips;
    int32_t mips_len;
    struct tp_world_cloud cloud;
};
struct tp_logo {
    int32_t gap;
    int32_t h;
    const struct tp_spr *letters;
    int32_t letters_len;
    int32_t hy;
    struct tp_spr badge;
    struct tp_spr wing;
};
struct tp_jet {
    int32_t rolls;
    int32_t pitches;
    int32_t headings;
    int32_t headShift;
    const uint8_t *rollIdx;
    int32_t rollIdx_len;
    const uint8_t *pitchIdx;
    int32_t pitchIdx_len;
    const struct tp_spr *chase;
    int32_t chase_len;
    const struct tp_spr *top;
    int32_t top_len;
    struct tp_spr cover;
};
struct tp_shadow {
    struct tp_spr jet;
    struct tp_spr small;
};
struct tp_root {
    const char * const *load;
    int32_t load_len;
    const uint8_t *palette;
    int32_t palette_len;
    const uint8_t * const *light;
    int32_t light_len;
    const int32_t *sunElev;
    int32_t sunElev_len;
    struct tp_idx idx;
    const uint8_t *shade;
    int32_t shade_len;
    struct tp_proj proj;
    const int16_t *sin;
    int32_t sin_len;
    struct tp_world world;
    const int32_t *worldClear;
    int32_t worldClear_len;
    const int32_t * const *worldMarks;
    int32_t worldMarks_len;
    const int32_t *worldMarkN;
    int32_t worldMarkN_len;
    const int32_t * const *worldStart;
    int32_t worldStart_len;
    const char * const *music;
    int32_t music_len;
    struct tp_logo logo;
    const struct tp_days *days;
    int32_t days_len;
    struct tp_jet jet;
    const int32_t *returnW;
    int32_t returnW_len;
    const struct tp_spr *returns;
    int32_t returns_len;
    const int32_t *puffR;
    int32_t puffR_len;
    int32_t puffShapes;
    int32_t puffLights;
    const struct tp_spr *puffs;
    int32_t puffs_len;
    struct tp_spr sun;
    const struct tp_spr *smoke;
    int32_t smoke_len;
    const struct tp_spr *spark;
    int32_t spark_len;
    const int32_t *markW;
    int32_t markW_len;
    const int32_t *markSpan;
    int32_t markSpan_len;
    int32_t markHeads;
    int32_t markShift;
    const struct tp_spr *marks;
    int32_t marks_len;
    const struct tp_spr *flame;
    int32_t flame_len;
    struct tp_spr glow;
    struct tp_spr missile;
    struct tp_shadow shadow;
    const struct tp_spr *pip;
    int32_t pip_len;
};
struct tp_days {
    const char *name;
    int32_t returns;
    int32_t ticks;
    int32_t spread;
    int32_t high;
    int32_t clouds;
    int32_t seed;
    int32_t drift;
    int32_t bob;
    int32_t rings;
    int32_t world;
    const char *where;
};
struct tp_items {
    int32_t size;
    const uint8_t *height;
    int32_t height_len;
    const uint8_t *colour;
    int32_t colour_len;
    const struct tp_items_mips *mips;
    int32_t mips_len;
};
struct tp_items_mips {
    int32_t lvl;
    const uint8_t *height;
    int32_t height_len;
    const uint8_t *colour;
    int32_t colour_len;
};
struct tax_patrol_worlds_t {
    const struct tp_items *items;
    int32_t items_len;
};
struct tp_K_MANUAL_HEADS_t {
    const char * const *items;
    int32_t items_len;
};
struct tp_K_MANUAL_t {
    const char * const *items;
    int32_t items_len;
};
struct tp_K_BAY_t {
    const uint8_t *items;
    int32_t items_len;
};
struct tp_K_GRADES_t {
    const char * const *items;
    int32_t items_len;
};
struct tp_K_MEDAL_AT_t {
    const int32_t *items;
    int32_t items_len;
};
struct tp_K_HARD_AT_t {
    const int32_t *items;
    int32_t items_len;
};
struct tp_K_MEDALS_t {
    const char * const *items;
    int32_t items_len;
};
struct tp_K_WIND_DAY_t {
    const int32_t *items;
    int32_t items_len;
};
struct tp_K_CLOUD_NAMES_t {
    const char * const *items;
    int32_t items_len;
};
struct tp_K_SFX_GRAB_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_FETCH_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_CLEAR_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_SWEEP_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_BEST_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_SUNSET_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_SLIP_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_SFX_DAY_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct tp_K_HAZE_EDGE_t {
    const int32_t *items;
    int32_t items_len;
};
struct tp_K_SL_ANG_t {
    const int32_t *items;
    int32_t items_len;
};
struct tp_K_BOUNCE_t {
    const int32_t *items;
    int32_t items_len;
};
extern const struct tp_root TAX_PATROL_ASSETS;
extern const struct tax_patrol_worlds_t TAX_PATROL_WORLDS;
extern const struct tp_K_MANUAL_HEADS_t tp_K_MANUAL_HEADS;
extern const struct tp_K_MANUAL_t tp_K_MANUAL;
extern const struct tp_K_BAY_t tp_K_BAY;
extern const struct tp_K_GRADES_t tp_K_GRADES;
extern const struct tp_K_MEDAL_AT_t tp_K_MEDAL_AT;
extern const struct tp_K_HARD_AT_t tp_K_HARD_AT;
extern const struct tp_K_MEDALS_t tp_K_MEDALS;
extern const struct tp_K_WIND_DAY_t tp_K_WIND_DAY;
extern const struct tp_K_CLOUD_NAMES_t tp_K_CLOUD_NAMES;
extern const struct tp_K_SFX_GRAB_t tp_K_SFX_GRAB;
extern const struct tp_K_SFX_FETCH_t tp_K_SFX_FETCH;
extern const struct tp_K_SFX_CLEAR_t tp_K_SFX_CLEAR;
extern const struct tp_K_SFX_SWEEP_t tp_K_SFX_SWEEP;
extern const struct tp_K_SFX_BEST_t tp_K_SFX_BEST;
extern const struct tp_K_SFX_SUNSET_t tp_K_SFX_SUNSET;
extern const struct tp_K_SFX_SLIP_t tp_K_SFX_SLIP;
extern const struct tp_K_SFX_DAY_t tp_K_SFX_DAY;
extern const struct tp_K_HAZE_EDGE_t tp_K_HAZE_EDGE;
extern const struct tp_K_SL_ANG_t tp_K_SL_ANG;
extern const struct tp_K_BOUNCE_t tp_K_BOUNCE;

#endif
