/* Red Tape in C: the canvas calls the JS makes, on the console's indexed
   screen and on the cartridge's own layer surfaces. Included by red_tape.c.

   fillRect with a CSS colour is con_rect with that colour's index in the
   palette loaded (P). fillRect with an rgba() colour, or under globalAlpha,
   is a tint: every pixel in the rectangle is replaced through a 256 entry map
   from its index to the index nearest the blend, which tools/build-red-tape.js
   computed for this palette. Where the palette holds the blend (it holds the
   ones each level shows most) the pixel is exact; elsewhere it is the nearest
   colour. The console has no call for this yet, so it is done here on c->fb,
   inside the clip; NEEDED FROM SHARED FILES in the port's report asks for a
   con_remap_rect. ctx.translate (the screen shake) is tor_ox and tor_oy. */

/* =====================================================================
   PALETTES
   ===================================================================== */
static void tor_palset(int set)
{
    tor_ps = &TOR_PALSET[set];
    for (int q = 0; q < PAL_COUNT; q++) {
        memset(tor_remap[q], 0, 256);
        for (int k = 1; k < 16; k++) tor_remap[q][k] = TOR_PAL_KEYS[q][k] ? tor_ps->k[TOR_PAL_KEYS[q][k]] : 0;
    }
}
/* what the screen shows: a set's colours, washed toward (5,8,16) by wash_a8 as the
   title's fade-in does it; the shell's sixteen at the top stay as they are */
static int shownSet = -1, shownWash = -1;
static void tor_show_palette(int set, int wash_a8)
{
    static uint8_t rgb[768];
    if (set == shownSet && wash_a8 == shownWash) return;
    shownSet = set; shownWash = wash_a8;
    const uint8_t *src = &TOR_PALSET[set].rgb[0][0];
    const int na = 255 - wash_a8, dk[3] = { 5, 8, 16 };
    for (int i = 0; i < 240 * 3; i++) rgb[i] = wash_a8 > 0 ? (uint8_t)((dk[i % 3] * wash_a8 + src[i] * na + 127) / 255) : src[i];
    memcpy(rgb + 720, tor_con->base + 720, 48);
    con_pal_load(tor_con, rgb);
}

/* =====================================================================
   FILLS AND TINTS ON THE SCREEN
   ===================================================================== */
static void fill(int x, int y, int w, int h, int k)
{
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    con_rect(tor_con, x + tor_ox, y + tor_oy, w, h, P(k));
}
static void tint_map(int x, int y, int w, int h, const uint8_t *map)
{
    con_t *c = tor_con;
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    int x0 = x + tor_ox, y0 = y + tor_oy, x1 = x0 + w, y1 = y0 + h;
    if (x0 < c->cx0) x0 = c->cx0;
    if (y0 < c->cy0) y0 = c->cy0;
    if (x1 > c->cx1) x1 = c->cx1;
    if (y1 > c->cy1) y1 = c->cy1;
    /* a word at a time where the row allows: the HUD band, the floor's light pools and the
       basement's dark pass a whole screen of these some frames, and the console does a 32-bit
       load and store in the time of a byte */
    for (int yy = y0; yy < y1; yy++) {
        uint8_t *p = c->fb + yy * CON_W + x0, *const end = c->fb + yy * CON_W + x1;
        while (p < end && ((uintptr_t)p & 3)) { *p = map[*p]; p++; }
        for (; p + 4 <= end; p += 4) {
            uint32_t v;
            memcpy(&v, p, 4);
            v = (uint32_t)map[v & 255] | (uint32_t)map[(v >> 8) & 255] << 8 | (uint32_t)map[(v >> 16) & 255] << 16 | (uint32_t)map[v >> 24] << 24;
            memcpy(p, &v, 4);
        }
        while (p < end) { *p = map[*p]; p++; }
    }
}
static void tint(int x, int y, int w, int h, int tn) { if (tn >= 0) tint_map(x, y, w, h, tor_ps->tint[tn]); }
/* the family's level nearest the alpha the JS computes, or -1 for none */
static int tint_fam(int fam, double alpha)
{
    const int a8 = (int)tor_round(alpha * 255);
    if (a8 <= 0) return -1;
    int best = 0, bd = 1 << 30;
    for (int k = 0; k < TINT_LEVELS; k++) {
        const int d = abs(TOR_TINT_A8[TN_FAM_FIRST + fam * TINT_LEVELS + k] - a8);
        if (d < bd) { bd = d; best = k; }
    }
    return TN_FAM_FIRST + fam * TINT_LEVELS + best;
}
/* ctx.save(); ctx.clip() round a drawing that clips again inside: the outer rectangle (a story
   panel's band) stays in force, and an inner clip is the intersection of the two */
static int ocOn, ocX0, ocY0, ocX1, ocY1;
static void clip_rect(int x, int y, int w, int h)
{
    int x0 = x + tor_ox, y0 = y + tor_oy, x1 = x0 + w, y1 = y0 + h;
    if (ocOn) {
        if (x0 < ocX0) x0 = ocX0;
        if (y0 < ocY0) y0 = ocY0;
        if (x1 > ocX1) x1 = ocX1;
        if (y1 > ocY1) y1 = ocY1;
        if (x1 < x0) x1 = x0;
        if (y1 < y0) y1 = y0;
    }
    con_clip(tor_con, x0, y0, x1 - x0, y1 - y0);
}
static void clip_off(void) { if (ocOn) con_clip(tor_con, ocX0, ocY0, ocX1 - ocX0, ocY1 - ocY0); else con_clip_off(tor_con); }
static void clip_outer(int x, int y, int w, int h) { ocOn = 1; ocX0 = x; ocY0 = y; ocX1 = x + w; ocY1 = y + h; clip_off(); }
static void clip_outer_off(void) { ocOn = 0; con_clip_off(tor_con); }

/* =====================================================================
   5x7 FONT: the cartridge's own glyphs and drawText's runs. A run is one
   fill (or one tint, for the neon drawn under globalAlpha).
   ===================================================================== */
static const uint8_t *glyphOf(const char **p)
{
    unsigned ch = (unsigned char)**p;
    (*p)++;
    if (ch == 0xC2 && (unsigned char)**p == 0xA3) { (*p)++; return TOR_GLYPH_POUND; }
    if (ch >= 'a' && ch <= 'z') ch -= 32;
    if (ch < 32 || ch >= 96 || !TOR_GLYPH_HAS[ch - 32]) return NULL;
    return TOR_GLYPH[ch - 32];
}
typedef void (*run_fn)(void *ctx, int x, int y, int w, int h, int k);
static void textRuns(const char *s, int x, int y, int k, int sc, run_fn run, void *ctx)
{
    if (sc < 1) sc = 1;
    for (int i = 0; *s; i++) {
        const uint8_t *g = glyphOf(&s);
        if (!g) continue;
        const int gx = x + i * 6 * sc;
        for (int r = 0; r < 7; r++) {
            int rn = -1;
            for (int cc = 0; cc <= 5; cc++) {
                const int on = cc < 5 && (g[r] & (0x10 >> cc));
                if (on && rn < 0) rn = cc;
                if (!on && rn >= 0) { run(ctx, gx + rn * sc, y + r * sc, (cc - rn) * sc, sc, k); rn = -1; }
            }
        }
    }
}
static void runFill(void *ctx, int x, int y, int w, int h, int k) { (void)ctx; fill(x, y, w, h, k); }
static void runTint(void *ctx, int x, int y, int w, int h, int k) { (void)ctx; tint(x, y, w, h, k); }
static void drawText(const char *s, int x, int y, int k, int sc) { textRuns(s, x, y, k, sc, runFill, NULL); }
static void drawTextC(const char *s, double cx, int y, int k, int sc) { drawText(s, (int)tor_round(cx - textW(s, sc) / 2.0), y, k, sc); }
static void drawTextR(const char *s, double rx, int y, int k, int sc) { drawText(s, (int)tor_round(rx - textW(s, sc)), y, k, sc); }
static void drawTextTint(const char *s, double cx, int y, int tn, int sc)
{
    if (tn < 0) return;
    textRuns(s, (int)tor_round(cx - textW(s, sc) / 2.0), y, tn, sc, runTint, NULL);
}

/* drawImage of getSprite(pose, palette, face): the compiled pose recoloured
   through the palette's remap, mirrored for a left facing figure */
static void blitPose(int pose, int pal, int face, int x, int feet)
{
    con_blit(tor_con, &TOR_POSE[pose][TOR_PAL_HAS_R[pal]], x + tor_ox, feet + tor_oy, face < 0, tor_remap[pal]);
}

/* =====================================================================
   LAYER SURFACES: an offscreen canvas as an index per pixel, 0 clear. An
   rgba() fill over a clear pixel makes a semi-transparent one in the JS;
   here it is a marker (GLOW_MARK + slot) that buildLayers turns into a glow
   span, tinted onto whatever lies behind when the layer is drawn.
   ===================================================================== */
#define GLOW_MARK 248
static int glowTn[8], glowTnN;
static void g_fill(tor_surf_t *g, int x, int y, int w, int h, int k)
{
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    int x0 = x < 0 ? 0 : x, y0 = y < 0 ? 0 : y, x1 = x + w > g->w ? g->w : x + w, y1 = y + h > g->h ? g->h : y + h;
    if (x1 <= x0 || y1 <= y0) return;
    const uint8_t v = P(k);
    for (int yy = y0; yy < y1; yy++) memset(g->px + yy * g->w + x0, v, (size_t)(x1 - x0));
}
static void g_clear(tor_surf_t *g, int x, int y, int w, int h)
{
    int x0 = x < 0 ? 0 : x, y0 = y < 0 ? 0 : y, x1 = x + w > g->w ? g->w : x + w, y1 = y + h > g->h ? g->h : y + h;
    if (x1 <= x0 || y1 <= y0) return;
    for (int yy = y0; yy < y1; yy++) memset(g->px + yy * g->w + x0, 0, (size_t)(x1 - x0));
}
static void g_tint(tor_surf_t *g, int x, int y, int w, int h, int tn)
{
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    int x0 = x < 0 ? 0 : x, y0 = y < 0 ? 0 : y, x1 = x + w > g->w ? g->w : x + w, y1 = y + h > g->h ? g->h : y + h;
    if (x1 <= x0 || y1 <= y0) return;
    const uint8_t *map = tor_ps->tint[tn];
    int slot = -1;
    for (int yy = y0; yy < y1; yy++) {
        uint8_t *row = g->px + yy * g->w;
        for (int xx = x0; xx < x1; xx++) {
            const uint8_t v = row[xx];
            if (v >= GLOW_MARK) continue;   /* glow over glow: the newer is dropped */
            if (v) { row[xx] = map[v]; continue; }
            if (slot < 0) {
                for (slot = 0; slot < glowTnN && glowTn[slot] != tn; slot++) {}
                if (slot == glowTnN) { if (glowTnN == 8) { tor_overflow++; slot = 7; } else glowTn[glowTnN++] = tn; }
            }
            row[xx] = (uint8_t)(GLOW_MARK + slot);
        }
    }
}
static void runG(void *ctx, int x, int y, int w, int h, int k) { g_fill((tor_surf_t *)ctx, x, y, w, h, k); }
static void g_text(tor_surf_t *g, const char *s, int x, int y, int k, int sc) { textRuns(s, x, y, k, sc, runG, g); }
static void g_textC(tor_surf_t *g, const char *s, double cx, int y, int k, int sc) { g_text(g, s, (int)tor_round(cx - textW(s, sc) / 2.0), y, k, sc); }
static void fillCircle(tor_surf_t *g, int cx, int cy, int rad, int k)
{
    for (int dy = -rad; dy <= rad; dy++) { const int hw = (int)floor(sqrt((double)(rad * rad - dy * dy))); g_fill(g, cx - hw, cy + dy, hw * 2 + 1, 1, k); }
}
