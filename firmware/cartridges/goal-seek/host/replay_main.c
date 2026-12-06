/* Host replay of the C Goal Seek against the emulator's goldens.

   Runs GOAL_SEEK_CART the way the shim's replay wrapper runs the JavaScript
   (runtime/console-shim.js, the REPLAY banner): per tick the tape's held
   and take bits, update, the shell's tick and snd_tick, draw when the
   golden drew, the framebuffer's FNV-1a, then the state hash over the
   cartridge's digest and the generator. The lists come out as JSON for
   tools/host-replay-goal-seek.js to hold against the golden.

     goal-seek-replay TAPE QUERY TICKS SAMPLE DRAWEVERY [trace=FILE from=N to=N] [frames=T1,T2 out=PREFIX] [covers=T1,T2] [save=HEX]

   TAPE is the golden's tape as little endian 32-bit words, held in bits 0
   to 8 and take in bits 16 to 24. QUERY is the page's dev query, such as
   "start=match&away=shell". DRAWEVERY 1 draws every tick, 0 only the
   sampled ones. save is a blob to launch with, as hex. covers draws the
   menu card after the run, at each shell tick named, on the default
   palette as the menu has it, 46 by 40 at (101, 57) inside the clip the
   shell sets, and prints its RGB. */
#define _POSIX_C_SOURCE 200112L   /* 200112L, not 199309L: macOS hides snprintf below it */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "console.h"
#include "cart.h"
#include "snd.h"
#include "goal_seek.h"

static uint8_t FB[CON_PIXELS];

void *con_alloc_big(size_t bytes)
{
    /* not zeroed, as PSRAM is not: a byte read before it is written shows */
    void *p = malloc(bytes);
    if (!p) { fprintf(stderr, "goal-seek-replay: out of memory for %zu bytes\n", bytes); exit(2); }
    memset(p, 0xA5, bytes);
    return p;
}

void con_parallel(void (*fn)(void *arg, int part), void *arg)
{
    fn(arg, 0);
    fn(arg, 1);
}

static uint32_t step(uint32_t h, uint32_t v)
{
    for (int k = 0; k < 4; k++) { h ^= (v >> (8 * k)) & 255u; h *= 0x01000193u; }
    return h;
}

static uint32_t hash_fb(const uint8_t *p, size_t n)
{
    uint32_t h = 0x811C9DC5u;
    for (size_t i = 0; i < n; i++) { h ^= p[i]; h *= 0x01000193u; }
    return h;
}

static double now_us(void)
{
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec * 1e6 + t.tv_nsec / 1e3;
}

static const char *opt(int argc, char **argv, const char *name)
{
    size_t n = strlen(name);
    for (int i = 6; i < argc; i++) if (strncmp(argv[i], name, n) == 0 && argv[i][n] == '=') return argv[i] + n + 1;
    return NULL;
}

static int listed(const char *list, int t)
{
    char key[16];
    snprintf(key, sizeof key, "%d", t);
    const size_t kl = strlen(key);
    for (const char *p = list; p && *p;) {
        if (strncmp(p, key, kl) == 0 && (p[kl] == ',' || p[kl] == 0)) return 1;
        p = strchr(p, ',');
        if (p) p++;
    }
    return 0;
}

int main(int argc, char **argv)
{
    if (argc < 6) { fprintf(stderr, "usage: goal-seek-replay TAPE QUERY TICKS SAMPLE DRAWEVERY [options]\n"); return 2; }
    FILE *f = fopen(argv[1], "rb");
    if (!f) { perror(argv[1]); return 2; }
    fseek(f, 0, SEEK_END);
    long bytes = ftell(f);
    fseek(f, 0, SEEK_SET);
    int tape_n = (int)(bytes / 4);
    uint8_t *raw = malloc((size_t)bytes + 4);
    if (!raw || fread(raw, 1, (size_t)bytes, f) != (size_t)bytes) { fprintf(stderr, "goal-seek-replay: cannot read the tape\n"); return 2; }
    fclose(f);
    const char *query = argv[2];
    const int ticks = atoi(argv[3]), sample = atoi(argv[4]) > 0 ? atoi(argv[4]) : 1, draw_every = atoi(argv[5]);
    const char *trace_path = opt(argc, argv, "trace");
    const int from = opt(argc, argv, "from") ? atoi(opt(argc, argv, "from")) : 0;
    const int to = opt(argc, argv, "to") ? atoi(opt(argc, argv, "to")) : ticks;
    const char *frames = opt(argc, argv, "frames"), *out_prefix = opt(argc, argv, "out");
    const char *save_hex = opt(argc, argv, "save");
    FILE *trace = trace_path ? fopen(trace_path, "w") : NULL;
    if (trace) fputc('[', trace);

    /* the shell's launch: the blob (blank, as a replay stores nothing, unless
       one is given), tick 0, the default palette, no pending presses, the
       sound reset, then init */
    static con_t con;
    con_init(&con, FB);
    con_dev_set(query);
    memset(con.save, 0, sizeof con.save);
    for (int i = 0; save_hex && save_hex[i * 2] && save_hex[i * 2 + 1] && i < 256; i++) {
        unsigned v = 0;
        sscanf(save_hex + i * 2, "%2x", &v);
        con.save[i] = (uint8_t)v;
    }
    con.tick = 0;
    con_pal_defaults(&con);
    memset(con.press, 0, sizeof con.press);
    snd_reset();
    GOAL_SEEK_CART.init(&con);

    uint32_t *pix = malloc(sizeof(uint32_t) * (size_t)(ticks / sample + 2));
    uint32_t *st = malloc(sizeof(uint32_t) * (size_t)(ticks / sample + 2));
    int npix = 0, nst = 0, first_trace = 1;
    uint32_t pix_roll = 0x811C9DC5u, st_roll = 0x811C9DC5u;
    int32_t dig[256];
    double up_us = 0, up_max = 0, dr_us = 0, dr_max = 0;
    int draws = 0, up_max_t = -1, dr_max_t = -1;
    for (int t = 0; t < ticks; t++) {
        uint32_t v = 0;
        if (t < tape_n) v = (uint32_t)raw[t * 4] | ((uint32_t)raw[t * 4 + 1] << 8) | ((uint32_t)raw[t * 4 + 2] << 16) | ((uint32_t)raw[t * 4 + 3] << 24);
        con_input_feed(&con, (uint16_t)(v & 1023u), (uint16_t)((v >> 16) & 1023u));
        double a = now_us();
        GOAL_SEEK_CART.update(&con);
        double b = now_us();
        up_us += b - a; if (b - a > up_max) { up_max = b - a; up_max_t = t; }
        con.tick++;
        snd_tick();
        const int sampled = (t % sample) == 0;
        uint32_t ph = 0;
        int drew = 0;
        if (draw_every || sampled) {
            a = now_us();
            GOAL_SEEK_CART.draw(&con);
            b = now_us();
            dr_us += b - a; if (b - a > dr_max) { dr_max = b - a; dr_max_t = t; }
            draws++;
            ph = hash_fb(FB, CON_PIXELS);
            pix_roll = step(pix_roll, ph);
            if (sampled) pix[npix++] = ph;
            drew = 1;
        }
        const int n = GOAL_SEEK_CART.digest(&con, dig);
        uint32_t sh = 0x811C9DC5u;
        for (int i = 0; i < n; i++) sh = step(sh, (uint32_t)dig[i]);
        sh = step(sh, con.rng);
        st_roll = step(st_roll, sh);
        if (sampled) st[nst++] = sh;
        if (trace && t >= from && t <= to) {
            fprintf(trace, "%s[%d", first_trace ? "" : ",\n", t);
            for (int i = 0; i < n; i++) fprintf(trace, ",%d", (int)dig[i]);
            fprintf(trace, ",%u,%u,%lld]", (unsigned)con.rng, (unsigned)sh, drew ? (long long)ph : -1LL);
            first_trace = 0;
        }
        if (frames && out_prefix && listed(frames, t)) {
            char path[512];
            if (!drew) GOAL_SEEK_CART.draw(&con);
            snprintf(path, sizeof path, "%s-%d.bin", out_prefix, t);
            FILE *o = fopen(path, "wb");
            if (o) { fwrite(FB, 1, CON_PIXELS, o); fclose(o); }
            snprintf(path, sizeof path, "%s-%d.pal", out_prefix, t);
            o = fopen(path, "wb");
            if (o) { fwrite(con.base, 1, 768, o); fclose(o); }
        }
    }
    if (trace) { fputs("]\n", trace); fclose(trace); }

    goal_seek_stats_t s;
    goal_seek_stats(&s);
    printf("{\"ticks\":%d,\"sample\":%d,\"pixRoll\":%u,\"stateRoll\":%u,", ticks, sample, (unsigned)pix_roll, (unsigned)st_roll);
    printf("\"stats\":{\"mode\":%d,\"phase\":%d,\"half\":%d,\"clock\":%d,\"score\":[%d,%d],\"shots\":%d,\"passes\":%d,\"tackles\":%d,\"fouls\":%d,"
           "\"supers\":%d,\"bolts\":%d,\"goals\":%d,\"penalties\":%d,\"matches\":%d,\"ticks\":%d,\"seasonOn\":%d,\"round\":%d,\"cup\":%d,\"champion\":%d,\"so\":[%d,%d]},",
           (int)s.mode, (int)s.phase, (int)s.half, (int)s.clock, (int)s.score[0], (int)s.score[1], (int)s.shots, (int)s.passes, (int)s.tackles, (int)s.fouls,
           (int)s.supers, (int)s.bolts, (int)s.goals, (int)s.penalties, (int)s.matches, (int)s.ticks, (int)s.seasonOn, (int)s.round, (int)s.cup, (int)s.champion,
           (int)s.so[0], (int)s.so[1]);
    printf("\"timing\":{\"updateAvgUs\":%.2f,\"updateMaxUs\":%.2f,\"updateMaxTick\":%d,\"drawAvgUs\":%.2f,\"drawMaxUs\":%.2f,\"drawMaxTick\":%d,\"draws\":%d},",
           up_us / (ticks ? ticks : 1), up_max, up_max_t, dr_us / (draws ? draws : 1), dr_max, dr_max_t, draws);
    printf("\"save\":\"");
    for (int i = 0; i < 256; i++) printf("%02x", con.save[i]);
    printf("\",\"saveDirty\":%d,", (int)con.save_dirty);
    const char *covers = opt(argc, argv, "covers");
    printf("\"covers\":{");
    for (const char *p = covers; p && *p;) {
        const int ct = atoi(p);
        con_pal_defaults(&con);
        con.tick = (uint32_t)ct;
        con_clear(&con, 0);
        con_clip(&con, 101, 57, 46, 40);
        GOAL_SEEK_CART.cover(&con, 101, 57, 46, 40);
        con_clip_off(&con);
        printf("%s\"%d\":\"", p == covers ? "" : ",", ct);
        for (int y = 57; y < 57 + 40; y++)
            for (int x = 101; x < 101 + 46; x++) {
                const uint8_t *rgb = con.base + FB[y * CON_W + x] * 3;
                printf("%02x%02x%02x", rgb[0], rgb[1], rgb[2]);
            }
        printf("\"");
        p = strchr(p, ',');
        if (p) p++;
    }
    printf("},");
    printf("\"pix\":[");
    for (int i = 0; i < npix; i++) printf("%s%u", i ? "," : "", (unsigned)pix[i]);
    printf("],\"state\":[");
    for (int i = 0; i < nst; i++) printf("%s%u", i ? "," : "", (unsigned)st[i]);
    printf("]}\n");
    free(raw); free(pix); free(st);
    return 0;
}
