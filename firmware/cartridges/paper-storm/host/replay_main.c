/* Paper Storm, replayed on the host the way the emulator replays it, so the C
   cartridge can be held to the browser's golden tick by tick.

   The browser's run (tools/replay-paper-storm.js through the shim's HOCUS.run)
   opens the page with ?dev&start=stage&stage=1&replay=1, launches the
   cartridge from a blank save, then for every tick feeds the tape, updates,
   draws and hashes: FNV-1a over the 76,800 byte framebuffer, and FNV-1a over
   the digest slots (four bytes each, low first) followed by the generator's
   state. This does the same with console.c, snd.c and the cartridge, the
   shell's steps written out: c->tick++ and snd_tick() after each update.

     evaders-replay [--query Q] [--ticks N] [--digest] [--frame T PATH] [--time] < tape

   The tape is whitespace separated integers, one a tick: held in bits 0 to 8,
   take in bits 16 to 24, as the shim's feed reads them; past its end the pad
   is idle. One line a tick: "t pix state", and with --digest the slots after
   them. --frame writes tick T's frame as a PPM, through the cartridge's palette.
   --time prints the mean and worst update and draw on this machine, with the
   ticks the worst ones fell on: indicative only, a laptop is not the board. */
#define _POSIX_C_SOURCE 200112L   /* 200112L, not 199309L: macOS hides snprintf below it */
#include <time.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "paper_storm.h"

static uint8_t FB[CON_PIXELS];

void *con_alloc_big(size_t bytes)
{
    /* Not zeroed, as PSRAM is not: the cartridge has to clear what it reads. */
    void *p = malloc(bytes);
    if (!p) { fprintf(stderr, "evaders-replay: out of memory for %zu bytes\n", bytes); exit(2); }
    memset(p, 0xA5, bytes);
    return p;
}

static uint32_t fnv_bytes(uint32_t h, const uint8_t *p, size_t n)
{
    for (size_t i = 0; i < n; i++) { h ^= p[i]; h *= 0x01000193u; }
    return h;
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

int main(int argc, char **argv)
{
    const char *query = "dev&start=stage&stage=1&replay=1";
    int ticks = 3600, dump = 0, frame_t = -1, timing = 0;
    const char *frame_path = NULL;
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--query") && i + 1 < argc) query = argv[++i];
        else if (!strcmp(argv[i], "--ticks") && i + 1 < argc) ticks = atoi(argv[++i]);
        else if (!strcmp(argv[i], "--digest")) dump = 1;
        else if (!strcmp(argv[i], "--time")) timing = 1;
        else if (!strcmp(argv[i], "--frame") && i + 2 < argc) { frame_t = atoi(argv[++i]); frame_path = argv[++i]; }
        else { fprintf(stderr, "usage: evaders-replay [--query Q] [--ticks N] [--digest] [--frame T PATH] [--time] < tape\n"); return 2; }
    }
    int cap = 4096, n = 0;
    long *tape = malloc(sizeof(long) * (size_t)cap);
    long v;
    while (tape && scanf("%ld", &v) == 1) {
        if (n == cap) { cap *= 2; tape = realloc(tape, sizeof(long) * (size_t)cap); if (!tape) break; }
        tape[n++] = v;
    }
    if (!tape) { fprintf(stderr, "evaders-replay: out of memory for the tape\n"); return 2; }

    /* the shell's launch: a fresh console, a blank save (a replay stores
       nothing), the default palette, the tick at 0, the schedule empty */
    static con_t con;
    con_init(&con, FB);
    memset(con.save, 0, sizeof con.save);
    con.save_dirty = 0;
    con.tick = 0;
    con_pal_defaults(&con);
    snd_reset();
    con_dev_set(query && *query ? query : NULL);
    const cart_t *cart = &PAPER_STORM_CART;
    cart->init(&con);

    int32_t dig[256];
    int64_t up_sum = 0, up_max = 0, dr_sum = 0, dr_max = 0;
    int up_at = 0, dr_at = 0;
    uint32_t pixRoll = 0x811C9DC5u, stateRoll = 0x811C9DC5u;
    for (int t = 0; t < ticks; t++) {
        const uint32_t tv = t < n ? (uint32_t)tape[t] : 0u;
        con_input_feed(&con, (uint16_t)(tv & 1023u), (uint16_t)((tv >> 16) & 1023u));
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
        const uint32_t pix = fnv_bytes(0x811C9DC5u, FB, CON_PIXELS);
        const int k = cart->digest ? cart->digest(&con, dig) : 0;
        uint32_t st = 0x811C9DC5u;
        for (int i = 0; i < k; i++) st = fnv_word(st, (uint32_t)dig[i]);
        st = fnv_word(st, con.rng);
        pixRoll = fnv_word(pixRoll, pix);
        stateRoll = fnv_word(stateRoll, st);
        printf("%d %u %u", t, (unsigned)pix, (unsigned)st);
        if (dump) { for (int i = 0; i < k; i++) printf(" %d", (int)dig[i]); printf(" rng=%u", (unsigned)con.rng); }
        printf("\n");
        if (t == frame_t && frame_path) write_ppm(frame_path, &con);
    }
    printf("rolls %u %u\n", (unsigned)pixRoll, (unsigned)stateRoll);
    if (timing && ticks > 0)
        printf("time update mean %.1f us worst %.1f us at tick %d, draw mean %.1f us worst %.1f us at tick %d\n",
               up_sum / 1000.0 / ticks, up_max / 1000.0, up_at, dr_sum / 1000.0 / ticks, dr_max / 1000.0, dr_at);
    free(tape);
    return 0;
}
