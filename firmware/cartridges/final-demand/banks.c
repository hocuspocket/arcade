/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from FINAL_DEMAND_BANKS. */
#include "assets.h"
#include <stddef.h>
#include "jsc_rt.h"

static const char *const FINAL_DEMAND_BANKS_keys[33] = { "algorithm", "audit", "bailiff", "bonus", "excel", "hodl", "nondom", "redacted", "scene:ending-audit-0", "scene:ending-audit-1", "scene:ending-bailiff-0", "scene:ending-bailiff-1", "scene:ending-excel-0", "scene:ending-excel-1", "scene:ending-hodl-0", "scene:ending-hodl-1", "scene:ending-nondom-0", "scene:ending-nondom-1", "scene:ending-shell-0", "scene:ending-shell-1", "scene:prologue-ledger", "scene:prologue-summons", "shell", "stage:abyss", "stage:archive", "stage:castle", "stage:core", "stage:pit", "stage:temple", "stage:vat", "stage:vault", "stage:wastes", "vat" };
static const char *const FINAL_DEMAND_BANKS_files[33] = { "algorithm", "audit", "bailiff", "bonus", "excel", "hodl", "nondom", "redacted", "scene-ending-audit-0", "scene-ending-audit-1", "scene-ending-bailiff-0", "scene-ending-bailiff-1", "scene-ending-excel-0", "scene-ending-excel-1", "scene-ending-hodl-0", "scene-ending-hodl-1", "scene-ending-nondom-0", "scene-ending-nondom-1", "scene-ending-shell-0", "scene-ending-shell-1", "scene-prologue-ledger", "scene-prologue-summons", "shell", "stage-abyss", "stage-archive", "stage-castle", "stage-core", "stage-pit", "stage-temple", "stage-vat", "stage-vault", "stage-wastes", "vat" };
static const void *FINAL_DEMAND_BANKS_ptrs[33];
static uint32_t FINAL_DEMAND_BANKS_used[33];
static uint32_t FINAL_DEMAND_BANKS_bytes[33];
#define JSC_LAYOUT(n, ok) typedef char jsc_layout_##n[(ok) ? 1 : -1]
#if UINTPTR_MAX == 0xffffffffu
JSC_LAYOUT(tk_items_size, sizeof(struct tk_items) == 72);
JSC_LAYOUT(tk_items_id, offsetof(struct tk_items, id) == 0);
JSC_LAYOUT(tk_items_from, offsetof(struct tk_items, from) == 4);
JSC_LAYOUT(tk_items_pal, offsetof(struct tk_items, pal) == 8);
JSC_LAYOUT(tk_items_pal_len, offsetof(struct tk_items, pal_len) == 12);
JSC_LAYOUT(tk_items_alt, offsetof(struct tk_items, alt) == 16);
JSC_LAYOUT(tk_items_alt_len, offsetof(struct tk_items, alt_len) == 20);
JSC_LAYOUT(tk_items_frames, offsetof(struct tk_items, frames) == 24);
JSC_LAYOUT(tk_spr_size, sizeof(struct tk_spr) == 36);
JSC_LAYOUT(tk_spr_w, offsetof(struct tk_spr, w) == 0);
JSC_LAYOUT(tk_spr_h, offsetof(struct tk_spr, h) == 2);
JSC_LAYOUT(tk_spr_ax, offsetof(struct tk_spr, ax) == 4);
JSC_LAYOUT(tk_spr_ay, offsetof(struct tk_spr, ay) == 6);
JSC_LAYOUT(tk_spr_data, offsetof(struct tk_spr, data) == 8);
JSC_LAYOUT(tk_spr_data_len, offsetof(struct tk_spr, data_len) == 12);
JSC_LAYOUT(tk_spr_x, offsetof(struct tk_spr, x) == 16);
JSC_LAYOUT(tk_spr_y, offsetof(struct tk_spr, y) == 20);
JSC_LAYOUT(tk_spr_n, offsetof(struct tk_spr, n) == 24);
JSC_LAYOUT(tk_spr_band, offsetof(struct tk_spr, band) == 28);
JSC_LAYOUT(tk_spr_band_len, offsetof(struct tk_spr, band_len) == 32);
JSC_LAYOUT(tk_items_frames_len, offsetof(struct tk_items, frames_len) == 28);
JSC_LAYOUT(tk_items_hurt, offsetof(struct tk_items, hurt) == 32);
JSC_LAYOUT(tk_items_hurt_len, offsetof(struct tk_items, hurt_len) == 36);
JSC_LAYOUT(tk_items_hit, offsetof(struct tk_items, hit) == 40);
JSC_LAYOUT(tk_items_hit_len, offsetof(struct tk_items, hit_len) == 44);
JSC_LAYOUT(tk_items_finale, offsetof(struct tk_items, finale) == 48);
JSC_LAYOUT(tk_items_shots, offsetof(struct tk_items, shots) == 52);
JSC_LAYOUT(tk_items_shots_size, sizeof(struct tk_items_shots) == 16);
JSC_LAYOUT(tk_items_shots_flight, offsetof(struct tk_items_shots, flight) == 0);
JSC_LAYOUT(tk_items_shots_flight_len, offsetof(struct tk_items_shots, flight_len) == 4);
JSC_LAYOUT(tk_items_shots_burst, offsetof(struct tk_items_shots, burst) == 8);
JSC_LAYOUT(tk_items_shots_burst_len, offsetof(struct tk_items_shots, burst_len) == 12);
JSC_LAYOUT(tk_items_shots_len, offsetof(struct tk_items, shots_len) == 56);
JSC_LAYOUT(tk_items_surface, offsetof(struct tk_items, surface) == 60);
JSC_LAYOUT(tk_items_surface_size, sizeof(struct tk_items_surface) == 16);
JSC_LAYOUT(tk_items_surface_w, offsetof(struct tk_items_surface, w) == 0);
JSC_LAYOUT(tk_items_surface_h, offsetof(struct tk_items_surface, h) == 4);
JSC_LAYOUT(tk_items_surface_data, offsetof(struct tk_items_surface, data) == 8);
JSC_LAYOUT(tk_items_surface_data_len, offsetof(struct tk_items_surface, data_len) == 12);
JSC_LAYOUT(tk_items_ceiling, offsetof(struct tk_items, ceiling) == 64);
JSC_LAYOUT(tk_items_arena, offsetof(struct tk_items, arena) == 68);
JSC_LAYOUT(tk_items_arena_size, sizeof(struct tk_items_arena) == 72);
JSC_LAYOUT(tk_items_arena_back, offsetof(struct tk_items_arena, back) == 0);
JSC_LAYOUT(tk_items_arena_front, offsetof(struct tk_items_arena, front) == 36);
#define FINAL_DEMAND_BANKS_HASH 1609965656u
#else
JSC_LAYOUT(tk_items_size, sizeof(struct tk_items) == 144);
JSC_LAYOUT(tk_items_id, offsetof(struct tk_items, id) == 0);
JSC_LAYOUT(tk_items_from, offsetof(struct tk_items, from) == 8);
JSC_LAYOUT(tk_items_pal, offsetof(struct tk_items, pal) == 16);
JSC_LAYOUT(tk_items_pal_len, offsetof(struct tk_items, pal_len) == 24);
JSC_LAYOUT(tk_items_alt, offsetof(struct tk_items, alt) == 32);
JSC_LAYOUT(tk_items_alt_len, offsetof(struct tk_items, alt_len) == 40);
JSC_LAYOUT(tk_items_frames, offsetof(struct tk_items, frames) == 48);
JSC_LAYOUT(tk_spr_size, sizeof(struct tk_spr) == 48);
JSC_LAYOUT(tk_spr_w, offsetof(struct tk_spr, w) == 0);
JSC_LAYOUT(tk_spr_h, offsetof(struct tk_spr, h) == 2);
JSC_LAYOUT(tk_spr_ax, offsetof(struct tk_spr, ax) == 4);
JSC_LAYOUT(tk_spr_ay, offsetof(struct tk_spr, ay) == 6);
JSC_LAYOUT(tk_spr_data, offsetof(struct tk_spr, data) == 8);
JSC_LAYOUT(tk_spr_data_len, offsetof(struct tk_spr, data_len) == 16);
JSC_LAYOUT(tk_spr_x, offsetof(struct tk_spr, x) == 20);
JSC_LAYOUT(tk_spr_y, offsetof(struct tk_spr, y) == 24);
JSC_LAYOUT(tk_spr_n, offsetof(struct tk_spr, n) == 28);
JSC_LAYOUT(tk_spr_band, offsetof(struct tk_spr, band) == 32);
JSC_LAYOUT(tk_spr_band_len, offsetof(struct tk_spr, band_len) == 40);
JSC_LAYOUT(tk_items_frames_len, offsetof(struct tk_items, frames_len) == 56);
JSC_LAYOUT(tk_items_hurt, offsetof(struct tk_items, hurt) == 64);
JSC_LAYOUT(tk_items_hurt_len, offsetof(struct tk_items, hurt_len) == 72);
JSC_LAYOUT(tk_items_hit, offsetof(struct tk_items, hit) == 80);
JSC_LAYOUT(tk_items_hit_len, offsetof(struct tk_items, hit_len) == 88);
JSC_LAYOUT(tk_items_finale, offsetof(struct tk_items, finale) == 96);
JSC_LAYOUT(tk_items_shots, offsetof(struct tk_items, shots) == 104);
JSC_LAYOUT(tk_items_shots_size, sizeof(struct tk_items_shots) == 32);
JSC_LAYOUT(tk_items_shots_flight, offsetof(struct tk_items_shots, flight) == 0);
JSC_LAYOUT(tk_items_shots_flight_len, offsetof(struct tk_items_shots, flight_len) == 8);
JSC_LAYOUT(tk_items_shots_burst, offsetof(struct tk_items_shots, burst) == 16);
JSC_LAYOUT(tk_items_shots_burst_len, offsetof(struct tk_items_shots, burst_len) == 24);
JSC_LAYOUT(tk_items_shots_len, offsetof(struct tk_items, shots_len) == 112);
JSC_LAYOUT(tk_items_surface, offsetof(struct tk_items, surface) == 120);
JSC_LAYOUT(tk_items_surface_size, sizeof(struct tk_items_surface) == 24);
JSC_LAYOUT(tk_items_surface_w, offsetof(struct tk_items_surface, w) == 0);
JSC_LAYOUT(tk_items_surface_h, offsetof(struct tk_items_surface, h) == 4);
JSC_LAYOUT(tk_items_surface_data, offsetof(struct tk_items_surface, data) == 8);
JSC_LAYOUT(tk_items_surface_data_len, offsetof(struct tk_items_surface, data_len) == 16);
JSC_LAYOUT(tk_items_ceiling, offsetof(struct tk_items, ceiling) == 128);
JSC_LAYOUT(tk_items_arena, offsetof(struct tk_items, arena) == 136);
JSC_LAYOUT(tk_items_arena_size, sizeof(struct tk_items_arena) == 96);
JSC_LAYOUT(tk_items_arena_back, offsetof(struct tk_items_arena, back) == 0);
JSC_LAYOUT(tk_items_arena_front, offsetof(struct tk_items_arena, front) == 48);
#define FINAL_DEMAND_BANKS_HASH 815829040u
#endif

jsc_bankset_t FINAL_DEMAND_BANKS_CARD = { "final-demand/banks", FINAL_DEMAND_BANKS_HASH, 33, FINAL_DEMAND_BANKS_keys, FINAL_DEMAND_BANKS_files, FINAL_DEMAND_BANKS_ptrs, FINAL_DEMAND_BANKS_used, FINAL_DEMAND_BANKS_bytes };
