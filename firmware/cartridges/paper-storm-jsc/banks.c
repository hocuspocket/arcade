/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from PAPER_STORM_BANKS. */
#include "assets.h"
#include <stddef.h>
#include "jsc_rt.h"

static const char *const PAPER_STORM_BANKS_keys[4] = { "0", "1", "2", "3" };
static const char *const PAPER_STORM_BANKS_files[4] = { "0", "1", "2", "3" };
static const void *PAPER_STORM_BANKS_ptrs[4];
static uint32_t PAPER_STORM_BANKS_used[4];
static uint32_t PAPER_STORM_BANKS_bytes[4];
#define JSC_LAYOUT(n, ok) typedef char jsc_layout_##n[(ok) ? 1 : -1]
#if UINTPTR_MAX == 0xffffffffu
JSC_LAYOUT(ps_items_size, sizeof(struct ps_items) == 24);
JSC_LAYOUT(ps_items_n, offsetof(struct ps_items, n) == 0);
JSC_LAYOUT(ps_items_top, offsetof(struct ps_items, top) == 4);
JSC_LAYOUT(ps_items_offs, offsetof(struct ps_items, offs) == 8);
JSC_LAYOUT(ps_items_offs_len, offsetof(struct ps_items, offs_len) == 12);
JSC_LAYOUT(ps_items_data, offsetof(struct ps_items, data) == 16);
JSC_LAYOUT(ps_items_data_len, offsetof(struct ps_items, data_len) == 20);
#define PAPER_STORM_BANKS_HASH 1401222644u
#else
JSC_LAYOUT(ps_items_size, sizeof(struct ps_items) == 40);
JSC_LAYOUT(ps_items_n, offsetof(struct ps_items, n) == 0);
JSC_LAYOUT(ps_items_top, offsetof(struct ps_items, top) == 4);
JSC_LAYOUT(ps_items_offs, offsetof(struct ps_items, offs) == 8);
JSC_LAYOUT(ps_items_offs_len, offsetof(struct ps_items, offs_len) == 16);
JSC_LAYOUT(ps_items_data, offsetof(struct ps_items, data) == 24);
JSC_LAYOUT(ps_items_data_len, offsetof(struct ps_items, data_len) == 32);
#define PAPER_STORM_BANKS_HASH 3844300446u
#endif

jsc_bankset_t PAPER_STORM_BANKS_CARD = { "paper-storm/banks", PAPER_STORM_BANKS_HASH, 4, PAPER_STORM_BANKS_keys, PAPER_STORM_BANKS_files, PAPER_STORM_BANKS_ptrs, PAPER_STORM_BANKS_used, PAPER_STORM_BANKS_bytes };
