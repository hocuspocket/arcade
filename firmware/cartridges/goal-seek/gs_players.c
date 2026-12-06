/* Goal Seek in C: PLAYERS, in the order games/goal-seek/game.js has them.
   Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_players.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   PLAYERS
   ===================================================================== */
static int knockDown(gs_player_s *q, int32_t dir, int32_t cost)
{
    if (q->off || q->inv > 0 || q->state == ST_KNOCK || q->state == ST_LIE || q->state == ST_GETUP || q->state == ST_ZAP) return 0;
    if (B.owner == q->i) {
        B.owner = -1; B.vx = dir * 220 + (q->vx >> 1); B.vy = con_between(con, -160, 161); B.vz = 200; B.last = q->i; B.lastTeam = q->team;
        q->nogo = LOSE_NOGO;
    }
    q->state = ST_KNOCK; q->st = 0; q->vz = KNOCK_VZ; q->vx = dir * KNOCK_V; q->vy = 0; q->z = mx(q->z, ONE); q->flash = 16;
    q->sta -= cost; q->order = ORD_NONE; q->superArm = 0;
    STATS.knockdowns++; playHit(SFX.thud); dust(q->x, q->y, 0); impact(3, 8);
    touch();
    return 1;
}
static void signOff(gs_player_s *p)
{
    char text[TEXT_N];
    p->off = 1; p->state = ST_OFF; p->vx = 0; p->vy = 0; p->z = 0;
    p->x = (MID_X - 72 + (p->team * 6 + p->slot) * 12) * ONE; p->y = (BOT_Y + 20) * ONE;
    STATS.signedOff++; play(SFX.signoff);
    snprintf(text, sizeof text, "%s SIGNED OFF", p->tag);
    pop(p->x >> 8, (BOT_Y - 6), text, PAL.red);
}
static int32_t topSpeed(const gs_player_s *p)
{
    int32_t s = p->top;
    if (p->state == ST_NORMAL && p->dash) s = (s * DASH_MUL) >> 8;
    if (B.owner == p->i) s = (s * CARRY_MUL) >> 8;
    if (p->sta <= 0 && p->captain) s = (s * SLUMP_MUL) >> 8;
    if (M.pud && M.surfKind != SURF_ICE && inPuddle(p->x, p->y)) s = (s * PUDDLE_MUL) >> 8;
    return s;
}
static void steer(gs_player_s *p, int32_t tx, int32_t ty)
{
    const int32_t top = topSpeed(p);
    const int32_t d = dirTo(tx - p->x, ty - p->y, top);
    if (d < 5 * ONE) { p->wx = 0; p->wy = 0; return; }
    if (d < 24 * ONE) { p->wx = fx_div(fx_mul(V.x, d), 24 * ONE); p->wy = fx_div(fx_mul(V.y, d), 24 * ONE); return; }
    p->wx = V.x; p->wy = V.y;
}
static void jump(gs_player_s *p)
{
    p->state = ST_JUMP; p->vz = JUMP_VZ; p->z = ONE; p->st = 0; p->airKick = 0;
    play(SFX.jump);
}
static void startSlide(gs_player_s *p)
{
    p->state = ST_SLIDE; p->st = SLIDE_T; p->hitBall = 0; p->hitMask = 0;
    const int32_t sv = (SLIDE_V * M.surf->slide) >> 8;
    p->vx = p->face * sv; p->vy = p->wy >> 1;
    STATS.slides++; play(SFX.tackle); dust(p->x, p->y, 0);
}
static void startCharge(gs_player_s *p)
{
    p->state = ST_CHARGE; p->st = CHARGE_T; p->hitMask = 0;
    p->vx = p->face * CHARGE_V; p->vy = p->wy >> 1;
    STATS.charges++; play(SFX.charge);
}
static void foul(gs_player_s *p, gs_player_s *q, const char *why)
{
    gs_team_s *t = &TM[p->team];
    if (!why) why = "FOUL";
    M.cardT = 100; M.cardX = (p->x >> 8) + (p->x > q->x ? 26 : -26); M.cardY = p->y >> 8; M.cardCol = PAL.gold;
    const int32_t add = inOwnBox(p->team, q->x, q->y) ? SEASON.box : SEASON.foul;
    char text[TEXT_N];
    t->fouls++; t->cleanT = 0; STATS.fouls++;
    const int32_t after = regimeFoul(t->points, add, SEASON.threshold);
    if (after < 0) {
        t->points = 0;
        play(SFX.penalty);
        M.cardCol = PAL.red;
        snprintf(text, sizeof text, "%s: %s REACHED %d POINTS", why, TEAMS[t->ti].short_, (int)SEASON.threshold);
        banner("\302\243" "200 PENALTY", PAL.red, text, 0);
        awardPenalty(q->team);
    } else {
        t->points = after;
        play(SFX.foul);
        snprintf(text, sizeof text, "FOUL +%d", (int)add);
        pop(q->x >> 8, q->y >> 8, text, PAL.red);
        snprintf(text, sizeof text, "%s FOUL", TEAMS[t->ti].short_);
        banner(why, PAL.red, text, 1);
        if (M.phase == PH_PLAY) restartAt(R_FREEKICK, q->team, clamp(q->x >> 8, LEFT_X + 8, RIGHT_X - 8), clamp(q->y >> 8, TOP_Y + 8, BOT_Y - 8));
    }
}
static void slideHits(gs_player_s *p)
{
    const int32_t fxp = p->x + p->face * 8 * ONE;
    if (!p->hitBall && B.shot < 0 && !B.inNet && fx_abs(B.x - fxp) < 9 * ONE && fx_abs(B.y - p->y) < 7 * ONE && B.z < 10 * ONE) {
        const int ow = B.owner;
        if (ow < 0 || PL[ow].team != p->team) {
            p->hitBall = 1;
            if (ow >= 0) PL[ow].nogo = LOSE_NOGO;
            B.owner = -1; B.vx = p->vx + p->face * 160; B.vy = (p->vy >> 1) + con_between(con, -120, 121); B.vz = 120;
            B.last = p->i; B.lastTeam = p->team; B.passTo = -1;
            STATS.tackles++; playHit(SFX.tackle); touch();
        }
    }
    const int o = p->team ^ 1;
    for (int i = o * 6; i < o * 6 + 6; i++) {
        gs_player_s *q = &PL[i];
        if (q->off || isDown(q) || (p->hitMask & (1 << i))) continue;
        if (fx_abs(q->x - fxp) >= 9 * ONE || fx_abs(q->y - p->y) >= 7 * ONE || q->z >= 12 * ONE) continue;
        p->hitMask |= (1 << i);
        if (q->state == ST_HOLD) { foul(p, q, "CHARGED THE KEEPER"); continue; }
        const int isFoul = !p->hitBall || fromBehind(p, q);
        if (knockDown(q, p->face, isFoul ? STA_FOUL : STA_CLEAN) && isFoul) foul(p, q, !p->hitBall ? "SLIDE MISSED THE BALL" : "TACKLE FROM BEHIND");
    }
}
static void chargeHits(gs_player_s *p)
{
    const int32_t cx = p->x + p->face * 6 * ONE;
    const int o = p->team ^ 1;
    for (int i = o * 6; i < o * 6 + 6; i++) {
        gs_player_s *q = &PL[i];
        if (q->off || isDown(q) || (p->hitMask & (1 << i))) continue;
        if (fx_abs(q->x - cx) >= 8 * ONE || fx_abs(q->y - p->y) >= 6 * ONE || fx_abs(q->z - p->z) >= 14 * ONE) continue;
        p->hitMask |= (1 << i);
        if (q->state == ST_HOLD) { foul(p, q, "CHARGED THE KEEPER"); if (p->st > 4) p->st = 4; continue; }
        const int isFoul = B.owner != q->i || fromBehind(p, q) || (q->pos == POS_GK && inOwnBox(q->team, q->x, q->y));
        if (B.owner == q->i) STATS.tackles++;
        if (knockDown(q, p->face, isFoul ? STA_FOUL : STA_CLEAN) && isFoul) foul(p, q, B.owner != q->i ? "CHARGE OFF THE BALL" : (fromBehind(p, q) ? "TACKLE FROM BEHIND" : "CHARGED THE KEEPER"));
        if (p->st > 4) p->st = 4;
    }
}
static void stepPlayer(gs_player_s *p)
{
    if (p->off) return;
    if (p->nogo > 0) p->nogo--;
    if (p->inv > 0) p->inv--;
    if (p->flash > 0) p->flash--;
    if (p->tackCD > 0) p->tackCD--;
    const gs_surface_t *su = M.surf;
    switch (p->state) {
    case ST_NORMAL: {
        const int32_t acc = p->dash ? su->accel + (su->accel >> 1) : su->accel;
        p->vx += ((p->wx - p->vx) * acc) >> 8; p->vy += ((p->wy - p->vy) * acc) >> 8;
        if (p->wx == 0 && p->wy == 0 && fx_abs(p->vx) + fx_abs(p->vy) < 24) { p->vx = 0; p->vy = 0; }
        p->x += p->vx; p->y += p->vy;
        if (p->dash) { p->dashT++; if ((p->dashT & (STA_DASH - 1)) == 0) p->sta--; } else p->dashT = 0;
        if (B.owner == p->i) { p->holdT++; if (p->dash) p->dashBall++; else p->dashBall = 0; }
        if (!p->human && fx_abs(p->vx) > 40) p->face = sgn(p->vx);
        break;
    }
    case ST_KICK:
        p->vx = (p->vx * 216) >> 8; p->vy = (p->vy * 216) >> 8; p->x += p->vx; p->y += p->vy;
        if (--p->st <= 0) p->state = ST_NORMAL;
        break;
    case ST_JUMP:
        p->vz -= PGRAV; p->z += p->vz; p->x += p->vx; p->y += p->vy;
        if (p->superArm && B.owner == p->i && fx_abs(p->vz) <= APEX) { p->superArm = 0; superRelease(p); }
        if (p->z <= 0) { p->z = 0; p->vz = 0; p->state = ST_NORMAL; p->superArm = 0; }
        break;
    case ST_SLIDE:
        p->x += p->vx; p->y += p->vy;
        p->vx = (p->vx * 242) >> 8; p->vy = (p->vy * 242) >> 8;
        slideHits(p);
        if (--p->st <= 0) { p->state = ST_GETUP; p->st = 10; p->vx = 0; p->vy = 0; }
        break;
    case ST_CHARGE:
        p->x += p->vx; p->y += p->vy;
        chargeHits(p);
        if (--p->st <= 0) { p->state = ST_KICK; p->st = 8; }
        break;
    case ST_KNOCK:
        p->vz -= PGRAV; p->z += p->vz; p->x += p->vx; p->y += p->vy;
        if (p->z <= 0) { p->z = 0; p->vz = 0; p->state = ST_LIE; p->st = LIE_T; p->vx = 0; p->vy = 0; dust(p->x, p->y, 0); }
        break;
    case ST_LIE:
        if (--p->st <= 0) { p->state = ST_GETUP; p->st = GETUP_T; }
        break;
    case ST_GETUP:
        if (--p->st <= 0) {
            if (p->sta <= 0 && !p->captain && p->pos != POS_GK) { signOff(p); return; }
            p->state = ST_NORMAL; p->inv = INV_T;
        }
        break;
    case ST_DIVE:
        p->vz -= PGRAV; p->z += p->vz; if (p->z < 0) p->z = 0;
        p->x += p->vx; p->y += p->vy;
        p->vy = (p->vy * 236) >> 8;
        if (--p->st <= 0) { p->state = ST_LIE; p->st = 22; p->vx = 0; p->vy = 0; p->z = 0; }
        break;
    case ST_HOLD:
        p->vx = 0; p->vy = 0;
        break;
    case ST_THROW:
        p->vx = 0; p->vy = 0;
        break;
    case ST_CELEB:
        p->vx = 0; p->vy = 0;
        if (--p->st <= 0) p->state = ST_NORMAL;
        break;
    case ST_ZAP:
        p->flash = 4;
        if (--p->st <= 0) { p->state = ST_LIE; p->st = 30; }
        break;
    }
    /* anybody left in the air by a state that does not fly comes down: a keeper who
       catches at the top of a jump lands holding it */
    if (p->z > 0 && p->state != ST_JUMP && p->state != ST_KNOCK && p->state != ST_DIVE) {
        p->vz -= PGRAV; p->z += p->vz;
        if (p->z <= 0) { p->z = 0; p->vz = 0; }
    }
    if (p->state != ST_NORMAL || !p->dash) {
        if (p->sta < p->staMax && (S.tick & (STA_REGEN - 1)) == 0) p->sta++;
    }
    /* bounds: the pitch and a strip round it, never inside a goal unless knocked in */
    const int32_t xmin = (LEFT_X - 26) * ONE, xmax = (RIGHT_X + 26) * ONE;
    if (p->x < xmin) p->x = xmin;
    if (p->x > xmax) p->x = xmax;
    if (p->y < (TOP_Y - 10) * ONE) p->y = (TOP_Y - 10) * ONE;
    if (p->y > (BOT_Y + 12) * ONE) p->y = (BOT_Y + 12) * ONE;
    const int32_t py = p->y >> 8;
    if (py >= GOAL_Y0 - 4 && py <= GOAL_Y1 + 4 && p->state != ST_KNOCK && p->state != ST_LIE) {
        if (p->x < (LEFT_X + 3) * ONE && p->x > (LEFT_X - NET_D - 4) * ONE) p->x = (LEFT_X + 3) * ONE;
        if (p->x > (RIGHT_X - 3) * ONE && p->x < (RIGHT_X + NET_D + 4) * ONE) p->x = (RIGHT_X - 3) * ONE;
    }
    if (p->state == ST_KNOCK || p->state == ST_LIE) {
        if (p->x < (LEFT_X - NET_D + 3) * ONE && py > GOAL_Y0 && py < GOAL_Y1) p->x = (LEFT_X - NET_D + 3) * ONE;
        if (p->x > (RIGHT_X + NET_D - 3) * ONE && py > GOAL_Y0 && py < GOAL_Y1) p->x = (RIGHT_X + NET_D - 3) * ONE;
    }
    if (p->state == ST_NORMAL || p->state == ST_KICK) {
        const int32_t sp = fx_abs(p->vx) + fx_abs(p->vy);
        p->anim += sp;
        if (fx_abs(p->vy) > fx_abs(p->vx) + 48) p->view = p->vy > 0 ? 1 : 2; else if (sp > 48) p->view = 0;
    }
}
/* players push each other apart; nobody walks through anybody */
static void bodies(void)
{
    for (int i = 0; i < 12; i++) {
        gs_player_s *a = &PL[i];
        if (a->off || isDown(a) || a->z > 8 * ONE) continue;
        for (int j = i + 1; j < 12; j++) {
            gs_player_s *b = &PL[j];
            if (b->off || isDown(b) || b->z > 8 * ONE) continue;
            const int32_t dx = b->x - a->x, dy = b->y - a->y, ax = fx_abs(dx), ay = fx_abs(dy);
            if (ax >= BODY_DX * ONE || ay >= BODY_DY * ONE) continue;
            const int32_t px = BODY_DX * ONE - ax, py = BODY_DY * ONE - ay;
            if (px * BODY_DY < py * BODY_DX) {
                const int32_t s = (dx >= 0 ? 1 : -1) * (px >> 1);
                a->x -= s; b->x += s;
                /* walking into each other: slide off sideways rather than stand there pushing */
                if ((a->vx - b->vx) * (dx >= 0 ? 1 : -1) > 64) {
                    const int32_t side = dy > 0 ? 1 : (dy < 0 ? -1 : ((i & 1) ? 1 : -1));
                    a->y -= side * 64; b->y += side * 64;
                }
            } else {
                const int32_t s = (dy >= 0 ? 1 : -1) * (py >> 1);
                a->y -= s; b->y += s;
            }
        }
    }
}
