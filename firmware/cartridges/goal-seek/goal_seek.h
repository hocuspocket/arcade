/* Goal Seek, cartridge 05: the C port of games/goal-seek/game.js. */
#ifndef GOAL_SEEK_H
#define GOAL_SEEK_H
#include "cart.h"

extern const cart_t GOAL_SEEK_CART;

/* The match and the season as the replay tools read them, the C shape of a
   few of the stats() the JavaScript hands HOCUS.run. so is the shootout's
   score, or -1 when there is none. */
typedef struct {
    int32_t mode, phase, half, clock, score[2], shots, passes, tackles, fouls, supers, bolts, goals, penalties, matches, ticks;
    int32_t seasonOn, round, cup, champion, so[2];
} goal_seek_stats_t;
void goal_seek_stats(goal_seek_stats_t *out);

#endif
