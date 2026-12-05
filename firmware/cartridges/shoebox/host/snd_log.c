/* snd.h for the Shoebox host replay: instead of the chip synth, which on the
   host only fills a ring nothing drains, each call is printed with the tick
   it was made on, so tools/host-replay-shoebox.js can hold the cartridge's
   sound to the tones game.js plays. Nothing here feeds back into the game. */
#include <stdio.h>
#include <string.h>
#include "snd.h"

int snd_log_on, snd_log_tick;

void snd_note(int ch, int freq, int len_ticks, int vol, int env)
{
    if (snd_log_on) printf("s %d note %d,%d,%d,%d,%d,%d\n", snd_log_tick, 0, ch, freq, len_ticks, vol, env);
}
void snd_seq(const snd_row_t *rows, int n)
{
    if (!snd_log_on) return;
    printf("s %d seq", snd_log_tick);
    for (int i = 0; i < n; i++) printf(" %d,%d,%d,%d,%d,%d", rows[i].dt, rows[i].ch, rows[i].freq, rows[i].len, rows[i].vol, rows[i].env);
    printf("\n");
}
void snd_engine(int ch, int freq, int vol, int duty) { if (snd_log_on) printf("s %d engine %d %d %d %d\n", snd_log_tick, ch, freq, vol, duty); }
void snd_silence(int ch) { if (snd_log_on) printf("s %d silence %d\n", snd_log_tick, ch); }
void snd_music(const char *path) { if (snd_log_on) printf("s %d music %s\n", snd_log_tick, path); }
void snd_music_stop(int fade_ticks) { if (snd_log_on) printf("s %d music_stop %d\n", snd_log_tick, fade_ticks); }
void snd_music_pause(void) { if (snd_log_on) printf("s %d music_pause\n", snd_log_tick); }
void snd_music_resume(void) { if (snd_log_on) printf("s %d music_resume\n", snd_log_tick); }
void snd_set_muted(int muted) { (void)muted; }
int snd_muted(void) { return 0; }
void snd_tick(void) {}
void snd_reset(void) {}
void snd_mix(int16_t *out, int n) { memset(out, 0, sizeof(int16_t) * (size_t)(n > 0 ? n : 0)); }
