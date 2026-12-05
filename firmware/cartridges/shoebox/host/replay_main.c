/* Shoebox, replayed on the host the way tools/sim-shoebox.js runs the
   JavaScript, so the C cartridge can be held to it tick by tick.

   The JS run boots game.js with Math.random as the console's generator seeded
   by the tape's seed, then for every tick feeds the tape, updates, draws and
   hashes: FNV-1a over the screen's RGB bytes, and FNV-1a over the digest
   slots (four bytes each, low first) followed by the generator's state. This
   does the same with console.c and the cartridge, the shell's steps written
   out (c->tick++ and snd_tick() after each update), the frame taken through
   the cartridge's palette to RGB. The query is the ?dev the replay would
   have had, e.g. "seed=7", which init reads.

     shoebox-replay [--query Q] [--ticks N] [--digest] [--snd] [--frame T PATH]...
                   [--time] < tape
     shoebox-replay --cover N

   The tape is whitespace separated integers, one a tick: held in bits 0 to 8,
   take in bits 16 to 24, as the shim's feed reads them; past its end the pad
   is idle. One line a tick: "t pix state", with --digest the slots after
   them. --snd adds a line per sound call ("s t what args", from snd_log.c,
   which stands in for snd.c here). --frame writes tick T's frame as a PPM and
   may be given up to 64 times. --time prints the mean and worst update and
   draw on this machine, indicative only. --best N starts with a save blob
   holding a best of N, and with --snd every save the cartridge commits is
   printed ("s t save best"). --cover N draws the menu card for shell ticks 0
   to N - 1 and prints "c t hash" over its 46 by 40 pixels. */
#define _POSIX_C_SOURCE 200112L   /* 200112L, not 199309L: macOS hides snprintf below it */
#include <time.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "console.h"
#include "snd.h"
#include "cart.h"
#include "shoebox.h"

extern int snd_log_on, snd_log_tick;
static uint8_t FB[CON_PIXELS];

void *con_alloc_big(size_t bytes)
{
    /* Not zeroed, as PSRAM is not: the cartridge has to paint what it reads. */
    void *p = malloc(bytes);
    if (!p) { fprintf(stderr, "shoebox-replay: out of memory for %zu bytes\n", bytes); exit(2); }
    memset(p, 0xA5, bytes);
    return p;
}

static uint32_t fnv_word(uint32_t h, uint32_t v)
{
    for (int k = 0; k < 4; k++) { h ^= (v >> (8 * k)) & 255u; h *= 0x01000193u; }
    return h;
}
static uint32_t fnv_rgb(const con_t *c, int x0, int y0, int w, int h)
{
    uint32_t s = 0x811C9DC5u;
    for (int y = y0; y < y0 + h; y++) for (int x = x0; x < x0 + w; x++) {
        const uint8_t *p = c->base + c->fb[y * CON_W + x] * 3;
        s ^= p[0]; s *= 0x01000193u; s ^= p[1]; s *= 0x01000193u; s ^= p[2]; s *= 0x01000193u;
    }
    return s;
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

/* the shell's launch: a fresh console, a blank save, the default palette, tick 0 */
static void launch(con_t *c, const char *query)
{
    con_init(c, FB);
    memset(c->save, 0, sizeof c->save);
    c->save_dirty = 0;
    c->tick = 0;
    con_pal_defaults(c);
    snd_reset();
    con_dev_set(query && *query ? query : NULL);
}

int main(int argc, char **argv)
{
    const char *query = "";
    int ticks = 3600, dump = 0, timing = 0, cover_n = 0, nframes = 0;
    long best = 0;
    int frame_t[64];
    const char *frame_path[64];
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--query") && i + 1 < argc) query = argv[++i];
        else if (!strcmp(argv[i], "--ticks") && i + 1 < argc) ticks = atoi(argv[++i]);
        else if (!strcmp(argv[i], "--digest")) dump = 1;
        else if (!strcmp(argv[i], "--snd")) snd_log_on = 1;
        else if (!strcmp(argv[i], "--time")) timing = 1;
        else if (!strcmp(argv[i], "--cover") && i + 1 < argc) cover_n = atoi(argv[++i]);
        else if (!strcmp(argv[i], "--best") && i + 1 < argc) best = atol(argv[++i]);
        else if (!strcmp(argv[i], "--frame") && i + 2 < argc && nframes < 64) { frame_t[nframes] = atoi(argv[++i]); frame_path[nframes++] = argv[++i]; }
        else { fprintf(stderr, "usage: shoebox-replay [--query Q] [--ticks N] [--digest] [--snd] [--frame T PATH]... [--best N] [--time] < tape | --cover N\n"); return 2; }
    }
    static con_t con;
    const cart_t *cart = &SHOEBOX_CART;

    if (cover_n > 0) {
        /* the menu card: the shell clips to it and passes its own tick */
        launch(&con, NULL);
        for (int t = 0; t < cover_n; t++) {
            con.tick = (uint32_t)t;
            con_clip(&con, 100, 50, 46, 40);
            cart->cover(&con, 100, 50, 46, 40);
            con_clip_off(&con);
            printf("c %d %u\n", t, (unsigned)fnv_rgb(&con, 100, 50, 46, 40));
        }
        return 0;
    }

    int cap = 4096, n = 0;
    long *tape = malloc(sizeof(long) * (size_t)cap);
    long v;
    while (tape && scanf("%ld", &v) == 1) {
        if (n == cap) { cap *= 2; tape = realloc(tape, sizeof(long) * (size_t)cap); if (!tape) break; }
        tape[n++] = v;
    }
    if (!tape) { fprintf(stderr, "shoebox-replay: out of memory for the tape\n"); return 2; }

    launch(&con, query);
    if (best > 0) {
        /* the cartridge's blob: "TMB1", then the best, four bytes low first */
        memcpy(con.save, "TMB1", 4);
        for (int k = 0; k < 4; k++) con.save[4 + k] = (uint8_t)((unsigned long)best >> (8 * k));
    }
    snd_log_tick = 0;
    cart->init(&con);

    int32_t dig[256];
    int64_t up_sum = 0, up_max = 0, dr_sum = 0, dr_max = 0;
    int up_at = 0, dr_at = 0;
    for (int t = 0; t < ticks; t++) {
        const uint32_t tv = t < n ? (uint32_t)tape[t] : 0u;
        con_input_feed(&con, (uint16_t)(tv & 1023u), (uint16_t)((tv >> 16) & 1023u));
        snd_log_tick = t;
        int64_t t0 = now_ns();
        cart->update(&con);
        const int64_t du = now_ns() - t0;
        con.tick++;
        snd_tick();
        if (con.save_dirty) {
            /* the shell writes the blob out after a tick that committed */
            const uint8_t *b = con.save;
            if (snd_log_on) printf("s %d save %lu\n", t, memcmp(b, "TMB1", 4) ? 0ul : (unsigned long)b[4] | (unsigned long)b[5] << 8 | (unsigned long)b[6] << 16 | (unsigned long)b[7] << 24);
            con.save_dirty = 0;
        }
        t0 = now_ns();
        cart->draw(&con);
        const int64_t dd = now_ns() - t0;
        up_sum += du; dr_sum += dd;
        if (du > up_max) { up_max = du; up_at = t; }
        if (dd > dr_max) { dr_max = dd; dr_at = t; }
        const uint32_t pix = fnv_rgb(&con, 0, 0, CON_W, CON_H);
        const int k = cart->digest(&con, dig);
        uint32_t st = 0x811C9DC5u;
        for (int i = 0; i < k; i++) st = fnv_word(st, (uint32_t)dig[i]);
        st = fnv_word(st, con.rng);
        printf("%d %u %u", t, (unsigned)pix, (unsigned)st);
        if (dump) { for (int i = 0; i < k; i++) printf(" %d", (int)dig[i]); printf(" rng=%u", (unsigned)con.rng); }
        printf("\n");
        for (int f = 0; f < nframes; f++) if (frame_t[f] == t) write_ppm(frame_path[f], &con);
    }
    if (timing && ticks > 0)
        printf("time update mean %.1f us worst %.1f us at tick %d, draw mean %.1f us worst %.1f us at tick %d\n",
               up_sum / 1000.0 / ticks, up_max / 1000.0, up_at, dr_sum / 1000.0 / ticks, dr_max / 1000.0, dr_at);
    free(tape);
    return 0;
}
