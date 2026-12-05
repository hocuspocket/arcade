/* Red Tape, replayed on the host tick by tick, so the C cartridge can be
   held to the JavaScript one run headless by tools/sim-red-tape.js.

   The shell's steps written out: a fresh console, a blank save, the default
   palette, init; then for every tick the dev keys due (the JS's game.key,
   which the page calls between ticks), the tape's input through
   con_input_feed, update, c->tick++ and snd_tick(), draw. The tape is one
   integer a line on stdin, held in bits 0 to 8 and take in bits 16 to 24,
   read a tick at a time, so a driver can choose each tick's input after
   seeing the last (the runner's bot does).

     tor-replay [--query Q] [--keys K] [--ticks N] [--bin] [--frame T PATH] [--time]

   --query is the page's ?dev query ("dev&level=2&seed=7"); --keys the dev
   keys as the runner takes them ("g@25,4@600"). Text out: "t pix state" a
   tick, pix FNV-1a over the frame's RGB through the palette, state FNV-1a
   over the cartridge's digest and the generator. --bin writes instead, a
   tick at a time and flushed: int32 t, uint32 state, int32 n, int32 tor_overflow, n int32 slots
   of tor_digest_wide, 768 bytes of palette (r, g, b), 76,800 bytes of frame.
   --frame writes tick T as a PPM. --time prints the mean and worst update
   and draw on this machine: indicative only, a laptop is not the board. */
#define _POSIX_C_SOURCE 200112L   /* 200112L, not 199309L: macOS hides snprintf below it */
#include <time.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "red_tape.h"

static uint8_t FB[CON_PIXELS];
static size_t bigBytes;

void *con_alloc_big(size_t bytes)
{
    /* Not zeroed, as PSRAM is not: the cartridge has to clear what it reads. */
    void *p = malloc(bytes);
    if (!p) { fprintf(stderr, "tor-replay: out of memory for %zu bytes\n", bytes); exit(2); }
    memset(p, 0xA5, bytes);
    bigBytes += bytes;
    return p;
}

static uint32_t fnv_word(uint32_t h, uint32_t v)
{
    for (int k = 0; k < 4; k++) { h ^= (v >> (8 * k)) & 255u; h *= 0x01000193u; }
    return h;
}
static int64_t now_ns(void)
{
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (int64_t)ts.tv_sec * 1000000000 + ts.tv_nsec;
}
static void write_ppm(const char *path, const con_t *c)
{
    FILE *f = fopen(path, "wb");
    if (!f) { perror(path); exit(2); }
    fprintf(f, "P6\n%d %d\n255\n", CON_W, CON_H);
    for (int i = 0; i < CON_PIXELS; i++) fwrite(c->base + c->fb[i] * 3, 1, 3, f);
    fclose(f);
}

/* "g@25,4@600": the keys due at tick t */
static void keysAt(con_t *c, const char *keys, int t)
{
    for (const char *p = keys; p && *p;) {
        const int k = (unsigned char)p[0];
        if (p[1] == '@' && atoi(p + 2) == t) tor_dev_key(c, k);
        p = strchr(p, ',');
        if (p) p++;
    }
}

int main(int argc, char **argv)
{
    const char *query = "dev", *keys = "";
    int ticks = 1 << 30, bin = 0, frame_t = -1, timing = 0;
    const char *frame_path = NULL;
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--query") && i + 1 < argc) query = argv[++i];
        else if (!strcmp(argv[i], "--keys") && i + 1 < argc) keys = argv[++i];
        else if (!strcmp(argv[i], "--ticks") && i + 1 < argc) ticks = atoi(argv[++i]);
        else if (!strcmp(argv[i], "--bin")) bin = 1;
        else if (!strcmp(argv[i], "--time")) timing = 1;
        else if (!strcmp(argv[i], "--frame") && i + 2 < argc) { frame_t = atoi(argv[++i]); frame_path = argv[++i]; }
        else { fprintf(stderr, "usage: tor-replay [--query Q] [--keys K] [--ticks N] [--bin] [--frame T PATH] [--time] < tape\n"); return 2; }
    }
    static con_t con;
    con_init(&con, FB);
    memset(con.save, 0, sizeof con.save);
    con.save_dirty = 0;
    con.tick = 0;
    con_pal_defaults(&con);
    snd_reset();
    con_dev_set(query && *query ? query : NULL);
    /* Where the runner starts Math.random; under dev the cartridge seeds for itself. */
    con_seed(&con, 20260131u);
    const cart_t *cart = &RED_TAPE_CART;
    cart->init(&con);

    static int32_t wide[16384];
    int32_t dig[256];
    int64_t up_sum = 0, up_max = 0, dr_sum = 0, dr_max = 0;
    int up_at = 0, dr_at = 0, t = 0;
    long v;
    while (t < ticks && scanf("%ld", &v) == 1) {
        keysAt(&con, keys, t);
        con_input_feed(&con, (uint16_t)(v & 1023), (uint16_t)((v >> 16) & 1023));
        int64_t t0 = now_ns();
        cart->update(&con);
        const int64_t du = now_ns() - t0;
        con.tick++;
        snd_tick();
        t0 = now_ns();
        cart->draw(&con);
        const int64_t dd = now_ns() - t0;
        up_sum += du; dr_sum += dd;
        if (du > up_max) { up_max = du; up_at = t; }
        if (dd > dr_max) { dr_max = dd; dr_at = t; }
        uint32_t pix = 0x811C9DC5u;
        for (int i = 0; i < CON_PIXELS; i++) { const uint8_t *rgb = con.base + FB[i] * 3; for (int k = 0; k < 3; k++) { pix ^= rgb[k]; pix *= 0x01000193u; } }
        const int k = cart->digest(&con, dig);
        uint32_t st = 0x811C9DC5u;
        for (int i = 0; i < k; i++) st = fnv_word(st, (uint32_t)dig[i]);
        st = fnv_word(st, con.rng);
        if (bin) {
            const int n = tor_digest_wide(&con, wide, (int)(sizeof wide / sizeof wide[0]));
            const int32_t head[4] = { t, (int32_t)st, n, tor_overflow };
            fwrite(head, 4, 4, stdout);
            fwrite(wide, 4, (size_t)n, stdout);
            fwrite(con.base, 1, 768, stdout);
            fwrite(FB, 1, CON_PIXELS, stdout);
            fflush(stdout);
        } else printf("%d %u %u\n", t, (unsigned)pix, (unsigned)st);
        if (t == frame_t && frame_path) write_ppm(frame_path, &con);
        t++;
    }
    if (!bin) printf("end ticks %d overflow %d big %zu\n", t, tor_overflow, bigBytes);
    if (timing && t > 0)
        fprintf(stderr, "time update mean %.1f us worst %.1f us at tick %d, draw mean %.1f us worst %.1f us at tick %d\n",
                up_sum / 1000.0 / t, up_max / 1000.0, up_at, dr_sum / 1000.0 / t, dr_max / 1000.0, dr_at);
    return 0;
}
