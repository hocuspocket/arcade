/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/ledger-on-sea/assets.js. */
#ifndef GA_ASSETS_H
#define GA_ASSETS_H
#include <stdint.h>
#include "console.h"

struct ga_spr {
    int16_t w;
    int16_t h;
    int16_t ax;
    int16_t ay;
    const uint8_t *data;
    int32_t data_len;
};
struct ga_idx {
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
    int32_t brown;
    int32_t cream;
    int32_t radar;
    int32_t road;
    int32_t nature;
    int32_t water;
    int32_t brickRed;
    int32_t brickYel;
    int32_t render;
    int32_t stone;
    int32_t concrete;
    int32_t glass;
    int32_t metal;
    int32_t pane;
    int32_t accent;
    int32_t paint;
    int32_t car;
    int32_t people;
    int32_t smoke;
    int32_t iron;
    int32_t wood;
    int32_t orange;
    int32_t sky;
};
struct ga_district_marks {
    const int32_t *ledgerHouse;
    int32_t ledgerHouse_len;
    const int32_t *park;
    int32_t park_len;
};
struct ga_district {
    const char *name;
    int32_t size;
    const int32_t *start;
    int32_t start_len;
    const uint8_t *floor;
    int32_t floor_len;
    const uint8_t *bh;
    int32_t bh_len;
    const uint8_t *bt;
    int32_t bt_len;
    const uint8_t *gt;
    int32_t gt_len;
    const uint8_t *fd;
    int32_t fd_len;
    const uint8_t *lane;
    int32_t lane_len;
    const uint8_t *prop;
    int32_t prop_len;
    struct ga_district_marks marks;
};
struct ga_floorId {
    int32_t void_;
    int32_t asphalt;
    int32_t lane0;
    int32_t lane1;
    int32_t lane2;
    int32_t lane3;
    int32_t centre0;
    int32_t centre1;
    int32_t centre2;
    int32_t centre3;
    int32_t kerb0;
    int32_t kerb1;
    int32_t kerb2;
    int32_t kerb3;
    int32_t paving;
    int32_t grass;
    int32_t water;
    int32_t planks;
    int32_t yard;
    int32_t path;
};
struct ga_floors {
    int32_t count;
    const uint8_t *full;
    int32_t full_len;
    const uint8_t *mid;
    int32_t mid_len;
    const uint8_t *flat;
    int32_t flat_len;
};
struct ga_walls {
    int32_t count;
    const uint8_t *full;
    int32_t full_len;
    const uint8_t *mid;
    int32_t mid_len;
    const uint8_t *flat;
    int32_t flat_len;
    const uint8_t *fullDark;
    int32_t fullDark_len;
    const uint8_t *midDark;
    int32_t midDark_len;
    const uint8_t *flatDark;
    int32_t flatDark_len;
};
struct ga_people {
    const int32_t *sizes;
    int32_t sizes_len;
    int32_t per;
    const struct ga_spr *sprites;
    int32_t sprites_len;
};
struct ga_smoke {
    const int32_t *radii;
    int32_t radii_len;
    const struct ga_spr *sprites;
    int32_t sprites_len;
};
struct ga_root {
    const uint8_t *palette;
    int32_t palette_len;
    struct ga_idx idx;
    const uint8_t *shade;
    int32_t shade_len;
    const int16_t *sin;
    int32_t sin_len;
    struct ga_district district;
    struct ga_floorId floorId;
    struct ga_floors floors;
    struct ga_walls walls;
    const int32_t *carSizes;
    int32_t carSizes_len;
    int32_t carHeadings;
    const uint8_t *headIdx;
    int32_t headIdx_len;
    const struct ga_vehicles *vehicles;
    int32_t vehicles_len;
    struct ga_people people;
    struct ga_smoke smoke;
    int32_t paints;
    int32_t propCount;
    const uint8_t *turnIdx;
    int32_t turnIdx_len;
    const int16_t *atan;
    int32_t atan_len;
    const struct ga_props *props;
    int32_t props_len;
};
struct ga_vehicles {
    const char *name;
    int32_t top;
    int32_t accel;
    int32_t brake;
    int32_t turn;
    int32_t keep;
    int32_t radius;
    int32_t paint;
    int32_t weight;
    int32_t mass;
    const struct ga_spr *sprites;
    int32_t sprites_len;
};
struct ga_props {
    const char *name;
    int32_t turn;
    int32_t heads;
    int32_t nsz;
    int32_t off;
    int32_t far;
    int32_t stack;
    int32_t dbl;
    int32_t pole;
    const int32_t *sizes;
    int32_t sizes_len;
    const struct ga_spr *sprites;
    int32_t sprites_len;
};
struct ga_K_MANUAL_HEADS_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_MANUAL_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_DX_t {
    const int32_t *items;
    int32_t items_len;
};
struct ga_K_DY_t {
    const int32_t *items;
    int32_t items_len;
};
struct ga_K_DIR_A_t {
    const int32_t *items;
    int32_t items_len;
};
struct ga_K_MSGS_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_JX_t {
    const int32_t *items;
    int32_t items_len;
};
struct ga_K_JY_t {
    const int32_t *items;
    int32_t items_len;
};
struct ga_K_JXN_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_JYN_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_FARES_t {
    const char * const *items;
    int32_t items_len;
};
struct ga_K_CARGO_t {
    const char * const *items;
    int32_t items_len;
};
extern const struct ga_root LEDGER_ON_SEA_ASSETS;
extern const struct ga_K_MANUAL_HEADS_t ga_K_MANUAL_HEADS;
extern const struct ga_K_MANUAL_t ga_K_MANUAL;
extern const struct ga_K_DX_t ga_K_DX;
extern const struct ga_K_DY_t ga_K_DY;
extern const struct ga_K_DIR_A_t ga_K_DIR_A;
extern const struct ga_K_MSGS_t ga_K_MSGS;
extern const struct ga_K_JX_t ga_K_JX;
extern const struct ga_K_JY_t ga_K_JY;
extern const struct ga_K_JXN_t ga_K_JXN;
extern const struct ga_K_JYN_t ga_K_JYN;
extern const struct ga_K_FARES_t ga_K_FARES;
extern const struct ga_K_CARGO_t ga_K_CARGO;

#endif
