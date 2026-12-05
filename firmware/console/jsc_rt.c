/* The runtime of C written by tools/jsc. See jsc_rt.h. */
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include "jsc_rt.h"
#include "snd.h"

#define JSC_RING 64
#define JSC_STR 128

static char *jsc_slot(void)
{
    static char *ring;
    static int next;
    if (!ring) ring = (char *)jsc_alloc_zero(JSC_RING * JSC_STR);
    char *out = ring + next * JSC_STR;
    next = (next + 1) % JSC_RING;
    return out;
}

const char *jsc_fmt(const char *fmt, ...)
{
    char *out = jsc_slot();
    va_list ap;
    va_start(ap, fmt);
    vsnprintf(out, JSC_STR, fmt, ap);
    va_end(ap);
    return out;
}

/* JavaScript's index rules: negative from the end for slice, clamped for both */
static int32_t clampi(int32_t v, int32_t n) { return v < 0 ? 0 : (v > n ? n : v); }
static const char *span(const char *s, int32_t a, int32_t b)
{
    char *out = jsc_slot();
    int32_t n = b - a;
    if (n < 0) n = 0;
    if (n > JSC_STR - 1) n = JSC_STR - 1;
    memcpy(out, s + a, (size_t)n);
    out[n] = 0;
    return out;
}
const char *jsc_char_at(const char *s, int32_t i)
{
    int32_t n = jsc_strlen(s);
    if (!s || i < 0 || i >= n) return "";
    return span(s, i, i + 1);
}
const char *jsc_slice(const char *s, int32_t a, int32_t b)
{
    int32_t n = jsc_strlen(s);
    if (!s) return "";
    if (a < 0) a += n;
    if (b < 0) b += n;
    a = clampi(a, n); b = clampi(b, n);
    return span(s, a, b);
}
const char *jsc_substring(const char *s, int32_t a, int32_t b)
{
    int32_t n = jsc_strlen(s);
    if (!s) return "";
    a = clampi(a, n); b = clampi(b, n);
    if (a > b) { int32_t t = a; a = b; b = t; }
    return span(s, a, b);
}
const char *jsc_upper(const char *s)
{
    char *out = jsc_slot();
    int32_t i = 0;
    for (; s && s[i] && i < JSC_STR - 1; i++) out[i] = (s[i] >= 'a' && s[i] <= 'z') ? (char)(s[i] - 32) : s[i];
    out[i] = 0;
    return out;
}
const char *jsc_lower(const char *s)
{
    char *out = jsc_slot();
    int32_t i = 0;
    for (; s && s[i] && i < JSC_STR - 1; i++) out[i] = (s[i] >= 'A' && s[i] <= 'Z') ? (char)(s[i] + 32) : s[i];
    out[i] = 0;
    return out;
}
int32_t jsc_str_index(const char *s, const char *needle)
{
    if (!s || !needle) return -1;
    const char *p = strstr(s, needle);
    return p ? (int32_t)(p - s) : -1;
}

int jsc_btn(const char *name)
{
    static const char *const names[BTN_COUNT] = { "up", "down", "left", "right", "a", "b", "c", "start", "select", "d" };
    for (int i = 0; name && i < BTN_COUNT; i++) if (strcmp(names[i], name) == 0) return i;
    jsc_abort("input reads a button with no such name");
    return BTN_A;
}

int32_t jsc_dict_at(const char *const *keys, int32_t n, const char *key)
{
    if (!key) return -1;
    for (int32_t i = 0; i < n; i++) if (strcmp(keys[i], key) == 0) return i;
    return -1;
}

static int jsc_space(int c) { return c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '\f' || c == '\v'; }
int64_t jsc_num(const char *s)
{
    if (!s) return 0;
    while (jsc_space((unsigned char)*s)) s++;
    if (!*s) return 0;
    char *end;
    double v = strtod(s, &end);
    while (jsc_space((unsigned char)*end)) end++;
    if (*end || v != v || v > 9e18 || v < -9e18) return 0;
    return (int64_t)v;
}
int64_t jsc_parse_int(const char *s)
{
    if (!s) return 0;
    while (jsc_space((unsigned char)*s)) s++;
    int neg = 0;
    if (*s == '-' || *s == '+') { neg = *s == '-'; s++; }
    int64_t v = 0;
    int any = 0;
    while (*s >= '0' && *s <= '9' && v < 900000000000000000LL) { v = v * 10 + (*s - '0'); s++; any = 1; }
    if (!any) return 0;
    return neg ? -v : v;
}

static uint8_t SAVE_OUT[256];
uint8_t *jsc_save_read(con_t *c)
{
    memcpy(SAVE_OUT, c->save, sizeof SAVE_OUT);
    return SAVE_OUT;
}
void jsc_save_write(con_t *c, const uint8_t *bytes)
{
    if (!bytes) return;
    if (bytes != c->save) memcpy(c->save, bytes, sizeof c->save);
    con_save_commit(c);
}

void jsc_seq(const int32_t *const *rows, int32_t n)
{
    snd_row_t r[SND_SCHED_MAX];
    if (n > SND_SCHED_MAX) n = SND_SCHED_MAX;
    for (int32_t i = 0; i < n; i++) {
        const int32_t *x = rows[i];
        r[i].dt = (int16_t)x[0]; r[i].ch = (int16_t)x[1]; r[i].freq = (int16_t)x[2];
        r[i].len = (int16_t)x[3]; r[i].vol = (int16_t)x[4]; r[i].env = (int16_t)x[5];
    }
    snd_seq(r, n);
}

void *jsc_alloc_zero(size_t bytes)
{
    void *p = con_alloc_big(bytes ? bytes : 1);
    memset(p, 0, bytes);
    return p;
}

void jsc_abort(const char *msg)
{
    fprintf(stderr, "cartridge stopped: %s\n", msg);
    abort();
}

void jsc_full_guard(const char *what, int line)
{
    fprintf(stderr, "cartridge stopped: game.js line %d pushes past the room of %s\n", line, what);
    abort();
}

#ifdef JSC_CHECK
void jsc_overflow(int64_t v, int line)
{
    fprintf(stderr, "jsc check: game.js line %d stores %lld, which JavaScript keeps as a double and int32 cannot hold\n", line, (long long)v);
    abort();
}
void jsc_full(const char *what, int line)
{
    fprintf(stderr, "jsc check: game.js line %d pushes past the capacity of %s\n", line, what);
    abort();
}
#endif

/* ===== ON THE SD CARD ===== */
const char *jsc_card_root = "/sd/hocus";
uint32_t jsc_card_budget = 4u << 20;

/* the arena: first fit over a list of blocks kept in address order, a free one merged
   with its free neighbours; every value loaded is one block */
typedef struct jsc_blk { uint32_t at, size; int32_t used; } jsc_blk_t;
#define JSC_BLKS 64
static uint8_t *ARENA;
static jsc_blk_t BLK[JSC_BLKS];
static int NBLK;
static uint32_t C_LOADS, C_BYTES, C_DROPS, C_HIGH;

void jsc_card_stats(uint32_t *loads, uint32_t *bytes, uint32_t *drops, uint32_t *high)
{
    *loads = C_LOADS; *bytes = C_BYTES; *drops = C_DROPS; *high = C_HIGH;
}

static int arena_take(uint32_t size)
{
    size = (size + 15u) & ~15u;
    for (int i = 0; i < NBLK; i++) {
        if (BLK[i].used || BLK[i].size < size) continue;
        if (BLK[i].size > size) {
            if (NBLK >= JSC_BLKS) return -1;
            memmove(&BLK[i + 2], &BLK[i + 1], sizeof BLK[0] * (size_t)(NBLK - i - 1));
            BLK[i + 1].at = BLK[i].at + size; BLK[i + 1].size = BLK[i].size - size; BLK[i + 1].used = 0;
            BLK[i].size = size;
            NBLK++;
        }
        BLK[i].used = 1;
        if (BLK[i].at + size > C_HIGH) C_HIGH = BLK[i].at + size;
        return i;
    }
    return -1;
}

static void arena_give(uint32_t at)
{
    int i = 0;
    while (i < NBLK && BLK[i].at != at) i++;
    if (i == NBLK) return;
    BLK[i].used = 0;
    if (i + 1 < NBLK && !BLK[i + 1].used) {
        BLK[i].size += BLK[i + 1].size;
        memmove(&BLK[i + 1], &BLK[i + 2], sizeof BLK[0] * (size_t)(NBLK - i - 2));
        NBLK--;
    }
    if (i > 0 && !BLK[i - 1].used) {
        BLK[i - 1].size += BLK[i].size;
        memmove(&BLK[i], &BLK[i + 1], sizeof BLK[0] * (size_t)(NBLK - i - 1));
        NBLK--;
    }
}

static uint32_t rd32(const uint8_t *p) { return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24); }

/* drop the value read longest ago that was not read this tick or the last; 0 when none can go */
static int card_drop(jsc_bankset_t *s, uint32_t tick)
{
    int best = -1;
    for (int i = 0; i < s->n; i++) {
        if (!s->ptrs[i] || tick - s->used[i] < 2u) continue;
        if (best < 0 || (int32_t)(s->used[i] - s->used[best]) < 0) best = i;
    }
    if (best < 0) return 0;
    /* the root sits at the start of the image's block, after nothing: see the load below */
    arena_give((uint32_t)((const uint8_t *)s->ptrs[best] - ARENA) & ~15u);
    s->ptrs[best] = NULL;
    C_DROPS++;
    return 1;
}

const void *jsc_bank_get(jsc_bankset_t *s, const char *key, uint32_t tick)
{
    if (!key) return NULL;
    int k = -1;
    for (int i = 0; i < s->n; i++) if (strcmp(s->keys[i], key) == 0) { k = i; break; }
    if (k < 0) return NULL;          /* a key the dictionary lacks: undefined in JavaScript */
    s->used[k] = tick;
    if (s->ptrs[k]) return s->ptrs[k];

    static char path[160];
    snprintf(path, sizeof path, "%s/%s/%s.b%d", jsc_card_root, s->folder, s->files[k], (int)(sizeof(void *) * 8));
    FILE *f = fopen(path, "rb");
    if (!f) { static char msg[200]; snprintf(msg, sizeof msg, "%s is not on the card", path); jsc_abort(msg); }
    uint8_t head[28];
    if (fread(head, 1, 28, f) != 28 || memcmp(head, "JSCB", 4) != 0 || rd32(head + 4) != 1u || rd32(head + 8) != (uint32_t)sizeof(void *)) {
        fclose(f); jsc_abort("a value on the card is not an image of this build's kind; run npm run jsc again");
    }
    if (rd32(head + 12) != s->hash) { fclose(f); jsc_abort("a value on the card was written for another layout; run npm run jsc again"); }
    const uint32_t root = rd32(head + 16), size = rd32(head + 20), nptr = rd32(head + 24);
    if (!ARENA) {
        ARENA = (uint8_t *)con_alloc_big(jsc_card_budget);
        BLK[0].at = 0; BLK[0].size = jsc_card_budget; BLK[0].used = 0; NBLK = 1;
    }
    int b;
    while ((b = arena_take(size)) < 0)
        if (!card_drop(s, tick)) { fclose(f); jsc_abort("the card's values in use do not fit in jsc_card_budget"); }
    uint8_t *img = ARENA + BLK[b].at;
    if (fread(img, 1, size, f) != size) { fclose(f); jsc_abort("a value on the card is cut short"); }
    /* each pointer was written as an offset into the image: add where the image now is */
    for (uint32_t i = 0; i < nptr; i++) {
        uint8_t r[4];
        if (fread(r, 1, 4, f) != 4) { fclose(f); jsc_abort("a value on the card is cut short"); }
        uint8_t *slot = img + rd32(r);
        uintptr_t off;
        memcpy(&off, slot, sizeof off);
        off += (uintptr_t)img;
        memcpy(slot, &off, sizeof off);
    }
    fclose(f);
    s->bytes[k] = size;
    C_LOADS++; C_BYTES += size;
    /* card_drop finds the block by the root's address rounded down to 16: the root is at 0 in
       every image (card.js allocates it first), so it is the block's start */
    if (root != 0u) jsc_abort("a value on the card does not start with its root");
    s->ptrs[k] = img;
    return img;
}

