/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from games/mileage/assets.js. */
#ifndef MA_ASSETS_H
#define MA_ASSETS_H
#include <stdint.h>
#include "console.h"

struct ma_spr {
    int16_t w;
    int16_t h;
    int16_t ax;
    int16_t ay;
    const uint8_t *data;
    int32_t data_len;
};
struct ma_ui {
    int32_t ink;
    int32_t white;
    int32_t mint;
    int32_t amber;
    int32_t dim;
    int32_t bg;
    int32_t red;
    int32_t green;
    int32_t greyL;
    int32_t greyM;
    int32_t greyD;
    int32_t blue;
    int32_t orange;
    int32_t shadow;
    int32_t panel;
};
struct ma_tiles_FLAG {
    int32_t WALL;
    int32_t FALL;
    int32_t JUMP;
    int32_t ROUGH;
    int32_t SLICK;
    int32_t HAZARD;
    int32_t SPAWN;
    int32_t CHECK;
};
struct ma_tiles {
    int32_t count;
    struct ma_tiles_FLAG FLAG;
    const uint8_t *attr;
    int32_t attr_len;
    const uint8_t *pix;
    int32_t pix_len;
};
struct ma_rates {
    int32_t camera;
    int32_t gantry;
    int32_t zone;
    int32_t mileFirst;
    int32_t mileAfter;
    int32_t taperAt;
    int32_t lapMiles;
    const int32_t *posBonus;
    int32_t posBonus_len;
    int32_t bikUnit;
    int32_t envelopePenalty;
    int32_t pickupMiles;
};
struct ma_gp {
    int32_t events;
    int32_t totalLaps;
    int32_t cameraPasses;
    int32_t gantryPasses;
    int32_t zonePasses;
    int32_t flawlessMiles;
    int32_t cameraTotal;
    int32_t gantryTotal;
    int32_t zoneTotal;
    int32_t maxDeduction;
};
struct ma_sprites_pickups {
    struct ma_spr disc;
    struct ma_spr envelope;
    struct ma_spr fuel;
    struct ma_spr log;
    struct ma_spr vat;
};
struct ma_sprites_props {
    struct ma_spr camera;
    struct ma_spr gantry;
    struct ma_spr zone;
};
struct ma_sprites {
    const struct ma_spr * const *veh;
    int32_t veh_len;
    struct ma_spr shadow;
    struct ma_sprites_pickups pickups;
    struct ma_sprites_props props;
    const struct ma_spr *particles;
    int32_t particles_len;
};
struct ma_meta {
    const char *name;
    int32_t tracks;
    int32_t vehicles;
    int32_t tileCount;
    int32_t music;
};
struct ma_root {
    int32_t SEG;
    int32_t ONE;
    const uint8_t *palette;
    int32_t palette_len;
    struct ma_ui ui;
    struct ma_tiles tiles;
    struct ma_rates rates;
    struct ma_gp gp;
    const struct ma_vehicles *vehicles;
    int32_t vehicles_len;
    const struct ma_tracks *tracks;
    int32_t tracks_len;
    struct ma_sprites sprites;
    struct ma_meta meta;
};
struct ma_vehicles {
    const char *key;
    const char *name;
    const char *taxRef;
    const char *chargeLine;
    int32_t rival;
    int32_t palBase;
    const int32_t *bars;
    int32_t bars_len;
    int32_t top;
    int32_t accel;
    int32_t brake;
    int32_t turn;
    int32_t latKeep;
    int32_t mass;
    int32_t invMass;
    int32_t colW;
    int32_t colH;
    int32_t band;
    int32_t flat;
    int32_t rate;
    int32_t pool;
    int32_t exempt;
    int32_t flawlessNet;
    int32_t rankClean;
    int32_t rankAccepted;
    int32_t rankEnquiry;
};
struct ma_tracks {
    const char *key;
    const char *name;
    const char *date;
    const char *event;
    const char *surface;
    int32_t laps;
    int32_t w;
    int32_t h;
    int32_t pathLen;
    const uint8_t *map;
    int32_t map_len;
    const int32_t *path;
    int32_t path_len;
    const uint8_t *segHead;
    int32_t segHead_len;
    const int32_t *segLen;
    int32_t segLen_len;
    const int32_t *segRecip;
    int32_t segRecip_len;
    int32_t checkCount;
    const uint16_t *checkTiles;
    int32_t checkTiles_len;
    const uint8_t *checkIndex;
    int32_t checkIndex_len;
    const int32_t *checkProg;
    int32_t checkProg_len;
    const uint16_t *spawnTiles;
    int32_t spawnTiles_len;
    const int32_t *spawn;
    int32_t spawn_len;
    const struct ma_tracks_props *props;
    int32_t props_len;
};
struct ma_tracks_props {
    int32_t type;
    int32_t x;
    int32_t y;
    int32_t speed;
    int32_t prog;
    int32_t r;
};
struct ma_K_MANUAL_HEADS_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_MANUAL_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_PU_LETTER_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_PU_NAME_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_POINTS_t {
    const int32_t *items;
    int32_t items_len;
};
struct ma_K_RANKS_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_MODE_ROWS_t {
    const char * const *items;
    int32_t items_len;
};
struct ma_K_RIVAL_ORDER_t {
    const int32_t *items;
    int32_t items_len;
};
struct ma_root_2 {
    const int32_t * const *count;
    int32_t count_len;
    const int32_t * const *go;
    int32_t go_len;
    const int32_t * const *lap;
    int32_t lap_len;
    const int32_t * const *final;
    int32_t final_len;
    const int32_t * const *miles;
    int32_t miles_len;
    const int32_t * const *pickup;
    int32_t pickup_len;
    const int32_t * const *boost;
    int32_t boost_len;
    const int32_t * const *penalty;
    int32_t penalty_len;
    const int32_t * const *charge;
    int32_t charge_len;
    const int32_t * const *collide;
    int32_t collide_len;
    const int32_t * const *bump;
    int32_t bump_len;
    const int32_t * const *rate;
    int32_t rate_len;
    const int32_t * const *finish;
    int32_t finish_len;
    const int32_t * const *ready;
    int32_t ready_len;
    const int32_t * const *turbo;
    int32_t turbo_len;
    const int32_t * const *light;
    int32_t light_len;
    const int32_t * const *lost;
    int32_t lost_len;
    const int32_t * const *pass;
    int32_t pass_len;
    const int32_t * const *passed;
    int32_t passed_len;
    const int32_t * const *refund;
    int32_t refund_len;
    const int32_t * const *payable;
    int32_t payable_len;
    const int32_t * const *move;
    int32_t move_len;
    const int32_t * const *confirm;
    int32_t confirm_len;
};
struct ma_K_MUS_BASS_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct ma_K_MUS_LEAD_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct ma_K_MUS_STAB_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct ma_K_MUS_HAT_t {
    const int32_t * const *items;
    int32_t items_len;
};
struct ma_items {
    const char *name;
    const char *short_;
    int32_t look;
    int32_t cap;
    int32_t gain;
    int32_t avoid;
    int32_t mistake;
    int32_t bias;
    int32_t shunt;
    int32_t drift;
    const char *tag;
};
struct ma_K_AI_KIND_t {
    const struct ma_items *items;
    int32_t items_len;
};
struct ma_root_3 {
    int32_t w;
    int32_t h;
    const uint8_t *data;
    int32_t data_len;
};
struct ma_K_PU_COL_t {
    const int32_t *items;
    int32_t items_len;
};
struct ma_K_PU_SPR_t {
    const struct ma_spr *const *items;
    int32_t items_len;
};
struct ma_K_PROP_SPR_t {
    const struct ma_spr *items;
    int32_t items_len;
};
extern const struct ma_root MILEAGE_ASSETS;
extern const struct ma_K_MANUAL_HEADS_t ma_K_MANUAL_HEADS;
extern const struct ma_K_MANUAL_t ma_K_MANUAL;
extern const struct ma_K_PU_LETTER_t ma_K_PU_LETTER;
extern const struct ma_K_PU_NAME_t ma_K_PU_NAME;
extern const struct ma_K_POINTS_t ma_K_POINTS;
extern const struct ma_K_RANKS_t ma_K_RANKS;
extern const struct ma_K_MODE_ROWS_t ma_K_MODE_ROWS;
extern const struct ma_K_RIVAL_ORDER_t ma_K_RIVAL_ORDER;
extern const struct ma_root_2 ma_K_SFX;
extern const struct ma_K_MUS_BASS_t ma_K_MUS_BASS;
extern const struct ma_K_MUS_LEAD_t ma_K_MUS_LEAD;
extern const struct ma_K_MUS_STAB_t ma_K_MUS_STAB;
extern const struct ma_K_MUS_HAT_t ma_K_MUS_HAT;
extern const struct ma_K_AI_KIND_t ma_K_AI_KIND;
extern const struct ma_root_3 ma_K_ATLAS;
extern const struct ma_K_PU_COL_t ma_K_PU_COL;
extern const struct ma_K_PU_SPR_t ma_K_PU_SPR;
extern const struct ma_K_PROP_SPR_t ma_K_PROP_SPR;

#endif
