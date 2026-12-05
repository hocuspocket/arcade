# Host replay of the Shoebox cartridge against tools/sim-shoebox.js, the
# JavaScript run headless. No ESP-IDF needed; tools/host-replay-shoebox.js
# builds and runs it. Warnings are errors.
#   make             builds ./shoebox-replay
#   make clean
CC ?= cc
CFLAGS ?= -O2
WARN = -std=c99 -Wall -Wextra -Werror -I../../../console -I..
CART = ../shoebox.c ../assets.c
PARTS = ../tm.h ../tm_math.c ../tm_state.c ../tm_move.c ../tm_update.c ../tm_draw.c ../tm_attract.c
SRC = replay_main.c snd_log.c ../../../console/console.c $(CART)
HDR = ../shoebox.h ../assets.h ../../../console/console.h ../../../console/snd.h ../../../console/cart.h ../../../console/tables.h

shoebox-replay: $(SRC) $(PARTS) $(HDR)
	$(CC) $(CFLAGS) $(WARN) -o $@ $(SRC) -lm

clean:
	rm -f shoebox-replay

.PHONY: clean
