/* Shoebox in C: MOVEMENT and UPDATE. Part of shoebox.c. Positions and speeds
   are doubles here exactly where game.js has floats; see shoebox.c. */
#ifndef TM_UNITY
#error "tm_move.c is part of shoebox.c and is compiled through it"
#endif

/* =====================================================================
   MOVEMENT
   ===================================================================== */
static void advance(mover_t *e, double dist, void (*onCentre)(mover_t *, int, int))
{
    double left = dist;
    int guard = 0;
    while (left > 1e-6 && guard++ < 64) {
        const double s = left < 0.5 ? left : 0.5;
        const int tc = (int)floor(e->x / T), tr = (int)floor(e->y / T);
        const int cx = tc * T + T / 2, cy = tr * T + T / 2;
        if (fabs(e->x - cx) < 0.5 && fabs(e->y - cy) < 0.5) {
            e->x = cx; e->y = cy;
            if (onCentre) onCentre(e, wrapCol(tc), tr);
            if (isWall(tc + DX[e->dir], tr + DY[e->dir])) return;   /* nose against a wall */
        }
        left -= s;
        e->x += DX[e->dir] * s;
        e->y += DY[e->dir] * s;
        if (e->x < 0) e->x += MW;
        else if (e->x >= MW) e->x -= MW;
    }
}

static void tileOf(const mover_t *e, int out[2])
{
    out[0] = wrapCol((int)floor(e->x / T));
    out[1] = (int)floor(e->y / T);
}

static void pacCentre(mover_t *e, int c, int r)
{
    if (e->want != e->dir && !isWall(c + DX[e->want], r + DY[e->want])) e->dir = e->want;
}

/* a reversal takes effect at once, and a turn pressed up to 3 px late still takes the corner */
static void steer(void)
{
    mover_t *p = &S.pac.m;
    if (p->want == p->dir) return;
    if (p->want == OPP[p->dir]) { p->dir = p->want; return; }
    const int tc = (int)floor(p->x / T), tr = (int)floor(p->y / T);
    const int cx = tc * T + T / 2, cy = tr * T + T / 2;
    const double past = (p->x - cx) * DX[p->dir] + (p->y - cy) * DY[p->dir];
    if (past > 0 && past <= 3 && !isWall(tc + DX[p->want], tr + DY[p->want])) { p->x = cx; p->y = cy; p->dir = p->want; }
}

/* Each inspector hunts differently: Assessor straight at you; Algorithm four
   tiles ahead (the ambush); Junior dawdles at his corner until you are close,
   then lunges; Compliance patrols the lower left and breaks off to chase when
   you come near. */
static const int PATROL[2][2] = { { 2, 11 }, { 9, 15 } };
static int farFrom(const ghost_t *g, int n)
{
    int p[2], gt[2];
    tileOf(&S.pac.m, p);
    tileOf(&g->m, gt);
    return (gt[0] - p[0]) * (gt[0] - p[0]) + (gt[1] - p[1]) * (gt[1] - p[1]) > n;
}

static void chaseTarget(const ghost_t *g, int out[2])
{
    int p[2];
    tileOf(&S.pac.m, p);
    const int pd = S.pac.m.dir;
    if (g->idx == 0) { out[0] = p[0]; out[1] = p[1]; return; }
    if (g->idx == 1) {
        const int lead = S.level + 1 < 4 ? S.level + 1 : 4;
        out[0] = p[0] + DX[pd] * lead; out[1] = p[1] + DY[pd] * lead; return;
    }
    if (g->idx == 2) {
        if (farFrom(g, 64)) { out[0] = g->corner[0]; out[1] = g->corner[1]; }
        else { out[0] = p[0]; out[1] = p[1]; }
        return;
    }
    if (farFrom(g, 36)) { const int *w = PATROL[(S.modeT / 360) & 1]; out[0] = w[0]; out[1] = w[1]; }
    else { out[0] = p[0]; out[1] = p[1]; }
}

static int atDesk(void)
{
    int64_t acc = 0;
    for (int i = 0; i < TM_DESK_PLAN_N; i++) {
        /* each year the inspectors leave their desks a second sooner, never below two seconds */
        int64_t secs = tm_desk_plan[i];
        if (i % 2 == 0) { secs -= S.level - 1; if (secs < 2) secs = 2; }
        acc += secs * 60;
        if (S.modeT < acc) return i % 2 == 0;
    }
    return 0;
}

static void ghostCentre(mover_t *e, int c, int r)
{
    ghost_t *g = (ghost_t *)e;
    if (g->state == G_EYES) {
        /* head for the tile directly above the house door, then drop in */
        if (c == 12 && r == 6) { g->state = G_ENTER; g->phase = 0; return; }
        static const int above[2] = { 12, 6 };
        pickDir(g, above, 0);
        return;
    }
    if (g->state != G_OUT) return;
    if (g->fright) { pickDir(g, NULL, 1); return; }
    int target[2];
    if (atDesk() && !(g->idx == 0 && surcharge() > 0)) { target[0] = g->corner[0]; target[1] = g->corner[1]; }
    else chaseTarget(g, target);
    pickDir(g, target, 0);
}

static void pickDir(ghost_t *g, const int *target, int random)
{
    const int c = wrapCol((int)floor(g->m.x / T)), r = (int)floor(g->m.y / T);
    int opts[4], n = 0;
    for (int d = 0; d < 4; d++) {
        if (d == OPP[g->m.dir]) continue;
        if (isWall(c + DX[d], r + DY[d])) continue;
        opts[n++] = d;
    }
    if (!n) { g->m.dir = OPP[g->m.dir]; return; }
    if (random) { g->m.dir = opts[(int)(tm_random() * n)]; return; }
    int best = opts[0], bd = 0x7FFFFFFF;
    for (int i = 0; i < n; i++) {
        const int d = opts[i];
        const int nx = c + DX[d] - target[0], ny = r + DY[d] - target[1];
        const int dd = nx * nx + ny * ny;
        if (dd < bd) { bd = dd; best = d; }
    }
    g->m.dir = best;
}

static void stepGhost(ghost_t *g)
{
    if (g->state == G_HOUSE) {
        g->bob += 0.11;
        g->m.y = HOUSE_Y + tm_sin(g->bob) * 2.5;
        if (g->houseT > 0) g->houseT--;
        if (g->houseT <= 0 || S.dotsEaten >= g->releaseDots) { g->state = G_LEAVE; g->phase = 0; }
        return;
    }
    if (g->state == G_LEAVE) {
        const double sp = 1.1;
        if (fabs(g->m.x - DOOR_X) > sp) { g->m.x += js_sign(DOOR_X - g->m.x) * sp; g->m.dir = g->m.x < DOOR_X ? RIGHT : LEFT; return; }
        g->m.x = DOOR_X; g->m.dir = UP;
        g->m.y -= sp;
        if (g->m.y <= DOOR_Y) { g->m.y = DOOR_Y; g->state = G_OUT; g->m.dir = tm_random() < 0.5 ? LEFT : RIGHT; }
        return;
    }
    if (g->state == G_ENTER) {
        const double sp = 1.6;
        g->m.dir = DOWN;
        g->m.x = DOOR_X;
        g->m.y += sp;
        if (g->m.y >= HOUSE_Y) {
            g->m.y = HOUSE_Y; g->state = G_HOUSE; g->fright = 0; g->eaten = 0;
            g->houseT = 50; g->releaseDots = 0; g->bob = 0;
        }
        return;
    }

    double sp;
    if (g->state == G_EYES) sp = 3.2;
    else if (g->fright) sp = 0.86;
    else {
        sp = ghostSpeed();
        if (g->idx == 0) sp += surcharge() * (S.level == 1 ? 0 : 0.08);
        if (g->idx == 2) sp += farFrom(g, 64) ? -0.2 : (S.level > 1 ? 0.12 : 0);   /* dawdle, then lunge (from year 2) */
        int tl[2];
        tileOf(&g->m, tl);
        if (tl[1] == 8 && (tl[0] <= 5 || tl[0] >= 20)) sp = 0.72;
    }
    advance(&g->m, sp, ghostCentre);
}

static void reverseAll(void)
{
    for (int i = 0; i < 4; i++) { ghost_t *g = &S.ghosts[i]; if (g->state == G_OUT) g->m.dir = OPP[g->m.dir]; }
}

static void pushPopup(double x, double y, int t, int value, int col)
{
    if (S.npopups >= POPUP_MAX) return;          /* never reached: a popup lives 70 ticks at most */
    popup_t *p = &S.popups[S.npopups++];
    p->x = x; p->y = y; p->t = t; p->text = value; p->col = col;
}
