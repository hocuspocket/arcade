/* Red Tape in C: TUNING's helpers, the strings the game prints, STATE and
   HELPERS. Included by red_tape.c. */

/* =====================================================================
   TUNING: a wave entry counts once, except a boss, who has to be served
   several times; the roof counts hours and scales every day cost
   ===================================================================== */
static const tor_level_t *LV(void) { return &TOR_LEVEL[S.level]; }
static int quota(int l)
{
    int n = 0;
    for (int z = 0; z < ZONES; z++)
        for (int i = 0; i < TOR_LEVEL[l].waveN[z]; i++) {
            const int s = TOR_TYPES[TOR_LEVEL[l].waves[z][i].type].serves;
            n += s ? s : 1;
        }
    return n;
}
static double unitScale(void) { return LV()->scale != 0 ? LV()->scale : 1; }
static double units(double n) { return js_max(0.5, tor_round(n * unitScale() * 2) / 2); }
static const char *unitName(void) { return LV()->hours ? "HRS" : "DAYS"; }

/* String(v) for the numbers the game prints: whole numbers and the halves
   units() makes. Anything else would be a number this port has not met, and
   the host harness hears of it through tor_overflow. */
static void js_num(char *out, int n, double v)
{
    if (v == floor(v)) snprintf(out, (size_t)n, "%.0f", v == 0 ? 0.0 : v);
    else if (v * 2 == floor(v * 2)) snprintf(out, (size_t)n, "%.1f", v);
    else { snprintf(out, (size_t)n, "%.17g", v); tor_overflow++; }
}

/* =====================================================================
   WORLD GEOMETRY, the money and the calendar
   ===================================================================== */
static int textW(const char *s, int sc)
{
    int n = 0;
    if (sc < 1) sc = 1;
    for (const unsigned char *p = (const unsigned char *)s; *p; p++) if (!(*p == 0xC2 && p[1] == 0xA3)) n++;
    return n ? (n * 6 - 1) * sc : 0;
}
static void money(char *out, int n, double v)
{
    char s[24];
    int len, o = 0;
    snprintf(s, sizeof s, "%.0f", js_max(0, tor_round(v)));
    len = (int)strlen(s);
    o += snprintf(out + o, (size_t)(n - o), "\xC2\xA3");
    for (int i = 0; i < len && o < n - 2; i++) {
        if (i > 0 && (len - i) % 3 == 0) out[o++] = ',';
        out[o++] = s[i];
    }
    out[o] = 0;
}
static void pad2(char *out, int n, int v) { snprintf(out, (size_t)n, "%02d", v); }
static void dateStr(char *out, int n, int idx)
{
    if (LV()->hours) {
        const int h = LV()->start0 + idx;
        if (h >= 24) snprintf(out, (size_t)n, "23:59");
        else { char p[16]; pad2(p, sizeof p, h); snprintf(out, (size_t)n, "%s:00", p); }
        return;
    }
    int d = LV()->start0 + idx, m = LV()->start1;
    while (d > TOR_MLEN[m]) { d -= TOR_MLEN[m]; m = (m + 1) % 12; }
    snprintf(out, (size_t)n, "%d %s", d, TOR_MONTHS[m]);
}
/* day offsets of the month ends inside the level's calendar, for the ticks on the HUD bar */
static int monthTicks(int *out, int max)
{
    int k = 0;
    if (LV()->hours) { for (int h = 3; h < LV()->days && k < max; h += 3) out[k++] = h; return k; }
    int d = TOR_MLEN[LV()->start1] - LV()->start0, m = LV()->start1;
    while (d < LV()->days && k < max) { out[k++] = d; m = (m + 1) % 12; d += TOR_MLEN[m]; }
    return k;
}
static double rnd(double a, double b) { return a + tor_rand() * (b - a); }
static double clampd(double v, double a, double b) { return v < a ? a : v > b ? b : v; }
static int clampi(int v, int a, int b) { return v < a ? a : v > b ? b : v; }

/* =====================================================================
   STATE
   ===================================================================== */
static tor_player_t mkPlayer(void)
{
    tor_player_t p;
    memset(&p, 0, sizeof p);
    p.x = 60; p.y = 190; p.z = 0; p.vz = 0; p.vx = 0; p.face = 1; p.w = 13; p.h = 28;
    p.state = PS_IDLE; p.held = -1;
    return p;
}
static tor_enemy_t mkEnemy(int type, double x, double y)
{
    const tor_type_t *T = &TOR_TYPES[type];
    tor_enemy_t e;
    memset(&e, 0, sizeof e);
    e.kind = type; e.x = x; e.y = y; e.face = -1; e.w = T->w; e.h = T->h;
    e.hp = T->hp; e.maxhp = T->hp; e.state = ES_APPROACH; e.st = 0;
    e.cd = rnd(30, 60);
    e.side = x > 160 ? 1 : -1;
    e.yoff = rnd(-7, 7);
    e.anim = (int)floor(tor_rand() * 24);
    return e;
}
static int enemyPush(const tor_enemy_t *e)
{
    if (S.enemyN >= MAX_ENEMIES) {
        /* the JS's list grows for ever; here the oldest served helper makes room, and the
           harness hears of it, since from then on the two differ */
        int k = 0;
        while (k < S.enemyN && !(S.enemies[k].state == ES_SERVED && S.enemies[k].summoned)) k++;
        tor_overflow++;
        if (k == S.enemyN) return -1;
        memmove(&S.enemies[k], &S.enemies[k + 1], sizeof S.enemies[0] * (size_t)(S.enemyN - k - 1));
        S.enemyN--;
        if (S.player.held > k) S.player.held--;
    }
    S.enemies[S.enemyN] = *e;
    return S.enemyN++;
}

/* a fresh season: new calendar, new quota, new streets, background rebuilt for the level's set */
static void resetLevel(void)
{
    S.days = LV()->days; S.dayAcc = 0; S.returns = 0;
    S.zone = 0; S.camX = 0; S.camLocked = 1; S.waveSpawned = 0; S.waveN = 0;
    S.enemyN = 0; S.projN = 0; S.pickupN = 0; S.popupN = 0;
    S.freeze = 0; S.shake = 0; S.combo = 0; S.comboT = 0; S.streakNext = 8; S.chain = 0; S.chainT = 0; S.lull = 0;
    S.lightT = LV()->dark ? 420 : 0; S.lightOff = 0;
    S.windT = LV()->wind ? 360 : 0; S.gust = 0; S.edgeT = 0; snowN = 0;
    S.paperN = 0; S.fleckN = 0; S.signOut = 0; S.signT = 0; S.season.on = 0;
    S.player = mkPlayer();
    S.binN = 0;
    for (int i = 0; i < ZONES; i++) { tor_bin_t b = { i * ZONE_W + 300, 168, 1, 0 }; S.bins[S.binN++] = b; }
    resetLayers();
    queueWave(0);
}
static void resetRun(void)
{
    S.level = 0; S.penalties = 0; S.continues = 0; S.hitsLanded = 0; S.hitsTaken = 0; S.tip = 0; S.tipGuard = 0;
    resetLevel();
}
static void queueWave(int i)
{
    S.waveN = 0;
    for (int k = 0; k < LV()->waveN[i] && k < MAX_QUEUE; k++) {
        const tor_wave_t *w = &LV()->waves[i][k];
        tor_queued_t q = { w->type, w->side, w->t };
        S.waveQueue[S.waveN++] = q;
    }
    S.waveSpawned = 1; S.waveT = 0; S.lull = 0;
    if (LV()->bossTrack && i == ZONES - 1 && S.mode == MODE_PLAY) Bgm_play(track_of(LV()->bossTrack));
}
static void newGame(void)
{
    resetRun();
    if (START_LEVEL > 0) { S.level = START_LEVEL; resetLevel(); }   /* ?dev&level=N starts a run there */
    startStory();
}
/* straight is the dev N key: no story, no card */
static void nextLevel(int straight)
{
    if (S.level >= TOR_LEVELS - 1) return;
    S.level++; resetLevel();
    if (straight) { enterPlay(); return; }
    startStory();
}
static void enterPlay(void)
{
    S.mode = MODE_PLAY; S.t = 0; S.paused = 0;
    S.snap.hitsLanded = S.hitsLanded; S.snap.hitsTaken = S.hitsTaken; S.snap.penalties = S.penalties;
    Bgm_play(trackForLevel()); Snd_go(); syncPanel();
}

/* =====================================================================
   HELPERS (overlapX is never called and is left out)
   ===================================================================== */
static void popup(double x, double y, const char *text, int col, int life)
{
    if (S.popupN >= MAX_POPUPS) { tor_overflow++; return; }
    tor_popup_t *q = &S.popups[S.popupN++];
    q->x = x; q->y = y;
    snprintf(q->text, sizeof q->text, "%s", text);
    q->col = col; q->t = life ? life : 50; q->vy = -0.35;
}
static void hitstop(int n) { S.freeze = S.freeze > n ? S.freeze : n; }
static void shake(double n) { S.shake = js_max(S.shake, n); }
/* the shake's offsets from a hash of the tick, not the generator: game.js's shakeRnd */
static double shakeRnd(double a, double b, uint32_t k)
{
    uint32_t h = ((uint32_t)S.tick * 2u + k) * 0x27D4EB2Du;
    h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12;
    return a + ((double)(h >> 8) / 16777216.0) * (b - a);
}
static int nearDepth(double ay, double by, double tol) { return fabs(ay - by) <= tol; }

/* an attack box in world space: from attacker's leading edge outward */
static tor_box_t attackBox(double ex, double ew, double ey, double ez, int face, double reach, int low)
{
    tor_box_t b;
    b.x = face > 0 ? ex + ew / 2 - 2 : ex - ew / 2 - reach + 2;
    b.w = reach; b.y = ey; b.z0 = (low ? 0 : 6) + ez; b.z1 = (low ? 14 : 24) + ez;
    return b;
}
static int boxHits(const tor_box_t *box, double vx, double vw, double vy, double vz, double vh, double tol)
{
    if (fabs(box->y - vy) > tol) return 0;
    const double vx0 = vx - vw / 2, vx1 = vx + vw / 2;
    if (box->x + box->w < vx0 || box->x > vx1) return 0;
    /* vertical: victim spans z .. z+h */
    return box->z1 >= vz && box->z0 <= vz + vh;
}

static void loseDays(double n)
{
    char t[POPUP_TEXT], num[24];
    tor_player_t *p = &S.player;
    n = units(n);
    if (con_dev() && S.god) { popup(p->x, p->y - p->h - 6, "GOD", C_CYAN, 20); return; }
    S.days -= n; S.hitsTaken++;
    js_num(num, sizeof num, n);
    snprintf(t, sizeof t, "-%s %s", num, unitName());
    popup(p->x, p->y - p->h - 6, t, C_RED, 45);
    if (S.days <= 0) { S.days = 0; S.mode = MODE_LOST; S.t = 0; Bgm_stop(24); Snd_lose(); }
}
