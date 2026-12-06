/* Goal Seek in C: BALL and the super shots, in the order
   games/goal-seek/game.js has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_ball.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   BALL
   ===================================================================== */
static void touch(void) { M.lastTouch = S.tick; }
/* impact: a few frames of hit pause and a rattle of the camera (draw only) */
static void impact(int32_t frz, int32_t shk) { if (frz > M.freeze) M.freeze = frz; if (shk > M.shake) M.shake = shk; }
static void gain(gs_player_s *p)
{
    B.owner = p->i; B.passTo = -1; B.last = p->i; B.lastTeam = p->team; B.shot = -1; B.isShot = 0; B.curlT = 0;
    B.vx = 0; B.vy = 0; B.vz = 0; p->holdT = 0; p->dashBall = 0; p->order = ORD_NONE;
    touch();
}
static void release(gs_player_s *p, int anim)
{
    B.owner = -1; B.last = p->i; B.lastTeam = p->team; p->nogo = KICK_NOGO; B.isShot = 0;
    if (anim) { p->state = p->state == ST_JUMP ? ST_JUMP : ST_KICK; p->st = KICK_T; p->airKick = p->z > 0; }
    touch();
}
static void kickToward(gs_player_s *p, int32_t tx, int32_t ty, int32_t speed, int32_t vz)
{
    dirTo(tx - B.x, ty - B.y, speed);
    B.vx = V.x; B.vy = V.y; B.vz = vz; B.curlT = 0;
    if (B.z < ONE) B.z = ONE;
    release(p, 1);
}
static void attachBall(gs_player_s *p)
{
    const int moveY = fx_abs(p->vy) > fx_abs(p->vx) + 32;
    B.x = p->x + (moveY ? 0 : p->face * DRIBBLE_X * ONE);
    B.y = p->y + (moveY ? sgn(p->vy) * DRIBBLE_Y * ONE : ONE);
    B.z = p->state == ST_THROW ? 20 * ONE : (p->state == ST_HOLD ? 8 * ONE : p->z);
    if (p->state == ST_HOLD) { B.x = p->x + TM[p->team].dir * 4 * ONE; B.y = p->y + ONE; }
    B.vx = p->vx; B.vy = p->vy; B.vz = 0;
}
static int ballPhysics(gs_ball_s *b, const gs_surface_t *su, int wind)
{
    if (b->z > 0 || b->vz > 0) {
        b->vz -= GRAV;
        b->x += b->vx; b->y += b->vy; b->z += b->vz;
        b->vx = (b->vx * su->air) >> 8; b->vy = (b->vy * su->air) >> 8;
        if (wind && b->z > 4 * ONE) { b->vx += M.wx; b->vy += M.wy; }
        if (b->z <= 0) {
            b->z = 0;
            if (b->vz < -BOUNCE_MIN) {
                const int32_t nv = ((-b->vz) * su->bounce) >> 8;
                b->vz = nv < BOUNCE_MIN ? 0 : nv;
                b->vx = (b->vx * 240) >> 8; b->vy = (b->vy * 240) >> 8;
                return 1;
            }
            b->vz = 0;
        }
    } else {
        b->x += b->vx; b->y += b->vy;
        const int32_t keep = (M.pud && wind && inPuddle(b->x, b->y)) ? su->puddle : su->roll;
        b->vx = (b->vx * keep) >> 8; b->vy = (b->vy * keep) >> 8;
        if (fx_abs(b->vx) + fx_abs(b->vy) < BALL_STOP) { b->vx = 0; b->vy = 0; }
    }
    return 0;
}
/* Goals, posts, the bar, the net and the lines. px0 is the ball's x before the step. */
static void ballEdges(int32_t px0)
{
    const int32_t x = B.x >> 8, y = B.y >> 8, z = B.z >> 8;
    if (B.inNet) {
        const gs_goal_s *g = &GOALF[B.inNet - 1];
        const int32_t back = g->back, line = g->line, inward = B.inNet == 1 ? 1 : -1;
        if ((B.inNet == 1 && x <= back + 2) || (B.inNet == 2 && x >= back - 2)) { B.x = (back + inward * 2) * ONE; B.vx = -(B.vx >> 2); }
        if (y <= GOAL_Y0 + 1) { B.y = (GOAL_Y0 + 2) * ONE; B.vy = -(B.vy >> 1); }
        if (y >= GOAL_Y1 - 1) { B.y = (GOAL_Y1 - 2) * ONE; B.vy = -(B.vy >> 1); }
        if (z >= BAR_Z - 2) { B.z = (BAR_Z - 3) * ONE; B.vz = -(fx_abs(B.vz) >> 1); }
        if ((B.inNet == 1 && x > line - 1) || (B.inNet == 2 && x < line + 1)) { B.x = (line + (B.inNet == 1 ? -2 : 2)) * ONE; B.vx = 0; }
        return;
    }
    if (M.phase != PH_PLAY && M.phase != PH_SO_FLY) return;
    for (int side = 0; side < 2; side++) {
        const int32_t line = side ? RIGHT_X : LEFT_X, lp = line * ONE;
        const int crossed = side ? (px0 <= lp && B.x > lp) : (px0 >= lp && B.x < lp);
        if (!crossed) continue;
        if (y > GOAL_Y0 + 1 && y < GOAL_Y1 - 1 && z < BAR_Z - 1) { B.inNet = side + 1; goalScored(side); return; }
        if ((fx_abs(y - GOAL_Y0) <= 2 || fx_abs(y - GOAL_Y1) <= 2) && z <= BAR_Z) {
            B.x = px0; B.vx = -((B.vx * 3) >> 2); B.vy += (y < MID_Y ? -1 : 1) * 96;
            STATS.posts++; play(SFX.post); pop(x, y, "POST!", PAL.amber); touch(); impact(4, 10);
            return;
        }
        if (y > GOAL_Y0 && y < GOAL_Y1 && z >= BAR_Z - 1 && z <= BAR_Z + 4) {
            B.x = px0; B.vx = -(B.vx >> 1); B.vz = fx_abs(B.vz) >> 1;
            STATS.posts++; play(SFX.post); pop(x, y, "BAR!", PAL.amber); touch(); impact(4, 10);
            return;
        }
    }
    if (x < LEFT_X - 3 || x > RIGHT_X + 3) { goalLineOut(x < LEFT_X ? 0 : 1); return; }
    if (y < TOP_Y - 3 || y > BOT_Y + 3) touchlineOut();
}
static void ballStep(void)
{
    const int32_t px0 = B.x;
    if (B.owner >= 0) {
        attachBall(&PL[B.owner]);
        if (M.phase == PH_PLAY && PL[B.owner].state != ST_HOLD) ballEdges(px0);
        return;
    }
    if (B.shot >= 0) { superStep(); ballEdges(px0); return; }
    const int bounced = ballPhysics(&B, M.surf, 1);
    if (B.passTo >= 0 && B.vx == 0 && B.vy == 0 && B.z == 0) B.passTo = -1;
    if (bounced && B.vz > 160 && S.bounceT != S.tick) { S.bounceT = S.tick; play(SFX.bounce); if (M.wea->rain && inPuddle(B.x, B.y)) dust(B.x, B.y, 1); }
    if (B.curlT > 0) { B.curlT--; B.vy += B.curl; }
    ballEdges(px0);
    if (M.phase == PH_DEAD || M.phase == PH_GOAL) { B.vx = (B.vx * 248) >> 8; B.vy = (B.vy * 248) >> 8; }
    B.spin += fx_abs(B.vx) + fx_abs(B.vy);
}

/* ===== super shots ===== */
static void superRelease(gs_player_s *p)
{
    gs_team_s *t = &TM[p->team];
    const int k = p->shot;
    const gs_player_s *keeper = keeperOf(p->team ^ 1);
    t->allow--; t->supers++; STATS.supers++; STATS.superByShot[k]++;
    const int32_t flags = SHOTS.flags[k];
    int32_t ty;
    if ((flags & GS_ASSET_SF_A) || p->aimV == 0) ty = (keeper->y >> 8) < MID_Y ? GOAL_Y1 - 10 : GOAL_Y0 + 10;
    else ty = p->aimV < 0 ? GOAL_Y0 + 10 : GOAL_Y1 - 10;
    ty += con_between(con, -4, 5);
    memset(SHST, 0, sizeof SHST);
    SHST[0] = B.x; SHST[1] = B.y; SHST[2] = mx(B.z, 2 * ONE);
    SHST[6] = (attackLine(t) + t->dir * 6) * ONE; SHST[7] = ty * ONE; SHST[8] = SHOTS.tz[k] * ONE;
    SHST[9] = t->dir; SHST[10] = (ty * ONE > B.y) ? -1 : 1;
    shotStart(SHOTS.segs, SHOTS.off[k], SHST);
    B.shot = k; B.shotTeam = p->team; B.flags = flags; B.power = SHOTS.power[k]; B.hitMask = 0; B.relaunch = (flags & GS_ASSET_SF_R) != 0;
    B.shooter = p->i; B.onTarget = 1; B.passTo = -1;
    B.x = SHST[0]; B.y = SHST[1]; B.z = SHST[2];
    release(p, 1);
    t->shots++; t->onTarget++; STATS.shots++; STATS.onTarget++;
    play(SFX.super_);
    banner(SHOTS.names[k], PAL.gold, p->tag, 1);
}
static void superEnd(int keepVel)
{
    B.shot = -1;
    if (!keepVel) { B.vx = 0; B.vy = 0; B.vz = 0; }
}
static void superStep(void)
{
    const int k = B.shot;
    const int alive = shotTick(SHOTS.segs, SHOTS.off[k], SHOTS.len[k], SHST);
    B.vx = SHST[0] - B.x; B.vy = SHST[1] - B.y; B.vz = SHST[2] - B.z;
    B.x = SHST[0]; B.y = SHST[1]; B.z = SHST[2];
    B.spin += 900;
    if ((S.tick & 1) == 0) {
        const int32_t f = B.flags;
        trail(B.x, B.y, B.z, (f & GS_ASSET_SF_F) ? 1 : ((f & GS_ASSET_SF_I) ? 2 : ((f & GS_ASSET_SF_T) ? 3 : 0)));
    }
    const int opp = B.shotTeam ^ 1;
    /* outfield players in the way */
    for (int i = opp * 6 + 1; i < opp * 6 + 6; i++) {
        gs_player_s *q = &PL[i];
        if (q->off || isDown(q) || (B.hitMask & (1 << i))) continue;
        if (fx_abs(q->x - B.x) >= 8 * ONE || fx_abs(q->y - B.y) >= 7 * ONE) continue;
        const int32_t rz = (B.z - q->z) >> 8;
        if (rz < 0 || rz > 26) continue;
        B.hitMask |= (1 << i);
        if (B.flags & GS_ASSET_SF_P) continue;
        if (B.flags & GS_ASSET_SF_K) { knockDown(q, sgn(B.vx), STA_CLEAN); continue; }
        if (con_range(con, 256) < 48 + q->tkl * 6) {
            superEnd(1); B.vx = -(B.vx >> 2); B.vy = con_between(con, -200, 201); B.vz = 200;
            B.last = q->i; B.lastTeam = q->team; STATS.blocks++; play(SFX.thud); pop(q->x >> 8, q->y >> 8, "BLOCKED", PAL.white); touch();
            return;
        }
        knockDown(q, sgn(B.vx), STA_CLEAN);
    }
    /* the keeper */
    gs_player_s *kp = keeperOf(opp);
    if (!(B.hitMask & (1 << kp->i)) && !kp->off && kp->state != ST_KNOCK && kp->state != ST_LIE && kp->state != ST_GETUP) {
        const int32_t dy = kp->state == ST_DIVE ? 16 : 10;
        const int32_t rz = (B.z - kp->z) >> 8;
        if (fx_abs(kp->x - B.x) < 10 * ONE && fx_abs(kp->y - B.y) < dy * ONE && rz >= -2 && rz < 34) {
            B.hitMask |= (1 << kp->i);
            if ((B.flags & GS_ASSET_SF_W) && kp->kpr < 13) {
                knockDown(kp, TM[B.shotTeam].dir, STA_CLEAN);
                kp->vx = TM[B.shotTeam].dir * 520;
                pop(kp->x >> 8, kp->y >> 8, "CARRIED IN", PAL.gold);
            } else {
                int32_t power = B.power;
                if (B.flags & GS_ASSET_SF_G) power += 32;
                if (B.flags & GS_ASSET_SF_S) power += 40;
                const int32_t score = kp->kpr * 16 + con_range(con, 64);
                if (score >= power) {
                    const int caught = score >= power + 32;
                    if (B.relaunch) {
                        /* it comes back: once more at the other post */
                        B.relaunch = 0; B.hitMask = 0;
                        SHST[7] = SHST[7] < MID_Y * ONE ? (GOAL_Y1 - 10) * ONE : (GOAL_Y0 + 10) * ONE;
                        SHST[11] = SHOTS.len[k] - 1;
                        shotStart(SHOTS.segs, SHOTS.off[k], SHST);
                        pop(kp->x >> 8, kp->y >> 8, "REOPENED", PAL.red); play(SFX.save);
                        return;
                    }
                    superEnd(0);
                    STATS.saves++;
                    if (caught) { gain(kp); kp->state = ST_HOLD; kp->holdT = 0; pop(kp->x >> 8, kp->y >> 8, "SAVED", PAL.mint); }
                    else {
                        STATS.parries++; B.vx = -(fx_mul(B.vx, 80)); B.vy = con_between(con, -280, 281); B.vz = 320; B.last = kp->i; B.lastTeam = kp->team;
                        touch(); pop(kp->x >> 8, kp->y >> 8, "PARRIED", PAL.mint);
                    }
                    play(SFX.save);
                    return;
                }
            }
        }
    }
    if (!alive) superEnd(1);
}
