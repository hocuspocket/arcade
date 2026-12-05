# Host build of the C Goal Seek and its replay harness. No ESP-IDF.
#   make            builds ./goal-seek-replay
#   make clean
# tools/host-replay-goal-seek.js builds this and holds its lists to the goldens.
CC ?= cc
CFLAGS ?= -O2 -std=c99 -Wall -Wextra
CON = ../../../console
INC = -I$(CON) -I..
SRC = replay_main.c ../goal_seek.c ../assets.c $(CON)/console.c $(CON)/snd.c
DEPS = $(SRC) $(wildcard ../*.c) ../gs.h ../goal_seek.h ../assets.h $(CON)/console.h $(CON)/cart.h $(CON)/snd.h $(CON)/tables.h

goal-seek-replay: $(DEPS)
	$(CC) $(CFLAGS) $(INC) -o $@ $(SRC)

clean:
	rm -f goal-seek-replay

.PHONY: clean
