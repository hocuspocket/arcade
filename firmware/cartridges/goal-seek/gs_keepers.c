/* Goal Seek in C: KEEPERS and RULES, in the order games/goal-seek/game.js
   has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_keepers.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   KEEPERS
   Stand on the line from the ball to the goal; when a shot comes, fly the
   ball forward with the same physics to see where it crosses, and go there.
   ===================================================================== */
static int predictCross(const gs_player_s *k, int32_t *out)
{
    const gs_team_s *t = &TM[k->team];
    const int32_t lineX = (ownLine(t) + t->dir * 2) * ONE, kx = k->x;
    if (B.shot >= 0) {
        for (int i = 0; i < 18; i++) PRED[i] = SHST[i];
        int n = 0, alive = 1;
        while (n < 60) {
            n++;
            if (alive) alive = shotTick(SHOTS.segs, SHOTS.off[B.shot], SHOTS.len[B.shot], PRED);
            if ((PRED[0] - kx) * t->dir <= 0 || (PRED[0] - lineX) * t->dir <= 0) { out[0] = PRED[1]; out[1] = PRED[2]; out[2] = n; return 1; }
            if (!alive) break;
        }
        return 0;
    }
    PB.x = B.x; PB.y = B.y; PB.z = B.z; PB.vx = B.vx; PB.vy = B.vy; PB.vz = B.vz;
    for (int n = 1; n <= 60; n++) {
        ballPhysics(&PB, M.surf, 0);
        if ((PB.x - kx) * t->dir <= 0 || (PB.x - lineX) * t->dir <= 0) { out[0] = PB.y; out[1] = PB.z; out[2] = n; return 1; }
        if (PB.vx == 0 && PB.vy == 0 && PB.z == 0) return 0;
    }
    return 0;
}
static int32_t CROSS[3];
static void keeperThink(gs_player_s *k)
{
    if (k->off) return;
    const gs_team_s *t = &TM[k->team];
    if (k->state == ST_HOLD) {
        if (B.owner != k->i) { k->state = ST_NORMAL; return; }
        k->holdT++;
        if (M.phase == PH_PLAY && k->holdT > HOLD_T && (k->holdT > HOLD_T * 4 || nearestTo(k->x, k->y, k->team ^ 1, 34 * ONE) < 0)) distribute(k);
        return;
    }
    if (k->state != ST_NORMAL) { k->wx = 0; k->wy = 0; return; }
    if (B.owner == k->i && inOwnBox(k->team, k->x, k->y)) { k->state = ST_HOLD; k->holdT = 0; k->wx = 0; k->wy = 0; return; }
    const int32_t line = ownLine(t);
    int32_t tx = (line + t->dir * t->rush) * ONE;
    int32_t ty = (MID_Y + ((((B.y >> 8) - MID_Y) * 96) >> 8)) * ONE;
    ty = clamp(ty, (GOAL_Y0 - 2) * ONE, (GOAL_Y1 + 2) * ONE);
    if (uOf(t, B.x) < 260) tx = (line + t->dir * (t->rush >> 1)) * ONE;
    if (B.owner < 0 && !B.inNet && M.phase == PH_PLAY) {
        const int toward = B.shot >= 0 ? B.shotTeam != k->team : (B.vx * t->dir < -300);
        if (toward && B.curlT == 0 && predictCross(k, CROSS)) {
            const int32_t cy = CROSS[0] >> 8, cz = CROSS[1] >> 8, n = CROSS[2];
            if (cy > GOAL_Y0 - 16 && cy < GOAL_Y1 + 16 && cz < BAR_Z + 10) {
                ty = CROSS[0]; tx = k->x;
                const int32_t dy = CROSS[0] - k->y;
                if (n < 14 && fx_abs(dy) > 9 * ONE && fx_abs(dy) < 46 * ONE) {
                    k->state = ST_DIVE; k->st = DIVE_T; k->vy = sgn(dy) * (DIVE_V + k->kpr * 16); k->vx = 0; k->vz = 260 + (cz << 4);
                    k->view = 1;
                    return;
                }
            }
        }
        /* a loose ball in his own box, nobody near it: go and get it */
        if (B.shot < 0 && inOwnBox(k->team, B.x, B.y) && speedOf(B.vx, B.vy) < 520) {
            const int32_t kd = fx_dist(B.x - k->x, B.y - k->y);
            const int near = nearestTo(B.x, B.y, k->team ^ 1, kd + 8 * ONE);
            if (near < 0 || kd < 30 * ONE) { tx = B.x; ty = B.y; }
        }
    }
    steer(k, tx, ty);
}
/* an open man if there is one, otherwise a long kick to the furthest forward */
static void distribute(gs_player_s *k)
{
    const gs_team_s *t = &TM[k->team];
    const int q = bestPass(k, 0);
    const int32_t qs = V.y;
    B.z = 14 * ONE;
    if (q >= 0 && qs > 40) passTo(k, &PL[q], 1);
    else {
        int f = -1;
        int32_t fu = -1;
        for (int s = 1; s < 6; s++) { const gs_player_s *p = &PL[k->team * 6 + s]; if (!p->off && uOf(t, p->x) > fu) { fu = uOf(t, p->x); f = p->i; } }
        const int32_t tx = f >= 0 ? PL[f].x : k->x + t->dir * 260 * ONE, ty = f >= 0 ? PL[f].y : MID_Y * ONE;
        const int32_t d = clamp(fx_dist(tx - k->x, ty - k->y), 120 * ONE, 330 * ONE);
        kickToward(k, tx, ty, lobSpeed(d, PUNT_VZ, GRAV), PUNT_VZ);
        if (f >= 0) { B.passTo = f; PL[f].role = RO_RECEIVE; PL[f].tx = tx; PL[f].ty = ty; }
        STATS.lobs++;
    }
    k->state = ST_KICK; k->st = KICK_T;
}
/* the keeper's hands: a catch, a parry, or nothing */
static int keeperHands(gs_player_s *k)
{
    if (k->off || B.owner >= 0 || B.shot >= 0 || B.inNet) return 0;
    if (!(k->state == ST_NORMAL || k->state == ST_DIVE || k->state == ST_JUMP) || k->nogo > 0) return 0;
    if (!inOwnBox(k->team, k->x, k->y)) return 0;
    const int32_t reach = k->state == ST_DIVE ? 16 : 10;
    const int32_t rz = (B.z - k->z) >> 8;
    if (fx_abs(k->x - B.x) >= 10 * ONE || fx_abs(k->y - B.y) >= reach * ONE || rz < -2 || rz >= 34) return 0;
    const int32_t sp = speedOf(B.vx, B.vy);
    if (B.lastTeam == k->team && B.last != k->i && sp < FAST_BALL) { gain(k); k->state = ST_HOLD; k->holdT = 0; return 1; }
    if (sp < 560) { gain(k); k->state = ST_HOLD; k->holdT = 0; return 1; }
    const int32_t power = B.power, score = k->kpr * 16 + con_range(con, 64);
    const int wasShot = B.isShot;
    if (wasShot && score >= power + 14 && con_range(con, 100) < TIP_WIDE) {
        B.vx = -TM[k->team].dir * 150; B.vy = (B.y >= MID_Y * ONE ? 1 : -1) * (420 + con_range(con, 160)); B.vz = 300;
        B.last = k->i; B.lastTeam = k->team; B.passTo = -1; k->nogo = 8; B.isShot = 0; STATS.saves++; STATS.parries++;
        pop(k->x >> 8, k->y >> 8, "TIPPED", PAL.mint); play(SFX.save); touch();
        return 1;
    }
    if (score >= power + 14) { gain(k); k->state = ST_HOLD; k->holdT = 0; if (wasShot) { STATS.saves++; impact(2, 6); } pop(k->x >> 8, k->y >> 8, "SAVED", PAL.mint); play(SFX.save); return 1; }
    if (score >= power - 30) {
        if (con_range(con, 100) < PARRY_WIDE) { B.vx = -TM[k->team].dir * 150; B.vy = (B.y >= MID_Y * ONE ? 1 : -1) * (420 + con_range(con, 160)); }
        else { B.vx = -fx_mul(B.vx, 72); B.vy = con_between(con, -300, 301); }
        B.vz = 300; B.last = k->i; B.lastTeam = k->team; B.passTo = -1;
        k->nogo = 8; if (B.isShot) { STATS.saves++; STATS.parries++; } B.isShot = 0; pop(k->x >> 8, k->y >> 8, "PARRIED", PAL.mint); play(SFX.save); touch();
        return 1;
    }
    k->nogo = 20;
    return 0;
}

/* =====================================================================
   RULES
   Traps, headers, restarts, the regime and the clock.
   ===================================================================== */
static void possession(void)
{
    if (B.owner >= 0 || B.shot >= 0 || B.inNet || M.phase != PH_PLAY) return;
    if (keeperHands(keeperOf(0)) || keeperHands(keeperOf(1))) return;
    int best = -1, head = -1;
    int32_t bd = 1 << 30, hd = 1 << 30;
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        if (!canTouch(p)) continue;
        const int32_t dx = fx_abs(p->x - B.x), dy = fx_abs(p->y - B.y), rz = (B.z - p->z) >> 8;
        if (dx >= TRAP_DX * ONE || dy >= TRAP_DY * ONE) continue;
        if (rz >= -4 && rz < TRAP_Z) {
            const int32_t d = dx + dy;
            if (d < bd || (d == bd && best >= 0 && p->ctl > PL[best].ctl)) { bd = d; best = i; }
        } else if (rz >= HEAD_Z0 && rz <= HEAD_Z1) {
            const int32_t d = dx + dy;
            if (d < hd) { hd = d; head = i; }
        }
    }
    if (best >= 0) {
        gs_player_s *p = &PL[best];
        const int32_t sp = speedOf(B.vx, B.vy);
        if (B.isShot && sp > FAST_BALL && B.lastTeam != p->team && con_range(con, 256) > 112 + p->ctl * 9) {
            B.vx = -(B.vx >> 2) + con_between(con, -120, 121); B.vy = con_between(con, -200, 201); B.vz = 220; B.last = p->i; B.lastTeam = p->team; B.isShot = 0;
            p->nogo = 8; STATS.blocks++; playHit(SFX.thud); touch();
            return;
        }
        if (B.lastTeam != p->team && B.passTo >= 0) STATS.interceptions++;
        if (p->state == ST_JUMP && B.owner < 0 && !p->human && wantShotFrom(p)) { header(p, 1); return; }
        gain(p);
        return;
    }
    if (head >= 0) header(&PL[head], 0);
}
static int wantShotFrom(const gs_player_s *p) { return goalDist(p) < 170 && fx_abs((p->y >> 8) - MID_Y) < 90; }
static void header(gs_player_s *p, int volley)
{
    gs_team_s *t = &TM[p->team];
    if (wantShotFrom(p)) {
        const gs_player_s *kp = keeperOf(p->team ^ 1);
        const int32_t ty = ((kp->y >> 8) < MID_Y ? GOAL_Y1 - 10 : GOAL_Y0 + 10) + con_between(con, -12, 13);
        kickToward(p, (attackLine(t) + t->dir * 4) * ONE, ty * ONE, SHOT_BASE + p->pow * 18, volley ? 160 : 60);
        B.power = (SHOT_BASE + p->pow * 18) >> 3; B.shooter = p->i; B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1; B.isShot = 1; B.shotDist = goalDist(p); B.shotT = S.tick;
        t->shots++; STATS.shots++; if (B.onTarget) { t->onTarget++; STATS.onTarget++; }
    } else {
        dirTo(t->dir * 120 * ONE, (MID_Y * ONE - p->y) >> 1, 900);
        B.vx = V.x; B.vy = V.y; B.vz = 300; release(p, 0);
    }
    if (volley) STATS.volleys++; else STATS.headers++;
    playKick(SFX.kick);
}
static void goalLineOut(int side)
{
    const int32_t line = side ? RIGHT_X : LEFT_X;
    const int defending = TM[0].dir > 0 ? (side == 0 ? 0 : 1) : (side == 0 ? 1 : 0);
    const int32_t y = B.y >> 8;
    if (B.lastTeam == defending) restartAt(R_CORNER, defending ^ 1, line, y < MID_Y ? TOP_Y : BOT_Y);
    else restartAt(R_GOALKICK, defending, line, y);
}
static void touchlineOut(void)
{
    restartAt(R_THROW, B.lastTeam ^ 1, clamp(B.x >> 8, LEFT_X + 8, RIGHT_X - 8), (B.y >> 8) < MID_Y ? TOP_Y : BOT_Y);
}
static void restartAt(int kind, int team, int32_t x, int32_t y)
{
    if (M.so.on) { soResult(0, "MISSED"); return; }
    M.restart = kind; M.rteam = team; M.rx = x; M.ry = y;
    M.phase = PH_DEAD; M.t = DEAD_T;
    STATS.restarts[kind]++;
    B.owner = -1; B.passTo = -1; B.shot = -1;
    if (kind == R_FREEKICK) return;
    play(SFX.pip);
    banner(kind == R_THROW ? "THROW IN" : (kind == R_CORNER ? "CORNER" : "GOAL KICK"), PAL.white, TEAMS[TM[team].ti].short_, 1);
    M.bannerT = 50;
}
static void awardPenalty(int team)
{
    M.restart = R_PENALTY; M.rteam = team;
    M.phase = PH_DEAD; M.t = DEAD_T + 20;
    B.passTo = -1;
    STATS.penalties++; TM[team].pens++;
    STATS.restarts[R_PENALTY]++;
}
/* STATS.goalLog, the JavaScript's diagnostic strings for the match check, is
   not kept: nothing in the game reads it. */
static void goalScored(int side)
{
    if (M.so.on) { soResult(1, "SCORED"); return; }
    const int scoring = TM[0].dir > 0 ? (side == 1 ? 0 : 1) : (side == 1 ? 1 : 0);
    gs_team_s *t = &TM[scoring];
    t->score++; STATS.goals++;
    gs_player_s *by = B.last >= 0 ? &PL[B.last] : NULL;
    const int own = by != NULL && by->team != scoring;
    if (SEA.on && scoring == 0 && by != NULL && !own) SEA.sc[by->pid] = (uint8_t)mn(255, SEA.sc[by->pid] + 1);
    const int wasSuper = B.shot >= 0;
    if (wasSuper) { STATS.superGoals++; superEnd(1); }
    if (M.penLive > 0 && B.lastTeam == scoring) STATS.penGoals++;
    M.penLive = 0;
    if (nScorers < 24) {
        gs_scorer_s *s = &SCORERS[nScorers++];
        s->team = scoring; s->tag = by ? by->tag : "?"; s->month = M.month + M.half * 6; s->half = M.half; s->own = own; s->super_ = wasSuper;
    }
    M.phase = PH_GOAL; M.t = GOAL_T; M.kick = scoring ^ 1;
    B.owner = -1; B.passTo = -1;
    play(SFX.goal);
    char sub[TEXT_N];
    if (by) snprintf(sub, sizeof sub, "%s  %s", by->tag, SEASON.months[M.month + M.half * 6]); else sub[0] = 0;
    banner(own ? "OWN GOAL" : "GOAL!", PAL.gold, sub, 0);
    M.bannerT = 150; M.goalFlash = 30;
    impact(wasSuper ? 14 : 10, wasSuper ? 32 : 24);
    if (by && !own && !by->off) { by->state = ST_CELEB; by->st = CELEB_T; }
    for (int i = scoring * 6; i < scoring * 6 + 6; i++) if (&PL[i] != by && canAct(&PL[i]) && con_range(con, 2) == 0) { PL[i].state = ST_CELEB; PL[i].st = 80 + con_range(con, 60); }
}
static void regimeTick(void)
{
    const int32_t limit = SEASON.expireMonths * M.monthTicks;
    for (int i = 0; i < 2; i++) {
        gs_team_s *t = &TM[i];
        t->cleanT++;
        const int32_t after = regimeClean(t->points, t->cleanT, limit);
        if (after != t->points) {
            t->points = after; t->cleanT = 0; STATS.expiries++;
            play(SFX.expire);
            pop(i == 0 ? 60 : 260, -1, "POINT EXPIRED", PAL.mint);
        }
    }
}
static void weatherTick(void)
{
    const gs_weather_t *we = M.wea;
    if (we->windMax > 0) {
        if (--M.gustT <= 0) { M.gustOn = we->gust ? (M.gustOn ? 0 : 1) : 0; M.gustT = M.gustOn ? 120 : con_between(con, 300, 600); }
        const int32_t s = M.windStr * (M.gustOn ? 6 : 3);
        M.wx = (fx_cos(M.windAng) * s) >> 8; M.wy = (fx_sin(M.windAng) * s) >> 10;
    }
    if (we->boltMax > 0) {
        M.boltT--;
        if (M.boltT == 60) { M.warn = 60; play(SFX.warn); }
        if (M.warn > 0) M.warn--;
        if (M.boltT <= 0) {
            M.boltT = con_between(con, we->boltMin, we->boltMax + 1);
            M.flashT = 6; STATS.bolts++; play(SFX.zap);
            int zapped = 0;
            for (int i = 0; i < 12; i++) {
                gs_player_s *p = &PL[i];
                if (p->off || p->z > 0 || !inPuddle(p->x, p->y)) continue;
                if (B.owner == p->i) {
                    B.owner = -1; B.vz = 300; B.vx = con_between(con, -300, 301); B.vy = con_between(con, -300, 301); B.last = p->i; B.lastTeam = p->team;
                }
                p->state = ST_ZAP; p->st = ZAP_T; p->vx = 0; p->vy = 0; p->sta -= STA_ZAP; p->superArm = 0;
                STATS.zaps++;
                if (zapped++ == 0) pop(p->x >> 8, p->y >> 8, "ZAPPED", PAL.amber);
            }
        }
    }
    if (M.flashT > 0) M.flashT--;
    if (M.penLive > 0) M.penLive--;
}
static void tint(void)
{
    const gs_weather_t *we = M.wea;
    int32_t tr = we->tr, tg = we->tg, tb = we->tb;
    if (M.warn > 0) { tr = (tr * 200) >> 8; tg = (tg * 200) >> 8; tb = (tb * 210) >> 8; }
    if (M.flashT > 0) { tr = 400; tg = 400; tb = 420; }
    loadScenery(con, M.venue, tr, tg, tb);
}
