/* Red Tape, cartridge 01, in C: games/red-tape/game.js against the
   console API in firmware/console. RED_TAPE_CART is the only name a shell
   needs; the rest is for the host replay (host/replay_main.c). */
#ifndef RED_TAPE_H
#define RED_TAPE_H
#include <stdint.h>
#include "cart.h"

extern const cart_t RED_TAPE_CART;

/* The replay's view of the cartridge. tor_dev_key is the JS's game.key(e)
   for the keys its ?dev paths read (1 to 4, n, v, o, g, and h and p), which a
   harness presses between ticks as tools/sim-red-tape.js does.
   tor_digest_wide writes every field of the state, in the order of the
   runner's digestWide, and returns how many slots it used (max at most).
   tor_overflow counts the times a fixed array was full where the JS's grew;
   it must stay 0. */
void tor_dev_key(con_t *c, int key);
int tor_digest_wide(con_t *c, int32_t *out, int max);
extern int tor_overflow;

#endif
