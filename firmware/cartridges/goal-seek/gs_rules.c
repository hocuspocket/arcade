/* Goal Seek in C: COPY, MANUAL, PALETTE, PURE and COVER, in the order
   games/goal-seek/game.js has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_rules.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   COPY
   Upper case, as the shell's font draws it.
   ===================================================================== */
#define TITLE "GOAL SEEK"
#define TAGLINE "HOCUS FC V THE SCHEMES."
#define BLURB "SIX-A-SIDE, HOT-BLOODED. YOU ARE SAM TOTAL, CAPTAIN OF HOCUS FC: DASH, JUMP, CALL THE PASSES AND SPEND " \
    "YOUR SUPER SHOTS. FOULS EARN PENALTY POINTS. AT FOUR, HMRC GIVES A PENALTY."

/* =====================================================================
   MANUAL
   The JavaScript's lines, with the headings marked as the shell wants.
   ===================================================================== */
static const char *const MANUAL[] = {
    "*GOAL SEEK",
    "SIX A SIDE. YOU ARE SAM TOTAL, CAPTAIN OF",
    "HOCUS FC, AND YOU ONLY EVER CONTROL HIM. THE",
    "OTHER FIVE PLAY ON THEIR OWN AND TAKE ORDERS.",
    "NOBODY IS INJURED: FLATTENED PLAYERS GET UP, BUT",
    "IT COSTS STAMINA, AND A MAN WITH NONE LEFT IS",
    "SIGNED OFF FOR THE REST OF THE HALF.",
    "*CONTROLS",
    "D-PAD   RUN. TAP LEFT OR RIGHT TWICE TO DASH.",
    "A       WITH THE BALL: SHOOT. HOLD UP OR DOWN",
    "        TO AIM HIGH OR LOW ACROSS THE GOAL.",
    "        WITHOUT IT: SLIDE TACKLE. WHEN A",
    "        TEAM-MATE HAS IT: TELL HIM TO SHOOT.",
    "B       WITH THE BALL: PASS THE WAY YOU FACE.",
    "        WITHOUT IT: SHOULDER CHARGE. WHEN A",
    "        TEAM-MATE HAS IT: CALL FOR THE BALL.",
    "C       JUMP. WITH THE BALL IT GOES UP WITH",
    "        YOU; A IN THE AIR IS A VOLLEY.",
    "START   PAUSE.",
    "SELECT  ATTACK, BALANCED OR DEFEND.",
    "*SUPER SHOTS",
    "JUMP WITH THE BALL AND PRESS A AT THE TOP OF THE",
    "JUMP, OR DASH WITH IT FOR A MOMENT AND PRESS A.",
    "EVERY HOCUS PLAYER HAS HIS OWN SHOT: GOAL",
    "SEEK, VLOOKUP, PIVOT, CIRCULAR REF AND THE REST.",
    "EVERY SCHEME HAS ITS TEAM SHOT. EACH SIDE HAS AN",
    "ALLOWANCE OF FOUR A HALF, SHOWN AS GOLD PIPS.",
    "*THE REGIME",
    "HMRC REFEREES ON POINTS. A SLIDE THAT TAKES THE",
    "MAN BEFORE THE BALL, A TACKLE FROM BEHIND OR A",
    "CHARGE ON A MAN WITHOUT THE BALL IS A FOUL AND",
    "EARNS A POINT, TWO INSIDE YOUR OWN BOX. AT FOUR",
    "POINTS THE OTHER SIDE TAKES A PENALTY. A CLEAN",
    "QUARTER OF THE TAX YEAR TAKES A POINT OFF.",
    "*WEATHER",
    "WIND BENDS A BALL IN THE AIR. RAIN LEAVES",
    "PUDDLES THAT SLOW THE BALL; IN A STORM THE",
    "LIGHTNING FINDS ANYONE STANDING IN ONE. ICE AND",
    "SNOW KEEP YOU SLIDING.",
    "*THE SEASON",
    "SEVEN LEAGUE MATCHES, THEN THE TOP FOUR GO TO",
    "THE APPEALS: THE FIRST-TIER TRIBUNAL, THE UPPER",
    "TRIBUNAL, AND THE SUPREME COURT AGAINST HMRC ON",
    "THE ROOF. A DRAWN TIE GOES TO PENALTIES, AND A",
    "LOST ONE ENDS THE SEASON, BUT THERE IS ONE LATE",
    "APPEAL A SEASON: THE TIE IS REHEARD. PICK YOUR",
    "SIX ON THE LINEUP SCREEN BEFORE EACH MATCH;",
    "SAM TOTAL ALWAYS PLAYS. THE SEASON IS SAVED",
    "AFTER EVERY MATCH. FRIENDLY PLAYS ANY SIDE ON",
    "ANY GROUND, AND PENALTIES IS A SHOOTOUT ALONE.",
    "IN A SHOOTOUT UP OR DOWN AIMS YOUR KICK AND A",
    "STRIKES IT; ON THEIRS, HOLD UP OR DOWN TO DIVE."
};

/* =====================================================================
   PALETTE
   Indices only. The console resets its bank on every launch, so the bank
   is loaded at the top of init; the scenery slots are reloaded from a
   venue's block, tinted by its weather, at every kickoff.
   ===================================================================== */
static void loadPalette(con_t *g)
{
    con_pal_load(g, A->palette);
    palDone = 1;
}
static void loadScenery(con_t *g, int venue, int32_t tr, int32_t tg, int32_t tb)
{
    const uint8_t *b = A->scenery.blocks[venue];
    const int base = A->scenery.base;
    for (int i = 0; i < A->scenery.count; i++) {
        int32_t r = (b[i * 3] * tr) >> 8, gg = (b[i * 3 + 1] * tg) >> 8, bb = (b[i * 3 + 2] * tb) >> 8;
        if (r > 255) r = 255;
        if (gg > 255) gg = 255;
        if (bb > 255) bb = 255;
        con_pal_set(g, base + i, r, gg, bb);
    }
}
/* A remap from the placeholder sheet colours to one kit, one skin and one hair. */
static uint8_t *kitRemap(uint8_t *m, int team, int side, int keeper, int skin, int hair)
{
    for (int i = 0; i < 256; i++) m[i] = (uint8_t)i;
    const int kb = A->kitBase + team * 12 + side * 6;
    m[PH.shirtHi] = (uint8_t)kb; m[PH.shirt] = (uint8_t)(kb + 1); m[PH.shirtLo] = (uint8_t)(kb + 2);
    m[PH.shorts] = (uint8_t)(kb + 3); m[PH.shortsLo] = (uint8_t)(kb + 4); m[PH.socks] = (uint8_t)(kb + 5);
    if (keeper >= 0) { const int g = A->gkBase + keeper * 3; m[PH.shirtHi] = (uint8_t)g; m[PH.shirt] = (uint8_t)(g + 1); m[PH.shirtLo] = (uint8_t)(g + 2); }
    const int sb = A->skinBase + skin * 3;
    m[PH.skinHi] = (uint8_t)sb; m[PH.skin] = (uint8_t)(sb + 1); m[PH.skinLo] = (uint8_t)(sb + 2);
    const int hb = A->hairBase + hair * 2;
    m[PH.hair] = (uint8_t)hb; m[PH.hairLo] = (uint8_t)(hb + 1);
    return m;
}

/* =====================================================================
   PURE
   Rules that are arithmetic on tables. tools/test-goal-seek.js holds the
   JavaScript twins to their tables; the replay holds these to the twins.
   A shot state is [x, y, z, sx, sy, sz, tx, ty, tz, dirU, sgnV, seg, pt,
   n, dx, dy, dz, wave]; it is an Int32Array in the JavaScript, so every
   store wraps to 32 bits, which the uint32_t arithmetic here reproduces.
   ===================================================================== */
#define I32(v) ((int32_t)(uint32_t)(v))
static void shotStart(const int32_t *segs, int off, int32_t *st)
{
    const int k = off + st[11] * SEG_STRIDE, kind = segs[k];
    st[3] = st[0]; st[4] = st[1]; st[5] = st[2]; st[12] = 0;
    if (kind == SEG_TRAVEL) {
        const int32_t frac = segs[k + 1], speed = segs[k + 2] * 16;
        st[14] = fx_mul(st[6] - st[0], frac); st[15] = fx_mul(st[7] - st[1], frac); st[16] = fx_mul(st[8] - st[2], frac);
        const int32_t len = fx_dist(fx_dist(st[14], st[15]), st[16]);
        int32_t n = fx_div(len, speed) >> 8;
        if (n < 1) n = 1;
        st[13] = n;
    } else if (kind == SEG_MOVE) {
        st[14] = I32((uint32_t)(segs[k + 1] * 256) * (uint32_t)st[9]); st[15] = I32((uint32_t)(segs[k + 2] * 256) * (uint32_t)st[10]); st[16] = segs[k + 3] * 256;
        st[13] = segs[k + 4];
    } else if (kind == SEG_LOOP) st[13] = segs[k + 2];
    else st[13] = segs[k + 1];
}
static void shotPos(const int32_t *segs, int off, int32_t *st)
{
    const int k = off + st[11] * SEG_STRIDE, kind = segs[k];
    const int32_t pt = st[12], n = st[13];
    const int32_t f = fx_div(pt, n);
    st[17] = 0;
    if (kind == SEG_TRAVEL || kind == SEG_MOVE) {
        st[0] = I32((uint32_t)st[3] + (uint32_t)fx_mul(st[14], f)); st[1] = I32((uint32_t)st[4] + (uint32_t)fx_mul(st[15], f));
        st[2] = I32((uint32_t)st[5] + (uint32_t)fx_mul(st[16], f));
        if (kind == SEG_TRAVEL && segs[k + 3]) {
            const int64_t w = (int64_t)segs[k + 4] * fx_sin((int)(I32((int64_t)segs[k + 5] * f) >> 1));
            if (segs[k + 3] == 1) { st[1] = I32((uint32_t)st[1] + (uint32_t)(w * st[10])); st[17] = I32(w * st[10]); } else st[2] = I32((uint32_t)st[2] + (uint32_t)w);
        }
    } else if (kind == SEG_LOOP) {
        const int32_t r = segs[k + 1], a = f & 255;
        const int64_t u = (int64_t)r * fx_sin(a), v = (int64_t)r * (256 - fx_cos(a));
        st[0] = I32((uint32_t)st[3] + (uint32_t)(u * st[9]));
        if (segs[k + 3] == 1) { st[1] = I32((uint32_t)st[4] + (uint32_t)(v * st[10])); st[2] = st[5]; }
        else { st[1] = st[4]; st[2] = I32((uint32_t)st[5] + (uint32_t)v); }
        if (f >= 256) { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
    } else { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
}
static int shotTick(const int32_t *segs, int off, int len, int32_t *st)
{
    st[12]++;
    shotPos(segs, off, st);
    if (st[12] >= st[13]) {
        st[11]++;
        if (st[11] >= len) return 0;
        shotStart(segs, off, st);
    }
    return 1;
}
/* The month of the half (0 to 5) at a clock reading. A half is six months. */
static int32_t monthOf(int32_t clock, int32_t halfTicks)
{
    const int32_t mt = fx_div(halfTicks, 6) >> 8;
    const int32_t m = fx_div(clock, mt) >> 8;
    return m > 5 ? 5 : (m < 0 ? 0 : m);
}
/* The regime: a foul adds points; reaching the threshold is a penalty and clears them. */
static int32_t regimeFoul(int32_t points, int32_t add, int32_t threshold) { const int32_t p = points + add; return p >= threshold ? -1 : p; }
/* A side that stays clean for the expiry spell loses a point. */
static int32_t regimeClean(int32_t points, int32_t cleanT, int32_t limit) { return points > 0 && cleanT >= limit ? points - 1 : points; }
/* A result for a fixture nobody watches: eight chances each, weighted by rating. Its own
   generator, so a simulated round never moves the match generator. */
static uint32_t xorshift(uint32_t s) { uint32_t v = s; v ^= v << 13; v ^= v >> 17; v ^= v << 5; return v; }
static uint32_t quickResult(uint32_t seed, int32_t ra, int32_t rb, int32_t *out)
{
    uint32_t s = seed ? seed : 0x9E3779B9u;
    int32_t pa = 40 + (ra - rb) * 8, pb = 40 + (rb - ra) * 8;
    pa = pa < 8 ? 8 : (pa > 104 ? 104 : pa);
    pb = pb < 8 ? 8 : (pb > 104 ? 104 : pb);
    int32_t ga = 0, gb = 0;
    for (int i = 0; i < 8; i++) { s = xorshift(s); if ((int32_t)(s & 255) < pa) ga++; s = xorshift(s); if ((int32_t)(s & 255) < pb) gb++; }
    out[0] = ga; out[1] = gb;
    return s;
}
/* League table rows are eight ints: team, played, won, drawn, lost, for, against,
   points. order is sorted by points, goal difference, goals for, then team index. */
static int tableBefore(const int32_t *a, const int32_t *b)
{
    if (a[7] != b[7]) return a[7] > b[7];
    const int32_t da = a[5] - a[6], db = b[5] - b[6];
    if (da != db) return da > db;
    if (a[5] != b[5]) return a[5] > b[5];
    return a[0] < b[0];
}
static uint8_t *tableSort(int32_t (*rows)[8], uint8_t *order, int n)
{
    for (int i = 0; i < n; i++) order[i] = (uint8_t)i;
    for (int i = 1; i < n; i++) {
        const uint8_t v = order[i];
        int j = i - 1;
        while (j >= 0 && tableBefore(rows[v], rows[order[j]])) { order[j + 1] = order[j]; j--; }
        order[j + 1] = v;
    }
    return order;
}
/* The horizontal speed that lands a lofted ball d away when it leaves at vz. */
static int32_t lobSpeed(int32_t d, int32_t vz, int32_t grav)
{
    int32_t n = fx_div(2 * vz, grav) >> 8;
    if (n < 1) n = 1;
    int32_t s = fx_div(d, n << 8);
    s += (s * n) >> 9;
    return s;
}
/* The speed a ground pass leaves the foot at to arrive d away still moving. */
static int32_t rollSpeed(int32_t d, int32_t roll, int32_t end, int32_t lo, int32_t hi)
{
    const int32_t v = end + fx_mul(d, 256 - roll);
    return v < lo ? lo : (v > hi ? hi : v);
}
/* The league table from the results so far. fixtures is the tool's round robin as
   (home, away) team pairs; results holds (home goals << 4) | away goals per fixture,
   or -1 unplayed. rows[t] is the row of team t. */
static void leagueTable(const uint8_t *fixtures, const int16_t *results, int nres, int32_t (*rows)[8], int nrows,
                        int32_t win, int32_t draw, int32_t loss)
{
    for (int t = 0; t < nrows; t++) { memset(rows[t], 0, sizeof rows[t]); rows[t][0] = t; }
    for (int f = 0; f < nres; f++) {
        const int32_t r = results[f];
        if (r < 0) continue;
        const int h = fixtures[f * 2], a = fixtures[f * 2 + 1], hg = (r >> 4) & 15, ag = r & 15;
        int32_t *Hr = rows[h], *Aw = rows[a];
        Hr[1]++; Aw[1]++; Hr[5] += hg; Hr[6] += ag; Aw[5] += ag; Aw[6] += hg;
        if (hg > ag) { Hr[2]++; Aw[4]++; Hr[7] += win; Aw[7] += loss; }
        else if (hg < ag) { Aw[2]++; Hr[4]++; Aw[7] += win; Hr[7] += loss; }
        else { Hr[3]++; Aw[3]++; Hr[7] += draw; Aw[7] += draw; }
    }
}
/* A shootout: -1 while it goes on, 0 or 1 for the side that has won it. Five each,
   stopped early once one side cannot be caught, then sudden death in pairs. */
static int shootoutOver(const int8_t *goals, const int8_t *kicks, int n)
{
    const int a = goals[0], b = goals[1], ka = kicks[0], kb = kicks[1];
    if (ka <= n && kb <= n) {
        if (a > b + (n - kb)) return 0;
        if (b > a + (n - ka)) return 1;
        if (ka == n && kb == n && a != b) return a > b ? 0 : 1;
        return -1;
    }
    if (ka == kb && a != b) return a > b ? 0 : 1;
    return -1;
}
/* The season in its 256 bytes, beside the records at fixed offsets. */
static uint8_t *packSeason(const gs_sea_s *o, uint8_t *b)
{
    b[SV_FLAGS] = (uint8_t)((o->on ? 1 : 0) | (o->late ? 2 : 0) | (o->lostTie ? 4 : 0));
    b[SV_ROUND] = (uint8_t)(o->round & 255);
    b[SV_SEED] = (uint8_t)(o->seed & 255); b[SV_SEED + 1] = (uint8_t)((o->seed >> 8) & 255);
    b[SV_SEED + 2] = (uint8_t)((o->seed >> 16) & 255); b[SV_SEED + 3] = (uint8_t)((o->seed >> 24) & 255);
    for (int i = 0; i < 6; i++) b[SV_LINEUP + i] = o->lineup[i];
    b[SV_CUP] = (uint8_t)o->cup; b[SV_CUPOPP] = (uint8_t)(o->cupOpp < 0 ? 255 : o->cupOpp); b[SV_OTHER] = (uint8_t)(o->otherSemi < 0 ? 255 : o->otherSemi);
    for (int i = 0; i < 28; i++) b[SV_RES + i] = (uint8_t)(o->res[i] < 0 ? 255 : o->res[i]);
    for (int i = 0; i < 12; i++) b[SV_SCORERS + i] = o->sc[i];
    b[SV_VERSION] = SAVE_VERSION;
    return b;
}
static gs_sea_s *unpackSeason(const uint8_t *b, gs_sea_s *o)
{
    o->on = (b[SV_FLAGS] & 1) != 0 && b[SV_VERSION] == SAVE_VERSION;
    o->late = (b[SV_FLAGS] & 2) != 0;
    o->lostTie = (b[SV_FLAGS] & 4) != 0;
    o->round = b[SV_ROUND];
    o->seed = (uint32_t)b[SV_SEED] | ((uint32_t)b[SV_SEED + 1] << 8) | ((uint32_t)b[SV_SEED + 2] << 16) | ((uint32_t)b[SV_SEED + 3] << 24);
    for (int i = 0; i < 6; i++) o->lineup[i] = b[SV_LINEUP + i];
    o->cup = b[SV_CUP]; o->cupOpp = b[SV_CUPOPP] == 255 ? -1 : b[SV_CUPOPP]; o->otherSemi = b[SV_OTHER] == 255 ? -1 : b[SV_OTHER];
    for (int i = 0; i < 28; i++) o->res[i] = (int16_t)(b[SV_RES + i] == 255 ? -1 : b[SV_RES + i]);
    for (int i = 0; i < 12; i++) o->sc[i] = b[SV_SCORERS + i];
    if (o->round > 7 || o->cup > 5) o->on = 0;
    return o;
}
/* A pure 32 bit hash for painting the pitch: the same pixel is the same colour every time. */
static uint32_t hash2(int32_t x, int32_t y, int32_t salt)
{
    uint32_t h = ((uint32_t)x * 0x27D4EB2Du) ^ ((uint32_t)y * 0x165667B1u) ^ (uint32_t)salt;
    h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12; h *= 0x297A2D39u; h ^= h >> 15;
    return h;
}

/* =====================================================================
   COVER
   46 x 40 through the console's own calls: a striker and the ball at the
   far post. The JavaScript draws on a scratch surface at the origin; here
   the shell has set the card's clip and the drawing is moved to the card's
   corner. The JavaScript's cover loads the whole bank, which in the
   emulator colours only the card; on the device the menu is one frame
   through one palette, so the cover sets just the entries it draws with,
   and only when they differ. The ball's three lowest shades live at 240 to
   242, which are the shell's, so on the card they are drawn through a remap
   to three entries below 240 given the ball's colours.
   ===================================================================== */
enum { COVER_BALL0 = 236 };
static uint8_t COVER_BALL[256];
static void palEntry(con_t *g, int i, int from)
{
    const uint8_t *q = A->palette + from * 3, *b = g->base + i * 3;
    if (b[0] != q[0] || b[1] != q[1] || b[2] != q[2]) con_pal_set(g, i, q[0], q[1], q[2]);
}
static void drawCover(con_t *g, int ox, int oy, int w, int h, int tick)
{
    kitRemap(COVER_KIT, 0, 0, -1, 0, 1);
    for (int i = 0; i < 256; i++) COVER_BALL[i] = (uint8_t)(i >= 240 && i <= 242 ? COVER_BALL0 + i - 240 : i);
    const int used[] = { SC.ground0, SC.ground1, SC.sky0, SC.board0, SC.board1, SC.line, SC.post, SC.netD, PAL.ink, PH.boot, PH.eye, FXC.ballHi };
    for (size_t i = 0; i < sizeof used / sizeof used[0]; i++) palEntry(g, used[i], used[i]);
    for (int i = 0; i < 256; i++) if (COVER_KIT[i] != i) palEntry(g, COVER_KIT[i], COVER_KIT[i]);
    for (int i = 240; i <= 242; i++) palEntry(g, COVER_BALL[i], i);
    const int t = tick;
    con_clear(g, SC.ground0);
    for (int i = 0; i < 6; i++) if (i & 1) con_rect(g, ox + i * 8, oy + 12, 8, h - 12, SC.ground1);
    con_rect(g, ox, oy, w, 12, SC.sky0);
    con_rect(g, ox, oy + 9, w, 3, SC.board0);
    for (int i = 0; i < 5; i++) con_rect(g, ox + 2 + i * 10, oy + 10, 6, 1, SC.board1);
    con_hline(g, ox, oy + 13, w, SC.line);
    /* the goal at the right */
    con_vline(g, ox + 37, oy + 16, 16, SC.post); con_vline(g, ox + 44, oy + 22, 16, SC.post); con_hline(g, ox + 37, oy + 16, 3, SC.post);
    for (int y = 17; y < 37; y += 2) con_hline(g, ox + 38, oy + y, 6, SC.netD);
    const int run = (t >> 3) & 3, fr = run == 0 ? 1 : (run == 1 ? 2 : (run == 2 ? 3 : 4));
    const gs_body_t *B0 = &BODY[fr];
    const int px = 10 + ((t >> 2) & 15);
    con_blit(g, &B0->s, ox + px, oy + 34, 0, COVER_KIT);
    con_blit(g, &HEADS[1][0], ox + px + (B0->nx - B0->s.ax), oy + 34 + (B0->ny - B0->s.ay), 0, COVER_KIT);
    const int bx = 18 + ((t >> 1) & 31);
    con_blit(g, &SPR.ball[(t >> 2) & 3], ox + (bx > 40 ? 40 : bx), oy + 30 - ((t >> 3) & 3), 0, COVER_BALL);
}
