/* Goal Seek in C: AI, in the order games/goal-seek/game.js has it.
   Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_ai.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   AI
   Each side thinks every DECIDE ticks, the two sides three ticks apart:
   who presses, who covers, who marks, who chases a loose ball, where
   everybody else stands. The ball carrier decides in the same pass.
   Chasers and pressers re-aim every tick; everybody else walks to the
   point they were given.
   ===================================================================== */
static void anchor(const gs_team_s *t, gs_player_s *p, int phase)
{
    const int s = p->slot;
    const int32_t bu = uOf(t, B.x), bv = (B.y >> 8) - MID_Y;
    int32_t u = FORM[s][0];
    if (s > 0) {
        u += ((bu - 448) * 96) >> 8;
        u += TACTIC[t->tactic] + t->line + (phase > 0 ? 32 : (phase < 0 ? -24 : 0));
        u = clamp(u, FORM_LO[s], FORM_HI[s]);
    }
    int32_t v = FORM[s][1] + ((bv * 80) >> 8);
    v = clamp(v, TOP_Y + 14 - MID_Y, BOT_Y - 14 - MID_Y);
    p->ax = (t->dir > 0 ? LEFT_X + u : RIGHT_X - u) * ONE;
    p->ay = (MID_Y + v) * ONE;
}
static int nearestOpp(const gs_player_s *p, int32_t maxD)
{
    int best = -1;
    int32_t bd = maxD;
    const int o = p->team ^ 1;
    for (int i = o * 6; i < o * 6 + 6; i++) {
        const gs_player_s *q = &PL[i];
        if (q->off || isDown(q)) continue;
        const int32_t d = fx_dist(q->x - p->x, q->y - p->y);
        if (d < bd) { bd = d; best = i; }
    }
    V.x = bd;
    return best;
}
static int nearestTo(int32_t x, int32_t y, int team, int32_t maxD)
{
    int best = -1;
    int32_t bd = maxD;
    for (int i = team * 6; i < team * 6 + 6; i++) {
        const gs_player_s *q = &PL[i];
        if (q->off || isDown(q)) continue;
        const int32_t d = fx_dist(q->x - x, q->y - y);
        if (d < bd) { bd = d; best = i; }
    }
    return best;
}
static int laneBlocked(const gs_player_s *p, const gs_player_s *q)
{
    const int32_t dx = q->x - p->x, dy = q->y - p->y, len = fx_dist(dx, dy);
    if (len < ONE) return 0;
    const int o = p->team ^ 1;
    for (int i = o * 6; i < o * 6 + 6; i++) {
        const gs_player_s *r = &PL[i];
        if (r->off || isDown(r)) continue;
        const int32_t rx = r->x - p->x, ry = r->y - p->y;
        const int32_t along = fx_div(fx_mul(rx, dx) + fx_mul(ry, dy), len);
        if (along < -2 * ONE || along > len - 4 * ONE) continue;
        const int32_t across = fx_abs(fx_div(fx_mul(rx, dy) - fx_mul(ry, dx), len));
        if (across < 10 * ONE) return 1;
    }
    return 0;
}
/* the best team-mate to pass to; with a facing, only those in front of it */
static int bestPass(const gs_player_s *p, int32_t face)
{
    const gs_team_s *t = &TM[p->team];
    int best = -1;
    int32_t bs = -100000;
    for (int i = p->team * 6; i < p->team * 6 + 6; i++) {
        const gs_player_s *q = &PL[i];
        if (q == p || q->off || isDown(q)) continue;
        const int32_t dx = q->x - p->x, dy = q->y - p->y, d = fx_dist(dx, dy) >> 8;
        if (d < 28 || d > 330) continue;
        const int32_t qx = q->x >> 8, qy = q->y >> 8;
        if (qx < LEFT_X + 6 || qx > RIGHT_X - 6 || qy < TOP_Y + 4 || qy > BOT_Y - 4) continue;
        if (face && sgn(dx) != face && fx_abs(dx) > fx_abs(dy) >> 1) continue;
        const int32_t gain = (uOf(t, q->x) - uOf(t, p->x));
        nearestOpp(q, 64 * ONE);
        const int32_t open = V.x >> 8;
        int32_t score = gain + open * 2 - (d >> 2);
        if (q->pos == POS_GK) score -= 160;
        if (laneBlocked(p, q)) score -= 120;
        if (q->captain && t->human) score += 24;
        if (score > bs) { bs = score; best = i; }
    }
    V.y = bs;
    return best;
}
/* B with a direction held: the mate best lined up with the stick (a cone by dot product), or -1 */
static int stickPass(const gs_player_s *p, int32_t sx, int32_t sy)
{
    const gs_team_s *t = &TM[p->team];
    const int diag = sx != 0 && sy != 0;
    int best = -1;
    int32_t bs = -100000;
    for (int i = p->team * 6; i < p->team * 6 + 6; i++) {
        const gs_player_s *q = &PL[i];
        if (q == p || q->off || isDown(q)) continue;
        const int32_t dx = q->x - p->x, dy = q->y - p->y, d = fx_dist(dx, dy) >> 8;
        if (d < 28 || d > 330) continue;
        const int32_t qx = q->x >> 8, qy = q->y >> 8;
        if (qx < LEFT_X + 6 || qx > RIGHT_X - 6 || qy < TOP_Y + 4 || qy > BOT_Y - 4) continue;
        const int32_t dot = (dx >> 8) * sx + (dy >> 8) * sy;
        if (dot <= 0) continue;
        const int32_t cosv = diag ? ((fx_div(dot, d) * 181) >> 8) : fx_div(dot, d);
        if (cosv < 150) continue;
        nearestOpp(q, 64 * ONE);
        const int32_t open = V.x >> 8;
        int32_t score = cosv * 2 + open * 2 - (d >> 2);
        if (q->pos == POS_GK) score -= 160;
        if (laneBlocked(p, q)) score -= 120;
        if (q->captain && t->human) score += 24;
        if (score > bs) { bs = score; best = i; }
    }
    return best;
}
static void passTo(gs_player_s *p, gs_player_s *q, int forceLob)
{
    const int32_t d = fx_dist(q->x - p->x, q->y - p->y);
    const int lob = forceLob || (d > 190 * ONE) || laneBlocked(p, q);
    int32_t speed, vz, n;
    if (lob) {
        vz = d > 260 * ONE ? PUNT_VZ : LOB_VZ;
        speed = lobSpeed(d, vz, GRAV);
        n = fx_div(2 * vz, GRAV) >> 8;
        STATS.lobs++;
    } else {
        speed = rollSpeed(d, M.surf->roll, PASS_END, PASS_MIN, PASS_MAX);
        vz = 0;
        n = fx_div(d, speed) >> 8;
    }
    /* lead the runner */
    const int32_t lead = clamp(n, 0, 40);
    const int32_t tx = clamp(q->x + q->vx * lead, (LEFT_X + 10) * ONE, (RIGHT_X - 10) * ONE), ty = clamp(q->y + q->vy * lead, (TOP_Y + 6) * ONE, (BOT_Y - 6) * ONE);
    if (lob) speed = lobSpeed(fx_dist(tx - p->x, ty - p->y), vz, GRAV);
    kickToward(p, tx, ty, speed, vz);
    B.passTo = q->i; B.power = speed >> 3; B.onTarget = 0;
    q->role = RO_RECEIVE; q->tx = tx; q->ty = ty; q->order = ORD_NONE;
    STATS.passes++;
    playKick(SFX.pass);
}
static void shoot(gs_player_s *p, int32_t aimV, int dashBonus)
{
    gs_team_s *t = &TM[p->team];
    const gs_player_s *kp = keeperOf(p->team ^ 1);
    int32_t ty;
    if (aimV < 0) ty = GOAL_Y0 + 6;
    else if (aimV > 0) ty = GOAL_Y1 - 6;
    else ty = (kp->y >> 8) < MID_Y ? GOAL_Y1 - 7 : GOAL_Y0 + 7;
    const int32_t gd = goalDist(p);
    nearestOpp(p, 30 * ONE);
    const int32_t jit = 24 - p->ctl + (gd >> 4) + (V.x < 30 * ONE ? 6 : 0);
    ty += con_between(con, -jit, jit + 1);
    const int32_t speed = SHOT_BASE + p->pow * SHOT_POW + (dashBonus ? DASH_SHOT : 0);
    int32_t vz = con_between(con, SHOT_VZ_LO, SHOT_VZ_HI);
    if (gd < 90) vz = vz >> 1;
    if (gd > 240) vz += 140;
    kickToward(p, (attackLine(t) + t->dir * 4) * ONE, ty * ONE, speed, vz);
    B.power = speed >> 3; B.shooter = p->i; B.passTo = -1; B.shotDist = gd; B.shotT = S.tick; B.isShot = 1;
    B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1;
    t->shots++; STATS.shots++;
    if (B.onTarget) { t->onTarget++; STATS.onTarget++; }
    play(SFX.shot);
}
static int wantSuper(const gs_player_s *p)
{
    const gs_team_s *t = &TM[p->team];
    const int32_t gd = goalDist(p);
    return t->allow > 0 && gd >= 90 && gd <= 250 && fx_abs((p->y >> 8) - MID_Y) < 100;
}
/* the carrier, AI side */
static void carrierThink(gs_player_s *p)
{
    const gs_team_s *t = &TM[p->team];
    if (p->state != ST_NORMAL) return;
    const int32_t gd = goalDist(p), across = fx_abs((p->y >> 8) - MID_Y);
    /* orders from the captain first */
    if (p->order == ORD_SHOOT) { p->order = ORD_NONE; if (wantSuper(p) && con_range(con, 16) < 10) { p->superArm = 1; jump(p); } else shoot(p, 0, 0); return; }
    if (p->order == ORD_PASS) { p->order = ORD_NONE; gs_player_s *c = captainOf(); if (!c->off && !isDown(c)) { passTo(p, c, 0); return; } }
    const int near = nearestOpp(p, 200 * ONE);
    const int32_t nd = V.x;
    const int pressure = near >= 0 && nd < 26 * ONE;
    const int32_t range = p->pos == POS_DEF ? 130 : t->shootDist;
    /* anybody carrying it into range may spend the allowance, defenders included */
    if (wantSuper(p) && con_range(con, p->pos == POS_FWD ? 128 : 160) < t->superUse) { p->superArm = 1; jump(p); return; }
    if (gd < range && across < 118) {
        if (gd < range - 36 || (pressure && gd < range - 10) || con_range(con, 6) == 0) { shoot(p, 0, p->dash != 0); return; }
    }
    const int q = bestPass(p, 0);
    const int32_t qs = V.y;
    if (q >= 0 && (pressure ? qs > -60 : (qs > 40 && con_range(con, 96) < t->passRate))) { passTo(p, &PL[q], 0); return; }
    if (p->holdT > CARRY_MAX && q >= 0) { passTo(p, &PL[q], 0); return; }
    if (p->holdT > CARRY_MAX + 60) { shoot(p, 0, 0); return; }
    /* dribble at goal, around whoever is in the way */
    const int32_t tx = (attackLine(t) - t->dir * 30) * ONE;
    int32_t ty = (MID_Y + (((p->y >> 8) - MID_Y) >> 1)) * ONE;
    if (near >= 0 && nd < 48 * ONE) {
        const gs_player_s *q2 = &PL[near];
        if ((q2->x - p->x) * t->dir > 0) ty = p->y + (q2->y < p->y ? 40 : -40) * ONE;
    }
    p->tx = tx; p->ty = clamp(ty, (TOP_Y + 12) * ONE, (BOT_Y - 12) * ONE);
    p->dash = (gd < 300 && nd > 40 * ONE && p->sta > 40) ? 1 : 0;
}
static void teamThink(int ti)
{
    gs_team_s *t = &TM[ti];
    gs_player_s *cap = captainOf();
    const int ownBall = B.owner >= 0 ? PL[B.owner].team == ti : (B.passTo >= 0 && PL[B.passTo].team == ti);
    const int oppBall = B.owner >= 0 && PL[B.owner].team != ti;
    const int phase = ownBall ? 1 : (oppBall ? -1 : 0);
    for (int s = 0; s < 6; s++) anchor(t, &PL[ti * 6 + s], phase);
    for (int s = 1; s < 6; s++) {
        gs_player_s *p = &PL[ti * 6 + s];
        if (p->off) continue;
        if (p->role == RO_RECEIVE && B.passTo == p->i && B.owner < 0) continue;
        p->role = RO_HOLD; p->tx = p->ax; p->ty = p->ay; p->dash = p->human ? p->dash : 0;
    }
    if (M.phase != PH_PLAY) return;
    const gs_player_s *humanCap = t->human && !M.aiCap ? cap : NULL;
    if (ownBall) {
        if (B.owner >= 0) {
            gs_player_s *c = &PL[B.owner];
            if (c != humanCap) { c->role = RO_CARRY; if (c->pos != POS_GK) carrierThink(c); }
        }
        for (int s = 1; s < 6; s++) {
            gs_player_s *p = &PL[ti * 6 + s];
            if (p->off || p->role != RO_HOLD || p == humanCap) continue;
            p->role = RO_SUPPORT;
            int32_t tx = p->ax, ty = p->ay;
            if (p->pos == POS_FWD && B.owner >= 0 && uOf(t, PL[B.owner].x) > 300) tx += t->dir * 40 * ONE;
            const int near = nearestOpp(p, 28 * ONE);
            if (near >= 0) ty += (PL[near].y < p->y ? 22 : -22) * ONE;
            if (B.owner >= 0) {
                const gs_player_s *c = &PL[B.owner];
                if (fx_dist(c->x - tx, c->y - ty) < 40 * ONE) ty += (ty < c->y ? -36 : 36) * ONE;
            }
            p->tx = tx; p->ty = clamp(ty, (TOP_Y + 10) * ONE, (BOT_Y - 10) * ONE);
        }
        return;
    }
    if (oppBall && PL[B.owner].state == ST_HOLD) {
        /* their keeper has it: everybody out of his box */
        const int32_t limit = PITCH_L - BOX_D - 12;
        for (int s = 1; s < 6; s++) {
            gs_player_s *p = &PL[ti * 6 + s];
            if (p->off || p == humanCap) continue;
            if (uOf(t, p->ax) > limit) p->ax = (t->dir > 0 ? LEFT_X + limit : RIGHT_X - limit) * ONE;
            p->tx = p->ax; p->ty = p->ay;
        }
        return;
    }
    if (oppBall) {
        const gs_player_s *c = &PL[B.owner];
        int first = -1, second = -1;
        int32_t d1 = 1 << 30, d2 = 1 << 30;
        for (int s = 1; s < 6; s++) {
            const gs_player_s *p = &PL[ti * 6 + s];
            if (p->off || isDown(p)) continue;
            int32_t d = fx_dist(p->x - c->x, p->y - c->y);
            if (p == humanCap) d -= 24 * ONE;
            if (d < d1) { second = first; d2 = d1; first = p->i; d1 = d; } else if (d < d2) { second = p->i; d2 = d; }
        }
        if (first >= 0 && &PL[first] == humanCap) { first = second; second = -1; }
        if (first >= 0) PL[first].role = RO_PRESS;
        if (second >= 0 && &PL[second] != humanCap) {
            gs_player_s *p = &PL[second];
            const int32_t g = ownLine(t) * ONE;
            p->role = RO_COVER;
            dirTo(g - c->x, MID_Y * ONE - c->y, 40 * ONE);
            p->tx = c->x + V.x; p->ty = c->y + V.y;
        }
        int32_t taken = 0;
        for (int s = 1; s < 6; s++) {
            gs_player_s *p = &PL[ti * 6 + s];
            if (p->off || p->role != RO_HOLD || p == humanCap || p->pos == POS_FWD) continue;
            int best = -1;
            int32_t bd = 120 * ONE;
            const int o = ti ^ 1;
            for (int i = o * 6 + 1; i < o * 6 + 6; i++) {
                const gs_player_s *q = &PL[i];
                if (q->off || q->i == B.owner || (taken & (1 << i))) continue;
                const int32_t d = fx_dist(q->x - p->ax, q->y - p->ay);
                if (d < bd) { bd = d; best = i; }
            }
            if (best >= 0) {
                taken |= (1 << best);
                const gs_player_s *q = &PL[best];
                p->role = RO_MARK; p->tx = q->x - t->dir * 12 * ONE; p->ty = q->y;
            }
        }
        return;
    }
    /* loose: the quickest to it chases, the next covers */
    int first = -1;
    int32_t d1 = 1 << 30, capD = 1 << 30;
    const int32_t bx = B.x + B.vx * 6, by = B.y + B.vy * 6;
    for (int s = 1; s < 6; s++) {
        const gs_player_s *p = &PL[ti * 6 + s];
        if (p->off || isDown(p)) continue;
        const int32_t d = fx_div(fx_dist(p->x - bx, p->y - by), mx(p->top, 64));
        if (p == humanCap) { capD = d; continue; }
        if (d < d1) { d1 = d; first = p->i; }
    }
    if (first >= 0 && (humanCap == NULL || d1 < capD + 8 * ONE || fx_dist(PL[first].x - bx, PL[first].y - by) < 40 * ONE)) PL[first].role = RO_CHASE;
}
/* an AI defender close enough to the carrier goes in, cleanly if he can */
static void tryTackle(gs_player_s *p, const gs_player_s *c, int32_t reach)
{
    const gs_team_s *t = &TM[p->team];
    if (p->tackCD > 0 || c->state == ST_HOLD || c->state == ST_THROW || c->off) return;
    const int32_t dx = c->x - p->x, dy = c->y - p->y, d = fx_dist(dx, dy);
    if (d >= reach * ONE || fx_abs(dy) >= 10 * ONE) return;
    if (fromBehind(p, c) && con_range(con, 16) >= t->dirty) { p->tackCD = 10; return; }
    p->face = sgn(dx) ? sgn(dx) : p->face;
    if (d < 18 * ONE && fx_abs(dy) < 6 * ONE && con_range(con, 3) == 0) startCharge(p);
    else startSlide(p);
    p->tackCD = TACKLE_CD + con_range(con, 40);
}
static void aiPlayer(gs_player_s *p)
{
    if (p->off || p->pos == POS_GK) return;
    if (!(p->state == ST_NORMAL)) { p->wx = 0; p->wy = 0; return; }
    const gs_team_s *t = &TM[p->team];
    switch (p->role) {
    case RO_CHASE:
        if (B.owner >= 0 && PL[B.owner].team == p->team) { steer(p, p->ax, p->ay); break; }
        steer(p, B.x + B.vx * 6, B.y + B.vy * 6);
        if (B.owner < 0 && B.shot < 0 && B.z > 10 * ONE && B.z < 28 * ONE && fx_dist(B.x - p->x, B.y - p->y) < 22 * ONE && B.vz < 0 && con_range(con, 8) == 0) jump(p);
        break;
    case RO_PRESS: {
        if (B.owner < 0 || PL[B.owner].team == p->team) { steer(p, p->ax, p->ay); break; }
        const gs_player_s *c = &PL[B.owner];
        steer(p, c->x + c->vx * 4, c->y + c->vy * 4);
        tryTackle(p, c, t->press);
        break;
    }
    case RO_RECEIVE:
        if (B.passTo != p->i || B.owner >= 0) { p->role = RO_HOLD; steer(p, p->ax, p->ay); break; }
        if (fx_dist(B.x - p->x, B.y - p->y) < 40 * ONE || speedOf(B.vx, B.vy) < 360) steer(p, B.x + B.vx * 3, B.y + B.vy * 3);
        else steer(p, p->tx, p->ty);
        break;
    case RO_CARRY:
        if (B.owner != p->i) { p->role = RO_HOLD; steer(p, p->ax, p->ay); break; }
        steer(p, p->tx, p->ty);
        break;
    default:
        steer(p, p->tx, p->ty);
        if ((p->role == RO_MARK || p->role == RO_COVER) && B.owner >= 0 && PL[B.owner].team != p->team) tryTackle(p, &PL[B.owner], 20);
    }
}
