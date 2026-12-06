/* Goal Seek in C: MATCH from the shootout on, the captain under the pad
   and the match's tick, in the order games/goal-seek/game.js has them.
   Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_match2.c is part of goal_seek.c and is compiled through it"
#endif

/* con.input.held.x and con.input.take("x") */
#define HELD(b) ((con->held & BTN_BIT(b)) != 0)
#define TAKE(b) con_take(con, (b))

/* ===== the shootout =====
   Both sides shoot at the right-hand goal: the kicking side's direction is
   turned to face it for each kick. Five each, then sudden death. */
static void startShootout(void)
{
    gs_so_t *so = &M.so;
    char text[TEXT_N];
    so->on = 1; memset(so->goals, 0, sizeof so->goals); memset(so->kicks, 0, sizeof so->kicks); memset(so->marks, 0, sizeof so->marks); so->winner = -1;
    so->first = con_range(con, 2); so->turn = so->first;
    for (int i = 0; i < 12; i++) { gs_player_s *p = &PL[i]; p->off = 0; p->state = ST_NORMAL; p->z = 0; p->vz = 0; }
    M.phase = PH_SO_READY; M.t = 90;
    play(SFX.whistle);
    snprintf(text, sizeof text, "%s FIRST", TEAMS[TM[so->first].ti].name);
    banner("PENALTIES", PAL.amber, text, 0);
    M.bannerT = 90;
}
static void soSetup(void)
{
    gs_so_t *so = &M.so;
    const int kt = so->turn, dt = kt ^ 1;
    TM[kt].dir = 1; TM[dt].dir = -1;
    gs_player_s *kicker = NULL;
    for (int k = 0; k < 6 && !kicker; k++) {
        gs_player_s *p = &PL[kt * 6 + SO_ORDER[(so->kicks[kt] + k) % 6]];
        if (!p->off) kicker = p;
    }
    if (!kicker) kicker = &PL[kt * 6 + 4];          /* the JavaScript throws here; the shootout clears every sign off first */
    gs_player_s *dk = keeperOf(dt);
    so->kicker = kicker->i; so->keeper = dk->i;
    int n = 0;
    for (int i = 0; i < 12; i++) {
        gs_player_s *p = &PL[i];
        p->state = ST_NORMAL; p->vx = 0; p->vy = 0; p->z = 0; p->vz = 0; p->nogo = 0; p->superArm = 0; p->order = ORD_NONE;
        if (p == kicker || p == dk) continue;
        p->x = (MID_X + 40 + (n % 5) * 16) * ONE; p->y = (MID_Y - 30 + ((n >> 0) % 5) * 15 + (n >= 5 ? 6 : 0)) * ONE; p->face = 1;
        n++;
    }
    dk->x = (RIGHT_X - 2) * ONE; dk->y = MID_Y * ONE; dk->face = -1;
    const int32_t sx = RIGHT_X - SPOT_D;
    kicker->x = (sx - 10) * ONE; kicker->y = MID_Y * ONE; kicker->face = 1;
    B.x = sx * ONE; B.y = MID_Y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.owner = -1; B.shot = -1; B.inNet = 0; B.passTo = -1;
    B.last = kicker->i; B.lastTeam = kicker->team;
    M.taker = kicker->i; M.t = 0; M.penAim = 0; M.penKeeper = 0;
    M.phase = PH_PEN;
    camera(1);
}
static void soResult(int scored, const char *word)
{
    gs_so_t *so = &M.so;
    const int kt = so->turn;
    char text[TEXT_N];
    if (B.inNet == 0 && scored) B.inNet = 2;
    const int at = kt * 32 + so->kicks[kt];
    if (at >= 0 && at < 64) so->marks[at] = (int8_t)(scored ? 1 : 2);   /* a typed array ignores a write past its end */
    so->kicks[kt] = (int8_t)(uint8_t)(so->kicks[kt] + 1);
    if (scored) so->goals[kt] = (int8_t)(uint8_t)(so->goals[kt] + 1);
    so->winner = shootoutOver(so->goals, so->kicks, SEASON.kicks);
    M.phase = PH_SO_SHOW; M.t = 80;
    play(scored ? SFX.net : SFX.save);
    snprintf(text, sizeof text, "%s  %d - %d", PL[so->kicker].tag, (int)so->goals[0], (int)so->goals[1]);
    banner(word, scored ? PAL.gold : PAL.mint, text, 0);
    M.bannerT = 70;
    if (scored) STATS.penGoals++;
    STATS.penalties++;
}
static void halfTime(void)
{
    M.phase = PH_HALF; M.t = HALF_T;
    play(SFX.whistle);
    banner("HALF TIME", PAL.white, "5 OCT", 0);
    M.bannerT = HALF_T;
}
static void secondHalf(void)
{
    M.half = 1; M.clock = 0; M.month = 0;
    for (int i = 0; i < 2; i++) { TM[i].dir = -TM[i].dir; TM[i].allow = SEASON.allowance; }
    for (int i = 0; i < 12; i++) {
        gs_player_s *p = &PL[i];
        p->sta = mn(p->staMax, mx(p->sta, 0) + STA_HALF);
        if (p->off) { p->off = 0; p->state = ST_NORMAL; }
    }
    setupKickoff(M.kickFirst ^ 1);
}
static void fullTime(void)
{
    char text[TEXT_N];
    M.phase = PH_FULL; M.t = FULL_T;
    play(SFX.final_);
    snprintf(text, sizeof text, "%d - %d", (int)TM[0].score, (int)TM[1].score);
    banner("FULL TIME", PAL.white, text, 0);
    M.bannerT = FULL_T;
}

/* the captain under the pad */
static void humanCaptain(gs_player_s *p)
{
    const int a = TAKE(BTN_A), b = TAKE(BTN_B), c = TAKE(BTN_C);
    const int32_t dx = (HELD(BTN_RIGHT) ? 1 : 0) - (HELD(BTN_LEFT) ? 1 : 0), dy = (HELD(BTN_DOWN) ? 1 : 0) - (HELD(BTN_UP) ? 1 : 0);
    if (HELD(BTN_LEFT) && !p->prevL) { if (S.tick - p->tapL < 14) { p->dash = 1; p->dashDir = -1; } p->tapL = S.tick; }
    if (HELD(BTN_RIGHT) && !p->prevR) { if (S.tick - p->tapR < 14) { p->dash = 1; p->dashDir = 1; } p->tapR = S.tick; }
    p->prevL = HELD(BTN_LEFT); p->prevR = HELD(BTN_RIGHT);
    if (p->dash && dx != p->dashDir) p->dash = 0;
    if (p->sta <= 0) p->dash = 0;
    p->aimV = dy;
    if (!(p->state == ST_NORMAL || p->state == ST_JUMP || p->state == ST_KICK)) { p->wx = 0; p->wy = 0; return; }
    const int32_t top = topSpeed(p);
    if (dx != 0 && dy != 0) { p->wx = dx * ((top * 181) >> 8); p->wy = dy * ((top * 181) >> 8); }
    else { p->wx = dx * top; p->wy = dy * top; }
    if (dx != 0 && p->state == ST_NORMAL) p->face = dx;
    if (M.phase != PH_PLAY) return;
    const int own = B.owner == p->i;
    gs_player_s *mate = B.owner >= 0 && !own && PL[B.owner].team == p->team ? &PL[B.owner] : NULL;
    if (own) {
        if (a) {
            if (p->state == ST_JUMP) {
                if (fx_abs(p->vz) <= APEX && TM[p->team].allow > 0) { superRelease(p); return; }
                STATS.volleys++; shoot(p, dy, 0); return;
            }
            if (p->dash && p->dashBall >= DASH_SUPER && TM[p->team].allow > 0) { superRelease(p); return; }
            shoot(p, dy, p->dash != 0);
            return;
        }
        if (b && p->state == ST_NORMAL) {
            int q = (dx != 0 || dy != 0) ? stickPass(p, dx, dy) : -1;
            if (q < 0) q = bestPass(p, p->face);
            if (q < 0) q = bestPass(p, 0);
            if (q >= 0) passTo(p, &PL[q], 0);
            else kickToward(p, p->x + p->face * 140 * ONE, p->y, rollSpeed(140 * ONE, M.surf->roll, PASS_END, PASS_MIN, PASS_MAX), 0);
            return;
        }
        if (c && p->state == ST_NORMAL) { jump(p); p->vx = p->vx >> 1; p->vy = p->vy >> 1; return; }
        return;
    }
    if (mate) {
        if (a) { mate->order = ORD_SHOOT; pop(mate->x >> 8, (mate->y >> 8) - 30, "SHOOT!", PAL.amber); }
        if (b) { mate->order = ORD_PASS; pop(mate->x >> 8, (mate->y >> 8) - 30, "HERE!", PAL.amber); }
        if (c && p->state == ST_NORMAL) jump(p);
        if (mate->order != ORD_NONE && mate->state == ST_NORMAL && mate->pos != POS_GK) carrierThink(mate);
        return;
    }
    if (p->state != ST_NORMAL) return;
    if (a) {
        const int32_t d = fx_dist(B.x - p->x, B.y - p->y);
        if (B.owner < 0 && B.shot < 0 && !B.inNet && d < 14 * ONE && B.z < 24 * ONE && p->nogo == 0) { STATS.volleys++; shoot(p, dy, 0); return; }
        startSlide(p);
        return;
    }
    if (b) { startCharge(p); return; }
    if (c) jump(p);
}

static void updatePlay(void)
{
    gs_player_s *cap = captainOf();
    M.clock++; STATS.playTicks++;
    M.month = monthOf(M.clock, M.halfTicks);
    if (B.owner >= 0) { STATS.possTicks[PL[B.owner].team]++; TM[PL[B.owner].team].poss++; }
    if (M.intro && M.teach == 0 && B.owner >= 0 && PL[B.owner].team == 1) M.teach = 360;
    else if (M.teach > 0 && --M.teach == 0) M.teach = -1;
    if (cap->human) humanCaptain(cap);
    if ((S.tick % DECIDE) == 0) teamThink(0);
    if ((S.tick % DECIDE) == 3) teamThink(1);
    for (int i = 0; i < 12; i++) { gs_player_s *p = &PL[i]; if (!p->human) aiPlayer(p); }
    keeperThink(keeperOf(0)); keeperThink(keeperOf(1));
    for (int i = 0; i < 12; i++) stepPlayer(&PL[i]);
    bodies();
    ballStep();
    possession();
    regimeTick();
    weatherTick();
    const int32_t stall = S.tick - M.lastTouch;
    if (stall > STATS.maxStall) STATS.maxStall = stall;
    if (M.phase == PH_PLAY && M.clock >= M.halfTicks) { if (M.half == 0) halfTime(); else fullTime(); }
}
/* the parts of a tick everybody shares outside open play: people walk to their
   marks, the ball rolls, nobody can touch it */
static void updateDead(int moveAI, int still)
{
    if (moveAI && (S.tick % DECIDE) == 0) { teamThink(0); teamThink(1); }
    for (int i = 0; i < 12; i++) {
        gs_player_s *p = &PL[i];
        if (i == still) { p->wx = 0; p->wy = 0; }
        else if (p->human && p->state == ST_NORMAL) humanCaptain(p);
        else if (moveAI && p->pos != POS_GK && p->state == ST_NORMAL) steer(p, p->ax, p->ay);
        else { p->wx = 0; p->wy = 0; }
    }
    if (moveAI) { for (int s = 0; s < 2; s++) { gs_player_s *k = keeperOf(s); if (k->i != still) keeperThink(k); } }
    for (int i = 0; i < 12; i++) stepPlayer(&PL[i]);
    bodies();
    ballStep();
    weatherTick();
}
static void updateMatch(void)
{
    if (M.shake > 0) M.shake--;
    if (M.goalFlash > 0) M.goalFlash--;
    if (M.cardT > 0) M.cardT--;
    if (M.freeze > 0) { M.freeze--; return; }
    switch (M.phase) {
    case PH_WALKON:
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        ballStep();
        if (--M.t <= 0) {
            M.phase = PH_KICKOFF; M.t = 0; play(SFX.whistle);
            if (M.half == 0 && M.clock == 0 && TM[0].score + TM[1].score == 0) banner("KICK OFF", PAL.white, VENUES[M.venue].name, 0);
        }
        break;
    case PH_KICKOFF: {
        M.t++;
        gs_player_s *k = &PL[M.taker];
        for (int i = 0; i < 12; i++) { gs_player_s *p = &PL[i]; if (p != k) { p->wx = 0; p->wy = 0; } }
        if (k->human) {
            k->face = TM[k->team].dir;
            if (TAKE(BTN_B) || TAKE(BTN_A) || M.t >= KICKOFF_AUTO) {
                M.phase = PH_PLAY;
                const int q = bestPass(k, 0);
                passTo(k, &PL[q >= 0 ? q : k->team * 6 + 3], 0);
            }
        } else if (M.t >= KICKOFF_AI) {
            M.phase = PH_PLAY;
            passTo(k, &PL[k->team * 6 + (con_range(con, 2) ? 3 : 5)], 0);
        }
        for (int i = 0; i < 12; i++) stepPlayer(&PL[i]);
        ballStep();
        break;
    }
    case PH_PLAY:
        updatePlay();
        break;
    case PH_DEAD:
        updateDead(1, -1);
        if (--M.t <= 0) setupSetPiece();
        break;
    case PH_SET: {
        M.t++;
        gs_player_s *k = &PL[M.taker];
        if (B.owner != k->i) { M.phase = PH_PLAY; break; }
        updateDead(1, k->i);
        k->vx = 0; k->vy = 0;
        if (k->human && M.restart != R_GOALKICK) {
            if (TAKE(BTN_B) || TAKE(BTN_A) || M.t >= SET_FORCE) takeSetPiece(k);
        } else if (M.t >= SET_T) takeSetPiece(k);
        break;
    }
    case PH_PEN: {
        M.t++;
        gs_player_s *k = &PL[M.taker];
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        if (TM[k->team].human && !M.aiCap) {
            M.penAim = HELD(BTN_UP) ? -1 : (HELD(BTN_DOWN) ? 1 : 0);
            if ((TAKE(BTN_A) && M.t > 20) || M.t >= SET_FORCE) takePenalty(k, M.penAim);
        } else {
            if (TM[k->team ^ 1].human) M.penKeeper = HELD(BTN_UP) ? -1 : (HELD(BTN_DOWN) ? 1 : 0);
            if (M.t >= PEN_T) takePenalty(k, con_range(con, 3) - 1);
        }
        break;
    }
    case PH_GOAL:
        updateDead(0, -1);
        if (--M.t <= 0) setupKickoff(M.kick);
        break;
    case PH_HALF:
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        if (--M.t <= 0) secondHalf();
        break;
    case PH_FULL:
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        if (--M.t <= 0) {
            if (M.kind == K_CUP && TM[0].score == TM[1].score) startShootout();
            else matchOver();
        }
        break;
    case PH_SO_READY:
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        if (--M.t <= 0) soSetup();
        break;
    case PH_SO_FLY: {
        M.t++;
        gs_player_s *dk = &PL[M.so.keeper];
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        ballStep();
        if (M.phase == PH_SO_FLY && keeperHands(dk)) soResult(0, "SAVED");
        if (M.phase == PH_SO_FLY && (M.t > 150 || (M.t > 30 && B.vx == 0 && B.vy == 0 && B.z == 0))) soResult(0, "MISSED");
        break;
    }
    case PH_SO_SHOW:
        for (int i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(&PL[i]); }
        ballStep();
        if (--M.t <= 0) {
            if (M.so.winner >= 0) matchOver();
            else { M.so.turn ^= 1; soSetup(); }
        }
        break;
    }
    decayFx();
    tint();
    camera(0);
    int off = 1;
    const int32_t sx = (B.x >> 8) + ((B.y >> 8) >> 2) - M.camX, sy = (B.y >> 8) - (B.z >> 8) - M.camY;
    if (sx >= 0 && sx < W && sy >= 0 && sy < VIEW_H) off = 0;
    if (off && M.phase == PH_PLAY) STATS.offScreen++;
}
static void decayFx(void)
{
    for (int i = 0; i < 16; i++) if (DUST[i].alive && --DUST[i].t <= 0) DUST[i].alive = 0;
    for (int i = 0; i < 24; i++) if (TRAIL[i].alive && --TRAIL[i].t <= 0) TRAIL[i].alive = 0;
    for (int i = 0; i < 12; i++) if (POPS[i].alive) { if ((S.tick & 1) == 0) POPS[i].y--; if (--POPS[i].t <= 0) POPS[i].alive = 0; }
    if (M.bannerT > 0) M.bannerT--;
}
