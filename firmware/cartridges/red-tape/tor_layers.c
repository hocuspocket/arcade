/* Red Tape in C: the three prerendered layers. Included by red_tape.c.

   The far skyline at 0.45x, the building fronts at MID_F and the kerbside
   furniture and interiors at 1x, drawn once per level by the same seeded
   generator as the JS into surfaces from con_alloc_big (about 640 KB in all,
   allocated at the first launch and kept). Every function keeps its JS name
   and its draws in the JS's order, so the generator's numbers fall the same.

   The generator is the JS's own: seed = (seed * 1103515245 + 12345) & 0x7fffffff.
   The JS computes that product in a double, which loses the low bits once it
   passes 2^53, and only then takes ToInt32; so does this. */

/* =====================================================================
   the street: two prerendered layers plus live neon and lamps
   ===================================================================== */
#define FAR_W 1104                    /* Math.ceil(WORLD_W * 0.45) + W + 64 */
#define MID_W (MID_ZONE * ZONES + W)
#define GLOW_MAX 4096

static void layersAlloc(void)
{
    static uint8_t *far, *mid, *front;
    static tor_glow_t *glows;
    static tor_enemy_t *agents;
    if (!agents) agents = con_alloc_big(sizeof(tor_enemy_t) * MAX_ENEMIES);
    S.enemies = agents;
    static tor_paper_t *papers;
    static tor_fleck_t *flecks;
    if (!papers) papers = con_alloc_big(sizeof(tor_paper_t) * MAX_PAPERS);
    if (!flecks) flecks = con_alloc_big(sizeof(tor_fleck_t) * MAX_FLECKS);
    S.papers = papers;
    S.flecks = flecks;
    if (!far) far = con_alloc_big((size_t)FAR_W * FLOOR_TOP);
    if (!mid) mid = con_alloc_big((size_t)MID_W * FLOOR_TOP);
    if (!front) front = con_alloc_big((size_t)WORLD_W * FLOOR_TOP);
    if (!glows) glows = con_alloc_big(sizeof(tor_glow_t) * GLOW_MAX);
    farLayer.w = FAR_W; farLayer.h = FLOOR_TOP; farLayer.px = far;
    midLayer.w = MID_W; midLayer.h = FLOOR_TOP; midLayer.px = mid;
    frontLayer.w = WORLD_W; frontLayer.h = FLOOR_TOP; frontLayer.px = front;
    GLOWS = glows;
}
static void resetLayers(void)
{
    layersBuilt = 0;
    neonN = blinkFarN = blinkNearN = lampN = fairyN = stripN = backsignN = heliN = glowN = 0;
}
static int32_t seed = 20260131;
static double r(void)
{
    double prod = (double)seed * 1103515245.0;
    prod = prod + 12345.0;
    seed = (int32_t)((uint32_t)fmod(prod, 4294967296.0) & 0x7fffffffu);
    return seed / (double)0x7fffffff;
}
static void pushPt(tor_pt_t *list, int *n, int max, int x, int y)
{
    if (*n >= max) { tor_overflow++; return; }
    list[*n].x = x; list[*n].y = y; (*n)++;
}

static void buildFar(void)
{
    tor_surf_t *g = &farLayer;
    const int fw = FAR_W;
    const double band = (double)FLOOR_TOP / TOR_SKY_N;
    for (int i = 0; i < TOR_SKY_N; i++) g_fill(g, 0, (int)floor(i * band), fw, (int)ceil(band) + 1, TOR_SKY[i]);
    if (LV()->theme == THEME_BASEMENT) { g_fill(g, 0, 0, fw, FLOOR_TOP, K_07080B); return; }   /* no sky underground */
    for (int i = 0; i < 90; i++) {
        const int sx = (int)(r() * fw), sy = (int)(r() * 80);
        g_fill(g, sx, sy, 1, 1, i % 6 == 0 ? K_D9E2F5 : K_6B7590);
    }
    /* moon, a crescent */
    fillCircle(g, 118, 30, 8, K_E8E4D0); fillCircle(g, 122, 28, 7, TOR_SKY[1]);
    /* skyline silhouettes */
    int x = -10;
    while (x < fw) {
        const double t = r();
        const int bw = 18 + (int)(r() * 40);
        const int bh = 26 + (int)(r() * 66), top = FLOOR_TOP - bh;
        if (t < 0.12) {                                     /* church tower and spire */
            g_fill(g, x, FLOOR_TOP - 44, 12, 44, K_131827);
            for (int i = 0; i < 16; i++) g_fill(g, x + (i * 6) / 16, FLOOR_TOP - 44 - 16 + i, 12 - 2 * ((i * 6) / 16), 1, K_131827);
            g_fill(g, x + 5, FLOOR_TOP - 36, 2, 3, K_3E4A66);
            x += 22;
        } else if (t < 0.22) {                              /* tower crane */
            g_fill(g, x + 8, FLOOR_TOP - 92, 2, 92, K_1A2033); g_fill(g, x - 6, FLOOR_TOP - 92, 44, 2, K_1A2033); g_fill(g, x + 30, FLOOR_TOP - 90, 1, 10, K_1A2033);
            pushPt(BLINK_FAR, &blinkFarN, 96, x + 9, FLOOR_TOP - 94);
            x += 46;
        } else {                                            /* block of flats or offices */
            g_fill(g, x, top, bw, bh, K_131827);
            for (int wy = top + 4; wy < FLOOR_TOP - 6; wy += 6)
                for (int wx = x + 3; wx < x + bw - 3; wx += 5) if (r() < 0.22) g_fill(g, wx, wy, 2, 2, K_3E4A66);
            if (bh > 70 && r() < 0.6) pushPt(BLINK_FAR, &blinkFarN, 96, x + (bw >> 1), top - 2);
            x += bw + (int)(r() * 8);
        }
    }
    /* low haze at the horizon */
    g_tint(g, 0, FLOOR_TOP - 12, fw, 12, TN_141A2C_055);
}

static void drawWindow(tor_surf_t *g, int wx, int wy, int w, int h, int lit, int warmish)
{
    g_fill(g, wx, wy, w, h, lit ? (warmish ? B_WARM : B_COOL) : B_DARK);
    if (lit && warmish && r() < 0.5) g_fill(g, wx, wy, w, 2, B_WARM_HI);
    g_fill(g, wx + (w >> 1), wy, 1, h, B_FRAME); g_fill(g, wx, wy + (h >> 1), w, 1, B_FRAME);
}

static void drawHMRC(tor_surf_t *g, int x, int w)
{
    const int top = 36, bot = FLOOR_TOP, gf = bot - 30;
    g_fill(g, x, top, w, bot - top, B_STONE);
    for (int y = top + 8; y < gf; y += 8) g_fill(g, x, y, w, 1, B_STONE_DARK);
    /* parapet, cornice, roof clutter */
    g_fill(g, x - 2, top, w + 4, 3, B_STONE_LIGHT); g_fill(g, x - 2, top + 3, w + 4, 1, B_LEDGE);
    g_fill(g, x + 10, top - 5, 16, 5, K_232A38); g_fill(g, x + w - 30, top - 4, 12, 4, K_232A38);
    g_fill(g, x + w - 14, top - 16, 1, 16, B_METAL); g_fill(g, x + w - 17, top - 12, 7, 1, B_METAL);
    pushPt(BLINK_NEAR, &blinkNearN, 32, x + w - 14, top - 17);
    /* flagpole */
    g_fill(g, x + 6, top - 22, 1, 22, B_METAL); g_fill(g, x + 7, top - 21, 9, 5, K_1F2A44);
    /* pilasters and two rows of tall windows */
    for (int px = x + 4; px < x + w - 2; px += 24) g_fill(g, px, top + 4, 3, gf - top - 4, K_454D60);
    for (int row = 0; row < 2; row++) {
        const int wy = top + 10 + row * 22;
        for (int px = x + 4; px < x + w - 24; px += 24) {
            const int lit = r() < 0.6, warmish = r() < 0.35;
            drawWindow(g, px + 9, wy, 10, 14, lit, warmish);
            g_fill(g, px + 8, wy + 14, 12, 1, B_STONE_LIGHT);
            g_fill(g, px + 8, wy - 2, 12, 1, B_STONE_DARK);
        }
    }
    /* sign band with the neon backing board */
    const int sw = 68, sx0 = x + (w >> 1) - (sw >> 1);
    g_fill(g, x + 7, 88, w - 14, 30, B_STONE_DEEP);
    g_fill(g, sx0, 91, sw, 25, B_NEON_BOARD);
    g_fill(g, sx0, 91, sw, 1, B_NEON_FRAME); g_fill(g, sx0, 115, sw, 1, B_NEON_FRAME); g_fill(g, sx0, 91, 1, 25, B_NEON_FRAME); g_fill(g, sx0 + sw - 1, 91, 1, 25, B_NEON_FRAME);
    g_fill(g, sx0 + 4, 116, 2, 3, K_3A4A44); g_fill(g, sx0 + sw - 6, 116, 2, 3, K_3A4A44);   /* brackets */
    if (neonN < 8) { tor_neon_t *s = &NEON[neonN++]; s->x = x + w / 2.0; s->y = 97; s->text = "HMRC"; s->sc = 2; s->phase = r() * 6; }
    else tor_overflow++;
    /* small brass plaque and CCTV */
    g_fill(g, x + 12, 100, 8, 6, B_GOLD); g_fill(g, x + 13, 102, 6, 1, K_6B4E14); g_fill(g, x + 13, 104, 4, 1, K_6B4E14);
    g_fill(g, x + w - 12, 92, 5, 3, K_0F141E); g_fill(g, x + w - 9, 95, 1, 3, K_0F141E); g_fill(g, x + w - 11, 93, 1, 1, K_FF3B3B);
    /* ground storey: string course, lit lobby, steps, barriers */
    g_fill(g, x, gf, w, 30, B_STONE_DEEP);
    g_fill(g, x - 2, gf, w + 4, 2, B_STONE_LIGHT);
    const int ex = x + (w >> 1) - 16;
    g_fill(g, ex - 7, gf + 2, 46, 3, B_LEDGE);                      /* canopy */
    g_fill(g, ex - 2, gf + 5, 36, 25, B_FRAME);
    g_fill(g, ex, gf + 7, 32, 23, B_GLASS);
    g_fill(g, ex + 1, gf + 8, 30, 4, B_GLASS_HI);
    g_fill(g, ex + 2, gf + 18, 12, 12, B_GLASS_LO); g_fill(g, ex + 18, gf + 18, 12, 12, B_GLASS_LO);   /* lower panels */
    g_fill(g, ex + 15, gf + 7, 2, 23, B_FRAME); g_fill(g, ex, gf + 17, 32, 1, B_FRAME);
    g_fill(g, ex + 12, gf + 20, 2, 1, K_D8E8F4); g_fill(g, ex + 18, gf + 20, 2, 1, K_D8E8F4);        /* door handles */
    /* side windows with blinds */
    const int sides[2] = { x + 10, x + w - 26 };
    for (int k = 0; k < 2; k++) {
        const int wx = sides[k];
        g_fill(g, wx - 1, gf + 7, 18, 16, B_FRAME);
        g_fill(g, wx, gf + 8, 16, 14, K_3C4E68);
        for (int y = gf + 9; y < gf + 22; y += 2) g_fill(g, wx, y, 16, 1, K_2A3648);
    }
    /* steps */
    g_fill(g, ex - 6, bot - 2, 44, 2, B_STONE_LIGHT); g_fill(g, ex - 3, bot - 4, 38, 2, B_STONE);
    /* queue barrier posts */
    const int posts[2] = { ex - 14, ex + 44 };
    for (int k = 0; k < 2; k++) { g_fill(g, posts[k], bot - 12, 1, 12, B_METAL); g_fill(g, posts[k], bot - 12, 2, 2, K_3A4A44); }
}

static void drawShop(tor_surf_t *g, int x, int w, const tor_shop_t *o)
{
    static const int COLS[5] = { K_C0392B, K_2F6E4A, K_F2EEE0, K_2F5A8A, K_8A4A1E };
    const int top = 62, bot = FLOOR_TOP, gf = bot - 26;
    g_fill(g, x, top, w, 6, B_SLATE); g_fill(g, x, top, w, 1, B_SLATE_HI);
    g_fill(g, x + w - 11, top - 8, 6, 9, B_CHIMNEY); g_fill(g, x + w - 12, top - 9, 8, 2, K_2A1F1E);
    g_fill(g, x, top + 6, w, gf - 10 - (top + 6), B_BRICK);
    for (int y = top + 6, k = 0; y < gf - 10; y += 4, k++) { g_fill(g, x, y, w, 1, B_MORTAR); for (int bx = x + (k % 2 ? 3 : 7); bx < x + w; bx += 8) g_fill(g, bx, y, 1, 4, B_MORTAR); }
    for (int fl = 0; fl < 2; fl++) {
        const int wy = top + 12 + fl * 21;
        const int wxs[2] = { x + 8, x + w - 16 };
        for (int k = 0; k < 2; k++) {
            const int wx = wxs[k];
            const int lit = r() < 0.45;
            drawWindow(g, wx, wy, 8, 10, lit, 1);
            if (lit && r() < 0.5) { g_fill(g, wx, wy, 2, 10, K_8A2F2F); g_fill(g, wx + 6, wy, 2, 10, K_8A2F2F); }   /* curtains */
            g_fill(g, wx - 1, wy + 10, 10, 1, B_SILL);
        }
    }
    /* fascia and sign */
    g_fill(g, x, gf - 10, w, 10, o->colour);
    g_tint(g, x, gf - 10, w, 1, TN_FFFFFF_014);
    g_tint(g, x, gf - 1, w, 1, TN_000000_04);
    g_textC(g, o->sign, x + w / 2.0, gf - 8, B_CREAM, 1);
    if (o->awning) { g_fill(g, x + 1, gf, w - 2, 4, o->colour); for (int ax = x + 1; ax < x + w - 1; ax += 6) g_fill(g, ax, gf, 3, 4, B_CREAM); }
    /* ground floor */
    g_fill(g, x, gf, w, 26, B_FRAME);
    if (o->lit) {
        g_fill(g, x + 3, gf + 4, w - 6, 22, K_FFB84A);
        g_fill(g, x + 3, gf + 4, w - 6, 3, K_FFD98A);
        for (int i = 0; i < 6; i++) g_fill(g, x + 6 + i * 5, gf + 12 + ((i * 7) % 5), 3, 4, COLS[i % 5]);
        g_fill(g, x + w - 13, gf + 8, 8, 18, K_3A2A1A); g_fill(g, x + w - 11, gf + 10, 4, 6, K_FFB84A);   /* door */
        g_tint(g, x - 6, gf, w + 12, 26, TN_FFB84A_010);
    } else {
        g_fill(g, x + 3, gf + 5, w - 6, 21, B_SHUTTER);
        for (int y = gf + 7; y < bot; y += 3) g_fill(g, x + 3, y, w - 6, 1, B_SHUTTER_LINE);
        if (r() < 0.5) { const int tag = o->tag ? o->tag : K_C94FA8; g_fill(g, x + 8, gf + 12, 6, 2, tag); g_fill(g, x + 12, gf + 14, 5, 2, tag); g_fill(g, x + 15, gf + 11, 3, 2, tag); }
    }
}

static void drawOffice(tor_surf_t *g, int x, int w)
{
    const int top = 40, bot = FLOOR_TOP;
    g_fill(g, x, top, w, bot - top, B_OFFICE);
    g_fill(g, x, top, w, 2, B_OFFICE_HI);
    for (int y = top + 5; y < bot - 22; y += 8) {
        const int floorLit = r() < 0.3;
        for (int px = x + 2; px < x + w - 4; px += 7) { const double q = r(); g_fill(g, px, y, 6, 6, floorLit ? (q < 0.85 ? B_PANE : B_OFFICE) : (q < 0.07 ? B_PANE : B_DARKER)); }
    }
    g_fill(g, x, bot - 22, w, 22, B_FRAME);
    g_fill(g, x + 4, bot - 20, w - 8, 18, B_LOBBY);
    g_fill(g, x + 4, bot - 20, w - 8, 2, K_4A6A90);
    g_fill(g, x + (w >> 1) - 1, bot - 20, 2, 18, B_FRAME);
    g_fill(g, x + 6, top - 6, 14, 6, K_232A38);
    g_fill(g, x + w - 8, top - 14, 1, 14, B_METAL);
    pushPt(BLINK_NEAR, &blinkNearN, 32, x + w - 8, top - 15);
}

static void drawAlley(tor_surf_t *g, int x, int w)
{
    g_fill(g, x, 58, w, FLOOR_TOP - 58, B_ALLEY);
    g_fill(g, x + 3, 70, 1, 62, B_IRONWORK); for (int y = 74; y < 132; y += 12) g_fill(g, x + 1, y, w - 2, 1, B_IRONWORK);
    g_fill(g, x + 1, FLOOR_TOP - 10, w - 2, 10, K_1C2A22);
}
static void drawPhoneBox(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x - 1, b - 25, 12, 2, B_RED_DARK);
    g_fill(g, x, b - 23, 10, 23, B_RED);
    for (int k = 0; k < 3; k++) g_fill(g, x + 2, b - 20 + k * 5, 6, 4, K_F4D6A0);
    for (int k = 0; k < 3; k++) g_fill(g, x + 5, b - 20 + k * 5, 1, 4, B_RED);
    g_fill(g, x, b - 5, 10, 5, B_RED_DARK);
    g_tint(g, x - 4, b - 24, 18, 24, TN_F4D6A0_010);
}
static void drawPostBox(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 15, 6, 2, K_0F141E); g_fill(g, x + 1, b - 16, 4, 1, K_0F141E);
    g_fill(g, x, b - 13, 6, 13, B_RED);
    g_fill(g, x + 1, b - 10, 4, 1, B_RED_DARK); g_fill(g, x, b - 3, 6, 3, B_RED_DARK);
}
static void drawBench(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 8, 16, 2, B_GREEN); g_fill(g, x, b - 5, 16, 2, B_GREEN);
    g_fill(g, x + 1, b - 3, 2, 3, K_1A3020); g_fill(g, x + 13, b - 3, 2, 3, K_1A3020); g_fill(g, x, b - 13, 16, 1, K_1A3020); g_fill(g, x + 1, b - 12, 1, 4, K_1A3020); g_fill(g, x + 14, b - 12, 1, 4, K_1A3020);
}
static void drawBusStop(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 34, 1, 34, B_METAL);
    g_fill(g, x - 10, b - 36, 22, 10, B_CREAM);
    g_fill(g, x - 10, b - 36, 22, 1, B_RED);
    g_textC(g, "BUS", x + 1, b - 34, K_B8231E, 1);
}
static void drawLamp(tor_surf_t *g, int x)
{
    g_fill(g, x, FLOOR_TOP - 62, 2, 62, B_METAL); g_fill(g, x - 6, FLOOR_TOP - 62, 8, 2, B_METAL);
    g_fill(g, x - 6, FLOOR_TOP - 60, 3, 2, K_FFE7B0);
    g_tint(g, x - 24, FLOOR_TOP - 58, 42, 58, TN_FFC460_009);
    if (lampN < 16) LAMPS[lampN++] = x - 5; else tor_overflow++;
}

/* ---------- Open Plan Office, street 2. Interior drawn into the near layer; the windows stay
   transparent so the far skyline shows through them with its parallax ---------- */
static void drawStripLight(tor_surf_t *g, int x)
{
    g_fill(g, x, 24, 40, 2, OF_STRIP);
    g_tint(g, x - 4, 26, 48, 40, OF_STRIP_GLOW);
    if (stripN < 32) STRIPS[stripN++] = x + 20; else tor_overflow++;
}
static void drawOfficeWindow(tor_surf_t *g, int x, int y, int w, int h)
{
    g_clear(g, x, y, w, h);                                   /* the far layer shows through */
    g_fill(g, x - 2, y - 2, w + 4, 2, OF_FRAME); g_fill(g, x - 2, y + h, w + 4, 2, OF_FRAME);
    g_fill(g, x - 2, y - 2, 2, h + 4, OF_FRAME); g_fill(g, x + w, y - 2, 2, h + 4, OF_FRAME);
    for (int mx = x + 20; mx < x + w - 2; mx += 20) g_fill(g, mx, y, 1, h, OF_FRAME);
    g_fill(g, x - 4, y + h + 2, w + 8, 3, OF_SILL);
    g_tint(g, x, y, 1, h, TN_FFFFFF_005);                    /* reflection line */
    if (r() < 0.6) {                                          /* a blind, part drawn */
        const int bh = 8 + (int)(r() * (h * 0.6));
        g_fill(g, x, y, w, bh, OF_BLIND);
        for (int by = y + 2; by < y + bh; by += 3) g_fill(g, x, by, w, 1, OF_BLIND_LINE);
        g_fill(g, x, y + bh, w, 1, OF_FRAME);
    }
}
static void drawPillar(tor_surf_t *g, int x)
{
    g_fill(g, x, 30, 8, FLOOR_TOP - 30, OF_PILLAR);
    g_fill(g, x, 30, 2, FLOOR_TOP - 30, OF_PILLAR_HI);
}
static void drawClock(tor_surf_t *g, int cx, int cy)
{
    fillCircle(g, cx, cy, 5, OF_CLOCK_HAND); fillCircle(g, cx, cy, 4, OF_CLOCK);
    g_fill(g, cx, cy - 3, 1, 3, OF_CLOCK_HAND); g_fill(g, cx, cy, 3, 1, OF_CLOCK_HAND);      /* ten past twelve, still at the desk */
}
static void drawExitSign(tor_surf_t *g, int x, int y)
{
    g_fill(g, x, y, 16, 8, OF_EXIT);
    g_fill(g, x + 2, y + 2, 2, 4, OF_EXIT_HI); g_fill(g, x + 5, y + 2, 1, 4, OF_EXIT_HI); g_fill(g, x + 8, y + 3, 2, 1, OF_EXIT_HI); g_fill(g, x + 11, y + 2, 3, 1, OF_EXIT_HI); g_fill(g, x + 11, y + 5, 3, 1, OF_EXIT_HI); g_fill(g, x + 11, y + 2, 1, 4, OF_EXIT_HI);
    g_tint(g, x - 4, y - 3, 24, 14, TN_5CE39A_010);
}
static void drawNoticeboard(tor_surf_t *g, int x, int y)
{
    static const int O[4][2] = { { 2, 2 }, { 8, 3 }, { 3, 9 }, { 8, 9 } };
    g_fill(g, x, y, 14, 16, K_4A3A2A);
    g_fill(g, x + 1, y + 1, 12, 14, K_7A6A50);
    for (int k = 0; k < 4; k++) { g_fill(g, x + O[k][0], y + O[k][1], 4, 4, OF_PAPER); g_fill(g, x + O[k][0] + 1, y + O[k][1], 1, 1, K_C0392B); }
}
static void drawWallPlaque(tor_surf_t *g, int x, int y)
{
    g_fill(g, x - 1, y - 1, 26, 11, B_NEON_FRAME);
    g_fill(g, x, y, 24, 9, B_NEON_BOARD);
    g_textC(g, "HMRC", x + 12, y + 1, B_CREAM, 1);
}
static void drawCalendar(tor_surf_t *g, int x, int y)
{
    g_fill(g, x, y, 10, 12, OF_PAPER);
    g_fill(g, x, y, 10, 3, K_C0392B);
    for (int k = 0; k < 3; k++) g_fill(g, x + 1, y + 5 + k * 2, 8, 1, K_8A8A96);
    g_fill(g, x + 7, y + 9, 2, 2, K_C0392B);                       /* the 31st ringed */
}
typedef struct { int on, mug, gift; } tor_desk_t;   /* mug: a colour id or K_NONE */
static void drawDesk(tor_surf_t *g, int x, tor_desk_t o)
{
    const int top = 128;
    /* chair back behind the desk */
    g_fill(g, x + 14, top - 9, 12, 9, OF_CHAIR); g_fill(g, x + 14, top - 9, 12, 1, OF_CHAIR_HI);
    /* monitor */
    const int mx = x + 6, my = top - 12;
    g_fill(g, mx, my, 14, 10, OF_MONITOR); g_fill(g, mx + 6, my + 10, 2, 2, OF_MONITOR); g_fill(g, mx + 3, my + 12, 8, 1, OF_MONITOR);
    g_fill(g, mx + 1, my + 1, 12, 8, o.on ? OF_SCREEN_ON : OF_SCREEN_OFF);
    if (o.on) { g_fill(g, mx + 2, my + 2, 5, 1, OF_SCREEN_HI); g_fill(g, mx + 2, my + 4, 8, 1, OF_SCREEN_HI); g_fill(g, mx + 2, my + 6, 3, 1, OF_SCREEN_HI); g_tint(g, mx - 4, my + 9, 22, 6, TN_3F7FD6_010); }
    /* desk top and front */
    g_fill(g, x, top, 40, 3, OF_DESK); g_fill(g, x, top, 40, 1, OF_DESK_HI);
    g_fill(g, x + 1, top + 3, 38, 17, OF_DESK_FRONT);
    g_fill(g, x + 1, top + 3, 2, 17, OF_DESK_LEG); g_fill(g, x + 37, top + 3, 2, 17, OF_DESK_LEG); g_fill(g, x + 3, top + 12, 34, 1, OF_DESK_LEG);
    /* keyboard, in-tray, mug */
    g_fill(g, x + 7, top - 2, 12, 2, OF_KEYS);
    g_fill(g, x + 26, top - 4, 9, 4, OF_PAPER); g_fill(g, x + 26, top - 2, 9, 1, K_8A8A96);
    if (o.mug) g_fill(g, x + 22, top - 4, 3, 4, o.mug);
    if (o.gift) { g_fill(g, x + 27, top - 9, 7, 5, K_C0392B); g_fill(g, x + 30, top - 9, 1, 5, OF_STAR); g_fill(g, x + 27, top - 7, 7, 1, OF_STAR); }
}

static void drawCopier(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 2;
    g_fill(g, x, b - 30, 24, 30, OF_COPIER_DARK);
    g_fill(g, x + 1, b - 29, 22, 20, OF_COPIER);
    g_fill(g, x, b - 32, 24, 3, OF_COPIER_TOP); g_fill(g, x + 14, b - 36, 9, 4, OF_COPIER_TOP);
    g_fill(g, x + 3, b - 34, 8, 2, OF_PAPER);                       /* tray with paper */
    g_fill(g, x + 3, b - 24, 18, 1, OF_COPIER_DARK); g_fill(g, x + 3, b - 16, 18, 1, OF_COPIER_DARK);
    g_fill(g, x + 19, b - 35, 2, 1, OF_COPIER_LED);
    g_tint(g, x - 2, b - 40, 28, 6, TN_5CE39A_008);                 /* the scan light */
}
static void drawCooler(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 2;
    g_fill(g, x, b - 22, 8, 22, OF_COOLER);
    g_fill(g, x, b - 4, 8, 4, OF_COOLER_DARK); g_fill(g, x + 1, b - 14, 6, 1, OF_COOLER_DARK);
    g_fill(g, x + 1, b - 30, 6, 8, OF_COOLER_BLUE); g_tint(g, x + 2, b - 29, 1, 6, TN_FFFFFF_035);
    g_fill(g, x + 9, b - 12, 2, 3, OF_PAPER);                         /* a cup on the side */
}
static void drawCabinets(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 2;
    for (int k = 0; k < 2; k++) {
        const int cx = x + k * 11;
        g_fill(g, cx, b - 30, 10, 30, OF_CABINET);
        for (int dy = 0; dy < 3; dy++) g_fill(g, cx, b - 30 + dy * 10, 10, 1, OF_CABINET_LINE);
        for (int dy = 0; dy < 3; dy++) g_fill(g, cx + 3, b - 25 + dy * 10, 4, 1, OF_CABINET_HANDLE);
    }
    g_fill(g, x + 2, b - 34, 8, 4, OF_PAPER); g_fill(g, x + 12, b - 32, 6, 2, OF_PAPER);    /* stacks on top */
}
static void drawTree(tor_surf_t *g, int x)
{
    static const int BAUBLE[6][2] = { { -4, 9 }, { 3, 12 }, { -6, 14 }, { 5, 5 }, { -2, 20 }, { 4, 18 } };
    const int b = FLOOR_TOP - 2, cx = x + 12;
    const int tiers[3][2] = { { b - 6, 12 }, { b - 16, 9 }, { b - 25, 6 } };
    g_fill(g, cx - 2, b - 6, 4, 6, OF_TRUNK);
    g_fill(g, cx - 6, b - 2, 12, 2, K_3A2A1A);
    for (int t = 0; t < 3; t++) {
        for (int i = 0; i < 10; i++) { const int hw = (int)js_max(1, tor_round(tiers[t][1] * (i / 10.0))); g_fill(g, cx - hw, tiers[t][0] - 10 + i, hw * 2, 1, OF_TREE); }
        g_fill(g, cx - 1, tiers[t][0] - 9, 1, 7, OF_TREE_HI);
    }
    g_fill(g, cx - 1, b - 37, 3, 3, OF_STAR); g_fill(g, cx, b - 38, 1, 5, OF_STAR); g_fill(g, cx - 2, b - 36, 5, 1, OF_STAR);
    /* baubles and fairy lights (lights cycle live) */
    for (int i = 0; i < 6; i++) g_fill(g, cx + BAUBLE[i][0], b - BAUBLE[i][1], 2, 2, TOR_OF_TINSEL[i % 3]);
    for (int i = 0; i < 9; i++) {
        if (fairyN >= 48) { tor_overflow++; break; }
        tor_fairy_t *f = &FAIRY[fairyN++];
        f->x = cx - 7 + ((i * 5) % 14) + (i % 2); f->y = b - 8 - i * 3; f->c = i % 4;
    }
    /* presents */
    g_fill(g, cx - 12, b - 6, 7, 6, K_C0392B); g_fill(g, cx - 9, b - 6, 1, 6, OF_STAR);
    g_fill(g, cx + 6, b - 5, 6, 5, K_2F5A8A); g_fill(g, cx + 8, b - 5, 1, 5, OF_PAPER);
}
static void drawEntrance(tor_surf_t *g, int x)
{
    /* glass entrance with a revolving door, the way in from the street */
    g_fill(g, x, 30, 24, FLOOR_TOP - 30, OF_FRAME);
    g_fill(g, x + 2, 32, 20, FLOOR_TOP - 34, OF_GLASS);
    g_fill(g, x + 3, 34, 1, FLOOR_TOP - 40, OF_GLASS_HI); g_fill(g, x + 12, 34, 1, FLOOR_TOP - 40, OF_GLASS_HI);
    g_fill(g, x + 2, 96, 20, 2, OF_FRAME); g_fill(g, x + 11, 98, 2, FLOOR_TOP - 100, OF_FRAME);
    g_fill(g, x + 5, 100, 6, 1, OF_DOOR); g_fill(g, x + 13, 100, 6, 1, OF_DOOR); g_fill(g, x + 4, 112, 4, 1, OF_DOOR); g_fill(g, x + 16, 112, 4, 1, OF_DOOR);
    g_tint(g, x + 2, 98, 20, FLOOR_TOP - 100, TN_FFC460_008);
    g_fill(g, x + 6, 40, 12, 6, OF_PAPER); g_fill(g, x + 8, 42, 8, 2, OF_EXIT);   /* a small sign over the door */
}
static void drawLift(tor_surf_t *g, int x)
{
    g_fill(g, x, 34, 24, FLOOR_TOP - 34, OF_LIFT_FRAME);
    g_fill(g, x + 2, 38, 20, FLOOR_TOP - 40, OF_LIFT);
    g_fill(g, x + 11, 38, 2, FLOOR_TOP - 40, OF_LIFT_DARK); g_fill(g, x + 2, 38, 20, 1, OF_LIFT_DARK);
    g_tint(g, x + 4, 40, 1, FLOOR_TOP - 44, TN_FFFFFF_010);
    /* call panel and floor indicator */
    g_fill(g, x + 6, 24, 12, 8, OF_LIFT_FRAME); g_fill(g, x + 9, 27, 2, 2, OF_LIFT_LIGHT); g_fill(g, x + 13, 27, 2, 2, OF_LIFT_LIGHT);
    g_tint(g, x + 2, 32, 20, 8, TN_FFB84A_008);
}
static void drawOfficeInterior(tor_surf_t *g, int bx)
{
    static const int MUGS[4] = { K_C0392B, K_2F5A8A, K_2F7A48, K_NONE };
    /* ceiling: tiles and strip lights, tinsel along the edge */
    g_fill(g, bx, 0, ZONE_W, 30, OF_CEIL);
    for (int x = bx; x < bx + ZONE_W; x += 16) g_fill(g, x, 0, 1, 24, OF_CEIL_LINE);
    for (int y = 8; y < 24; y += 8) g_fill(g, bx, y, ZONE_W, 1, OF_CEIL_LINE);
    g_fill(g, bx, 28, ZONE_W, 2, OF_FRAME);
    for (int k = 0; k < 6; k++) drawStripLight(g, bx + 12 + k * 64);
    for (int x = bx; x < bx + ZONE_W; x += 4) g_fill(g, x, 30, 4, 2, TOR_OF_TINSEL[((x - bx) / 4) % 3]);
    /* wall with a dado rail */
    g_fill(g, bx, 32, ZONE_W, FLOOR_TOP - 32, OF_WALL);
    g_fill(g, bx, 32, ZONE_W, 1, OF_WALL_HI);
    g_fill(g, bx, 112, ZONE_W, 2, OF_DADO);
    g_fill(g, bx, 114, ZONE_W, FLOOR_TOP - 114, OF_WALL_LO);
    /* windows onto the night city (the mid layer is clear on this level), pillars and fittings between them */
    drawOfficeWindow(g, bx + 80, 40, 64, 64);
    drawOfficeWindow(g, bx + 168, 40, 72, 64);
    drawOfficeWindow(g, bx + 308, 40, 60, 64);
    drawPillar(g, bx + 240); drawPillar(g, bx + 296);
    drawNoticeboard(g, bx + 30, 58);
    drawClock(g, bx + 156, 50); drawWallPlaque(g, bx + 144, 66);
    drawExitSign(g, bx + 272, 40); drawCalendar(g, bx + 254, 68);
    /* furniture in front of the wall, desks first so props overlap them */
    tor_desk_t d;
    d.on = r() < 0.7; d.gift = 0; d.mug = MUGS[(int)(r() * 4)]; drawDesk(g, bx + 36, d);
    d.on = r() < 0.5; d.gift = 0; d.mug = MUGS[(int)(r() * 4)]; drawDesk(g, bx + 92, d);
    d.on = r() < 0.8; d.gift = r() < 0.6; d.mug = MUGS[(int)(r() * 4)]; drawDesk(g, bx + 176, d);
    d.on = r() < 0.7; d.gift = 0; d.mug = MUGS[(int)(r() * 4)]; drawDesk(g, bx + 318, d);
    drawCooler(g, bx + 26);
    drawCopier(g, bx + 144);
    drawTree(g, bx + 246);
    drawCabinets(g, bx + 272);
    drawEntrance(g, bx);
    drawLift(g, bx + ZONE_W - 24);
}

/* ---------- Records Basement, level 3. Back wall and pipes on the mid layer, shelving on the front ---------- */
static void drawBackShelving(tor_surf_t *g, int x, int w)
{
    /* a run of shelving far back in the room, dark and dim */
    g_fill(g, x, 64, w, FLOOR_TOP - 64, BS_BACK_SHELF);
    for (int y = 76; y < FLOOR_TOP; y += 18) g_fill(g, x, y, w, 2, K_16181D);
    for (int y = 66; y < FLOOR_TOP - 10; y += 18) for (int bx = x + 2; bx < x + w - 6; bx += 9) if (r() < 0.8) g_fill(g, bx, y, 7, 9, BS_BACK_BOX);
}
static void drawStencil(tor_surf_t *g, int x, int y, const char *text)
{
    const int tw = textW(text, 1);
    g_fill(g, x - 4, y - 3, tw + 8, 13, BS_BOARD);
    g_text(g, text, x, y, BS_STENCIL, 1);
    for (int sy = y; sy < y + 7; sy += 2) g_tint(g, x, sy, tw, 1, TN_000000_025);   /* stencil breaks */
}
static void drawPipes(tor_surf_t *g, int x, int w)
{
    g_fill(g, x, 8, w, 5, BS_PIPE); g_fill(g, x, 8, w, 1, BS_PIPE_HI); g_fill(g, x, 12, w, 1, BS_PIPE_DARK);
    g_fill(g, x, 18, w, 3, BS_PIPE); g_fill(g, x, 20, w, 1, BS_PIPE_DARK);
    for (int bx = x + 14; bx < x + w; bx += 40) { g_fill(g, bx, 6, 3, 9, BS_BRACKET); g_fill(g, bx, 17, 3, 5, BS_BRACKET); }
    if (r() < 0.5) { const int vx = x + 30 + (int)(r() * (w - 60)); g_fill(g, vx, 13, 4, 40, BS_PIPE); g_fill(g, vx + 3, 13, 1, 40, BS_PIPE_DARK); g_fill(g, vx - 1, 50, 6, 3, BS_BRACKET); }
}
static void drawFuseBox(tor_surf_t *g, int x, int y)
{
    g_fill(g, x, y, 14, 18, BS_FUSE); g_fill(g, x + 1, y + 1, 12, 16, K_2A2D36);
    g_fill(g, x + 3, y + 4, 2, 2, BS_FUSE_LED); g_fill(g, x + 9, y + 4, 2, 2, K_FF3B3B);
    g_fill(g, x + 3, y + 10, 8, 1, BS_STENCIL); g_fill(g, x + 3, y + 13, 8, 1, BS_STENCIL);
}
static void drawFirePoint(tor_surf_t *g, int x, int y)
{
    g_fill(g, x, y, 12, 10, BS_FIRE); g_fill(g, x + 2, y + 2, 8, 6, BS_LABEL); g_fill(g, x + 4, y + 3, 4, 4, BS_FIRE);
    g_fill(g, x + 3, y + 14, 6, 14, K_8A1512); g_fill(g, x + 4, y + 15, 4, 12, BS_FIRE); g_fill(g, x + 5, y + 12, 2, 3, BS_PIPE_DARK);
}
static void drawCageLift(tor_surf_t *g, int x)
{
    g_fill(g, x, 24, 40, FLOOR_TOP - 24, BS_CAGE_DARK);
    for (int cy = 28; cy < FLOOR_TOP; cy += 6) g_fill(g, x + 2, cy, 36, 1, BS_CAGE);
    for (int cx = x + 2; cx < x + 40; cx += 6) g_fill(g, cx, 26, 1, FLOOR_TOP - 26, BS_CAGE);
    g_fill(g, x, 24, 40, 3, BS_PIPE); g_fill(g, x, 24, 2, FLOOR_TOP - 24, BS_PIPE); g_fill(g, x + 38, 24, 2, FLOOR_TOP - 24, BS_PIPE); g_fill(g, x + 19, 24, 2, FLOOR_TOP - 24, BS_PIPE);
    g_fill(g, x + 17, 30, 6, 2, K_FFB84A);
}
static void drawBasementWall(tor_surf_t *g, int bx, int z)
{
    g_fill(g, bx, 0, MID_ZONE, FLOOR_TOP, BS_WALL);
    for (int y = 0; y < FLOOR_TOP; y += 12) g_fill(g, bx, y, MID_ZONE, 1, BS_WALL_LINE);
    for (int y = 0, k = 0; y < FLOOR_TOP; y += 12, k++) for (int x = bx + (k % 2 ? 0 : 16); x < bx + MID_ZONE; x += 32) g_fill(g, x, y, 1, 12, BS_WALL_LINE);
    for (int i = 0; i < 6; i++) {
        const int sx = bx + (int)(r() * MID_ZONE), sy = 20 + (int)(r() * 60), sw = 6 + (int)(r() * 30), sh = 20 + (int)(r() * 60);
        g_tint(g, sx, sy, sw, sh, BS_STAIN);
    }
    drawPipes(g, bx, MID_ZONE);
    drawBackShelving(g, bx + 60, 110); drawBackShelving(g, bx + 196, 96);
    drawStencil(g, bx + 172 - (textW(TOR_STENCILS[z % TOR_STENCIL_N], 1) >> 1), 40, TOR_STENCILS[z % TOR_STENCIL_N]);
    drawFuseBox(g, bx + 300, 36); drawFirePoint(g, bx + 24, 60);
    if (z == 0) drawCageLift(g, bx);
    g_fill(g, bx, FLOOR_TOP - 3, MID_ZONE, 3, BS_PIPE_DARK);   /* base of the wall */
}
static void drawShelfUnit(tor_surf_t *g, int x, int cols)
{
    const int top = 84, bot = FLOOR_TOP - 1, w = cols * 11 + 4;
    g_fill(g, x, top, 3, bot - top, BS_UPRIGHT); g_fill(g, x + w - 3, top, 3, bot - top, BS_UPRIGHT);
    g_fill(g, x, top, 1, bot - top, BS_UPRIGHT_HI); g_fill(g, x + w - 3, top, 1, bot - top, BS_UPRIGHT_HI);
    for (int k = 0; k < 4; k++) {
        const int sy = top + k * 17;
        g_fill(g, x, sy, w, 2, BS_SHELF);
        for (int c = 0; c < cols; c++) {
            if (r() < 0.12) continue;                               /* a gap where a box was taken */
            const int bx = x + 3 + c * 11, tall = r() < 0.5;
            g_fill(g, bx, sy + 2, 10, 14, tall ? BS_BOX : BS_BOX_HI);
            g_fill(g, bx, sy + 2, 10, 1, BS_BOX_DARK); g_fill(g, bx, sy + 2, 1, 14, BS_BOX_DARK);
            g_fill(g, bx + 3, sy + 6, 4, 3, BS_LABEL);
            if (r() < 0.3) g_fill(g, bx + 3, sy + 6, 1, 1, K_C0392B);
        }
    }
    g_fill(g, x, bot - 2, w, 2, BS_SHELF);
}
static void drawTrolley(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x + 2, b - 3, 3, 3, BS_TROLLEY_DARK); g_fill(g, x + 17, b - 3, 3, 3, BS_TROLLEY_DARK);
    g_fill(g, x, b - 6, 22, 3, BS_TROLLEY); g_fill(g, x + 20, b - 26, 2, 20, BS_TROLLEY);
    g_fill(g, x + 2, b - 16, 10, 10, BS_BOX_HI); g_fill(g, x + 4, b - 24, 9, 8, BS_BOX); g_fill(g, x + 5, b - 13, 4, 2, BS_LABEL);
}
static void drawFloorStack(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 12, 14, 12, BS_BOX); g_fill(g, x, b - 12, 14, 1, BS_BOX_DARK);
    g_fill(g, x + 2, b - 22, 12, 10, BS_BOX_HI); g_fill(g, x + 2, b - 22, 12, 1, BS_BOX_DARK);
    g_fill(g, x + 5, b - 9, 5, 3, BS_LABEL); g_fill(g, x + 6, b - 19, 5, 3, BS_LABEL);
}
static void drawStripTube(tor_surf_t *g, int x)
{
    g_fill(g, x + 6, 0, 1, 10, BS_CHAIN); g_fill(g, x + 41, 0, 1, 10, BS_CHAIN);
    g_fill(g, x, 10, 48, 3, BS_PIPE_DARK);
    g_fill(g, x + 2, 13, 44, 2, BS_TUBE);
    g_tint(g, x - 10, 15, 68, 60, BS_TUBE_GLOW);
    if (stripN < 32) STRIPS[stripN++] = x + 24; else tor_overflow++;
}
static void drawBasementFront(tor_surf_t *g, int bx)
{
    drawStripTube(g, bx + 176);
    drawShelfUnit(g, bx + 30, 5);
    drawTrolley(g, bx + 104);
    drawShelfUnit(g, bx + 140, 6);
    drawFloorStack(g, bx + 222);
    drawShelfUnit(g, bx + 250, 5);
    drawShelfUnit(g, bx + 330, 4);
}

/* ---------- HMRC HQ roof, level 4. Far parapet and plant on the mid layer, vents and the helipad up front ---------- */
static void snowCap(tor_surf_t *g, int x, int y, int w) { g_fill(g, x, y - 2, w, 2, RF_SNOW); g_fill(g, x, y, w, 1, RF_SNOW_LO); }
static void drawAirCon(tor_surf_t *g, int x, int w, int h)
{
    const int b = FLOOR_TOP - 4;
    g_fill(g, x, b - h, w, h, RF_UNIT_LO);
    g_fill(g, x + 1, b - h + 1, w - 2, h - 2, RF_UNIT);
    g_fill(g, x + 1, b - h + 1, w - 2, 1, RF_UNIT_HI);
    for (int y = b - h + 5; y < b - 4; y += 3) g_fill(g, x + 4, y, w - 8, 1, RF_GRILLE);
    fillCircle(g, x + (w >> 1), b - (h >> 1), 8 < (h >> 2) ? 8 : (h >> 2), RF_GRILLE); fillCircle(g, x + (w >> 1), b - (h >> 1), 2, RF_UNIT_HI);
    g_fill(g, x + 2, b - 2, 3, 2, RF_UNIT_LO); g_fill(g, x + w - 5, b - 2, 3, 2, RF_UNIT_LO);
    snowCap(g, x, b - h, w);
}
static void drawDish(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 4;
    g_fill(g, x + 6, b - 18, 2, 18, RF_MAST);
    g_fill(g, x, b - 30, 14, 12, RF_DISH_LO); g_fill(g, x + 1, b - 29, 12, 10, RF_DISH); g_fill(g, x + 3, b - 27, 8, 6, RF_DISH_LO);
    g_fill(g, x + 12, b - 26, 6, 1, RF_MAST); g_fill(g, x + 17, b - 27, 1, 3, RF_MAST);
    snowCap(g, x, b - 30, 14);
}
static void drawTank(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 4;
    g_fill(g, x, b - 26, 30, 26, RF_TANK); g_fill(g, x, b - 26, 30, 1, RF_TANK_HI); g_fill(g, x, b - 14, 30, 1, RF_TANK_HI);
    g_fill(g, x + 3, b - 22, 1, 20, RF_UNIT_LO); g_fill(g, x + 26, b - 22, 1, 20, RF_UNIT_LO);
    g_fill(g, x + 30, b - 8, 10, 3, RF_DUCT);
    snowCap(g, x, b - 26, 30);
}
static void drawDuct(tor_surf_t *g, int x, int w)
{
    const int y = FLOOR_TOP - 16;
    g_fill(g, x, y, w, 8, RF_DUCT); g_fill(g, x, y + 6, w, 2, RF_DUCT_LO);
    for (int k = x + 6; k < x + w; k += 14) g_fill(g, k, y, 2, 8, RF_DUCT_LO);
    snowCap(g, x, y, w);
}
static void drawMast(tor_surf_t *g, int x)
{
    g_fill(g, x, 20, 2, FLOOR_TOP - 24, RF_MAST); g_fill(g, x - 5, 40, 12, 1, RF_MAST); g_fill(g, x - 3, 70, 8, 1, RF_MAST);
    g_fill(g, x - 6, 30, 1, 60, RF_DISH_LO); g_fill(g, x + 7, 30, 1, 60, RF_DISH_LO);
    pushPt(BLINK_NEAR, &blinkNearN, 32, x + 1, 18);
}
static void drawStairwell(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 4, h = 60, w = 44;
    g_fill(g, x, b - h, w, h, RF_STAIR); g_fill(g, x, b - h, w, 2, RF_STAIR_HI); g_fill(g, x, b - h, 1, h, RF_STAIR_HI);
    g_fill(g, x + 14, b - 34, 16, 34, RF_DOOR); g_fill(g, x + 17, b - 30, 10, 5, RF_DOOR_LIGHT);
    g_tint(g, x + 10, b - 36, 24, 36, TN_FFB84A_010);
    g_fill(g, x + 4, b - h - 6, 12, 5, RF_SNOW); g_fill(g, x + 5, b - h - 5, 10, 3, RF_UNIT_LO);   /* a lamp box */
    snowCap(g, x, b - h, w);
}
/* the back of one giant sign letter: a dark steel frame with bracing; the green glow is live (BACKSIGN) */
static void drawSignBack(tor_surf_t *g, int x, int letterW)
{
    const int top = 30, h = 60;
    g_fill(g, x, top, letterW, h, RF_SIGN);
    g_fill(g, x, top, letterW, 1, RF_SIGN_HI); g_fill(g, x, top, 1, h, RF_SIGN_HI);
    g_fill(g, x + 3, top + 3, 1, h - 6, RF_SIGN_BRACE); g_fill(g, x + letterW - 4, top + 3, 1, h - 6, RF_SIGN_BRACE);
    for (int y = top + 8; y < top + h - 4; y += 12) g_fill(g, x + 3, y, letterW - 6, 1, RF_SIGN_BRACE);
    g_fill(g, x + 3, top + 3, letterW - 6, 1, RF_SIGN_BRACE);
    g_fill(g, x + (letterW >> 1), top + h, 2, FLOOR_TOP - 4 - top - h, RF_MAST); g_fill(g, x + 4, top + h, 2, FLOOR_TOP - 4 - top - h, RF_MAST);
    snowCap(g, x, top, letterW);
    if (backsignN < 8) { tor_rect_t *s = &BACKSIGN[backsignN++]; s->x = x; s->y = top; s->w = letterW; s->h = h; } else tor_overflow++;
}
static void drawRoofMid(tor_surf_t *g, int bx, int z)
{
    /* far parapet with the city beyond it (the far layer shows above) */
    const int pt = 98;
    g_fill(g, bx, pt, MID_ZONE, FLOOR_TOP - pt, RF_PARAPET_LO);
    g_fill(g, bx, pt + 3, MID_ZONE, FLOOR_TOP - pt - 3, RF_PARAPET);
    g_fill(g, bx, pt, MID_ZONE, 3, RF_COPING);
    g_fill(g, bx, pt - 2, MID_ZONE, 2, RF_SNOW);
    for (int x = bx; x < bx + MID_ZONE; x += 24) g_fill(g, x, pt + 3, 1, FLOOR_TOP - pt - 3, RF_PARAPET_LO);
    for (int i = 0; i < 4; i++) {
        const int sx = bx + (int)(r() * MID_ZONE), sy = pt + 6 + (int)(r() * 30), sw = 4 + (int)(r() * 20), sh = 8 + (int)(r() * 30);
        g_tint(g, sx, sy, sw, sh, TN_000000_015);
    }
    /* roof plant, varying per stretch */
    if (z == 0) { drawStairwell(g, bx + 6); drawAirCon(g, bx + 70, 40, 28); drawDuct(g, bx + 110, 60); drawDish(g, bx + 186); drawAirCon(g, bx + 220, 48, 34); drawMast(g, bx + 300); }
    else if (z == 1) { drawTank(g, bx + 10); drawAirCon(g, bx + 62, 44, 30); drawDuct(g, bx + 106, 90); drawAirCon(g, bx + 200, 40, 24); drawDish(g, bx + 256); drawAirCon(g, bx + 280, 36, 30); }
    else if (z == 2) { drawAirCon(g, bx + 4, 40, 26); drawSignBack(g, bx + 60, 44); drawSignBack(g, bx + 116, 44); drawSignBack(g, bx + 172, 44); drawSignBack(g, bx + 228, 44); drawDish(g, bx + 290); }
    else { drawMast(g, bx + 14); drawAirCon(g, bx + 30, 44, 30); drawDuct(g, bx + 74, 70); drawTank(g, bx + 160); drawAirCon(g, bx + 220, 48, 34); drawAirCon(g, bx + 276, 40, 26); }
}
static void drawVent(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x + 2, b - 10, 6, 10, RF_VENT); g_fill(g, x, b - 13, 10, 4, RF_UNIT_LO); g_fill(g, x, b - 13, 10, 1, RF_UNIT_HI);
    snowCap(g, x, b - 13, 10);
}
static void drawSkylight(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 12, 30, 12, RF_UNIT_LO); g_fill(g, x + 2, b - 10, 26, 8, RF_SKYLIGHT); g_fill(g, x + 3, b - 9, 10, 2, RF_SKYLIGHT_HI);
    g_fill(g, x + 14, b - 10, 2, 8, RF_UNIT_LO);
    g_tint(g, x - 4, b - 14, 38, 14, TN_5A7898_012);
}
static void drawHoseBox(tor_surf_t *g, int x)
{
    const int b = FLOOR_TOP - 1;
    g_fill(g, x, b - 18, 12, 14, RF_HOSE); g_fill(g, x + 1, b - 17, 10, 12, K_8A1512); g_fill(g, x + 3, b - 14, 6, 6, RF_SNOW); g_fill(g, x + 5, b - 12, 2, 2, RF_HOSE);
    g_fill(g, x + 4, b - 4, 4, 4, RF_UNIT_LO);
}
static void drawCableTray(tor_surf_t *g, int x, int w)
{
    const int y = FLOOR_TOP - 5;
    g_fill(g, x, y, w, 3, RF_DUCT_LO); g_fill(g, x, y, w, 1, RF_DUCT);
    for (int k = x + 4; k < x + w; k += 10) g_fill(g, k, y + 1, 1, 2, K_1A1D26);
}
static void drawRoofFront(tor_surf_t *g, int bx, int z)
{
    drawVent(g, bx + 44); drawVent(g, bx + 236);
    if (z == 0) { drawCableTray(g, bx + 120, 140); drawHoseBox(g, bx + 300); }
    if (z == 1) { drawSkylight(g, bx + 150); drawVent(g, bx + 330); }
    if (z == 2) { drawCableTray(g, bx + 20, 100); drawSkylight(g, bx + 280); }
    if (z == 3) { drawHoseBox(g, bx + 24); for (int k = 0; k < 6; k++) pushPt(HELI, &heliN, 8, bx + 120 + k * 32, FLOOR_TOP + 2); }
}

static void buildMid(void)
{
    tor_surf_t *g = &midLayer;
    /* sky shows through above the buildings: leave transparent, the far layer sits behind */
    for (int z = 0; z < ZONES; z++) {
        const int bx = z * MID_ZONE;
        const tor_shop_t *sh = TOR_SHOPS[z % TOR_SHOP_ROWS];
        if (LV()->theme == THEME_OFFICE) continue;    /* interiors live on the front layer; the clear mid lets the windows see the skyline */
        if (LV()->theme == THEME_BASEMENT) { drawBasementWall(g, bx, z); continue; }
        if (LV()->theme == THEME_ROOF) { drawRoofMid(g, bx, z); continue; }
        drawShop(g, bx, 48, &sh[0]);
        drawShop(g, bx + 48, 48, &sh[1]);
        drawAlley(g, bx + 96, 8);
        drawHMRC(g, bx + 104, 112);
        drawShop(g, bx + 216, 48, &sh[2]);
        drawOffice(g, bx + 264, 56);
        static const int PARTY[5] = { 48, 96, 104, 216, 264 };
        for (int k = 0; k < 5; k++) g_fill(g, bx + PARTY[k], 34, 1, FLOOR_TOP - 34, K_0F141E);   /* party walls */
    }
    if (LV()->theme == THEME_STREET) drawOffice(g, ZONES * MID_ZONE, ZONE_W - MID_ZONE);   /* end cap past the last street */
    if (LV()->theme == THEME_BASEMENT) { g_fill(g, ZONES * MID_ZONE, 0, ZONE_W - MID_ZONE, FLOOR_TOP, BS_WALL); drawPipes(g, ZONES * MID_ZONE, ZONE_W - MID_ZONE); }
    if (LV()->theme == THEME_ROOF) {
        const int cx = ZONES * MID_ZONE;
        g_fill(g, cx, 98, ZONE_W - MID_ZONE, FLOOR_TOP - 98, RF_PARAPET_LO); g_fill(g, cx, 101, ZONE_W - MID_ZONE, FLOOR_TOP - 101, RF_PARAPET);
        g_fill(g, cx, 98, ZONE_W - MID_ZONE, 3, RF_COPING); g_fill(g, cx, 96, ZONE_W - MID_ZONE, 2, RF_SNOW); drawAirCon(g, cx + 20, 40, 26);
    }
}
static void buildFront(void)
{
    tor_surf_t *g = &frontLayer;
    for (int z = 0; z < ZONES; z++) {
        const int bx = z * ZONE_W;
        if (LV()->theme == THEME_OFFICE) { drawOfficeInterior(g, bx); continue; }
        if (LV()->theme == THEME_BASEMENT) { drawBasementFront(g, bx); continue; }
        if (LV()->theme == THEME_ROOF) { drawRoofFront(g, bx, z); continue; }
        drawLamp(g, bx + 30); drawLamp(g, bx + 230);
        if (z % 2 == 0) drawPhoneBox(g, bx + 110); else drawBusStop(g, bx + 118);
        drawPostBox(g, bx + 300);
        drawBench(g, bx + 360);
    }
}

/* drawBackground's `if (!midLayer) { seed = ...; buildFar(); buildMid(); buildFront(); }`, then
   the front layer's semi-transparent pixels gathered into glow spans and cleared */
/* The mid and front layers are mostly see-through: each row's opaque runs, found once per
   build, let drawLayer copy those runs and never read the transparent bytes from PSRAM.
   Nothing writes to a layer after buildLayers, so the runs stay true until the next build. */
typedef struct { uint32_t *rowAt; uint16_t *run; uint32_t cap; int h; } tor_spans_t;
static tor_spans_t midSpans, frontSpans;
static void spansBuild(tor_spans_t *sp, const tor_surf_t *g)
{
    uint32_t n = 0;
    for (int y = 0; y < g->h; y++) {
        const uint8_t *row = g->px + y * g->w;
        for (int x = 0; x < g->w; x++) if (row[x] && (x == 0 || !row[x - 1])) n++;
    }
    if (!sp->rowAt) sp->rowAt = con_alloc_big(sizeof(uint32_t) * (size_t)(g->h + 1));
    if (n > sp->cap) { sp->cap = n + n / 2; sp->run = con_alloc_big(sizeof(uint16_t) * 2 * (size_t)sp->cap); }   /* grow only: big memory is not given back */
    sp->h = g->h;
    n = 0;
    for (int y = 0; y < g->h; y++) {
        const uint8_t *row = g->px + y * g->w;
        sp->rowAt[y] = n;
        for (int x = 0; x < g->w;) {
            if (!row[x]) { x++; continue; }
            int e = x;
            while (e < g->w && row[e]) e++;
            sp->run[2 * n] = (uint16_t)x; sp->run[2 * n + 1] = (uint16_t)e; n++;
            x = e;
        }
    }
    sp->rowAt[g->h] = n;
}

static int glowMaxW;                 /* the widest glow, for drawBackground's search */
static int glowCmp(const void *pa, const void *pb)
{
    const tor_glow_t *a = pa, *b = pb;
    return a->x0 != b->x0 ? a->x0 - b->x0 : a->y - b->y;
}

static void buildLayers(void)
{
    tor_surf_t *all[3] = { &farLayer, &midLayer, &frontLayer };
    for (int i = 0; i < 3; i++) memset(all[i]->px, 0, (size_t)all[i]->w * all[i]->h);
    glowTnN = 0;
    seed = 20260131 + S.level * 7919;
    buildFar(); buildMid(); buildFront();
    for (int i = 0; i < 2; i++)
        for (int p = 0; p < all[i]->w * all[i]->h; p++) if (all[i]->px[p] >= GLOW_MARK) { all[i]->px[p] = 0; tor_overflow++; }   /* never in the JS */
    tor_surf_t *g = &frontLayer;
    glowN = 0;
    for (int y = 0; y < g->h; y++) {
        uint8_t *row = g->px + y * g->w;
        for (int x = 0; x < g->w;) {
            if (row[x] < GLOW_MARK) { x++; continue; }
            const uint8_t m = row[x];
            int e = x;
            while (e < g->w && row[e] == m) row[e++] = 0;
            if (glowN < GLOW_MAX) { GLOWS[glowN].x0 = (int16_t)x; GLOWS[glowN].x1 = (int16_t)e; GLOWS[glowN].y = (int16_t)y; GLOWS[glowN].tn = (uint8_t)glowTn[m - GLOW_MARK]; glowN++; }
            else tor_overflow++;
            x = e;
        }
    }
    /* by x, so drawBackground visits only the glows on screen; no two overlap (each is a run
       of one row), so the order they are drawn in changes nothing */
    qsort(GLOWS, (size_t)glowN, sizeof GLOWS[0], glowCmp);
    glowMaxW = 0;
    for (int i = 0; i < glowN; i++) if (GLOWS[i].x1 - GLOWS[i].x0 > glowMaxW) glowMaxW = GLOWS[i].x1 - GLOWS[i].x0;
    spansBuild(&midSpans, &midLayer);
    spansBuild(&frontSpans, &frontLayer);
    layersBuilt = 1;
}
