/* Goal Seek in C: MATCH up to the shootout, in the order
   games/goal-seek/game.js has it. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_match.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   MATCH
   api.setStatus is the emulator's status line, outside the console, so its
   calls are dropped here.
   ===================================================================== */
static const int32_t EASE_PACE[4] = { 0, 1, 1, 2 }, EASE_PASS[4] = { 8, 6, 5, 4 }, EASE_SHOOT[4] = { 8, 7, 7, 6 }, EASE_CLEAN[4] = { 8, 5, 3, 0 }, SH_PACE[4] = { 0, 0, 1, 1 }, SH_PRESS[4] = { 0, 2, 4, 6 }, SH_SUP[4] = { 0, 1, 2, 3 }, SH_KPR[4] = { 0, 0, 1, 2 };
static void setupTeam(int side, int ti, int kitSide, int keeperKit, int human, const uint8_t *squadPick)
{
    gs_team_s *t = &TM[side];
    const gs_team_t *T0 = &TEAMS[ti];
    t->ti = ti; t->kitSide = kitSide; t->gk = keeperKit; t->human = human;
    t->score = 0; t->points = 0; t->cleanT = 0; t->allow = SEASON.allowance; t->tactic = 1;
    t->pace = T0->pace; t->passRate = T0->passRate; t->shootDist = T0->shootDist; t->dirty = T0->dirty; t->press = T0->press; t->line = T0->line;
    t->rush = T0->rush; t->superUse = T0->superUse;
    if (side == 1 && M.ease > 0) {
        /* the ramp: level 3 is the opening fixture (slow, shy, clean), level 0 is the side as written; eighths kept */
        const int k = M.ease;
        t->pace -= EASE_PACE[k]; t->passRate = (t->passRate * EASE_PASS[k]) >> 3; t->shootDist = (t->shootDist * EASE_SHOOT[k]) >> 3;
        t->dirty = (t->dirty * EASE_CLEAN[k]) >> 3; t->press = (t->press * EASE_PASS[k]) >> 3; t->rush = (t->rush * EASE_PASS[k]) >> 3; t->superUse = (t->superUse * EASE_CLEAN[k]) >> 3;
    }
    if (side == 1 && M.sharp > 0) { t->pace += SH_PACE[M.sharp]; t->press += SH_PRESS[M.sharp]; t->superUse += SH_SUP[M.sharp]; t->shootDist += SH_PRESS[M.sharp] * 4; }
    t->shots = 0; t->onTarget = 0; t->fouls = 0; t->poss = 0; t->supers = 0; t->pens = 0;
    const gs_pdef_t *squad = SQUADS[ti];
    for (int s = 0; s < 6; s++) {
        gs_player_s *p = &PL[side * 6 + s];
        const gs_pdef_t *d = &squad[squadPick[s]];
        /* the slot decides the role, the man brings his stats: a keeper can play up front */
        p->pid = squadPick[s]; p->pos = SLOT_POS[s]; p->tag = d->tag; p->head = d->head;
        p->spd = d->spd; p->pow = d->pow; p->ctl = d->ctl; p->tkl = d->tkl; p->kpr = d->kpr; p->shot = d->shot;
        if (side == 1 && M.ease > 0 && p->pos == POS_GK) p->kpr = p->kpr > M.ease ? p->kpr - M.ease : 0;
        if (side == 1 && M.sharp > 0 && p->pos == POS_GK) p->kpr += SH_KPR[M.sharp];
        p->captain = !!d->captain && human; p->human = p->captain && !M.aiCap;
        p->top = ((TOP_BASE + (d->spd + t->pace) * TOP_STAT) * M.surf->top) >> 8;
        p->staMax = STA_BASE + d->sta * STA_STAT; p->sta = p->staMax; p->off = 0;
        kitRemap(KIT[p->i], ti, kitSide, s == 0 ? keeperKit : -1, d->skin, d->hair);
    }
}
static uint8_t PICK[6];
static void startMatch(int homeTi, int awayTi, int venue, int weather, uint32_t seed, int kind)
{
    M.venue = venue; M.surfKind = VENUES[venue].surface; M.surf = &SURFACES[M.surfKind]; M.wea = &WEATHERS[weather];
    M.seed = seed; M.kind = kind; M.friendly = kind == K_FRIENDLY; M.final_ = awayTi == SEASON.finalist || homeTi == SEASON.finalist;
    M.aiCap = S.auto_ || kind == K_DEMO;
    M.ease = kind == K_LEAGUE && SEA.on && SEA.round < 3 ? 3 - SEA.round : 0;
    M.sharp = kind == K_LEAGUE && SEA.on && SEA.round >= 4 ? SEA.round - 3 : (kind == K_CUP && SEA.cup == 3 ? 3 : 0);
    M.intro = (M.ease == 3 && !M.aiCap) || M.friendly;
    M.so.on = 0; M.so.winner = -1;
    con_seed(con, M.seed ^ 0xA5A5F00Du);
    const int n = GS_TEAM_COUNT, cl = (homeTi * n + awayTi) * 3;
    /* Hocus is always side 0, on the left at kickoff, whichever is at home */
    const int alpHome = homeTi == 0;
    const int other = alpHome ? awayTi : homeTi;
    const int alpKit = alpHome ? 0 : A->clash[cl], otherKit = alpHome ? A->clash[cl] : 0;
    const int alpGk = alpHome ? A->clash[cl + 1] : A->clash[cl + 2], otherGk = alpHome ? A->clash[cl + 2] : A->clash[cl + 1];
    for (int i = 0; i < 6; i++) PICK[i] = S.lineup[i];
    setupTeam(0, 0, alpKit, alpGk, 1, PICK);
    for (int i = 0; i < 6; i++) PICK[i] = (uint8_t)i;
    setupTeam(1, other, otherKit, otherGk, 0, PICK);
    TM[0].dir = 1; TM[1].dir = -1;
    M.home = alpHome ? 0 : 1;
    M.halfTicks = SEASON.halves[S.halfLen]; M.monthTicks = fx_div(M.halfTicks, 6) >> 8;
    M.half = 0; M.clock = 0; M.month = 0; M.kickFirst = con_range(con, 2); M.kick = M.kickFirst;
    M.windStr = con_between(con, M.wea->windMin, M.wea->windMax + 1); M.windAng = con_range(con, 256); M.gustT = 200; M.gustOn = 0; M.wx = 0; M.wy = 0;
    M.boltT = M.wea->boltMax > 0 ? con_between(con, M.wea->boltMin, M.wea->boltMax + 1) : 0; M.flashT = 0; M.warn = 0; M.freeze = 0; M.shake = 0; M.goalFlash = 0; M.cardT = 0; M.teach = 0;
    nScorers = 0;
    for (int i = 0; i < 12; i++) POPS[i].alive = 0;
    for (int i = 0; i < 16; i++) DUST[i].alive = 0;
    for (int i = 0; i < 24; i++) TRAIL[i].alive = 0;
    paintPitch(venue, weather, M.seed);
    tint();
    STATS.matches++;
    setupKickoff(M.kick);
    S.mode = MODE_MATCH;
}
static void placeKickoff(int team)
{
    for (int side = 0; side < 2; side++) {
        const gs_team_s *t = &TM[side];
        for (int s = 0; s < 6; s++) {
            gs_player_s *p = &PL[side * 6 + s];
            if (p->off) continue;
            int32_t u = FORM[s][0] + (s > 0 ? -56 : 0), v = FORM[s][1];
            if (s >= 4) { u = side == team ? 430 : 388; v = side == team ? (s == 4 ? 0 : 30) : FORM[s][1] + (s == 4 ? -10 : 10); }
            if (s == 3) { u = 300; v = 0; }
            u = mn(u, 436);
            p->x = (t->dir > 0 ? LEFT_X + u : RIGHT_X - u) * ONE; p->y = (MID_Y + v) * ONE; p->z = 0;
            if (side == team && s == 4) { p->x = (MID_X - t->dir * 6) * ONE; p->y = MID_Y * ONE; }
            p->vx = 0; p->vy = 0; p->vz = 0; p->wx = 0; p->wy = 0; p->face = t->dir; p->view = 0;
            p->state = ST_NORMAL; p->st = 0; p->nogo = 0; p->inv = 0; p->role = RO_HOLD; p->order = ORD_NONE; p->dash = 0; p->superArm = 0;
            p->ax = p->x; p->ay = p->y; p->tx = p->x; p->ty = p->y;
        }
    }
}
static void setupKickoff(int team)
{
    M.kick = team;
    placeKickoff(team);
    B.x = MID_X * ONE; B.y = MID_Y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.inNet = 0; B.shot = -1; B.passTo = -1; B.flags = 0;
    gain(&PL[team * 6 + 4]);
    M.phase = PH_WALKON; M.t = WALKON_T; M.restart = R_KICKOFF; M.taker = team * 6 + 4;
    camera(1);
}
static void setupSetPiece(void)
{
    const int kind = M.restart;
    const gs_team_s *t = &TM[M.rteam];
    gs_player_s *taker = NULL;
    if (kind == R_GOALKICK) taker = keeperOf(M.rteam);
    else if (kind == R_PENALTY) {
        if (t->human) taker = captainOf();
        else {
            int bp = -1;
            for (int s = 1; s < 6; s++) { const gs_player_s *p = &PL[M.rteam * 6 + s]; if (!p->off && (bp < 0 || p->pow > PL[bp].pow)) bp = p->i; }
            /* the JavaScript reads PL[-1] and throws when all five are signed off; here the forward takes it */
            taker = bp >= 0 ? &PL[bp] : &PL[M.rteam * 6 + 4];
        }
        if (taker->off) taker = &PL[M.rteam * 6 + 4];
    } else if ((kind == R_FREEKICK || kind == R_CORNER) && t->human && !M.aiCap && !captainOf()->off && captainOf()->i != M.rteam * 6) {
        taker = captainOf();
    } else {
        int32_t bd = 1 << 30;
        for (int s = 1; s < 6; s++) {
            gs_player_s *p = &PL[M.rteam * 6 + s];
            if (p->off) continue;
            const int32_t d = fx_dist(p->x - M.rx * ONE, p->y - M.ry * ONE);
            if (d < bd) { bd = d; taker = p; }
        }
    }
    if (!taker) taker = &PL[M.rteam * 6 + 4];
    for (int i = 0; i < 12; i++) {
        gs_player_s *p = &PL[i];
        if (p->off) continue;
        if (isDown(p) || p->state == ST_CELEB || p->state == ST_HOLD || p->state == ST_THROW) { p->state = ST_NORMAL; p->z = 0; p->vz = 0; }
        p->vx = 0; p->vy = 0; p->nogo = 0; p->superArm = 0; p->order = ORD_NONE;
    }
    int32_t x = M.rx, y = M.ry;
    if (kind == R_THROW) { y = M.ry == TOP_Y ? TOP_Y - 4 : BOT_Y + 4; taker->state = ST_THROW; taker->face = t->dir; }
    else if (kind == R_CORNER) { y = M.ry == TOP_Y ? TOP_Y + 2 : BOT_Y - 2; x = M.rx; taker->face = -t->dir; }
    else if (kind == R_FREEKICK) { taker->face = t->dir; }
    else if (kind == R_GOALKICK) { x = ownLine(t) + t->dir * AREA_D; y = MID_Y + (M.ry < MID_Y ? -24 : 24); taker->face = t->dir; }
    else if (kind == R_PENALTY) {
        y = MID_Y;
        x = TM[M.rteam ^ 1].dir > 0 ? LEFT_X + SPOT_D : RIGHT_X - SPOT_D;
        taker->face = t->dir;
        /* everybody else outside the box, the keeper on his line */
        gs_player_s *dk = keeperOf(M.rteam ^ 1);
        const gs_team_s *dt = &TM[M.rteam ^ 1];
        dk->x = (ownLine(dt) + dt->dir * 2) * ONE; dk->y = MID_Y * ONE; dk->face = dt->dir; dk->state = ST_NORMAL;
        int k = 0;
        for (int i = 0; i < 12; i++) {
            gs_player_s *p = &PL[i];
            if (p == taker || p == dk || p->off) continue;
            const int32_t u = BOX_D + 16 + (k & 1) * 22;
            p->x = (ownLine(dt) + dt->dir * u) * ONE; p->y = (MID_Y - 90 + (k * 17) % 180) * ONE;
            p->face = -dt->dir; k++;
        }
    }
    taker->x = x * ONE - (kind == R_PENALTY ? t->dir * 10 * ONE : 0); taker->y = y * ONE; taker->z = 0;
    B.x = x * ONE; B.y = y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.shot = -1; B.passTo = -1; B.inNet = 0;
    if (kind != R_PENALTY) gain(taker);
    else { B.owner = -1; B.last = taker->i; B.lastTeam = taker->team; }
    M.taker = taker->i; M.t = 0;
    M.phase = kind == R_PENALTY ? PH_PEN : PH_SET;
    if (kind == R_PENALTY) { M.penAim = 0; banner("PENALTY", PAL.red, taker->tag, 0); }
    /* keep the other side off the taker */
    const int o = M.rteam ^ 1;
    if (kind != R_PENALTY) for (int i = o * 6; i < o * 6 + 6; i++) {
        gs_player_s *p = &PL[i];
        const int32_t d = fx_dist(p->x - taker->x, p->y - taker->y);
        if (d < 30 * ONE) { dirTo(p->x - taker->x, p->y - taker->y, 30 * ONE); p->x = taker->x + V.x; p->y = taker->y + V.y; }
    }
}
/* the set piece itself */
static void takeSetPiece(gs_player_s *taker)
{
    const gs_team_s *t = &TM[taker->team];
    const int kind = M.restart;
    const int hum = taker->human && !M.aiCap;
#define SPH(b) (hum && (con->held & BTN_BIT(b)) != 0)
    if (kind == R_FREEKICK) {
        if (goalDist(taker) < FK_RANGE) freeKickShot(taker, hum ? (SPH(BTN_UP) ? -1 : (SPH(BTN_DOWN) ? 1 : 0)) : fkSide(con_range(con, 4)));
        else {
            int q = bestPass(taker, 0);
            if (q < 0) q = taker->team * 6 + 3;
            passTo(taker, &PL[q], 0);
        }
    } else if (kind == R_THROW) {
        int q = bestPass(taker, 0);
        if (q < 0) q = taker->team * 6 + 3;
        gs_player_s *tq = &PL[q];
        const int32_t d = fx_dist(tq->x - taker->x, tq->y - taker->y);
        taker->state = ST_NORMAL;
        kickToward(taker, tq->x, tq->y, lobSpeed(mn(d, 120 * ONE), THROW_VZ, GRAV), THROW_VZ);
        B.passTo = q; tq->role = RO_RECEIVE; tq->tx = tq->x; tq->ty = tq->y;
    } else if (kind == R_CORNER) {
        int32_t dx = 40 + con_range(con, 40), dy = con_between(con, -36, 37);
        if (hum) {
            if (SPH(BTN_UP)) dy = -30; else if (SPH(BTN_DOWN)) dy = 30;
            if (SPH(BTN_LEFT) || SPH(BTN_RIGHT)) dx = (SPH(BTN_RIGHT) ? t->dir > 0 : t->dir < 0) ? 34 : 78;
        }
#undef SPH
        const int32_t tx = (attackLine(t) - t->dir * dx) * ONE;
        const int32_t ty = (MID_Y + dy) * ONE;
        kickToward(taker, tx, ty, lobSpeed(fx_dist(tx - B.x, ty - B.y), CROSS_VZ, GRAV), CROSS_VZ);
        STATS.lobs++;
    } else if (kind == R_GOALKICK) {
        distribute(taker);
    }
    M.phase = PH_PLAY; M.restart = R_NONE;
    playKick(SFX.kick);
}
static int32_t fkSide(int32_t v) { return v == 0 ? 0 : ((v & 1) ? 1 : -1); }
/* a direct free kick: a clean strike, or one bent in from the other side of the keeper's line (aim 0 is the clean one) */
static void freeKickShot(gs_player_s *taker, int32_t aim)
{
    gs_team_s *t = &TM[taker->team];
    const gs_player_s *kp = keeperOf(taker->team ^ 1);
    const int32_t side = aim, bent = side != 0;
    int32_t ty = side < 0 ? GOAL_Y0 + 6 : (side > 0 ? GOAL_Y1 - 6 : ((kp->y >> 8) < MID_Y ? GOAL_Y1 - 8 : GOAL_Y0 + 8));
    const int32_t gd = goalDist(taker);
    ty += con_between(con, -8, 9);
    const int32_t speed = SHOT_BASE + taker->pow * SHOT_POW;
    const int32_t aimY = bent ? ty + side * FK_BEND : ty;
    const int32_t vz = con_between(con, SHOT_VZ_LO, SHOT_VZ_HI) >> 1;
    kickToward(taker, (attackLine(t) + t->dir * 4) * ONE, aimY * ONE, speed, vz);
    if (bent) { B.curl = -side * FK_CURL; B.curlT = FK_CURL_T; }
    B.power = speed >> 3; B.shooter = taker->i; B.passTo = -1; B.shotDist = gd; B.shotT = S.tick; B.isShot = 1;
    B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1;
    t->shots++; STATS.shots++;
    if (B.onTarget) { t->onTarget++; STATS.onTarget++; }
    play(SFX.shot);
}
static void takePenalty(gs_player_s *taker, int32_t aim)
{
    gs_team_s *t = &TM[taker->team];
    gs_player_s *dk = keeperOf(taker->team ^ 1);
    const int32_t ty = aim < 0 ? GOAL_Y0 + 8 : (aim > 0 ? GOAL_Y1 - 8 : MID_Y + con_between(con, -6, 7));
    const int32_t speed = SHOT_BASE + 200 + taker->pow * 16;
    B.owner = taker->i;
    /* two draws in one argument list: the JavaScript takes them left to right */
    const int32_t jy = ty + con_between(con, -3, 4);
    const int32_t vz = con_between(con, 80, 300);
    kickToward(taker, (attackLine(t) + t->dir * 4) * ONE, jy * ONE, speed, vz);
    B.power = speed >> 3; B.shooter = taker->i; B.onTarget = 1; B.passTo = -1; B.isShot = 1; B.shotDist = SPOT_D; B.shotT = S.tick;
    t->shots++; t->onTarget++; STATS.shots++; STATS.onTarget++;
    /* the keeper guesses */
    int32_t dive;
    if (TM[dk->team].human && !M.aiCap && M.penKeeper != 0) dive = M.penKeeper;
    else {
        const int32_t g = con_range(con, 24);
        dive = g < dk->kpr + 3 ? sgn(ty - MID_Y) : (g < 18 ? (-sgn(ty - MID_Y) ? -sgn(ty - MID_Y) : 1) : 0);
    }
    if (dive != 0) { dk->state = ST_DIVE; dk->st = DIVE_T; dk->vy = dive * (DIVE_V + dk->kpr * 16); dk->vx = 0; dk->vz = 280; }
    M.phase = M.so.on ? PH_SO_FLY : PH_PLAY; M.restart = R_NONE; M.penLive = 120; M.t = 0;
    play(SFX.shot);
}
