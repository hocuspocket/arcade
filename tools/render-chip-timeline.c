/* Render captured sound calls with the console's real four-channel voice stealing.
   stdin: tick count and event count, then tick, row count and dt/ch/freq/len/vol/env
   for each event. stdout: 22.05 kHz mono WAV. Host preview only. */
#include <stdio.h>
#include "snd.h"

typedef struct { int tick, count; snd_row_t rows[SND_SCHED_MAX]; } event_t;
static event_t events[128];
static void u16(unsigned v)
{
    unsigned char b[2] = {v & 255, (v >> 8) & 255};
    fwrite(b, 1, 2, stdout);
}
static void u32(unsigned v) { u16(v); u16(v >> 16); }
int main(void)
{
    int ticks, n;
    if (scanf("%d%d", &ticks, &n) != 2 || ticks < 1 || ticks > 3600 || n < 0 || n > 128) return 1;
    for (int i = 0; i < n; i++) {
        event_t *e = &events[i];
        if (scanf("%d%d", &e->tick, &e->count) != 2 || e->tick < 0 || e->tick >= ticks || e->count < 1 || e->count > SND_SCHED_MAX) return 2;
        if (i && e->tick < events[i - 1].tick) return 3;
        for (int j = 0; j < e->count; j++) {
            int dt, ch, freq, len, vol, env;
            if (scanf("%d%d%d%d%d%d", &dt, &ch, &freq, &len, &vol, &env) != 6) return 4;
            if (dt < 0 || dt > 60 || ch < 0 || ch > 3 || freq < 1 || freq > 16000 || len < 1 || len > 60 || vol < 0 || vol > 255 || env < 0 || env > 2) return 5;
            e->rows[j] = (snd_row_t){dt, ch, freq, len, vol, env};
        }
    }
    const int total = ticks * SND_RATE / 60;
    fwrite("RIFF", 1, 4, stdout); u32(36 + total * 2);
    fwrite("WAVEfmt ", 1, 8, stdout); u32(16); u16(1); u16(1);
    u32(SND_RATE); u32(SND_RATE * 2); u16(2); u16(16);
    fwrite("data", 1, 4, stdout); u32(total * 2);
    int16_t samples[SND_RATE / 60 + 1];
    int next = 0;
    snd_reset();
    for (int t = 0; t < ticks; t++) {
        while (next < n && events[next].tick == t) {
            snd_seq(events[next].rows, events[next].count); next++;
        }
        const int count = (t + 1) * SND_RATE / 60 - t * SND_RATE / 60;
        snd_tick(); snd_mix(samples, count);
        for (int i = 0; i < count; i++) u16((uint16_t)samples[i]);
    }
    return ferror(stdout) ? 6 : 0;
}
