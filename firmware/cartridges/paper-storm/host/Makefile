# Host replay of the Paper Storm cartridge against the emulator's golden. No
# ESP-IDF needed; tools/host-replay-paper-storm.js builds and runs it.
#   make             builds ./evaders-replay
#   make clean
CC ?= cc
CFLAGS ?= -O2 -std=c99 -Wall -Wextra -I../../../console -I..
CART = ../te_data.c ../te_scroll.c ../te_play.c ../te_draw.c ../assets.c
SRC = replay_main.c ../../../console/console.c ../../../console/snd.c $(CART)
HDR = ../te.h ../paper_storm.h ../assets.h ../../../console/console.h ../../../console/snd.h ../../../console/cart.h ../../../console/tables.h

evaders-replay: $(SRC) $(HDR)
	$(CC) $(CFLAGS) -o $@ $(SRC)

clean:
	rm -f evaders-replay

.PHONY: clean
