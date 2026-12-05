/* Render a captured con.snd.seq program through the real console mixer.
   stdin: row count, then rows of dt ch freq len vol env. stdout: one-second WAV.
   This is a host preview tool; it adds no cartridge or firmware API. */
#include <stdio.h>
#include "snd.h"

static void u16(unsigned v)
{
    unsigned char b[2] = {v & 255, (v >> 8) & 255};
    fwrite(b, 1, 2, stdout);
}
static void u32(unsigned v)
{
    u16(v); u16(v >> 16);
}
int main(void)
{
    int n;
    snd_row_t rows[SND_SCHED_MAX];
    if (scanf("%d", &n) != 1 || n < 1 || n > SND_SCHED_MAX) return 1;
    for (int i = 0; i < n; i++) {
        int dt, ch, freq, len, vol, env;
        if (scanf("%d%d%d%d%d%d", &dt, &ch, &freq, &len, &vol, &env) != 6) return 2;
        if (dt < 0 || dt > 60 || ch < 0 || ch > 3 || freq < 1 || freq > 16000 ||
            len < 1 || len > 60 || vol < 0 || vol > 255 || env < 0 || env > 2) return 3;
        rows[i] = (snd_row_t){dt, ch, freq, len, vol, env};
    }
    fwrite("RIFF", 1, 4, stdout); u32(36 + SND_RATE * 2);
    fwrite("WAVEfmt ", 1, 8, stdout); u32(16); u16(1); u16(1);
    u32(SND_RATE); u32(SND_RATE * 2); u16(2); u16(16);
    fwrite("data", 1, 4, stdout); u32(SND_RATE * 2);
    int16_t samples[SND_RATE / 60 + 1];
    snd_reset(); snd_seq(rows, n);
    for (int t = 0; t < 60; t++) {
        const int count = (t + 1) * SND_RATE / 60 - t * SND_RATE / 60;
        snd_tick(); snd_mix(samples, count);
        for (int i = 0; i < count; i++) u16((uint16_t)samples[i]);
    }
    return ferror(stdout) ? 4 : 0;
}
