# Host build of Mileage Allowance as tools/jsc writes it, with the generic jsc replay harness. No ESP-IDF.
#   make            builds ./mileage-replay
#   make check      the same with -DJSC_CHECK: stops at a JavaScript line whose number int32 cannot hold
#   make clean
# tools/host-replay-mileage.js builds this and holds it to the emulator.
CC ?= cc
CFLAGS ?= -O2 -std=c99 -Wall -Wextra -fwrapv
CON = ../../../console
INC = -I$(CON) -I..
DEFS = -DCART=MILEAGE_CART -DCART_H=\"mileage.h\" -DSTATS=mileage_stats
HARNESS = ../../../../tools/jsc/host/replay_main.c
SRC = $(HARNESS) ../mileage.c ../assets.c $(CON)/console.c $(CON)/snd.c $(CON)/jsc_rt.c
DEPS = $(SRC) ../mileage.h ../assets.h $(CON)/console.h $(CON)/cart.h $(CON)/snd.h $(CON)/jsc_rt.h $(CON)/tables.h

mileage-replay: $(DEPS)
	$(CC) $(CFLAGS) $(DEFS) $(INC) -o $@ $(SRC)

check: $(DEPS)
	$(CC) $(CFLAGS) -DJSC_CHECK $(DEFS) $(INC) -o mileage-replay-check $(SRC)

clean:
	rm -f mileage-replay mileage-replay-check

.PHONY: clean check
