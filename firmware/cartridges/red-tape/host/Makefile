# Host build of the C Red Tape and its replay harness. No ESP-IDF.
#   make            builds ./tor-replay
#   make clean
# tools/host-replay-red-tape.js builds this and holds it to the JS cartridge
# run headless by tools/sim-red-tape.js. -ffp-contract=off: the cartridge's
# doubles must round step by step as the JS's do, never fused.
CC ?= cc
CFLAGS ?= -O2 -std=c99 -Wall -Wextra -Werror -ffp-contract=off
CON = ../../../console
INC = -I$(CON) -I..
SRC = replay_main.c ../red_tape.c ../assets.c $(CON)/console.c $(CON)/snd.c
DEPS = $(SRC) $(wildcard ../*.c) ../tor.h ../red_tape.h ../assets.h $(CON)/console.h $(CON)/cart.h $(CON)/snd.h $(CON)/tables.h

tor-replay: $(DEPS)
	$(CC) $(CFLAGS) $(INC) -o $@ $(SRC) -lm

clean:
	rm -f tor-replay

.PHONY: clean
