# Host build of Tax Patrol as tools/jsc writes it, with the generic jsc replay harness. No ESP-IDF.
#   make            builds ./tax-patrol-replay
#   make check      the same with -DJSC_CHECK: stops at a JavaScript line whose number int32 cannot hold
#   make clean
# tools/host-replay-tax-patrol.js builds this and holds it to the emulator.
CC ?= cc
CFLAGS ?= -O2 -std=c99 -Wall -Wextra -fwrapv
CON = ../../../console
INC = -I$(CON) -I..
DEFS = -DCART=TAX_PATROL_CART -DCART_H=\"tax_patrol.h\" -DSTATS=tax_patrol_stats
HARNESS = ../../../../tools/jsc/host/replay_main.c
SRC = $(HARNESS) ../tax_patrol.c ../assets.c ../world.c $(CON)/console.c $(CON)/snd.c $(CON)/jsc_rt.c
DEPS = $(SRC) ../tax_patrol.h ../assets.h $(CON)/console.h $(CON)/cart.h $(CON)/snd.h $(CON)/jsc_rt.h $(CON)/tables.h

tax-patrol-replay: $(DEPS)
	$(CC) $(CFLAGS) $(DEFS) $(INC) -o $@ $(SRC)

check: $(DEPS)
	$(CC) $(CFLAGS) -DJSC_CHECK $(DEFS) $(INC) -o tax-patrol-replay-check $(SRC)

clean:
	rm -f tax-patrol-replay tax-patrol-replay-check

.PHONY: clean check
