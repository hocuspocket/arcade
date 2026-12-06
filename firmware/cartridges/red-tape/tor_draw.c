/* Red Tape in C: DRAW. Included by red_tape.c.

   The canvas is never cleared in the JS: each frame draws over the last. The
   screen shake translates everything by a pixel or two and leaves a strip at
   the edge from the frame before, and so does this. */
static int sx(double x) { return (int)tor_round(x - S.camX); }

/* =====================================================================
   the street: the prerendered layers plus live neon and lamps
   ===================================================================== */
static void drawNeon(const tor_neon_t *s)
{
    const int x = (int)tor_round(s->x - S.camX * MID_F);
    if (x < -80 || x > W + 80) return;
    const int t = S.tick;
    double a = 0.86 + 0.14 * tor_sin(t * 0.05 + s->phase);
    const int fl = (t + (int)floor(s->phase * 40)) % 263;
    if (fl < 3 || (fl > 8 && fl < 10)) a *= 0.3;          /* the tube stutters now and then */
    const int tw = textW(s->text, s->sc), th = 7 * s->sc;
    tint(x - tw / 2 - 16, s->y - 13, tw + 32, th + 26, tint_fam(FAM_2BF0A0, 0.09 * a));
    tint(x - tw / 2 - 7, s->y - 6, tw + 14, th + 12, tint_fam(FAM_2BF0A0, 0.14 * a));
    const int glow = tint_fam(FAM_19C97F, 0.42 * a);
    drawTextTint(s->text, x + 1, s->y, glow, s->sc); drawTextTint(s->text, x - 1, s->y, glow, s->sc);
    drawTextTint(s->text, x, s->y + 1, glow, s->sc); drawTextTint(s->text, x, s->y - 1, glow, s->sc);
    drawTextTint(s->text, x, s->y, tint_fam(FAM_8CFFD1, a), s->sc);
    /* spill onto the stone below the sign */
    tint(x - 40, s->y + th + 6, 80, FLOOR_TOP - (s->y + th + 6), tint_fam(FAM_2BF0A0, 0.05 * a));
}

/* drawImage(layer, srcX, 0, W, FLOOR_TOP, 0, 0, W, FLOOR_TOP): the far layer is opaque and goes
   through con_layer, the others have clear pixels and go through con_blit as one wide sprite;
   either way only the destination rectangle is touched */
/* a see-through layer by its opaque runs (tor_layers.c): con_blit's result, without reading
   the transparent bytes */
static void drawSpans(const tor_surf_t *g, const tor_spans_t *sp, int dx, int dy)
{
    con_t *c = tor_con;
    int j0 = c->cy0 - dy, j1 = c->cy1 - dy;
    if (j0 < 0) j0 = 0;
    if (j1 > g->h) j1 = g->h;
    const int lo = c->cx0 - dx, hi = c->cx1 - dx;   /* the visible columns, in the layer */
    for (int j = j0; j < j1; j++) {
        const uint8_t *src = g->px + j * g->w;
        uint8_t *dst = c->fb + (dy + j) * CON_W + dx;
        for (uint32_t r = sp->rowAt[j]; r < sp->rowAt[j + 1]; r++) {
            int a = sp->run[2 * r], b = sp->run[2 * r + 1];
            if (b <= lo) continue;
            if (a >= hi) break;
            if (a < lo) a = lo;
            if (b > hi) b = hi;
            memcpy(dst + a, src + a, (size_t)(b - a));
        }
    }
}
static void drawLayer(const tor_surf_t *g, const tor_spans_t *sp, int srcX, int opaque)
{
    clip_rect(0, 0, W, FLOOR_TOP);
    if (opaque) { const con_surface_t s = { (int16_t)g->w, (int16_t)g->h, g->px }; con_layer(tor_con, &s, srcX, 0, tor_ox, tor_oy, W, FLOOR_TOP); }
    else drawSpans(g, sp, tor_ox - srcX, tor_oy);
    clip_off();
}

static void drawOfficeFloor(int nx);
static void drawBasementFloor(int nx);
static void drawRoofFloor(int nx, int z);
static void drawStreetFloor(int nx);

static void drawBackground(void)
{
    if (!layersBuilt) buildLayers();
    const int farX = (int)tor_round(S.camX * 0.45);
    drawLayer(&farLayer, NULL, farX, 1);
    if ((S.tick / 32) % 2 == 0)
        for (int i = 0; i < blinkFarN; i++) { const int px = BLINK_FAR[i].x - farX; if (px >= 0 && px < W) fill(px, BLINK_FAR[i].y, 1, 1, K_FF3B3B); }
    const int midX = (int)tor_round(S.camX * MID_F), nx = (int)tor_round(S.camX);
    drawLayer(&midLayer, &midSpans, midX, 0);
    if (((S.tick + 16) / 28) % 2 == 0)
        for (int i = 0; i < blinkNearN; i++) { const int px = BLINK_NEAR[i].x - midX; if (px >= 0 && px < W) fill(px, BLINK_NEAR[i].y, 1, 1, K_FF3B3B); }
    for (int i = 0; i < neonN; i++) drawNeon(&NEON[i]);
    /* the front layer's semi-transparent pixels (lamp light, the phone box's glow, the tube
       light) land on what is behind them as the drawImage composites them */
    clip_rect(0, 0, W, FLOOR_TOP);
    int lo = 0, hi = glowN;          /* the first glow that can reach the screen: GLOWS is by x0 */
    while (lo < hi) { const int m = (lo + hi) / 2; if (GLOWS[m].x0 < nx - glowMaxW) lo = m + 1; else hi = m; }
    for (int i = lo; i < glowN && GLOWS[i].x0 - nx < W; i++) {
        const tor_glow_t *g = &GLOWS[i];
        if (g->x1 - nx <= 0 || g->x0 - nx >= W) continue;
        tint(g->x0 - nx, g->y, g->x1 - g->x0, 1, g->tn);
    }
    clip_off();
    drawLayer(&frontLayer, &frontSpans, nx, 0);
    /* the backs of the HMRC letters: a green halo that breathes, and goes out letter by letter once the run is won */
    for (int i = 0; i < backsignN; i++) {
        const tor_rect_t *b = &BACKSIGN[i];
        const int px = b->x - midX;
        if (px < -80 || px > W + 80) continue;
        double a = 0.8 + 0.2 * tor_sin(S.tick * 0.05 + i);
        if (S.signOut) {
            /* the last letter goes first; each one flickers for half a second before it dies */
            const int at = SIGN_OUT_AT + SIGN_OUT_GAP * (backsignN - 1 - i);
            if (S.signT > at) a = 0;
            else if (S.signT > at - 30) a = a * ((S.tick / 3) % 2 ? 0.25 : 1);
        }
        if (a <= 0) continue;
        tint(px - 10, b->y - 10, b->w + 20, b->h + 20, tint_fam(FAM_2BF0A0, 0.05 * a));
        const int leak = tint_fam(FAM_2BF0A0, 0.14 * a);   /* light leaking round the frame, not through it */
        tint(px - 4, b->y - 4, b->w + 8, 4, leak); tint(px - 4, b->y + b->h, b->w + 8, 4, leak); tint(px - 4, b->y, 4, b->h, leak); tint(px + b->w, b->y, 4, b->h, leak);
        const int rim = tint_fam(FAM_8CFFD1, 0.55 * a);
        tint(px - 1, b->y - 1, b->w + 2, 1, rim); tint(px - 1, b->y + b->h, b->w + 2, 1, rim); tint(px - 1, b->y, 1, b->h, rim); tint(px + b->w, b->y, 1, b->h, rim);
    }
    /* fairy lights on the office tree cycle through four colours */
    static const int FC[4] = { K_FF5A5A, K_5CE39A, K_FFD866, K_6FB6E8 };
    const int fph = S.tick / 14;
    for (int i = 0; i < fairyN; i++) { const tor_fairy_t *f = &FAIRY[i]; const int px = f->x - nx; if (px < 0 || px >= W) continue; fill(px, f->y, 1, 1, FC[(f->c + fph) % 4]); }

    /* the floor is drawn per street so the surface swaps at the zone edge during the GO scroll */
    const int z0 = clampi((int)floor(S.camX / ZONE_W), 0, ZONES - 1), z1 = clampi((int)floor((S.camX + W - 1) / ZONE_W), 0, ZONES - 1);
    for (int z = z0; z <= z1; z++) {
        const int x0 = (int)js_max(0, tor_round(z * ZONE_W - S.camX)), x1 = (int)js_min(W, tor_round((z + 1) * ZONE_W - S.camX));
        if (x1 <= x0) continue;
        clip_rect(x0, FLOOR_TOP - 4, x1 - x0, H - FLOOR_TOP + 4);
        if (LV()->theme == THEME_OFFICE) drawOfficeFloor(nx); else if (LV()->theme == THEME_BASEMENT) drawBasementFloor(nx); else if (LV()->theme == THEME_ROOF) drawRoofFloor(nx, z); else drawStreetFloor(nx);
        clip_off();
    }
}

static int colAt(int i, int m) { return (int)tor_round(i * m - fmod(S.camX, m)); }   /* Math.round(i * m - (S.camX % m)) */

static void drawOfficeFloor(int nx)
{
    /* skirting, carpet tiles, a darker walkway strip where the road would be */
    fill(0, FLOOR_TOP - 4, W, 4, OF_DADO);
    fill(0, FLOOR_TOP - 4, W, 1, OF_WALL_HI);
    fill(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6, K_2F3A52);
    const int off = (int)floor(S.camX / 16);
    for (int i = -1; i < 22; i++) for (int j = 0; j < 5; j++) {
        if ((i + off + j) % 2) continue;
        tint(colAt(i, 16), FLOOR_TOP + j * 16, 16, 16, TN_FFFFFF_0035);
    }
    for (int i = -1; i < 22; i++) tint(colAt(i, 16), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6, TN_000000_012);
    for (int j = 1; j < 5; j++) tint(0, FLOOR_TOP + j * 16, W, 1, TN_000000_012);
    /* cool pools under the strip lights */
    for (int i = 0; i < stripN; i++) {
        const int px = STRIPS[i] - nx;
        if (px < -40 || px > W + 40) continue;
        tint(px - 24, FLOOR_TOP, 48, 30, TN_C8DCFF_005);
        tint(px - 14, FLOOR_TOP, 28, 16, TN_C8DCFF_004);
    }
    fill(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6, K_1E2536);
    fill(0, FLOOR_BOT + 6, W, 1, K_3A4560);
    for (int i = 0; i < 12; i++) fill(colAt(i, 30), FLOOR_BOT + 10, 6, 1, K_E1B93A);   /* cable trunking studs */
}

static void drawBasementFloor(int nx)
{
    static const int PP[3][3] = { { 70, 8, 26 }, { 212, 30, 34 }, { 318, 50, 18 } };
    /* yellow line at the wall base (a striped one shimmered as the camera panned), concrete slabs, a drain and puddles, a darker walkway strip below */
    fill(0, FLOOR_TOP - 4, W, 4, BS_HAZARD);
    fill(0, FLOOR_TOP - 4, W, 1, BS_HAZARD_DARK);
    fill(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6, BS_CONCRETE);
    for (int i = -1; i < 10; i++) tint(colAt(i, 40), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6, BS_CONCRETE_LINE);
    tint(0, FLOOR_TOP + 36, W, 1, BS_CONCRETE_LINE);
    /* puddles and a drain at fixed world spots per stretch */
    for (int z = 0; z < ZONES; z++) {
        const int bx = z * ZONE_W - nx;
        for (int i = 0; i < 3; i++) {
            const int px = bx + PP[i][0];
            if (px < -60 || px > W + 60) continue;
            fill(px, FLOOR_TOP + PP[i][1], PP[i][2], 6, BS_PUDDLE);
            fill(px + 4, FLOOR_TOP + PP[i][1] - 2, PP[i][2] - 8, 2, BS_PUDDLE); fill(px + 3, FLOOR_TOP + PP[i][1] + 6, PP[i][2] - 6, 2, BS_PUDDLE);
            tint(px + 3, FLOOR_TOP + PP[i][1] + 1, (PP[i][2] >> 1) - 2 > 2 ? (PP[i][2] >> 1) - 2 : 2, 1, BS_PUDDLE_HI);
        }
        const int dx = bx + 150;
        if (dx > -20 && dx < W + 20) { fill(dx, FLOOR_TOP + 44, 16, 6, BS_DRAIN); for (int k = 0; k < 4; k++) tint(dx + 2 + k * 4, FLOOR_TOP + 45, 1, 4, BS_CONCRETE_LINE); }
    }
    /* warm pools under the strip tubes */
    for (int i = 0; i < stripN; i++) {
        const int px = STRIPS[i] - nx;
        if (px < -40 || px > W + 40) continue;
        tint(px - 30, FLOOR_TOP, 60, 34, TN_F4F0DC_005);
        tint(px - 16, FLOOR_TOP, 32, 18, TN_F4F0DC_004);
    }
    fill(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6, K_1C1E24);
    fill(0, FLOOR_BOT + 8, W, 1, BS_HAZARD);
}

/* the helipad's ring: per row of the ellipse the two half widths, as the JS computes them
   with Math.sqrt, worked out once instead of every frame */
static double HELI_HW[53], HELI_HW2[53];
static int heliReady;
static void heliRows(void)
{
    const int rx = 60, ry = 26;
    for (int y = -ry; y <= ry; y++) {
        HELI_HW[y + ry] = sqrt(1 - ((double)y / ry) * ((double)y / ry)) * rx;
        HELI_HW2[y + ry] = sqrt(js_max(0, 1 - ((double)y / (ry - 4)) * ((double)y / (ry - 4)))) * (rx - 8);
    }
    heliReady = 1;
}
static void drawRoofFloor(int nx, int z)
{
    static const int SP[4][4] = { { 30, 6, 26, 5 }, { 140, 44, 34, 6 }, { 300, 20, 22, 4 }, { 220, 62, 30, 5 } };
    /* felt with grit, snow patches, the helipad on the last stretch, then the parapet and the drop */
    fill(0, FLOOR_TOP - 4, W, 4, RF_PARAPET_LO); fill(0, FLOOR_TOP - 4, W, 1, RF_UNIT_LO);
    fill(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6, RF_FELT);
    for (int i = -1; i < 22; i++) for (int j = 0; j < 5; j++) { if ((i + (int)floor(S.camX / 16) + j) % 3) continue; tint(colAt(i, 16), FLOOR_TOP + j * 16, 16, 16, RF_GRIT); }
    for (int i = -1; i < 12; i++) tint(colAt(i, 40), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6, TN_000000_012);
    const int bx = z * ZONE_W - nx;
    if (z == ZONES - 1) {   /* helipad: a yellow ring and an H, centred on the boss's spot */
        const int cx = bx + 250, cy = FLOOR_TOP + 40, ry = 26;
        if (!heliReady) heliRows();
        for (int y = -ry; y <= ry; y++) {
            const double hw = HELI_HW[y + ry], hw2 = HELI_HW2[y + ry];
            fill((int)tor_round(cx - hw), cy + y, (int)tor_round(hw - hw2), 1, RF_HELI); fill((int)tor_round(cx + hw2), cy + y, (int)tor_round(hw - hw2), 1, RF_HELI);
        }
        fill(cx - 14, cy - 12, 5, 24, RF_HELI); fill(cx + 9, cy - 12, 5, 24, RF_HELI); fill(cx - 10, cy - 2, 20, 4, RF_HELI);
    }
    /* snow patches at fixed spots per stretch */
    for (int k = 0; k < 4; k++) {
        const int *sp = SP[k], px = bx + sp[0];
        if (px < -60 || px > W + 60) continue;
        fill(px, FLOOR_TOP + sp[1], sp[2], sp[3], RF_SNOW); fill(px + 4, FLOOR_TOP + sp[1] - 1, sp[2] - 8, 1, RF_SNOW); fill(px + 3, FLOOR_TOP + sp[1] + sp[3], sp[2] - 6, 1, RF_SNOW);
        fill(px + 2, FLOOR_TOP + sp[1] + sp[3] - 1, sp[2] - 4, 1, RF_SNOW_LO);
    }
    /* helipad edge lights */
    if ((S.tick / 20) % 2 == 0) for (int i = 0; i < heliN; i++) { const int px = HELI[i].x - nx; if (px >= 0 && px < W) fill(px, HELI[i].y, 2, 2, C_AMBER); }
    /* parapet along the bottom, snow on the coping, the drop beyond */
    fill(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6, RF_PARAPET);
    fill(0, FLOOR_BOT + 6, W, 3, RF_COPING); fill(0, FLOOR_BOT + 5, W, 2, RF_SNOW);
    for (int i = -1; i < 14; i++) fill(colAt(i, 24), FLOOR_BOT + 10, 1, H - FLOOR_BOT - 10, RF_PARAPET_LO);
    fill(0, H - 4, W, 4, K_0B0F1E);
    if (S.gust > 0 && S.gust < 80) tint(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6, TN_ECF2FA_006);
}

static void drawStreetFloor(int nx)
{
    /* kerb and pavement, lighter far, darker near */
    fill(0, FLOOR_TOP - 4, W, 4, C_KERB);
    fill(0, FLOOR_TOP - 4, W, 1, K_8A909E);
    fill(0, FLOOR_TOP, W, 26, C_PAVE_FAR);
    fill(0, FLOOR_TOP + 26, W, FLOOR_BOT - FLOOR_TOP - 26 + 6, C_PAVE);
    /* paving slabs: joints plus a faint checker so the ground has grain */
    const int slabOff = (int)floor(S.camX / 32);
    for (int i = -1; i < 12; i++) for (int j = 0; j < 3; j++) {
        if ((i + slabOff + j) % 2) continue;
        tint(colAt(i, 32), FLOOR_TOP + j * 26, 32, 26, TN_FFFFFF_003);
    }
    for (int i = -1; i < 12; i++) tint(colAt(i, 32), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6, TN_000000_018);
    tint(0, FLOOR_TOP + 26, W, 1, TN_000000_018); tint(0, FLOOR_TOP + 52, W, 1, TN_000000_018);
    /* pools of lamplight and neon on the pavement */
    for (int i = 0; i < lampN; i++) {
        const int px = LAMPS[i] - nx;
        if (px < -40 || px > W + 40) continue;
        tint(px - 26, FLOOR_TOP, 52, 34, TN_FFC460_007);
        tint(px - 14, FLOOR_TOP, 28, 18, TN_FFC460_006);
    }
    for (int i = 0; i < neonN; i++) { const int px = (int)tor_round(NEON[i].x - S.camX * MID_F); if (px < -60 || px > W + 60) continue; tint(px - 44, FLOOR_TOP, 88, 22, TN_2BF0A0_005); }
    fill(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6, C_ROAD);
    for (int i = 0; i < 12; i++) fill(colAt(i, 30), FLOOR_BOT + 8, 14, 1, K_E1B93A);
}

static void shadow(double x, double y, double w)
{
    tint(sx(x) - (int)tor_round(w / 2), (int)tor_round(y) - 1, (int)tor_round(w), 3, TN_000000_035);
}

static void drawBin(const tor_bin_t *b)
{
    const int x = sx(b->x), y = b->y;
    const int theme = themeAt(b->x), office = theme == THEME_OFFICE, base = theme == THEME_BASEMENT, roof = theme == THEME_ROOF;
    const int dark = office ? K_1E3A5C : base ? BS_BOX_DARK : roof ? RF_HELI_LO : C_BIN_DARK, body = office ? K_2F5A8A : base ? BS_BOX : roof ? RF_HELI : C_BIN, lid = office ? K_152B45 : base ? BS_BOX_DARK : roof ? RF_HELI_LO : K_0B2018;
    if (b->alive) {
        shadow(b->x, b->y, 12);
        fill(x - 6, y - 16, 12, 16, dark);
        fill(x - 5, y - 15, 10, 13, body);
        fill(x - 6, y - 17, 12, 2, lid);
        if (office) { fill(x - 3, y - 17, 6, 1, C_PAPER); fill(x - 2, y - 9, 4, 1, C_PAPER); fill(x - 1, y - 11, 2, 1, C_PAPER); fill(x - 1, y - 7, 2, 1, C_PAPER); }   /* paper poking out, recycle mark */
        else if (base) { fill(x - 3, y - 11, 6, 3, BS_LABEL); fill(x - 2, y - 10, 1, 1, K_C0392B); }   /* archive box label */
        else if (roof) { fill(x - 3, y - 11, 6, 1, K_1A1A1A); fill(x - 3, y - 8, 6, 1, K_1A1A1A); fill(x - 5, y - 18, 10, 1, RF_SNOW); }   /* grit bin, snow on the lid */
        else { fill(x - 2, y - 10, 4, 1, C_PAPER); fill(x - 2, y - 8, 4, 1, C_PAPER); }
    } else {
        fill(x - 8, y - 4, 16, 3, dark); fill(x - 3, y - 7, 5, 3, dark);
    }
}

static void drawPickup(const tor_pickup_t *k)
{
    const int x = sx(k->x), y = (int)tor_round(k->y - k->z);
    shadow(k->x, k->y, 8);
    const int bob = k->z == 0 ? (int)tor_round(tor_sin(k->t * 0.15) * 1.5) : 0;
    fill(x - 4, y - 10 + bob, 8, 9, C_PAPER);
    fill(x - 2, y - 8 + bob, 4, 1, C_INK); fill(x - 2, y - 6 + bob, 4, 1, C_INK); fill(x - 2, y - 4 + bob, 3, 1, C_INK);
    fill(x + 1, y - 9 + bob, 2, 2, C_RED);
}

static void drawProjectile(const tor_proj_t *q)
{
    if (q->delay > 0) return;
    const int x = sx(q->x), y = (int)tor_round(q->y - q->z);
    shadow(q->x, q->y, 6);
    if (q->kind == PK_NOTICE) {   /* a discrepancy notice: red edged, spinning */
        const int tilt = (q->life / 5) % 2;
        fill(x - 4, y - 6 + tilt, 8, 7, C_RED);
        fill(x - 3, y - 5 + tilt, 6, 5, C_PAPER);
        fill(x - 2, y - 4 + tilt, 4, 1, C_RED); fill(x - 2, y - 2 + tilt, 3, 1, C_RED);
        return;
    }
    if (q->kind == PK_BOX) {   /* a box file, spinning */
        const int tilt = (q->life / 6) % 2;
        fill(x - 5, y - 6 + tilt, 10, 7, K_5A4128);
        fill(x - 4, y - 5 + tilt, 8, 5, K_7A5A3A);
        fill(x - 2, y - 4 + tilt, 4, 2, C_PAPER);
        return;
    }
    fill(x - 4, y - 5, 7, 6, C_PAPER);
    fill(x - 3, y - 3, 4, 1, C_INK); fill(x - 3, y - 1, 3, 1, C_INK);
}

static int walkPose(int anim) { static const int P4[4] = { POSE_WALK_A, POSE_IDLE, POSE_WALK_C, POSE_IDLE }; return P4[(anim / 6) % 4]; }
static int walkBob(int anim) { return (anim / 6) % 2 == 1 ? 1 : 0; }

static int posePlayer(const tor_player_t *e)
{
    if (S.mode == MODE_CLEARED || S.mode == MODE_WON) return (S.t / 18) % 2 ? POSE_CHEER2 : POSE_CHEER;
    switch (e->state) {
    case PS_WALK: return walkPose(e->anim);
    case PS_ATTACK: { const tor_atk_t *a = &TOR_ATK[e->atk]; if (e->st <= a->startup) return e->atk == 2 ? POSE_WINDUP : POSE_GRAB; return e->atk == 0 ? POSE_PUNCH1 : e->atk == 1 ? POSE_PUNCH2 : POSE_HEAVY; }
    case PS_JUMP: return e->jumpAtk ? POSE_KICK : POSE_JUMP;
    case PS_SERVE: return e->st < 4 ? POSE_GRAB : POSE_SERVE;
    case PS_HITSTUN: case PS_KNOCKDOWN: return POSE_HURT;
    case PS_LIE: return POSE_LYING;
    case PS_GETUP: return POSE_KNEEL;
    case PS_GRAB: return (e->grabHits > 0 && e->st < 8) ? POSE_KNEE : POSE_GRAB;
    default: return POSE_IDLE;
    }
}
static int poseEnemy(const tor_enemy_t *e)
{
    switch (e->state) {
    case ES_APPROACH: return walkPose(e->anim);
    case ES_WINDUP: return POSE_WINDUP;
    case ES_STRIKE: return TOR_TYPES[e->kind].thrower ? POSE_HEAVY : POSE_PUNCH1;
    case ES_HITSTUN: case ES_KNOCKDOWN: case ES_GRABBED: return POSE_HURT;
    case ES_THROWN: case ES_LIE: return POSE_LYING;
    case ES_GETUP: case ES_STAGGER: return POSE_KNEEL;
    case ES_SERVED: return POSE_SIT;
    default: return POSE_IDLE;
    }
}

static void drawBoss(const tor_enemy_t *e)
{
    const int x = sx(e->x), feet = (int)tor_round(e->y), top = feet - 50;
    shadow(e->x, e->y, 44);
    /* trolley */
    fill(x - 21, feet - 6, 42, 4, K_1A1D26);
    fill(x - 18, feet - 3, 6, 3, K_0E0E12); fill(x + 12, feet - 3, 6, 3, K_0E0E12);
    fill(x - 17, feet - 2, 4, 1, K_5E6370); fill(x + 13, feet - 2, 4, 1, K_5E6370);
    /* rack body with rails */
    fill(x - 20, top, 40, 44, K_171A22);
    fill(x - 18, top + 2, 36, 40, K_2A2F3A);
    fill(x - 18, top + 2, 36, 1, K_3A4050); fill(x - 18, top + 2, 1, 40, K_3A4050); fill(x - 17, top + 22, 34, 1, K_3A4050);
    for (int k = 0; k < 5; k++) { fill(x - 16, top + 6 + k * 4, 1, 1, K_5E6370); fill(x + 15, top + 6 + k * 4, 1, 1, K_5E6370); }
    /* screen */
    const int sx0 = x - 14, sy0 = top + 4, sw = 28, sh = 16;
    fill(sx0, sy0, sw, sh, K_0B0D12);
    const int st = e->state;
    if (st == ES_ARRIVE || st == ES_REBOOT) {
        const double frac = 1 - (e->timer / (st == ES_ARRIVE ? 120.0 : 110.0));
        fill(sx0 + 3, sy0 + 7, (int)tor_round((sw - 6) * clampd(frac, 0, 1)), 2, K_19C97F);
        for (int k = 0; k < 3; k++) fill(sx0 + 3, sy0 + 2 + k * 2, 6 + k * 4, 1, K_0F5A3A);
    } else if (st == ES_SCAN) {
        const int ex = sx0 + 4 + (int)tor_round((tor_sin(S.tick * 0.08) * 0.5 + 0.5) * (sw - 12));
        fill(sx0 + 2, sy0 + 7, sw - 4, 2, K_0F5A3A);
        fill(ex, sy0 + 5, 4, 6, K_5CE39A); fill(ex + 1, sy0 + 7, 2, 2, K_0B0D12);
        if (e->timer < 30 && (S.tick / 4) % 2 == 0) { fill(sx0 + 2, sy0 + 2, sw - 4, 1, C_RED); fill(sx0 + 2, sy0 + sh - 3, sw - 4, 1, C_RED); }
    } else if (st == ES_VENT) {
        for (int k = 0; k < 6; k++) fill(sx0 + 2 + ((S.tick * (k + 1)) % 9), sy0 + 2 + k * 2, 10 + (k * 3) % 12, 1, (k + S.tick / 3) % 2 ? K_F45F26 : K_FFC93C);
        /* side vents open, glowing */
        fill(x - 24, top + 8, 4, 30, K_F45F26); fill(x + 20, top + 8, 4, 30, K_F45F26);
        tint(x - 32, top + 4, 12, 40, TN_F45F26_018); tint(x + 20, top + 4, 12, 40, TN_F45F26_018);
        /* fans spinning */
        const int f = (S.tick / 2) % 2, fys[2] = { top + 26, top + 34 };
        for (int k = 0; k < 2; k++) { if (f) fill(x - 6, fys[k], 12, 1, K_8A93AB); else fill(x - 1, fys[k] - 5, 2, 11, K_8A93AB); }
    } else if (st == ES_STAGGER) {
        fill(sx0, sy0, sw, sh, K_2B4FD6);
        fill(sx0 + 3, sy0 + 3, 14, 1, K_EDF3EE); fill(sx0 + 3, sy0 + 6, 20, 1, K_EDF3EE); fill(sx0 + 3, sy0 + 9, 10, 1, K_EDF3EE); fill(sx0 + 3, sy0 + 12, 16, 1, K_EDF3EE);
    } else if (st == ES_SERVED) {
        fill(sx0, sy0, sw, sh, K_0B0D12);
        drawTextC("NFA", x, sy0 + 5, K_19C97F, 1);
    }
    /* LED rows */
    for (int k = 0; k < 8; k++) {
        const int on = st == ES_STAGGER ? 0 : ((S.tick >> 3) + k * 3) % 5 != 0;
        const int col = on ? (k % 3 == 0 ? C_AMBER : K_5CE39A) : K_1A2A22;
        fill(x - 15 + k * 4, top + 26, 2, 1, col); fill(x - 15 + k * 4, top + 30, 2, 1, col);
    }
    fill(x - 14, top + 36, 28, 4, K_3A4050); fill(x - 12, top + 37, 24, 1, K_5E6370);
    /* snow on top */
    fill(x - 19, top - 1, 38, 2, K_D9DEE6); fill(x - 12, top - 2, 10, 1, K_D9DEE6); fill(x + 4, top - 2, 8, 1, K_D9DEE6);
    if (e->flash > 0) tint(x - 20, top, 40, 44, TN_FFFFFF_055);
    /* health while venting, serve timer while crashed */
    if (st == ES_VENT) {
        const int bw = 40; const double frac = (double)e->hp / e->maxhp;
        fill(x - bw / 2 - 1, top - 10, bw + 2, 4, K_101318);
        fill(x - bw / 2, top - 9, (int)tor_round(bw * frac), 2, frac < 0.3 ? C_RED : C_AMBER);
    } else if (st == ES_STAGGER) {
        const int bw = 40; const double frac = e->stag / 240.0;
        fill(x - bw / 2 - 1, top - 10, bw + 2, 4, K_101318);
        fill(x - bw / 2, top - 9, (int)tor_round(bw * frac), 2, frac < 0.3 ? C_RED : C_CYAN);
    }
}

/* the player and every agent; showBoxes (the H key's hitboxes) needs a keyboard and is left out */
static void banner(const char *text, int col, int y, int sc);
static void drawFigure(int isPlayer, const tor_player_t *pl, const tor_enemy_t *en)
{
    if (!isPlayer && TOR_TYPES[en->kind].boss) { drawBoss(en); return; }
    const double ex = isPlayer ? pl->x : en->x, ey = isPlayer ? pl->y : en->y, ez = isPlayer ? pl->z : en->z;
    const int face = isPlayer ? pl->face : en->face, state = isPlayer ? pl->state : en->state, anim = isPlayer ? pl->anim : en->anim;
    const int ew = isPlayer ? pl->w : en->w, flash = (isPlayer ? pl->flash : en->flash) > 0;
    const int pal = isPlayer ? PAL_PLAYER : TOR_KIND_PAL[en->kind];
    const int pose = isPlayer ? posePlayer(pl) : poseEnemy(en);
    const con_sprite_t *s = &TOR_POSE[pose][TOR_PAL_HAS_R[flash ? PAL_FLASH : pal]];
    const int x = sx(ex), feet = (int)tor_round(ey - ez);
    int bob = 0;
    if (pose == POSE_WALK_A || pose == POSE_WALK_C || (pose == POSE_IDLE && (isPlayer ? state == PS_WALK : state == ES_APPROACH))) bob = walkBob(anim);

    shadow(ex, ey, tor_round(ew * 1.1));
    blitPose(pose, flash ? PAL_FLASH : pal, face, x, feet - bob);

    if (!isPlayer && state == ES_STAGGER) {
        const int bw = 16, top = feet - s->h - 5; const double frac = (double)en->stag / TUNE_STAGGER_TICKS;
        fill(x - bw / 2 - 1, top, bw + 2, 4, K_101318);
        fill(x - bw / 2, top + 1, (int)tor_round(bw * frac), 2, frac < 0.3 ? C_RED : C_AMBER);
    }
    if (!isPlayer && guarded(en)) {   /* the raised clipboard */
        const int gx = x + face * 8;
        fill(gx - 1, feet - (int)en->h + 2, 3, 14, C_CYAN);
        fill(gx, feet - (int)en->h + 4, 1, 10, C_PAPER);
    }
    if (!isPlayer && state == ES_WINDUP) {
        /* telegraph: a pulse above the raised fist */
        if ((en->st / 4) % 2 == 0) fill(x - face * 5 - 1, feet - s->h - 3, 3, 3, C_AMBER);
    }
}

/* the basement's strip light: flickers for half a second, then dies for two. Everything goes to a
   torch cone around Tally plus the agents' eyes, so their wind-ups have to be read from the dark.
   The cone's half widths, Math.floor(Math.sqrt(1 - dy * dy) * rx) for each row, are worked out once. */
static int DARK_HW[51], darkReady;
static void drawDark(void)
{
    const int off = S.lightOff > 0, flick = !off && S.lightT <= 30 && (S.tick / 3) % 2 == 0;
    if (!off && !flick) return;
    const int rx = 36, ry = 26;
    if (!darkReady) { for (int d = -25; d <= 25; d++) { const double dy = (double)d / ry; DARK_HW[d + 25] = (int)floor(sqrt(1 - dy * dy) * rx); } darkReady = 1; }
    const tor_player_t *p = &S.player;
    const int cx = sx(p->x), cy = (int)tor_round(p->y - p->z - 14);
    const int tn = off ? TN_020306_086 : TN_020306_055;
    for (int y = 0; y < H; y++) {
        const int d = y - cy;
        if (off && d > -ry && d < ry) {
            const int hw = DARK_HW[d + 25];
            tint(0, y, cx - hw, 1, tn); tint(cx + hw, y, W - cx - hw, 1, tn);
        } else tint(0, y, W, 1, tn);
    }
    if (off) {
        for (int i = 0; i < S.enemyN; i++) {   /* the agents' eyes */
            const tor_enemy_t *e = &S.enemies[i];
            if (e->state == ES_SERVED || e->state == ES_LIE || e->state == ES_KNOCKDOWN) continue;
            const int ex = sx(e->x), ey = (int)tor_round(e->y - e->z - e->h + 5);
            if (ex < -4 || ex > W + 4) continue;
            fill(ex + (e->face > 0 ? 0 : -3), ey, 1, 1, K_EDF3EE); fill(ex + (e->face > 0 ? 3 : 0), ey, 1, 1, K_EDF3EE);
        }
    }
}

static void drawHUD(void)
{
    char buf[64], d[24], m[32];
    /* top band */
    tint(0, 0, W, 30, TN_050810_072);
    /* date + bar */
    const int idx = clampi((int)floor(LV()->days - S.days), 0, LV()->days);
    drawText(LV()->season, 6, 4, C_DIM, 1);
    const int late = S.days <= js_min(14, ceil(LV()->days * 0.2));
    dateStr(d, sizeof d, idx);
    drawText(d, 6, 13, late && (S.tick / 10) % 2 == 0 ? C_RED : C_AMBER, 1);
    const int bx = 6 + textW(d, 1) + 6, bw = 78; const double sc = (double)bw / LV()->days;   /* same bar length every season */
    fill(bx - 1, 13, bw + 2, 7, K_0E121C);
    fill(bx, 14, (int)tor_round(clampd(S.days, 0, LV()->days) * sc), 5, late ? C_RED : C_AMBER);
    int ticks[40]; const int n = monthTicks(ticks, 40);
    for (int i = 0; i < n; i++) fill(bx + (int)tor_round(ticks[i] * sc), 14, 1, 5, K_3A4050);
    drawText(LV()->deadline, bx + bw + 4, 13, C_DIM, 1);

    /* returns */
    snprintf(buf, sizeof buf, "RETURNS %02d/%d", S.returns, quota(S.level)); drawTextR(buf, W - 6, 4, C_WHITE, 1);
    money(m, sizeof m, S.penalties); snprintf(buf, sizeof buf, "PENALTIES %s", m); drawTextR(buf, W - 6, 13, S.penalties ? C_RED : C_DIM, 1);
    snprintf(buf, sizeof buf, "%s  %d/%d", LV()->name, S.zone + 1, ZONES); drawTextR(buf, W - 6, 22, C_DIM, 1);

    if (S.combo > 1 && S.mode == MODE_PLAY) {
        snprintf(buf, sizeof buf, "%d HITS", S.combo);
        if (S.combo >= 5) drawTextR(buf, W - 6, 38, C_AMBER, 2); else drawTextR(buf, W - 6, 40, C_CYAN, 1);
    }
    /* GO prompt */
    if (!S.camLocked && S.mode == MODE_PLAY && (S.tick / 16) % 2 == 0) {
        drawText("GO", W - 34, 100, C_AMBER, 2);
        /* the arrow, (W-8,102) (W-2,107) (W-8,112), filled where a pixel's centre is inside: the tip level with the middle of the letters */
        for (int y = 102; y < 112; y++) {
            const double cy = y + 0.5, right = cy < 107 ? (W - 8) + (cy - 102) * 6 / 5 : (W - 2) - (cy - 107) * 6 / 5;
            const int x1 = (int)ceil(right - 0.5);
            if (x1 > W - 8) fill(W - 8, y, x1 - (W - 8), 1, C_AMBER);
        }
    }
    if (S.mode == MODE_PLAY && S.level == 0 && S.tip == 0) banner("HIT HIM THREE TIMES", C_AMBER, 160, 1);
    if (S.mode == MODE_PLAY && S.level == 0 && S.tip == 1) banner("HE IS DOWN: SERVE HIM", C_GREEN, 160, 1);
    /* serve prompt near a kneeling agent */
    if (S.mode == MODE_PLAY) {
        const int tgt = serveTarget(&S.player);
        if (tgt >= 0 && (S.tick / 8) % 2 == 0) { const tor_enemy_t *e = &S.enemies[tgt]; drawTextC("SERVE!", sx(e->x), (int)tor_round(e->y - e->h - 22), C_GREEN, 1); }
    }
}

static void banner(const char *text, int col, int y, int sc)
{
    const int w = textW(text, sc) + 10;
    tint((int)tor_round(W / 2.0 - w / 2.0), y - 3, w, 7 * sc + 6, TN_050810_085);
    drawTextC(text, W / 2.0, y, col, sc);
}

/* ---------- title logotype: the cartridge's logoCache, as TOR_LOGO and its bloom ---------- */
static void drawLogo(int x, int y)
{
    for (int i = 0; i < TOR_LOGO_BLOOM_N; i++) {
        const tor_span_t *b = &TOR_LOGO_BLOOM[i];
        tint(x + b->x0, y + b->y, b->x1 - b->x0, 1, tint_fam(FAM_19C97F, b->a8 / 255.0));
    }
    con_blit(tor_con, &TOR_LOGO, x + tor_ox, y + tor_oy, 0, NULL);
    /* a sheen sweeps across TAPE every few seconds */
    const int sweep = ((S.tick * 3) % 520) - 120;
    for (int i = 0; i < TOR_LOGO_PIXEL_N; i++) {
        const double d = TOR_LOGO_PIXELS[i][0] - (TOR_LOGO_PIXELS[i][1] * 0.6) - sweep;
        if (d >= 0 && d < 6) tint(x + TOR_LOGO_PIXELS[i][0], y + TOR_LOGO_PIXELS[i][1], 4, 4, TN_FFF6D6_085);
    }
}

/* the title. The street was drawn in level 1's palette; the 72% wash over it is the palette
   itself: every index goes through TOR_ATTRACT_DARK to the attract palette's entry for its
   darkened colour, and the card is drawn in that palette. The fade in over the first half
   second (S.t < 30) washes the whole palette further, which is what the JS's full screen
   rgba fill does to every pixel. */
static void drawInfoCard(void);
static void drawAttract(void)
{
    const tor_palset_t *keep = tor_ps;
    tint_map(0, 0, W, H, TOR_ATTRACT_DARK);
    tor_ps = &TOR_PALSET[PALSET_ATTRACT];
    drawInfoCard();
    tor_ps = keep;
}
static void drawInfoCard(void)
{
    drawLogo(30, 30);
    /* Tally Marsh from the key art. His neon rim is painted into the sprite; a lit panel behind him read as a box */
    const int hx = 230, hy = 128 - TOR_HERO.h;
    tint(hx + 10, 126, TOR_HERO.w - 20, 4, TN_000000_04);
    con_blit(tor_con, &TOR_HERO, hx + tor_ox, hy + tor_oy, 0, NULL);

    fill(30, 108, 150, 1, C_RED);
    drawText("TALLY MARSH VS HMRC", 30, 114, C_DIM, 1);
    /* the three lines sit midway between his feet (y=130 with the shadow) and PRESS START: 16 px above, 17 below */
    drawTextC("KNOCK THEM DOWN  THEN SERVE THE RETURN", W / 2.0, 146, C_WHITE, 1);
    drawTextC("18 RETURNS BY 31 JAN, THEN THREE MORE SEASONS", W / 2.0, 158, C_AMBER, 1);
    drawTextC("HIT  JUMP  SERVE    WALK INTO THEM TO GRAB", W / 2.0, 174, C_DIM, 1);
    /* 14 px tall, with the music hint 10 px under it and that 11 px off the screen edge */
    if ((S.tick / 24) % 2 == 0) drawTextC("PRESS START", W / 2.0, 198, C_WHITE, 2);
    /* "TAP OR PRESS A KEY FOR MUSIC" is the browser's autoplay rule; the console plays at once */
}

/* the penalty card; a filed season and a won run have their celebration (tor_story.c) */
static void drawEnd(void)
{
    char buf[80], a[24], m[32];
    tint(0, 34, W, H - 34, TN_050810_082);
    if (LV()->hours) snprintf(buf, sizeof buf, "23:59  31 JAN"); else snprintf(buf, sizeof buf, "%s  23:59", LV()->deadline);
    drawTextC(buf, W / 2.0, 60, C_RED, 2);
    drawTextC("LATE FILING PENALTY", W / 2.0, 88, C_WHITE, 1);
    const int fine = TOR_PENALTIES[S.continues < TOR_PENALTY_N - 1 ? S.continues : TOR_PENALTY_N - 1];
    money(m, sizeof m, fine); drawTextC(m, W / 2.0, 100, C_RED, 2);
    snprintf(buf, sizeof buf, "%d OF %d RETURNS FILED", S.returns, quota(S.level)); drawTextC(buf, W / 2.0, 124, C_DIM, 1);
    money(m, sizeof m, S.penalties + fine); snprintf(buf, sizeof buf, "TOTAL PENALTIES  %s", m); drawTextC(buf, W / 2.0, 136, C_DIM, 1);
    if ((S.tick / 24) % 2 == 0) drawTextC("PRESS START TO APPEAL", W / 2.0, 168, C_WHITE, 1);
    js_num(a, sizeof a, js_min(LV()->days / 2.0, TUNE_CONTINUE_DAYS * unitScale()));
    snprintf(buf, sizeof buf, "+%s %s  KEEP YOUR RETURNS", a, unitName()); drawTextC(buf, W / 2.0, 180, C_DIM, 1);
}

static void drawSnow(void)
{
    const int gust = S.gust > 0 && S.gust < 80;
    for (int i = 0; i < snowN; i++) {
        const int x = (int)tor_round(SNOW[i].x), y = (int)tor_round(SNOW[i].y);
        if (gust) { tint(x, y, 3, 1, TN_ECF2FA_085); tint(x - 3, y - 1, 3, 1, TN_ECF2FA_085); }
        else tint(x, y, i % 3 == 0 ? 2 : 1, 1, TN_ECF2FA_085);
    }
}

static int themeAt(double worldX) { (void)worldX; return LV()->theme; }

typedef struct { double y; int kind, i; } tor_item_t;   /* kind: 0 bin, 1 pickup, 2 projectile, 3 agent, 4 the player */
static void draw(void)
{
    static tor_item_t items[ZONES + MAX_PICKUPS + MAX_PROJ + MAX_ENEMIES + 1];
    /* the level's palette and sprite colours; the title is the first level's street */
    if (tor_ps != &TOR_PALSET[S.level]) tor_palset(S.level);
    tor_ox = tor_oy = 0;
    if (S.mode == MODE_STORY || S.mode == MODE_CARD || S.mode == MODE_THEEND) { drawStoryScreen(); showStoryPalette(); return; }
    if (S.shake > 0.3) {
        const double ax = shakeRnd(-S.shake, S.shake, 0);
        const double ay = shakeRnd(-S.shake, S.shake, 1);
        tor_ox = (int)tor_round(ax); tor_oy = (int)tor_round(ay * 0.5);
    }

    drawBackground();

    /* depth sort everything on the floor (Array.prototype.sort is stable: so is this) */
    int n = 0;
    for (int i = 0; i < S.binN; i++) { items[n].y = S.bins[i].y; items[n].kind = 0; items[n++].i = i; }
    for (int i = 0; i < S.pickupN; i++) { items[n].y = S.pickups[i].y; items[n].kind = 1; items[n++].i = i; }
    for (int i = 0; i < S.projN; i++) { items[n].y = S.projectiles[i].y; items[n].kind = 2; items[n++].i = i; }
    for (int i = 0; i < S.enemyN; i++) { items[n].y = S.enemies[i].y + (S.enemies[i].state == ES_SERVED ? -0.1 : 0); items[n].kind = 3; items[n++].i = i; }
    if (S.mode != MODE_ATTRACT) {
        const tor_player_t *p = &S.player;
        const int blink = p->invuln > 0 && (S.tick / 3) % 2 == 0;
        if (!blink) { items[n].y = p->y; items[n].kind = 4; items[n++].i = 0; }
    }
    for (int i = 1; i < n; i++) {
        const tor_item_t it = items[i];
        int j = i;
        while (j > 0 && items[j - 1].y > it.y) { items[j] = items[j - 1]; j--; }
        items[j] = it;
    }
    for (int i = 0; i < n; i++) {
        const tor_item_t *it = &items[i];
        if (it->kind == 0) drawBin(&S.bins[it->i]);
        else if (it->kind == 1) drawPickup(&S.pickups[it->i]);
        else if (it->kind == 2) drawProjectile(&S.projectiles[it->i]);
        else if (it->kind == 3) drawFigure(0, NULL, &S.enemies[it->i]);
        else drawFigure(1, &S.player, NULL);
    }

    for (int i = 0; i < S.popupN; i++) { const tor_popup_t *q = &S.popups[i]; drawTextC(q->text, sx(q->x), (int)tor_round(q->y), q->col, 1); }
    if (LV()->snow && S.mode != MODE_ATTRACT) drawSnow();
    if (LV()->dark && S.mode != MODE_ATTRACT) drawDark();

    tor_ox = tor_oy = 0;   /* ctx.restore() */

    if (S.mode == MODE_ATTRACT) {
        int wash = 0;
        if (S.t < 30) wash = (int)tor_round((int)floor((1 - S.t / 30.0) * 100 + 0.5) / 100.0 * 255);   /* rgba(5,8,16, (1 - S.t / 30).toFixed(2)) */
        drawAttract();
        tor_show_palette(PALSET_ATTRACT, wash);
        return;
    }
    tor_show_palette(S.level, 0);
    if (S.mode == MODE_CLEARED || S.mode == MODE_WON || S.mode == MODE_FINAL) { drawCelebrate(); return; }
    drawHUD();
    if (S.paused && S.mode == MODE_PLAY) banner("PAUSED", C_WHITE, 116, 1);
    if (S.mode == MODE_LOST) drawEnd();
}
