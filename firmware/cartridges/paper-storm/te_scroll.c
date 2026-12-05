/* Paper Storm in C: SCROLL.

   One 320 x 480 surface as a ring of ten 48 row bands. The screen shows 224 rows
   of it; when the top of the screen crosses into a new band, the band after that
   is painted into the slot that just left the bottom, so the city never repeats
   and the paint is never seen. Bands are painted from their own seed, so an
   appeal rewind paints the same city again.

   Every call carries game.js's arguments in game.js's order. Two things about
   JS are reproduced on purpose. Where a JS line makes two rng calls in one
   argument list, they are taken into locals first, because C leaves the order
   of arguments open and JS does not. And a band's hash lives in an int32_t:
   JS's >>, & and ^ see the hash as a signed 32 bit value, so those carry over
   as written, while JS's % sees the positive number >>> 0 made, which is umod. */
#include "te.h"

static con_t *con;                      /* set by each entry point */
static s_t *const S = &te_world.S;
static const boss_t *const boss = &te_world.boss;
static uint8_t *BGD;                    /* the ring, from con_alloc_big once and kept */
static int bandSlot = 0;                /* set by paintBand: the ring row of the band being painted */

static int asr(int32_t v, int n) { return v >> n; }
static int umod(int32_t k, int n) { return (int)((uint32_t)k % (uint32_t)n); }

/* gfx.surface(BG_W, BG_H) in create(): a new surface is all zeros, so the ring
   is cleared on every launch although it is allocated only once. */
void te_bgCreate(con_t *c)
{
    con = c;
    if (!BGD) BGD = con_alloc_big((size_t)BG_W * BG_H);
    memset(BGD, 0, (size_t)BG_W * BG_H);
    te_world.BG.w = BG_W; te_world.BG.h = BG_H; te_world.BG.data = BGD;
    bandSlot = 0;
}

static void put(int x, int y, int c) { if (x >= 0 && x < BG_W && y >= 0 && y < BAND_H) BGD[(bandSlot + y) * BG_W + x] = (uint8_t)c; }
static void fill(int x0, int y0, int w, int h, int c)
{
    int xa = x0 < 0 ? 0 : x0, xb = x0 + w > BG_W ? BG_W : x0 + w;
    int ya = y0 < 0 ? 0 : y0, yb = y0 + h > BAND_H ? BAND_H : y0 + h;
    if (xb <= xa) return;
    for (int y = ya; y < yb; y++) memset(BGD + (bandSlot + y) * BG_W + xa, c & 255, (size_t)(xb - xa));
}
static void speck(int x0, int y0, int w, int h, int c, int per)
{
    for (int i = 0; i < per; i++) { const int rx = con_range(con, w), ry = con_range(con, h); put(x0 + rx, y0 + ry, c); }
}
/* the dist a world band starts at: bands count downward from 0 as the drone climbs */
static int bandDist(int b) { return -b * BAND_H; }
/* (h * 0x2C1B3C6D) | 0 as JS computes it: the product is a double, so above
   2^53 it is rounded to 53 significant bits before |0 keeps the low 32. Here
   h reaches 2^31 and the product 2^60, so the rounding is in the city; this is
   that rounding done in integers. */
static uint32_t jsMul32(int32_t a, int32_t k)
{
    const int64_t p = (int64_t)a * k;
    uint64_t m = p < 0 ? (uint64_t)0 - (uint64_t)p : (uint64_t)p;
    if (m >> 53) {
        int sh = 0;
        while ((m >> sh) >> 53) sh++;
        const uint64_t unit = (uint64_t)1 << sh, low = m & (unit - 1), half = unit >> 1;
        m -= low;
        if (low > half || (low == half && (m & unit))) m += unit;   /* to nearest, ties to even */
    }
    const uint32_t r = (uint32_t)m;
    return p < 0 ? 0u - r : r;
}
static int32_t hashBand(int b, int salt)
{
    uint32_t h = ((uint32_t)b * 0x9E3779B1u) ^ ((uint32_t)salt * 0x85EBCA6Bu) ^ (uint32_t)BG_SEED;
    h ^= h >> 15;
    h = jsMul32((int32_t)h, 0x2C1B3C6D);
    h ^= h >> 12;
    return (int32_t)h;
}
static const struct { char ch; const char *rows[5]; } GLYPH[4] = {
    { 'H', { "101", "101", "111", "101", "101" } }, { 'M', { "101", "111", "111", "101", "101" } },
    { 'R', { "110", "101", "110", "101", "101" } }, { 'C', { "111", "100", "100", "100", "111" } },
};
static void bigText(const char *text, int x, int y, int sc, int c)
{
    for (int i = 0; text[i]; i++) {
        const char *const *g = NULL;
        for (int n = 0; n < 4; n++) if (GLYPH[n].ch == text[i]) g = GLYPH[n].rows;
        if (!g) continue;
        for (int r = 0; r < 5; r++) for (int k = 0; k < 3; k++) if (g[r][k] == '1') fill(x + i * 4 * sc + k * sc, y + r * sc, sc, sc, c);
    }
}

/* integer square root, for the circles the landmarks need */
static int isqrt(int n) { if (n <= 0) return 0; int lo = 0, hi = 256; while (lo < hi) { const int m = (lo + hi + 1) >> 1; if (m * m <= n) lo = m; else hi = m - 1; } return lo; }
/* rows of the band that fall inside the dist range [d0, d1): the top row is furthest ahead */
static void rowsIn(int d, int d0, int d1, int x, int w, int c) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= d0 && rd < d1) fill(x, y, w, 1, c); } }
/* a filled disc or a ring centred at x cx and dist cd */
static void disc(int d, int cx, int cd, int r, int thick, int c)
{
    for (int y = 0; y < BAND_H; y++) {
        const int dy = (d - y) - cd; if (dy < -r || dy > r) continue;
        const int half = isqrt(r * r - dy * dy);
        const int rin = r - thick, hin = (thick >= r || dy < -rin || dy > rin) ? -1 : isqrt(rin * rin - dy * dy);
        if (hin < 0) fill(cx - half, y, half * 2 + 1, 1, c);
        else { fill(cx - half, y, half - hin, 1, c); fill(cx + hin + 1, y, half - hin, 1, c); }
    }
}
/* ---- detail kit shared by the three location generators. Light comes from the top left,
        so shadows fall two pixels down and right; every block, tree, car and post casts one. ---- */
static void shade(int x, int y, int w, int h) { fill(x + 2, y + 2, w, h, SC.shadow); }
static void block(int x, int y, int w, int h, int base, int hi, int lo) { shade(x, y, w, h); fill(x, y, w, h, base); fill(x, y, w, 1, hi); fill(x, y, 1, h, hi); fill(x + w - 1, y, 1, h, lo); fill(x, y + h - 1, w, 1, lo); }
static void tiles(int x, int y, int w, int h, int c, int step) { for (int yy = y + 2; yy < y + h - 1; yy += step) fill(x + 1, yy, w - 2, 1, c); }
static void ridge(int x, int y, int w, int h, int c) { fill(x + (w >> 1), y + 1, 1, h - 2, c); }
static void windows(int x, int y, int w, int h, int32_t hsh, int lit) { for (int yy = y + 3; yy < y + h - 3; yy += 6) for (int xx = x + 3; xx < x + w - 3; xx += 5) { const int32_t k = hsh ^ (xx * 31) ^ (yy * 17); if ((k & 15) == 5) continue; fill(xx, yy, 2, 2, (k & 7) == 0 ? lit : SC.glass); } }
static void roofPlant(int x, int y) { fill(x, y, 6, 4, SC.detail2); fill(x + 1, y + 1, 4, 2, SC.detail0); }
static void person(int x, int y, int top) { fill(x, y, 2, 2, top); fill(x, y - 1, 2, 1, SC.detail3); put(x + 2, y + 1, SC.shadow); }
/* JS indexes a six colour literal with a % that can go negative; a negative
   index reads undefined, which the Uint8Array behind put stores as 0 */
static void crowd(int x, int y, int w, int h, int n, int seed)
{
    for (int i = 0; i < n; i++) {
        const int32_t k = hashBand(seed, i * 7 + x);
        const int tops[6] = { SC.accent1, SC.accent2, SC.accent3, SC.snow, SC.detail0, SC.special2 };
        const int ti = asr(k, 16) % 6;
        person(x + umod(k, w), y + asr(k, 8) % h, ti < 0 ? 0 : tops[ti]);
    }
}
static void car(int x, int y, int col) { shade(x, y, 5, 8); fill(x, y, 5, 8, col); fill(x + 1, y + 2, 3, 1, SC.glass); fill(x + 1, y + 5, 3, 1, SC.glass); }
static void taxi(int x, int y) { car(x, y, SC.detail0); put(x + 2, y + 3, SC.accent3); }
static void bus(int x, int y)
{
    shade(x, y, 8, 18); fill(x, y, 8, 18, SC.accent1); fill(x + 1, y + 1, 6, 16, SC.accent1); fill(x + 2, y, 4, 18, SC.blockAHi);
    for (int yy = y + 2; yy < y + 16; yy += 3) { put(x, yy, SC.glass); put(x + 7, yy, SC.glass); }
    fill(x + 2, y + 1, 4, 2, SC.glass); fill(x + 2, y + 15, 4, 2, SC.glass);
}
static void lamp(int x, int y) { put(x, y, SC.detail2); put(x, y - 1, SC.lightWarm); put(x + 1, y + 1, SC.shadow); }
static void zebra(int x, int y, int w, int h) { for (int xx = x; xx < x + w; xx += 4) fill(xx, y, 2, h, SC.laneLine); }
static void roundTree(int x, int y, int r)
{
    for (int dy = -r; dy <= r; dy++) { const int hw = isqrt(r * r - dy * dy); fill(x - hw + 2, y + dy + 2, hw * 2 + 1, 1, SC.treeShadow); }
    for (int dy = -r; dy <= r; dy++) { const int hw = isqrt(r * r - dy * dy); fill(x - hw, y + dy, hw * 2 + 1, 1, dy < 0 ? SC.tree : SC.treeLo); }
    for (int dy = -r + 1; dy < 0; dy++) { const int hw = isqrt(r * r - dy * dy) - 1; if (hw > 0) fill(x - hw, y + dy, hw, 1, SC.treeHi); }
}
static void hedge(int x, int y, int w, int h) { fill(x, y, w, h, SC.treeLo); speck(x, y, w, h, SC.tree, (w * h) >> 3); }
static void flowerBed(int x, int y, int w, int h, int c) { fill(x, y, w, h, SC.ground3); speck(x, y, w, h, c, (w * h) >> 3); speck(x, y, w, h, SC.treeHi, (w * h) >> 4); }
static void paving(int x, int y, int w, int h, int c, int line) { fill(x, y, w, h, c); for (int xx = x + 4; xx < x + w; xx += 8) fill(xx, y, 1, h, line); for (int yy = y + ((y & 7) == 0 ? 0 : 8 - (y & 7)); yy < y + h; yy += 8) fill(x, yy, w, 1, line); }
static void road(int x, int w, int dashes, int lanes)
{
    fill(x, 0, w, BAND_H, SC.lane); fill(x - 1, 0, 1, BAND_H, SC.kerb); fill(x + w, 0, 1, BAND_H, SC.kerb);
    if (dashes) for (int y = 0; y < BAND_H; y += 12) fill(x + (w >> 1) - 1, y, 2, 6, SC.laneLine);
    if (lanes) { for (int y = 3; y < BAND_H; y += 8) { fill(x + (w >> 2), y, 1, 4, SC.laneLo); fill(x + w - (w >> 2), y, 1, 4, SC.laneLo); } }
}
static void waves(int x0, int w, int d, int c)
{
    for (int y = 0; y < BAND_H; y++) {
        const int rd = d - y;
        if ((rd % 18) != 0) continue;
        for (int x = x0 + 2; x < x0 + w - 2; x += 2) { const int yy = y + ((3 * fx_sin(((x * 6) + rd) & 255)) >> 8); if (((x + rd) & 15) < 10) put(x, yy, c); }
    }
}
static void wake(int x, int y, int len, int dir) { for (int i = 1; i <= len; i++) { if ((i & 1) == 0) continue; put(x - dir * i, y + (i >> 2), SC.water3); put(x - dir * i, y - (i >> 2), SC.water3); } }
static void motorBoat(int x, int y, int w, int col) { shade(x, y, w, 5); fill(x, y, w, 5, SC.accent0); fill(x + 2, y + 1, w - 5, 3, col); fill(x + w - 2, y + 1, 2, 3, SC.detail2); put(x + w, y + 2, SC.accent0); wake(x, y + 2, 10, 1); }
static void sailBoat(int x, int y) { fill(x, y, 6, 3, SC.accent0); fill(x + 1, y + 3, 4, 1, SC.detail2); fill(x + 2, y - 5, 1, 5, SC.detail0); fill(x + 3, y - 4, 2, 3, SC.snow); put(x + 3, y - 5, SC.accent1); }
static void rowingEight(int x, int y) { fill(x, y, 30, 2, SC.accent0); for (int k = 2; k < 28; k += 4) { put(x + k, y - 1, SC.detail0); put(x + k, y + 2, SC.accent3); put(x + k, y - 2, SC.detail1); put(x + k, y + 3, SC.detail1); } }
static void swan(int x, int y) { put(x, y, SC.accent0); put(x + 1, y, SC.accent0); put(x + 2, y - 1, SC.accent0); put(x + 3, y - 1, SC.accent3); }
static void flag(int x, int y) { put(x, y, SC.detail2); put(x, y - 1, SC.detail2); put(x, y - 2, SC.detail2); fill(x + 1, y - 3, 4, 3, SC.accent2); fill(x + 1, y - 2, 4, 1, SC.accent1); put(x + 3, y - 3, SC.accent1); put(x + 3, y - 1, SC.accent1); put(x + 2, y - 3, SC.snow); put(x + 4, y - 1, SC.snow); }
static void stringLights(int x0, int x1, int y, int d) { for (int x = x0; x <= x1; x += 3) { const int yy = y + ((2 * fx_sin(((x * 10) + d) & 255)) >> 8); put(x, yy, ((x + d) & 3) ? SC.lightWarm : SC.light); } }
static void deckchair(int x, int y, int c) { fill(x, y, 3, 4, c); put(x + 1, y + 1, SC.snow); put(x + 1, y + 3, SC.snow); }
static void parasol(int x, int y, int c) { fill(x - 2, y - 1, 5, 3, c); fill(x - 1, y - 2, 3, 1, c); put(x, y, SC.snow); put(x + 1, y + 2, SC.shadow); }
static void towel(int x, int y, int c) { fill(x, y, 3, 5, c); put(x + 1, y + 1, SC.detail3); }
static void statue(int x, int y) { shade(x, y, 4, 4); fill(x, y, 4, 4, SC.snowShade); fill(x + 1, y + 1, 2, 2, SC.detail0); }
static void pinnacles(int x, int y, int w, int step, int c) { for (int xx = x; xx < x + w; xx += step) { put(xx, y, c); put(xx, y - 1, c); } }
/* an oblique facade: the roof rectangle with a strip of front wall below it showing floors of windows */
static void facade(int x, int y, int w, int roofH, int wallH, int roof, int roofHi, int wall, int wallLo, int32_t hsh)
{
    block(x, y, w, roofH, roof, roofHi, SC.blockBLo);
    fill(x, y + roofH, w, wallH, wall); fill(x, y + roofH + wallH - 1, w, 1, wallLo); fill(x + w - 1, y + roofH, 1, wallH, wallLo);
    for (int yy = y + roofH + 2; yy < y + roofH + wallH - 1; yy += 4) for (int xx = x + 2; xx < x + w - 2; xx += 4) { const int32_t k = hsh ^ (xx * 13) ^ (yy * 7); fill(xx, yy, 2, 2, (k & 7) == 0 ? SC.glassLit : SC.glass); }
}

/* Q1: central London. Whitehall and Westminster, the Thames and the Eye, Trafalgar Square,
   Regent Street's curve, Hyde Park and the Serpentine, then the Mall to Buckingham Palace where
   the zeppelin waits. Districts by dist; landmarks are drawn in the rows their dist covers and
   tall ones are drawn oblique, roof at the far end and the facade below it, so they read. */
static void paintLondon(int b)
{
    const int d = bandDist(b);
    const int32_t h = hashBand(b, 1);
    const int stone = SC.blockC, stoneHi = SC.blockCHi, stoneLo = SC.blockCLo;
    if (d < 960) {
        /* Whitehall: pavements, a four lane road, buses, cabs and cars, lamps, crowds, ministries */
        paving(0, 0, 120, BAND_H, SC.snowShade, SC.snowLo); paving(200, 0, 120, BAND_H, SC.snowShade, SC.snowLo);
        road(120, 80, 1, 1);
        for (int y = 6; y < BAND_H; y += 16) { lamp(117, y + (b & 3)); lamp(202, y + 8 - (b & 3)); }
        if ((h & 3) == 0) { bus(124, 4 + (h & 15)); } if ((h & 3) == 2) { bus(188, 20 + (asr(h, 4) & 7)); }
        if ((h & 7) == 5) { taxi(148, 30); } if ((h & 7) == 1) { taxi(168, 8); } if ((h & 7) == 3) { car(134, 26, SC.accent2); } if ((h & 7) == 6) { car(180, 14, SC.snow); }
        crowd(104, 4, 14, 40, 3, b * 3 + 1); crowd(202, 4, 14, 40, 3, b * 3 + 2);
        for (int side = 0; side < 2; side++) {
            const int x0 = side ? 216 : 6, w = 98;
            const int32_t hs = hashBand(b, 40 + side);
            if ((hs & 3) == 0) { fill(x0, 0, w, BAND_H, SC.ground0); speck(x0, 0, w, BAND_H, SC.ground1, 40); roundTree(x0 + 30, 22, 8); roundTree(x0 + 68, 18, 7); hedge(x0, 44, w, 3); }
            else { const int brick = (hs & 4) != 0; block(x0, 2, w, BAND_H - 4, brick ? SC.blockA : stone, brick ? SC.blockAHi : stoneHi, brick ? SC.blockALo : stoneLo); tiles(x0, 2, w, BAND_H - 4, brick ? SC.blockALo : SC.blockB, 6); windows(x0, 2, w, BAND_H - 4, hs, SC.glassLit); roofPlant(x0 + 40 + (hs & 15), 20); if (hs & 8) fill(x0 + 10, 10, 20, 12, SC.ground0); }
            roundTree(side ? 208 : 112, 10 + (asr(hs, 3) & 15), 4);
        }
        if (d >= 120 && d < 200) { rowsIn(d, 120, 200, 156, 8, SC.snowShade); rowsIn(d, 124, 196, 158, 4, SC.snow); rowsIn(d, 150, 156, 158, 4, SC.accent1); rowsIn(d, 190, 200, 152, 16, SC.snowLo); rowsIn(d, 100, 120, 156, 8, SC.snowLo); }   /* the Cenotaph */
        if (d >= 300 && d < 400) {
            rowsIn(d, 300, 400, 216, 98, stone); rowsIn(d, 302, 398, 220, 90, stoneHi); rowsIn(d, 330, 370, 244, 42, SC.blockB); rowsIn(d, 340, 360, 258, 14, SC.detail0);   /* Horse Guards and its arch */
            rowsIn(d, 380, 400, 200, 16, SC.snowShade); rowsIn(d, 384, 396, 204, 2, SC.detail1); rowsIn(d, 384, 396, 210, 2, SC.detail1); rowsIn(d, 386, 390, 204, 2, SC.accent1); rowsIn(d, 386, 390, 210, 2, SC.accent1);   /* the mounted sentries */
        }
        if (d >= 420 && d < 470) { rowsIn(d, 420, 470, 100, 20, SC.snowShade); rowsIn(d, 430, 460, 100, 2, SC.detail0); rowsIn(d, 430, 460, 106, 2, SC.detail0); rowsIn(d, 430, 460, 112, 2, SC.detail0); rowsIn(d, 440, 446, 96, 4, SC.detail0); rowsIn(d, 440, 446, 114, 4, SC.detail0); }   /* the Downing Street gates */
        if (d >= 480 && d < 560) { rowsIn(d, 480, 560, 6, 98, SC.ground0); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 490 && rd < 550 && ((rd - 490) % 20) == 0) { statue(20, y); statue(60, y); statue(90, y); } } }   /* Parliament Square */
        if (d >= 560 && d < 820) {
            /* the Palace of Westminster, oblique: the long facade with pinnacles, Elizabeth Tower near, Victoria Tower far */
            rowsIn(d, 560, 800, 216, 100, SC.blockB); rowsIn(d, 562, 798, 218, 96, SC.blockBHi); rowsIn(d, 566, 794, 222, 88, stone);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 566 && rd < 794) { if (((rd - 566) % 12) == 0) { pinnacles(222, y, 88, 8, SC.detail3); } if (((rd - 566) % 6) == 3) for (int x = 226; x < 306; x += 5) fill(x, y, 2, 1, SC.glass); } }
            rowsIn(d, 556, 644, 288, 20, stone); rowsIn(d, 558, 642, 290, 16, stoneHi); rowsIn(d, 556, 644, 288, 1, SC.blockBLo); rowsIn(d, 556, 644, 307, 1, SC.blockBLo); rowsIn(d, 636, 644, 288, 20, SC.blockBLo);   /* Elizabeth Tower body */
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 560 && rd < 596 && ((rd - 560) % 6) == 0) { fill(292, y, 2, 1, SC.glass); fill(302, y, 2, 1, SC.glass); } }
            disc(d, 298, 618, 8, 8, SC.accent3); disc(d, 298, 618, 8, 1, SC.detail0); disc(d, 298, 618, 6, 1, SC.snow); rowsIn(d, 617, 620, 298, 5, SC.detail0); rowsIn(d, 612, 618, 298, 1, SC.detail0); disc(d, 298, 618, 1, 1, SC.detail0);   /* the clock */
            rowsIn(d, 644, 660, 289, 18, SC.blockB); rowsIn(d, 660, 700, 294, 8, SC.blockBLo); rowsIn(d, 700, 724, 297, 2, SC.detail0); rowsIn(d, 724, 730, 296, 4, SC.accent3); pinnacles(289, 0, 18, 4, SC.detail3);   /* the spire and gilt tip */
            rowsIn(d, 560, 830, 284, 8, SC.shadow);
            rowsIn(d, 760, 820, 216, 20, stone); rowsIn(d, 762, 818, 218, 16, stoneHi); rowsIn(d, 816, 820, 216, 20, SC.blockBLo); pinnacles(216, 0, 20, 6, SC.detail3);   /* Victoria Tower */
            /* the Abbey: two west towers and the nave with its lead roof, buttresses ticking down the sides */
            rowsIn(d, 600, 760, 20, 60, SC.blockB); rowsIn(d, 602, 758, 24, 52, SC.blockBHi); ridge(24, 0, 52, BAND_H, SC.blockBLo);
            rowsIn(d, 640, 700, 6, 90, SC.blockB); rowsIn(d, 644, 696, 10, 82, SC.blockBHi);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 604 && rd < 756 && ((rd - 604) % 8) == 0) { fill(18, y, 2, 1, stone); fill(76, y, 2, 1, stone); } }
            rowsIn(d, 740, 790, 22, 14, stone); rowsIn(d, 740, 790, 60, 14, stone); rowsIn(d, 742, 788, 24, 10, stoneHi); rowsIn(d, 742, 788, 62, 10, stoneHi); pinnacles(22, 0, 14, 4, SC.detail3); pinnacles(60, 0, 14, 4, SC.detail3);
            disc(d, 48, 770, 4, 4, SC.accent2); disc(d, 48, 770, 4, 1, stone);
        }
        if (d >= 860 && d < 940) { rowsIn(d, 860, 940, 0, 120, SC.ground0); rowsIn(d, 870, 930, 30, 60, SC.water1); rowsIn(d, 880, 920, 40, 40, SC.water2); speck(30, 0, 60, BAND_H, SC.water3, 6); roundTree(16, 20, 6); roundTree(104, 30, 6); }   /* Victoria Tower Gardens */
    } else if (d < 1440) {
        /* the Thames: waves and wakes, Westminster Bridge along the flight with its green railings and lamps, the Eye as a wheel with spokes and pods */
        for (int y = 0; y < BAND_H; y++) fill(0, y, BG_W, 1, ((y + b * 3) % 3) == 0 ? SC.water0 : (((y + b * 3) % 3) == 1 ? SC.water1 : SC.water2));
        waves(0, BG_W, d, SC.water3);
        rowsIn(d, 960, 1000, 0, BG_W, SC.edge); rowsIn(d, 1400, 1440, 0, BG_W, SC.edge); rowsIn(d, 996, 1000, 0, BG_W, SC.edgeHi); rowsIn(d, 1400, 1404, 0, BG_W, SC.edgeHi);
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (((rd >= 960 && rd < 1000) || (rd >= 1400 && rd < 1440)) && (rd % 24) == 0) for (int x = 8; x < BG_W; x += 40) lamp(x, y); }
        paving(126, 0, 10, BAND_H, SC.snowShade, SC.snowLo); paving(184, 0, 10, BAND_H, SC.snowShade, SC.snowLo);
        road(136, 48, 1, 1); fill(124, 0, 2, BAND_H, SC.accent2); fill(194, 0, 2, BAND_H, SC.accent2);
        for (int y = 4; y < BAND_H; y += 12) { put(123, y, SC.detail3); put(196, y, SC.detail3); if ((y & 8) == 0) { lamp(125, y); lamp(195, y); } }
        crowd(127, 4, 8, 40, 2, b * 5 + 1); crowd(185, 4, 8, 40, 2, b * 5 + 2);
        if ((h & 3) == 1) { bus(140, 14); } if ((h & 3) == 3) { bus(172, 6); } if ((h & 7) == 2) { taxi(150, 30); } if ((h & 7) == 4) { car(166, 20, SC.accent1); }
        /* the Eye */
        rowsIn(d, 1100, 1180, 270, 6, SC.edgeHi); rowsIn(d, 1100, 1180, 300, 6, SC.edgeHi);   /* the A frame legs */
        for (int k = 0; k < 16; k++) { const int a = k << 4; const int ex = 258 + ((50 * fx_cos(a)) >> 8), ed = 1180 + ((50 * fx_sin(a)) >> 8); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd < 1128 || rd > 1232) continue; const int t = fx_div(rd - 1180, 50); const int sx = 258 + (((ex - 258) * fx_abs(t)) >> 8); if (fx_abs(t) < 256 && ((rd - ed) * (rd - 1180) >= 0)) put(sx, y, SC.edgeHi); } }
        disc(d, 258, 1180, 52, 4, SC.accent0); disc(d, 258, 1180, 44, 1, SC.edgeHi); disc(d, 258, 1180, 5, 5, SC.detail0); disc(d, 258, 1180, 2, 2, SC.edgeHi);
        for (int k = 0; k < 16; k++) { const int a = k << 4; disc(d, 258 + ((52 * fx_cos(a)) >> 8), 1180 + ((52 * fx_sin(a)) >> 8), 3, 3, SC.glass); disc(d, 258 + ((52 * fx_cos(a)) >> 8), 1180 + ((52 * fx_sin(a)) >> 8), 1, 1, SC.snow); }
        rowsIn(d, 1240, 1400, 226, 80, stone); rowsIn(d, 1242, 1398, 230, 72, stoneHi); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1246 && rd < 1396 && (rd & 7) == 0) for (int x = 234; x < 298; x += 6) fill(x, y, 2, 1, SC.glass); }   /* County Hall */
        if (d >= 1060 && d < 1130) { rowsIn(d, 1080, 1120, 24, 22, SC.accent0); rowsIn(d, 1086, 1114, 28, 14, SC.detail2); rowsIn(d, 1090, 1110, 30, 10, SC.glass); rowsIn(d, 1118, 1124, 30, 8, SC.accent0); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1122 && rd < 1130) wake(24, y, 6, -1); } }
        if (d >= 1300 && d < 1360) { rowsIn(d, 1300, 1340, 60, 26, SC.accent0); rowsIn(d, 1306, 1334, 64, 18, SC.detail2); rowsIn(d, 1310, 1330, 66, 14, SC.glass); rowsIn(d, 1338, 1346, 66, 12, SC.accent0); }
        if ((h & 7) == 6) { fill(200 + (h & 31), 20, 14, 5, SC.detail1); fill(202 + (h & 31), 21, 10, 3, SC.detail0); }   /* a barge */
    } else if (d < 1920) {
        /* Trafalgar Square: paving, the column oblique with Nelson on top, four lions, fountains with spray, the Gallery's portico and dome, St Martin's spire, Admiralty Arch */
        static const int LIONS[4][2] = { { 136, 1552 }, { 176, 1552 }, { 136, 1584 }, { 176, 1584 } };
        paving(0, 0, BG_W, BAND_H, SC.snowShade, SC.snowLo);
        road(0, 24, 0, 0); road(296, 24, 0, 0);
        rowsIn(d, 1440, 1480, 0, BG_W, SC.lane); rowsIn(d, 1880, 1920, 0, BG_W, SC.lane);
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (((rd >= 1440 && rd < 1480) || (rd >= 1880 && rd < 1920)) && (rd & 15) == 8) zebra(60, y, 200, 1); }
        rowsIn(d, 1500, 1840, 72, 176, SC.snowLo); rowsIn(d, 1500, 1840, 72, 2, SC.edgeHi); rowsIn(d, 1500, 1840, 246, 2, SC.edgeHi);
        disc(d, 120, 1660, 15, 15, SC.water1); disc(d, 120, 1660, 15, 2, SC.snow); disc(d, 120, 1660, 6, 6, SC.water2); disc(d, 120, 1660, 2, 2, SC.snow);
        disc(d, 200, 1660, 15, 15, SC.water1); disc(d, 200, 1660, 15, 2, SC.snow); disc(d, 200, 1660, 6, 6, SC.water2); disc(d, 200, 1660, 2, 2, SC.snow);
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1645 && rd < 1675) { for (int k = 0; k < 4; k++) { const int32_t sk = hashBand(rd, k + 3); put(120 + (asr(sk, 3) % 11) - 5, y, SC.water3); put(200 + (asr(sk, 8) % 11) - 5, y, SC.water3); } } }
        /* Nelson's Column, oblique: the plinth, the fluted shaft rising up the screen, the capital and the admiral */
        rowsIn(d, 1560, 1576, 150, 20, SC.blockB); rowsIn(d, 1562, 1574, 152, 16, SC.blockBHi);
        rowsIn(d, 1576, 1720, 156, 8, SC.blockB); rowsIn(d, 1576, 1720, 157, 2, SC.blockBHi); rowsIn(d, 1576, 1720, 162, 1, SC.blockBLo);
        rowsIn(d, 1720, 1728, 154, 12, SC.blockBHi); rowsIn(d, 1728, 1740, 158, 4, SC.detail0); rowsIn(d, 1740, 1744, 159, 2, SC.detail0);
        rowsIn(d, 1556, 1580, 172, 10, SC.shadow);
        for (int n = 0; n < 4; n++) { const int *p = LIONS[n]; rowsIn(d, p[1], p[1] + 8, p[0], 9, SC.detail0); rowsIn(d, p[1] + 2, p[1] + 6, p[0] + 1, 7, SC.detail1); rowsIn(d, p[1] + 3, p[1] + 5, p[0] + 3, 3, SC.detail0); }
        crowd(80, 4, 160, 40, 6, b * 7 + 3);
        for (int k = 0; k < 5; k++) { const int32_t pk = hashBand(b, 90 + k); put(80 + (asr(pk, 3) % 160), asr(pk, 12) % 44, SC.blockB); }   /* pigeons */
        if (d >= 1760 && d < 1880) {
            facade(56, 0, 208, 0, 0, stone, stoneHi, stone, stoneLo, h);
            rowsIn(d, 1790, 1880, 56, 208, stone); rowsIn(d, 1792, 1878, 60, 200, stoneHi); rowsIn(d, 1760, 1790, 56, 208, stone); rowsIn(d, 1760, 1790, 56, 208, stoneLo);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1762 && rd < 1788) { for (int x = 62; x < 258; x += 6) fill(x, y, 2, 1, (x > 130 && x < 190) ? SC.snow : SC.glass); } if (rd >= 1794 && rd < 1876 && (rd & 7) == 2) for (int x = 64; x < 256; x += 7) fill(x, y, 2, 2, SC.glass); }
            disc(d, 160, 1836, 18, 18, SC.blockB); disc(d, 160, 1836, 12, 12, SC.blockBHi); disc(d, 160, 1836, 3, 3, SC.detail3);
        }
        if (d >= 1700 && d < 1800) { rowsIn(d, 1700, 1760, 268, 28, stone); rowsIn(d, 1702, 1758, 270, 24, stoneHi); rowsIn(d, 1760, 1800, 278, 8, SC.blockB); rowsIn(d, 1796, 1800, 281, 2, SC.accent3); }   /* St Martin in the Fields */
        if (d >= 1450 && d < 1500) { rowsIn(d, 1450, 1500, 100, 120, stone); rowsIn(d, 1460, 1490, 130, 20, SC.detail0); rowsIn(d, 1460, 1490, 170, 20, SC.detail0); rowsIn(d, 1452, 1498, 102, 116, stoneHi); rowsIn(d, 1470, 1480, 150, 20, SC.detail0); }   /* Admiralty Arch */
        for (int x = 30; x < 290; x += 52) { if (x > 60 && x < 260) continue; roundTree(x, 24, 5); }
    } else if (d < 3360) {
        /* Regent Street: the Quadrant's curve, portland stone shops with lit windows and awnings, the lights strung across, buses, cabs, crowds, Oxford Circus */
        const int cx = 160 + ((34 * fx_sin(((d - 1920) * 45) >> 8)) >> 8);
        paving(0, 0, BG_W, BAND_H, SC.snowShade, SC.snowLo);
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y, c = 160 + ((34 * fx_sin(((rd - 1920) * 45) >> 8)) >> 8); fill(c - 46, y, 92, 1, SC.lane); put(c - 47, y, SC.kerb); put(c + 46, y, SC.kerb); if ((rd % 12) < 6) fill(c - 1, y, 2, 1, SC.laneLine); if ((rd % 8) < 4) { put(c - 23, y, SC.laneLo); put(c + 23, y, SC.laneLo); } }
        if ((h & 3) == 0) { bus(cx - 40, 6 + (h & 15)); } if ((h & 3) == 1) { bus(cx + 30, 18 + (asr(h, 4) & 7)); } if ((h & 7) == 6) { taxi(cx - 12, 12); } if ((h & 7) == 3) { car(cx + 12, 30, SC.accent2); } if ((h & 7) == 7) { car(cx - 30, 34, SC.snow); }
        for (int side = 0; side < 2; side++) {
            const int32_t hs = hashBand(b, 50 + side);
            for (int seg = 0; seg < 4; seg++) {
                const int32_t k = hashBand(b, seg * 5 + side * 3);
                const int y0 = 2 + seg * 12, w0 = 26 + (k & 15);
                const int x = side ? cx + 50 : cx - 50 - w0;
                const int brick = (k & 4) != 0;
                block(x, y0, w0, 11, brick ? SC.blockA : stone, brick ? SC.blockAHi : stoneHi, brick ? SC.blockALo : stoneLo);
                fill(side ? x : x + w0 - 3, y0 + 2, 3, 7, SC.glassLit); fill(side ? x + 3 : x + w0 - 5, y0 + 3, 2, 5, (k & 2) ? SC.accent1 : SC.accent2);
                for (int xx = x + 6; xx < x + w0 - 6; xx += 5) fill(xx, y0 + 4, 2, 2, (k & 8) ? SC.glassLit : SC.glass);
                if ((k & 15) == 9) flag(side ? x + w0 - 2 : x + 1, y0 + 6);
            }
            crowd(side ? cx + 46 : cx - 50, 2, 6, 44, 4, b * 11 + side);
            if ((hs & 7) == 2) { fill(side ? cx + 48 : cx - 51, 20, 3, 6, SC.special0); put(side ? cx + 49 : cx - 50, 21, SC.glass); }
            for (int y = 8; y < BAND_H; y += 16) lamp(side ? cx + 47 : cx - 48, y + (b & 3));
        }
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if ((rd % 24) == 0) { const int c = 160 + ((34 * fx_sin(((rd - 1920) * 45) >> 8)) >> 8); stringLights(c - 46, c + 46, y, rd); } }
        if (d >= 2600 && d < 2680) {
            const int RO[4][2] = { { cx - 62, 2596 }, { cx + 56, 2596 }, { cx - 62, 2684 }, { cx + 56, 2684 } };
            rowsIn(d, 2600, 2680, 0, BG_W, SC.lane); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 2604 && rd < 2676 && (rd & 7) < 4) { zebra(cx - 46, y, 92, 1); } }
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if ((rd >= 2604 && rd < 2612) || (rd >= 2668 && rd < 2676)) { for (int x = 0; x < BG_W; x += 8) fill(x + (rd & 4), y, 4, 1, SC.laneLine); } }
            for (int n = 0; n < 4; n++) { const int *p = RO[n]; disc(d, p[0], p[1], 5, 5, SC.accent1); disc(d, p[0], p[1], 3, 3, SC.snow); rowsIn(d, p[1] - 1, p[1] + 2, p[0] - 5, 11, SC.accent2); }   /* the roundels */
        }
    } else if (d < 4320) {
        /* Hyde Park: grass, paths with walkers and joggers, Rotten Row, deck chairs, tree clumps, the Serpentine with pedalos and swans, the bandstand, the Italian Gardens */
        fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 140); speck(0, 0, BG_W, BAND_H, SC.ground3, 50);
        fill(300, 0, 16, BAND_H, SC.edge); speck(300, 0, 16, BAND_H, SC.edgeHi, 20);   /* Rotten Row */
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; const int px = 64 + ((40 * fx_sin((rd >> 2) & 255)) >> 8); fill(px, y, 5, 1, SC.snowShade); const int qx = 236 + ((30 * fx_cos((rd >> 1) & 255)) >> 8); fill(qx, y, 4, 1, SC.snowShade); if ((rd % 40) == 0) { person(px + 1, y, SC.accent2); person(qx + 1, y, SC.accent1); } }
        for (int k = 0; k < 6; k++) { const int32_t tk = hashBand(b, 60 + k); roundTree(16 + (asr(tk, 3) % 280), 6 + (asr(tk, 11) % 36), 4 + (tk & 3)); }
        if ((h & 3) == 0) for (int k = 0; k < 4; k++) deckchair(20 + (h & 63) + k * 5, 30 + (k & 1), (k & 1) ? SC.accent1 : SC.accent2);
        if ((h & 7) == 5) { fill(140 + (h & 63), 12, 4, 4, SC.detail1); person(141 + (h & 63), 11, SC.accent3); }
        if (d >= 3600 && d < 3960) {
            for (int y = 0; y < BAND_H; y++) {
                const int rd = d - y; if (rd < 3600 || rd >= 3960) continue;
                const int cx = 160 + ((30 * fx_sin(((rd - 3600) * 3) & 255)) >> 8), hw = 40 + ((24 * fx_sin(((rd - 3600) >> 1) & 255)) >> 8);
                fill(cx - hw - 3, y, hw * 2 + 6, 1, SC.edge); fill(cx - hw, y, hw * 2, 1, ((y + b) & 1) ? SC.water1 : SC.water2);
                if ((rd % 30) == 0) { person(cx - hw - 6, y, SC.snow); person(cx + hw + 4, y, SC.accent3); }
            }
            waves(100, 120, d, SC.water3);
            if ((h & 3) == 0) { const int bx = 140 + (h & 31); fill(bx, 20, 7, 4, SC.accent2); fill(bx + 1, 21, 5, 2, SC.accent0); person(bx + 2, 20, SC.accent3); wake(bx, 22, 6, 1); }
            if ((h & 3) == 2) swan(150 + (h & 31), 30);
        }
        if (d >= 4020 && d < 4060) { disc(d, 60, 4040, 14, 14, SC.blockBLo); disc(d, 60, 4040, 12, 12, SC.accent2); disc(d, 60, 4040, 6, 6, SC.snowShade); disc(d, 60, 4040, 2, 2, SC.detail0); }   /* the bandstand */
        if (d >= 4200 && d < 4300) { rowsIn(d, 4200, 4300, 100, 120, SC.snowShade); for (int k = 0; k < 4; k++) disc(d, 124 + (k & 1) * 72, 4225 + (k >> 1) * 50, 12, 12, SC.water2); for (int k = 0; k < 4; k++) disc(d, 124 + (k & 1) * 72, 4225 + (k >> 1) * 50, 12, 2, SC.snow); }   /* the Italian Gardens */
        speck(0, 0, BG_W, BAND_H, SC.special2, 8);
    } else {
        /* the Mall in red tarmac between plane trees, lamps and flags, St James's Park lake, the Victoria Memorial, then the Palace oblique with its gates and guards */
        fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 80);
        fill(128, 0, 64, BAND_H, SC.special0); fill(127, 0, 1, BAND_H, SC.kerb); fill(192, 0, 1, BAND_H, SC.kerb); paving(112, 0, 15, BAND_H, SC.snowShade, SC.snowLo); paving(193, 0, 15, BAND_H, SC.snowShade, SC.snowLo);
        for (int y = 4; y < BAND_H; y += 16) { roundTree(104, y + ((b * 5) & 7), 5); roundTree(216, y + ((b * 3) & 7), 5); flag(118, y + 6); flag(200, y + 14); lamp(114, y + 10); lamp(204, y + 2); }
        crowd(113, 4, 12, 40, 2, b * 13); crowd(194, 4, 12, 40, 2, b * 13 + 5);
        if (d >= 4400 && d < 4560) { rowsIn(d, 4400, 4560, 0, 100, SC.water1); rowsIn(d, 4410, 4550, 4, 90, SC.water2); waves(0, 100, d, SC.water3); if ((h & 3) == 0) swan(30 + (h & 31), 20); roundTree(90, 12, 5); }   /* St James's Park lake */
        if (d >= 4520 && d < 4620) { disc(d, 160, 4570, 36, 36, SC.snowShade); disc(d, 160, 4570, 30, 2, SC.snow); disc(d, 160, 4570, 24, 24, SC.water1); disc(d, 160, 4570, 16, 16, SC.snow); disc(d, 160, 4570, 8, 8, SC.snowLo); disc(d, 160, 4570, 4, 4, SC.accent3); rowsIn(d, 4570, 4590, 159, 3, SC.accent3); crowd(120, 4, 80, 40, 4, b * 17); }
        if (d >= 4640 && d < 4920) {
            rowsIn(d, 4640, 4700, 40, 240, SC.snowShade); speck(40, 0, 240, BAND_H, SC.snowLo, 40);
            rowsIn(d, 4636, 4642, 40, 240, SC.detail0); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 4636 && rd < 4642) for (int x = 44; x < 280; x += 12) fill(x, y, 2, 1, SC.accent3); if (rd >= 4646 && rd < 4652 && (rd & 1)) for (int x = 60; x < 260; x += 24) { fill(x, y, 2, 2, SC.accent1); put(x, y - 1, SC.detail0); put(x + 1, y - 1, SC.detail0); } }   /* gates and the guard */
            rowsIn(d, 4700, 4860, 40, 240, stone); rowsIn(d, 4704, 4856, 44, 232, stoneHi); rowsIn(d, 4700, 4712, 40, 240, SC.blockB);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 4716 && rd < 4856 && ((rd - 4716) % 10) < 3) for (int x = 48; x < 272; x += 8) fill(x, y, 3, 1, SC.glass); if (rd >= 4712 && rd < 4716) for (int x = 48; x < 272; x += 8) fill(x, y, 1, 1, stoneLo); }
            rowsIn(d, 4760, 4774, 150, 20, SC.accent1); rowsIn(d, 4756, 4760, 148, 24, SC.snow);   /* the balcony */
            rowsIn(d, 4860, 4880, 158, 2, SC.detail2); rowsIn(d, 4876, 4884, 160, 5, SC.accent1); rowsIn(d, 4878, 4882, 161, 3, SC.accent3);   /* the standard */
            rowsIn(d, 4860, 4920, 40, 240, SC.ground3); roundTree(60, 20, 6); roundTree(260, 24, 6);
        }
    }
}

/* Q2: the Thames from Kew to Kingston. The river meanders up the middle with towpaths and
   willows, wakes behind the boats, walkers and cyclists on the path; Kew's Palm House and
   Pagoda, Richmond Bridge and the hill, Petersham meadows and Ham House, Teddington Lock,
   then Kingston and its bridge where the helicopter waits. */
typedef struct { int cx, hw; } river_t;
static river_t riverAt(int rd) { river_t r = { 160 + ((44 * fx_sin(((rd * 27) >> 8) & 255)) >> 8), 60 + ((14 * fx_cos(((rd * 19) >> 8) & 255)) >> 8) }; return r; }
static void stoneBridge(int d, int d0, int d1)
{
    for (int y = 0; y < BAND_H; y++) {
        const int rd = d - y; if (rd < d0 || rd >= d1) continue;
        const river_t r = riverAt(rd); const int x0 = r.cx - r.hw - 10, w = r.hw * 2 + 20;
        fill(x0 + 2, y + 2, w, 1, SC.shadow);
        fill(x0, y, w, 1, (rd == d0 || rd == d1 - 1) ? SC.special1 : SC.special0);
        if (rd == d0 + 1 || rd == d1 - 2) for (int x = x0 + 2; x < x0 + w - 2; x += 3) put(x, y, SC.snowShade);
        if (rd == d0 + 3 || rd == d1 - 4) for (int x = x0 + 6; x < x0 + w - 6; x += 12) lamp(x, y);
        if ((rd - d0) == ((d1 - d0) >> 1)) for (int x = x0 + 4; x < x0 + w - 4; x += 10) fill(x, y, 3, 1, SC.laneLine);
        if (rd < d0 + 8) for (int k = 0; k < 5; k++) { const int ax = r.cx - (fx_div(r.hw * (2 * k - 4), 5) >> 8); const int t = d0 + 8 - rd; const int hw = 7 - t; if (hw > 0) fill(ax - hw, y, hw * 2, 1, t < 2 ? SC.water0 : SC.shadow); }
    }
}
static void cow(int x, int y) { fill(x, y, 4, 2, SC.snow); put(x + 1, y, SC.detail0); put(x + 3, y + 1, SC.detail0); put(x + 4, y, SC.detail3); }
static void deer(int x, int y) { fill(x, y, 3, 2, SC.detail1); put(x + 3, y - 1, SC.detail1); put(x + 3, y - 2, SC.detail0); put(x + 4, y - 2, SC.detail0); }
static void paintRiverside(int b)
{
    const int d = bandDist(b);
    const int32_t h = hashBand(b, 2);
    fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 120); speck(0, 0, BG_W, BAND_H, SC.ground3, 30);
    for (int y = 0; y < BAND_H; y++) {
        const int rd = d - y; const river_t r = riverAt(rd);
        fill(r.cx - r.hw - 7, y, 7, 1, SC.edge); fill(r.cx + r.hw, y, 7, 1, SC.edge); put(r.cx - r.hw - 7, y, SC.edgeHi); put(r.cx + r.hw + 6, y, SC.edgeHi);
        fill(r.cx - r.hw, y, r.hw * 2, 1, ((y + b * 3) % 3) == 0 ? SC.water0 : (((y + b * 3) % 3) == 1 ? SC.water1 : SC.water2));
        put(r.cx - r.hw, y, SC.water0); put(r.cx + r.hw - 1, y, SC.water0);
        if ((rd & 31) == 0) { put(r.cx - r.hw - 9, y, SC.detail1); put(r.cx + r.hw + 8, y, SC.detail1); }
        if ((rd % 90) == 0) { person(r.cx - r.hw - 5, y, SC.accent2); } if ((rd % 130) == 0) { person(r.cx + r.hw + 2, y, SC.accent3); put(r.cx + r.hw + 4, y + 1, SC.detail0); }
    }
    const river_t rm = riverAt(d - 24);
    waves(rm.cx - rm.hw + 4, rm.hw * 2 - 8, d, SC.water3);
    for (int k = 0; k < 3; k++) { const int32_t tk = hashBand(b, 70 + k); const int side = tk & 1; const river_t r = riverAt(d - asr(tk, 4) % 48); const int tx = side ? r.cx + r.hw + 16 + (asr(tk, 8) & 15) : r.cx - r.hw - 16 - (asr(tk, 8) & 15); roundTree(tx, asr(tk, 4) % 48, 4 + (asr(tk, 12) & 3)); for (int w = -3; w <= 3; w += 2) put(tx + w, (asr(tk, 4) % 48) + 5, SC.treeHi); }
    if ((h & 7) == 0) { const river_t r = riverAt(d - 20); rowingEight(r.cx - 15, 18); wake(r.cx - 15, 19, 8, -1); }
    if ((h & 7) == 3) { const river_t r = riverAt(d - 30); shade(r.cx + 8, 26, 26, 7); fill(r.cx + 8, 26, 26, 7, SC.detail0); fill(r.cx + 10, 27, 22, 5, SC.accent2); fill(r.cx + 12, 28, 4, 3, SC.accent3); fill(r.cx + 24, 28, 4, 3, SC.glass); wake(r.cx + 8, 29, 8, -1); }
    if ((h & 7) == 5) { const river_t r = riverAt(d - 12); motorBoat(r.cx - 30 + (h & 15), 10, 12, SC.accent2); }
    if ((h & 15) == 9) { const river_t r = riverAt(d - 10); swan(r.cx - 20, 10); swan(r.cx - 12, 14); }
    if ((h & 15) == 12) { const river_t r = riverAt(d - 40); for (int k = 0; k < 4; k++) put(r.cx + 10 + k * 3, 40 + (k & 1), SC.detail1); }   /* ducks */
    if (d < 1000) {
        /* Kew Gardens: the Broad Walk, formal beds, the Palm House oblique with its ribs, the Pagoda's tiers, the lake */
        for (int y = 0; y < BAND_H; y++) { const river_t r = riverAt(d - y); const int gx = r.cx - r.hw - 26; fill(0, y, gx > 0 ? gx : 0, 1, SC.ground2); }
        fill(76, 0, 8, BAND_H, SC.snowShade); for (int y = 0; y < BAND_H; y += 10) { flowerBed(8, y, 30, 7, (y & 16) ? SC.special2 : SC.accent3); flowerBed(44, y + 4, 28, 6, (y & 16) ? SC.accent3 : SC.accent1); }
        if ((h & 3) == 1) crowd(76, 4, 8, 40, 2, b * 19);
        if (d >= 300 && d < 540) {
            rowsIn(d, 300, 520, 12, 60, SC.glass); rowsIn(d, 304, 516, 16, 52, SC.glassLit);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 300 && rd < 520) { if ((rd % 8) == 0) { fill(12, y, 60, 1, SC.snow); } for (int x = 16; x < 72; x += 8) put(x, y, SC.snow); } }
            disc(d, 42, 310, 30, 30, SC.glass); disc(d, 42, 510, 30, 30, SC.glass); disc(d, 42, 310, 30, 2, SC.snow); disc(d, 42, 510, 30, 2, SC.snow); disc(d, 42, 410, 14, 14, SC.glassLit); disc(d, 42, 410, 14, 2, SC.snow);
            rowsIn(d, 280, 300, 12, 60, SC.water1); rowsIn(d, 284, 296, 16, 52, SC.water2);   /* the pond in front */
        }
        if (d >= 680 && d < 800) {
            for (int k = 0; k < 10; k++) { const int w = 26 - k * 2; rowsIn(d, 690 + k * 10, 700 + k * 10, 60 - (w >> 1), w, k & 1 ? SC.blockA : SC.blockAHi); rowsIn(d, 690 + k * 10, 693 + k * 10, 60 - (w >> 1) - 2, w + 4, SC.blockALo); rowsIn(d, 694 + k * 10, 698 + k * 10, 60 - (w >> 1) + 2, w - 4, SC.blockC); }
            rowsIn(d, 790, 800, 59, 3, SC.accent3); rowsIn(d, 686, 790, 74, 6, SC.shadow);
        }
        if (d >= 880 && d < 960) { rowsIn(d, 880, 960, 20, 50, SC.ground2); rowsIn(d, 890, 950, 26, 40, SC.glass); rowsIn(d, 894, 946, 30, 32, SC.glassLit); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 890 && rd < 950 && (rd % 6) == 0) fill(26, y, 40, 1, SC.snow); } }   /* the Temperate House */
    } else if (d < 2000) {
        /* Richmond: terraces with chimneys, the White Cross and its tables, the bridge, the hill with the Terrace Gardens and a view of the meadows */
        for (int y = 0; y < BAND_H; y++) { const river_t r = riverAt(d - y); const int tx = r.cx + r.hw + 12; fill(tx, y, 50, 1, SC.ground2); fill(tx + 50, y, 40, 1, SC.ground0); fill(tx + 90, y, BG_W, 1, SC.ground3); if (((d - y) & 7) == 0) put(tx + 50 + ((d - y) & 31), y, SC.ground1); }
        /* JS hands windows h + x, a double past 2^32 at worst, which its ^ wraps */
        if (d >= 1000 && d < 1300) { const river_t r = riverAt(d - 24); for (int x = 0; x < 3; x++) { const int bx = r.cx + r.hw + 22 + x * 34; block(bx, 4, 30, 40, SC.blockC, SC.blockCHi, SC.blockCLo); tiles(bx, 4, 30, 40, SC.blockCLo, 6); windows(bx, 4, 30, 40, (int32_t)((uint32_t)h + (uint32_t)x), SC.glassLit); fill(bx + 6, 8, 3, 3, SC.blockB); fill(bx + 20, 8, 3, 3, SC.blockB); fill(bx + 6, 36, 3, 3, SC.blockB); } }
        if (d >= 1400 && d < 1470) stoneBridge(d, 1400, 1470);
        if (d >= 1500 && d < 1900) {
            const river_t r = riverAt(d - 24);
            block(r.cx - r.hw - 70, 10, 44, 26, SC.blockC, SC.blockCHi, SC.blockCLo); tiles(r.cx - r.hw - 70, 10, 44, 26, SC.blockB, 5); windows(r.cx - r.hw - 70, 10, 44, 26, h, SC.glassLit); fill(r.cx - r.hw - 60, 34, 6, 2, SC.accent1);
            for (int k = 0; k < 5; k++) { const int px = r.cx - r.hw - 14 - k * 9, py = 8 + (asr(h, k * 3) & 15); parasol(px, py, (k & 1) ? SC.accent1 : SC.accent3); person(px + 3, py + 4, SC.snow); }
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; const river_t r2 = riverAt(rd); if ((rd % 20) == 0) { fill(r2.cx - r2.hw - 22, y, 12, 1, SC.detail1); } }
        }
        if (d >= 1600 && d < 2000) {
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; const river_t r = riverAt(rd); const int px = r.cx + r.hw + 40 + ((20 * fx_sin(((rd) * 5) & 255)) >> 8); fill(px, y, 3, 1, SC.snowShade); if ((rd % 48) == 0) { person(px + 1, y, SC.accent2); } if ((rd & 15) == 0) { flowerBed(r.cx + r.hw + 70 + ((rd >> 4) & 31), y, 10, 4, (rd & 16) ? SC.special2 : SC.accent3); } }
            for (int k = 0; k < 2; k++) { const int32_t tk = hashBand(b, 130 + k); roundTree(240 + (asr(tk, 4) % 70), asr(tk, 10) % 44, 4 + (tk & 3)); }
            if ((h & 7) == 4) deer(250 + (h & 31), 20);
        }
    } else if (d < 3000) {
        /* Petersham meadows and Ham House: cows, fences, the church spire, the mansion oblique with its avenue and parterre */
        for (int k = 0; k < 5; k++) { const int32_t tk = hashBand(b, 80 + k); const river_t r = riverAt(d - (asr(tk, 4) % 48)); const int side = tk & 1; const int cx = side ? r.cx + r.hw + 30 + (asr(tk, 8) % 60) : r.cx - r.hw - 30 - (asr(tk, 8) % 60); const int cy = asr(tk, 4) % 44; if (tk & 2) cow(cx, cy); else if ((tk & 12) == 12) deer(cx, cy); }
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if ((rd % 96) == 0) { const river_t r = riverAt(rd); fill(0, y, r.cx - r.hw - 10, 1, SC.detail1); fill(r.cx + r.hw + 10, y, BG_W, 1, SC.detail1); for (int x = 0; x < BG_W; x += 10) put(x, y - 1, SC.detail1); } }
        if (d >= 2100 && d < 2200) { rowsIn(d, 2100, 2160, 240, 30, SC.blockB); rowsIn(d, 2104, 2156, 244, 22, SC.blockBHi); rowsIn(d, 2160, 2200, 252, 6, SC.blockBLo); rowsIn(d, 2196, 2200, 254, 2, SC.accent3); rowsIn(d, 2150, 2154, 240, 30, SC.snowShade); }   /* St Peter's */
        if (d >= 2440 && d < 2760) {
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 2440 && rd < 2760 && ((rd - 2440) % 24) == 0) { roundTree(8, y, 4); roundTree(100, y, 4); } }
            rowsIn(d, 2480, 2540, 14, 82, SC.snowShade); rowsIn(d, 2500, 2520, 52, 6, SC.snowLo);
            rowsIn(d, 2540, 2660, 16, 80, SC.blockA); rowsIn(d, 2542, 2658, 20, 72, SC.blockAHi); rowsIn(d, 2540, 2560, 16, 80, SC.blockB); rowsIn(d, 2600, 2660, 40, 32, SC.blockA);
            rowsIn(d, 2560, 2660, 16, 6, SC.blockALo); rowsIn(d, 2560, 2660, 90, 6, SC.blockALo); rowsIn(d, 2650, 2660, 16, 80, SC.blockALo);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 2566 && rd < 2656 && ((rd - 2566) % 14) < 5) { for (int x = 26; x < 88; x += 12) { fill(x, y, 4, 1, SC.snow); if (((rd - 2566) % 14) > 0 && ((rd - 2566) % 14) < 4) fill(x + 1, y, 2, 1, SC.glass); } } if (rd >= 2560 && rd < 2660 && ((rd - 2560) % 14) == 13) fill(20, y, 72, 1, SC.blockCLo); }
            rowsIn(d, 2544, 2560, 52, 8, SC.detail1); rowsIn(d, 2546, 2556, 54, 4, SC.detail0); statue(54, 0);
            rowsIn(d, 2660, 2760, 10, 90, SC.ground2); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 2662 && rd < 2758 && ((rd - 2662) % 12) == 0) fill(14, y, 82, 1, SC.treeLo); } for (int x = 14; x < 96; x += 12) rowsIn(d, 2662, 2758, x, 1, SC.treeLo);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 2666 && rd < 2754 && ((rd - 2666) % 12) == 4) for (int x = 18; x < 92; x += 12) flowerBed(x, y, 6, 4, (x & 8) ? SC.special2 : SC.accent3); }
        }
    } else if (d < 3800) {
        /* Teddington: the weir's white water, the lock chambers and gates, the keeper's cottage, anglers, the footbridge on its cables */
        if (d >= 3300 && d < 3420) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd < 3300 || rd >= 3420) continue; const river_t r = riverAt(rd); const int ww = r.hw * 2 - 30; fill(r.cx - r.hw, y, ww, 1, ((rd + y) & 1) ? SC.water3 : SC.water2); if ((rd & 3) == 0) { speck(r.cx - r.hw, y, ww, 1, SC.snow, 6); } if (rd == 3410 || rd == 3411) { fill(r.cx - r.hw, y, ww, 1, SC.edgeHi); } if (rd == 3412) fill(r.cx - r.hw, y, ww, 1, SC.detail0); } }
        if (d >= 3200 && d < 3500) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd < 3200 || rd >= 3500) continue; const river_t r = riverAt(rd); const int lx = r.cx + r.hw - 28; fill(lx, y, 2, 1, SC.edgeHi); fill(lx + 2, y, 10, 1, SC.water0); fill(lx + 12, y, 2, 1, SC.edgeHi); fill(lx + 14, y, 10, 1, SC.water0); fill(lx + 24, y, 3, 1, SC.edgeHi); if (rd == 3260 || rd == 3440 || rd == 3350) { fill(lx, y, 27, 2, SC.detail0); fill(lx + 4, y, 2, 2, SC.snow); fill(lx + 18, y, 2, 2, SC.snow); } if ((rd % 40) == 20) person(lx + 26, y, SC.accent2); } }
        if (d >= 3440 && d < 3480) { const river_t r = riverAt(3460); block(r.cx + r.hw + 8, 8, 20, 16, SC.blockA, SC.blockAHi, SC.blockALo); tiles(r.cx + r.hw + 8, 8, 20, 16, SC.blockALo, 4); fill(r.cx + r.hw + 12, 12, 3, 3, SC.glassLit); }   /* the keeper's cottage */
        if (d >= 3590 && d < 3620) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd < 3596 || rd >= 3606) continue; const river_t r = riverAt(rd); if (rd == 3596 || rd == 3605) fill(r.cx - r.hw - 10, y, r.hw * 2 + 20, 1, SC.detail0); else if (rd == 3600 || rd == 3601) { fill(r.cx - r.hw - 10, y, r.hw * 2 + 20, 1, SC.edgeHi); if (rd == 3600) for (int x = r.cx - r.hw; x < r.cx + r.hw; x += 12) lamp(x, y); } else { const int t = rd - 3596; for (int x = r.cx - r.hw - 10; x < r.cx + r.hw + 10; x += 2) { const int arc = fx_abs(((x - r.cx) * 4) >> 5); if (arc == t || arc == 9 - t) put(x, y, SC.detail2); } } } }
        for (int k = 0; k < 2; k++) { const int32_t tk = hashBand(b, 90 + k); const river_t r = riverAt(d - 24); roundTree(r.cx - r.hw - 30 - (tk & 31), asr(tk, 6) % 44, 5); }
        if ((h & 3) == 1) { const river_t r = riverAt(d - 36); person(r.cx - r.hw - 4, 36, SC.tree); fill(r.cx - r.hw - 3, 33, 1, 3, SC.detail0); }   /* an angler */
    } else {
        /* Kingston: brick and cream blocks with balconies, the market place with its striped stalls, moored boats, the bridge */
        for (int side = 0; side < 2; side++) {
            const river_t r = riverAt(d - 24); const int32_t hs = hashBand(b, 100 + side);
            int x = side ? r.cx + r.hw + 14 : 4; const int end = side ? BG_W - 4 : r.cx - r.hw - 14;
            while (x < end - 12) { const int32_t k = hashBand(b, x + side * 500); const int bw = 20 + (k & 15); if (x + bw > end) break; if ((k & 3) == 0) { fill(x, 4, bw, 40, SC.ground2); roundTree(x + (bw >> 1), 24, 5); hedge(x, 42, bw, 2); } else { const int fam = asr(k, 2) & 3; const int base = fam == 0 ? SC.blockA : (fam == 1 ? SC.blockC : SC.blockB), hi = fam == 0 ? SC.blockAHi : (fam == 1 ? SC.blockCHi : SC.blockBHi), lo = fam == 0 ? SC.blockALo : (fam == 1 ? SC.blockCLo : SC.blockBLo); block(x, 4, bw, 40, base, hi, lo); tiles(x, 4, bw, 40, lo, 5); windows(x, 4, bw, 40, k, SC.glassLit); if (fam == 2) for (int yy = 8; yy < 40; yy += 8) fill(side ? x : x + bw - 3, yy, 3, 2, SC.snowShade); } x += bw + 4; }
            if ((hs & 3) == 1) { const int bx = side ? r.cx + r.hw - 12 : r.cx - r.hw + 2; motorBoat(bx, 10 + (hs & 15), 10, SC.accent2); }
        }
        if (d >= 4560 && d < 4700) { rowsIn(d, 4560, 4700, 210, 100, SC.snowShade); for (int k = 0; k < 6; k++) { const int sx = 220 + (k % 3) * 30, sd = 4580 + (k >= 3 ? 60 : 0); rowsIn(d, sd, sd + 30, sx, 20, (k & 1) ? SC.accent1 : SC.accent3); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= sd && rd < sd + 30 && ((rd - sd) & 3) == 0) fill(sx, y, 20, 1, SC.snow); } } crowd(212, 4, 96, 40, 6, b * 23); }
        if (d >= 5200 && d < 5280) stoneBridge(d, 5200, 5280);
    }
}

/* Q3: Poole Bay. Poole Quay and the harbour, the Sandbanks spit, the beach east past the chines,
   Bournemouth's seafront and gardens, and the pier out into the bay where the Phoenix waits.
   The sea is on the right; the shore wanders. */
static int shoreAt(int rd) { return 196 + ((18 * fx_sin(((rd * 9) >> 8) & 255)) >> 8); }
static void seaRow(int y, int rd, int x0) { fill(x0, y, BG_W - x0, 1, ((y + rd) % 5) < 2 ? SC.water2 : SC.water1); fill(x0, y, 2, 1, SC.water3); put(x0 + 2 + ((rd * 7) & 3), y, SC.water3); }
static void hut(int x, int y, int c) { shade(x, y, 7, 6); fill(x, y, 7, 6, c); fill(x, y, 7, 1, SC.snow); fill(x + 3, y + 4, 1, 2, SC.detail0); put(x + 1, y + 2, SC.snow); }
static void villa(int x, int y, int w, int h, int32_t k)
{
    const int white = k & 1;
    block(x, y, w, h, white ? SC.blockC : SC.blockA, white ? SC.blockCHi : SC.blockAHi, white ? SC.blockCLo : SC.blockALo);
    if (!white) tiles(x, y, w, h, SC.blockALo, 4);
    windows(x, y, w, h, k, SC.glassLit);
    if (k & 2) { fill(x + w - 14, y + h - 9, 10, 6, SC.snowShade); fill(x + w - 13, y + h - 8, 8, 4, SC.water2); put(x + w - 12, y + h - 7, SC.water3); }
    if (k & 4) roundTree(x + 5, y + h + 5, 3);
    if (k & 8) car(x + 2, y + 2, SC.snow);
}
static void beachLife(int x0, int w, int y0, int hh, int seed)
{
    for (int i = 0; i < 6; i++) {
        const int32_t k = hashBand(seed, i * 11 + x0);
        const int x = x0 + umod(k, w), y = y0 + (asr(k, 8) % hh);
        const int kind = asr(k, 16) % 4;
        const int towels[3] = { SC.accent1, SC.accent2, SC.accent3 };
        if (kind == 0) towel(x, y, towels[i % 3]); else if (kind == 1) parasol(x, y, (i & 1) ? SC.accent1 : SC.special2); else if (kind == 2) deckchair(x, y, SC.accent2); else person(x, y, SC.accent3);
    }
}
static void paintCoast(int b)
{
    const int d = bandDist(b);
    const int32_t h = hashBand(b, 3);
    fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 60);
    if (d < 1200) {
        /* Poole: the old town's lanes and pubs, the quay with bollards and ropes, pontoons, fishing boats, yachts, the lifeboat, the ferry */
        for (int y = 0; y < BAND_H; y++) { const int rd = d - y; paving(148, y, 16, 1, SC.snowShade, SC.snowLo); fill(162, y, 2, 1, SC.kerb); fill(164, y, BG_W - 164, 1, ((y + rd) % 5) < 2 ? SC.water1 : SC.water0); if (((rd + y) & 15) == 0) { put(154, y, SC.detail0); put(155, y, SC.detail0); } if (((rd + y) & 15) == 8) put(158, y, SC.detail1); }
        waves(170, 150, d, SC.water3);
        for (int x = 4; x < 146; x += 36) { const int32_t k = hashBand(b, x); const int bw = 30; if ((k & 3) == 0) { fill(x, 4, bw, 40, SC.lane); fill(x + 14, 4, 2, 40, SC.laneLine); car(x + 6, 10 + (k & 15), (k & 4) ? SC.accent1 : SC.snow); } else { const int fam = asr(k, 2) & 3; block(x, 4, bw, 40, fam == 0 ? SC.blockA : (fam == 1 ? SC.blockC : SC.blockB), fam == 0 ? SC.blockAHi : (fam == 1 ? SC.blockCHi : SC.blockBHi), fam == 0 ? SC.blockALo : (fam == 1 ? SC.blockCLo : SC.blockBLo)); tiles(x, 4, bw, 40, fam == 0 ? SC.blockALo : SC.blockBLo, 5); windows(x, 4, bw, 40, k, SC.glassLit); if ((k & 24) == 24) { parasol(x + bw + 2, 12, SC.accent3); person(x + bw + 4, 18, SC.accent2); } } }
        crowd(148, 4, 14, 40, 3, b * 29);
        if ((h & 3) == 0) { fill(164, 10 + (h & 15), 60, 2, SC.edgeHi); for (int x = 170; x < 220; x += 12) { fill(x, 4 + (h & 15), 8, 5, SC.accent0); fill(x + 1, 5 + (h & 15), 6, 3, (x & 16) ? SC.accent2 : SC.accent1); put(x + 3, 3 + (h & 15), SC.detail0); } }
        if ((h & 3) == 2) motorBoat(236 + (h & 31), 20, 22, SC.glass);
        if ((h & 7) == 5) { fill(180 + (h & 63), 30, 12, 5, SC.accent0); fill(182 + (h & 63), 31, 8, 3, SC.accent2); fill(184 + (h & 63), 29, 4, 1, SC.accent3); fill(180 + (h & 63), 28, 2, 2, SC.detail1); }   /* a fishing boat */
        speck(164, 0, 156, BAND_H, SC.accent3, 2);
        if (d >= 760 && d < 900) { rowsIn(d, 760, 900, 210, 100, SC.accent0); rowsIn(d, 766, 894, 216, 88, SC.snowLo); rowsIn(d, 780, 880, 220, 80, SC.accent2); rowsIn(d, 800, 860, 250, 20, SC.accent1); rowsIn(d, 770, 890, 214, 2, SC.detail0); rowsIn(d, 762, 898, 300, 6, SC.shadow); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 780 && rd < 880 && (rd & 7) == 0) { fill(224, y, 72, 1, SC.glassLit); } if (rd >= 895 && rd < 905) wake(210, y, 8, -1); } }
        if (d >= 560 && d < 620) { rowsIn(d, 560, 620, 164, 30, SC.snowShade); rowsIn(d, 570, 610, 168, 22, SC.accent2); rowsIn(d, 576, 604, 170, 18, SC.accent0); rowsIn(d, 580, 600, 174, 10, SC.accent3); }   /* the lifeboat station */
        if (d >= 300 && d < 340) { rowsIn(d, 300, 340, 0, 150, SC.lane); rowsIn(d, 318, 322, 0, 150, SC.laneLine); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 306 && rd < 334 && (rd & 7) < 4) zebra(40, y, 60, 1); } }
    } else if (d < 2000) {
        /* Sandbanks: the spit with the harbour left and the sea right, villas with pools and cars, the chain ferry, Brownsea across the water, huts and beach life */
        for (int y = 0; y < BAND_H; y++) {
            const int rd = d - y;
            const int hl = 70 + ((16 * fx_sin(((rd * 7) >> 8) & 255)) >> 8), sr = 232 + ((12 * fx_cos(((rd * 5) >> 8) & 255)) >> 8);
            fill(0, y, hl, 1, ((y + rd) % 5) < 2 ? SC.water1 : SC.water0); fill(hl, y, 12, 1, SC.edge); fill(hl + 12, y, 6, 1, SC.edgeHi); put(hl, y, SC.water3);
            fill(sr - 16, y, 6, 1, SC.edgeHi); fill(sr - 10, y, 10, 1, SC.edge); seaRow(y, rd, sr);
            fill(148, y, 24, 1, SC.lane); fill(159, y, 2, 1, (rd & 15) < 8 ? SC.laneLine : SC.lane); put(147, y, SC.kerb); put(172, y, SC.kerb); paving(140, y, 7, 1, SC.snowShade, SC.snowLo); paving(173, y, 7, 1, SC.snowShade, SC.snowLo);
        }
        waves(0, 60, d, SC.water3); waves(236, 84, d, SC.water3);
        for (int side = 0; side < 2; side++) { const int32_t k = hashBand(b, 200 + side); const int x = side ? 182 : 92, w = side ? 40 : 46; if ((k & 7) != 7) villa(x + (k & 3), 4 + (asr(k, 2) & 7), w - (k & 3), 30 + (asr(k, 5) & 7), asr(k, 8)); else { fill(x, 4, w, 40, SC.ground2); roundTree(x + 10, 14, 5); roundTree(x + w - 10, 30, 6); } }
        if ((h & 3) == 1) { car(150, 10 + (h & 15), SC.accent1); } if ((h & 3) == 3) { car(164, 24 + (h & 7), SC.snow); }
        for (int y = 6; y < BAND_H; y += 16) lamp(145, y + (b & 3));
        if (d >= 1240 && d < 1300) { rowsIn(d, 1240, 1300, 24, 48, SC.blockB); rowsIn(d, 1246, 1294, 30, 36, SC.accent3); rowsIn(d, 1260, 1280, 40, 16, SC.detail2); rowsIn(d, 1250, 1290, 32, 6, SC.detail0); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1252 && rd < 1288 && ((rd - 1252) % 9) == 0) { car(44, y, (rd & 16) ? SC.accent1 : SC.snow); car(56, y, SC.accent2); } if (rd >= 1200 && rd < 1340 && ((rd & 3) == 0)) { put(36, y, SC.detail0); put(60, y, SC.detail0); } } }
        if (d >= 1500 && d < 1700) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1500 && rd < 1700) { const int bw = 20 + ((14 * fx_sin(((rd - 1500) * 40) >> 8)) >> 8); fill(0, y, bw, 1, SC.ground3); fill(bw, y, 3, 1, SC.edge); } } for (int k = 0; k < 3; k++) { roundTree(6 + k * 8, 10 + k * 12, 3); } if (d >= 1580 && d < 1620) { rowsIn(d, 1580, 1620, 4, 14, SC.blockB); rowsIn(d, 1584, 1616, 6, 10, SC.blockBHi); pinnacles(4, 0, 14, 4, SC.blockBLo); } }   /* Brownsea and its castle */
        if (d >= 1700 && d < 1960) { for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1700 && rd < 1960 && ((rd - 1700) % 10) == 0) { const int sr = 232 + ((12 * fx_cos(((rd * 5) >> 8) & 255)) >> 8); const int huts[4] = { SC.accent1, SC.accent2, SC.accent3, SC.special2 }; hut(sr - 28, y, huts[(fx_div(rd - 1700, 10) >> 8) & 3]); } } }
        beachLife(216, 26, 2, 42, b * 31);
        if ((h & 7) == 1) { sailBoat(260 + (h & 31), 12 + (asr(h, 5) & 31)); } if ((h & 7) == 4) { motorBoat(250 + (h & 31), 30, 14, SC.glass); }
        if (d >= 1900 && d < 1980) { rowsIn(d, 1900, 1980, 176, 44, SC.blockC); rowsIn(d, 1904, 1976, 180, 36, SC.blockCHi); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 1908 && rd < 1972 && (rd % 6) == 0) for (int x = 184; x < 214; x += 6) fill(x, y, 2, 1, SC.glass); } rowsIn(d, 1970, 1980, 190, 16, SC.accent2); }   /* the Haven Hotel */
    } else if (d < 3600) {
        /* the beach east: sand, promenade with walkers, cliff edge, groynes, huts, chines with a stream, the cliff lift, a cafe */
        for (int y = 0; y < BAND_H; y++) {
            const int rd = d - y, sh = shoreAt(rd);
            paving(sh - 46, y, 14, 1, SC.snowShade, SC.snowLo); fill(sh - 32, y, 18, 1, SC.edgeHi); fill(sh - 14, y, 14, 1, SC.edge); seaRow(y, rd, sh);
            fill(sh - 72, y, 12, 1, ((rd & 3) == 0) ? SC.ground3 : SC.detail1); put(sh - 60, y, SC.ground3);
            if ((rd % 200) == 0) { fill(sh - 12, y, 60, 1, SC.detail1); fill(sh - 12, y + 1, 60, 1, SC.special1); for (int x = sh; x < sh + 48; x += 8) put(x, y - 1, SC.detail1); }
            if ((rd % 600) < 40) { const int cx = 40 + ((20 * fx_sin(((rd * 6) >> 8) & 255)) >> 8); fill(0, y, sh - 72, 1, SC.tree); fill(cx, y, 3, 1, SC.water1); put(cx + 3, y, SC.water3); if ((rd % 600) == 20) fill(0, y, sh - 60, 2, SC.detail1); }
            if (((rd * 3) & 63) == 0) fill(6 + ((rd >> 2) % 60), y, 6, 1, SC.snowShade);
            if ((rd % 70) == 0) person(sh - 40, y, SC.accent2);
        }
        waves(shoreAt(d - 24) + 4, 100, d, SC.water3);
        if ((h & 3) == 0) { const int huts[5] = { SC.accent1, SC.accent2, SC.accent3, SC.accent0, SC.special2 }; for (int k = 0; k < 5; k++) hut(shoreAt(d - 20) - 44 + k * 8, 20, huts[k]); }
        for (int k = 0; k < 3; k++) { const int32_t tk = hashBand(b, 300 + k); roundTree(8 + (asr(tk, 4) % 90), asr(tk, 10) % 44, 3 + (tk & 3)); }
        beachLife(shoreAt(d - 24) - 30, 24, 2, 42, b * 37);
        if ((h & 7) == 2) { const int sh = shoreAt(d - 30); fill(sh - 2, 28, 1, 6, SC.detail0); fill(sh - 1, 28, 3, 2, SC.accent1); fill(sh - 1, 30, 3, 2, SC.accent3); }   /* a lifeguard flag */
        if (d >= 3380 && d < 3460) { rowsIn(d, 3380, 3460, 90, 3, SC.detail2); rowsIn(d, 3380, 3460, 96, 3, SC.detail2); rowsIn(d, 3410, 3424, 89, 11, SC.accent3); rowsIn(d, 3412, 3422, 91, 7, SC.glass); rowsIn(d, 3380, 3386, 84, 20, SC.blockB); rowsIn(d, 3454, 3460, 84, 20, SC.blockB); }   /* the cliff lift */
        if (d >= 2760 && d < 2820) { const int sh = shoreAt(2790); rowsIn(d, 2760, 2820, sh - 46, 24, SC.blockC); rowsIn(d, 2764, 2816, sh - 42, 16, SC.blockCHi); rowsIn(d, 2770, 2810, sh - 20, 6, SC.snowShade); for (int k = 0; k < 3; k++) parasol(sh - 18 + k * 6, 10 + k * 8, (k & 1) ? SC.accent1 : SC.accent3); }   /* the chine cafe */
        if ((h & 7) == 6) sailBoat(shoreAt(d - 20) + 40 + (h & 31), 20);
    } else {
        /* Bournemouth: hotels with balconies and gardens along the front, the Lower Gardens stream, bandstand and mini golf, the balloon, the Pavilion, the pier with its zip wire and theatre, the Oceanarium, the beach in full swing */
        for (int y = 0; y < BAND_H; y++) {
            const int rd = d - y, sh = shoreAt(rd);
            paving(sh - 46, y, 14, 1, SC.snowShade, SC.snowLo); fill(sh - 32, y, 18, 1, SC.edgeHi); fill(sh - 14, y, 14, 1, SC.edge); seaRow(y, rd, sh);
            fill(sh - 62, y, 16, 1, SC.ground2); put(sh - 64, y, SC.kerb); put(sh - 63, y, SC.kerb);
            if ((rd % 40) == 0) { person(sh - 42, y, SC.accent1); } if ((rd % 64) == 16) { lamp(sh - 47, y); }
            if (rd >= 4700 && rd < 5400) { const int gx = 60 + ((20 * fx_sin(((rd * 4) >> 8) & 255)) >> 8); fill(0, y, sh - 64, 1, SC.ground2); fill(gx, y, 6, 1, SC.water1); put(gx + 1, y, SC.water2); put(gx - 1, y, SC.edge); put(gx + 6, y, SC.edge); if ((rd & 31) == 0) { fill(gx - 8, y, 22, 2, SC.snowShade); fill(gx - 8, y - 1, 22, 1, SC.detail1); } if ((rd & 31) == 16) flowerBed(gx + 12, y, 14, 3, (rd & 32) ? SC.special2 : SC.accent3); }
        }
        waves(shoreAt(d - 24) + 4, 100, d, SC.water3);
        if (d < 4700 || d >= 5400) { for (int x = 2; x < shoreAt(d - 24) - 74; x += 34) { const int32_t k = hashBand(b, x + 900); if ((k & 3) == 0) { fill(x, 4, 30, 40, SC.ground2); roundTree(x + 15, 22, 5); hedge(x, 42, 30, 2); } else { const int white = (k & 4) != 0; block(x, 4, 30, 40, white ? SC.blockC : SC.blockB, white ? SC.blockCHi : SC.blockBHi, white ? SC.blockCLo : SC.blockBLo); windows(x, 4, 30, 40, k, SC.glassLit); for (int yy = 8; yy < 42; yy += 6) fill(x + 27, yy, 3, 3, SC.snowShade); roofPlant(x + 4, 6); } } }
        else { for (int k = 0; k < 4; k++) { const int32_t tk = hashBand(b, 400 + k); roundTree(10 + (asr(tk, 4) % 100), asr(tk, 10) % 44, 3 + (tk & 3)); } speck(0, 0, 120, BAND_H, SC.special2, 6); crowd(20, 4, 90, 40, 2, b * 41); }
        if (d >= 4800 && d < 4840) { disc(d, 100, 4820, 12, 12, SC.blockBLo); disc(d, 100, 4820, 10, 10, SC.accent2); disc(d, 100, 4820, 5, 5, SC.snowShade); }   /* the bandstand */
        if (d >= 4900 && d < 4960) { rowsIn(d, 4900, 4960, 16, 50, SC.ground1); for (int k = 0; k < 6; k++) { disc(d, 24 + (k % 3) * 16, 4912 + (k >= 3 ? 30 : 0), 3, 1, SC.snow); } flag(40, 20); }   /* the mini golf */
        if (d >= 4980 && d < 5060) { disc(d, 110, 5020, 16, 16, SC.accent3); disc(d, 110, 5020, 16, 3, SC.accent1); disc(d, 110, 5020, 9, 2, SC.accent1); disc(d, 110, 5020, 4, 4, SC.detail0); rowsIn(d, 5036, 5070, 110, 1, SC.detail0); rowsIn(d, 5066, 5072, 106, 8, SC.blockB); }   /* the balloon */
        if (d >= 5300 && d < 5400) { rowsIn(d, 5300, 5400, 20, 90, SC.blockC); rowsIn(d, 5304, 5396, 24, 82, SC.blockCHi); rowsIn(d, 5340, 5360, 60, 12, SC.blockB); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 5306 && rd < 5394 && (rd % 8) == 2) for (int x = 28; x < 102; x += 6) fill(x, y, 2, 2, SC.glass); } }   /* the Pavilion */
        beachLife(shoreAt(d - 24) - 30, 24, 2, 42, b * 43);
        if ((h & 3) == 1) { const int sh = shoreAt(d - 30); fill(sh - 30, 8, 1, 10, SC.detail0); fill(sh - 18, 8, 1, 10, SC.detail0); fill(sh - 30, 9, 13, 1, SC.snow); person(sh - 27, 12, SC.accent3); person(sh - 22, 14, SC.accent1); }   /* volleyball */
        if ((h & 7) == 5) { const int sh = shoreAt(d - 20); fill(sh - 44, 20, 8, 6, SC.accent0); fill(sh - 44, 20, 8, 1, SC.special2); fill(sh - 43, 22, 2, 2, SC.glass); person(sh - 34, 22, SC.accent2); }   /* the ice cream van */
        if (d >= 5700 && d < 5760) { disc(d, shoreAt(5730) - 54, 5730, 16, 16, SC.snowShade); disc(d, shoreAt(5730) - 54, 5730, 10, 10, SC.ground2); flowerBed(shoreAt(5730) - 58, 20, 8, 6, SC.special2); }
        if (d >= 5600 && d < 5680) { rowsIn(d, 5600, 5680, 40, 60, SC.accent2); rowsIn(d, 5604, 5676, 44, 52, SC.glass); for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 5608 && rd < 5672 && (rd & 7) == 0) fill(46, y, 48, 1, SC.water3); } }   /* the Oceanarium */
        if (d >= 5850 && d < 5930) {
            for (int y = 0; y < BAND_H; y++) {
                const int rd = d - y; if (rd < 5868 || rd >= 5908) continue;
                const int sh = shoreAt(rd);
                fill(sh - 22, y + 2, 300 - sh + 22, 1, SC.shadow);
                fill(sh - 20, y, 300 - sh + 20, 1, (rd == 5868 || rd == 5907) ? SC.detail0 : SC.special0);
                if (rd == 5870 || rd == 5905) for (int x = sh - 16; x < 296; x += 4) put(x, y, SC.snowShade);
                if (rd == 5888) for (int x = sh; x < 280; x += 16) lamp(x, y);
                if ((rd & 3) == 0) for (int x = sh + 4; x < 276; x += 8) put(x, y, SC.special1);
                if (rd == 5880 || rd == 5896) { for (int x = sh - 18; x < 260; x += 24) { const int32_t k = hashBand(rd, x); const int tops[4] = { SC.accent1, SC.accent2, SC.accent3, SC.snow }; person(x + (k & 7), y, tops[asr(k, 4) & 3]); } }
                if (rd >= 5872 && rd < 5904 && ((rd & 7) == 4)) for (int x = sh + 8; x < 270; x += 32) { fill(x, y, 6, 2, SC.detail3); fill(x + 1, y, 4, 1, SC.accent1); }   /* kiosks */
            }
            rowsIn(d, 5860, 5916, 262, 46, SC.blockB); rowsIn(d, 5864, 5912, 266, 38, SC.blockBHi); disc(d, 285, 5888, 11, 11, SC.blockC); disc(d, 285, 5888, 5, 5, SC.accent1); pinnacles(266, 0, 38, 6, SC.detail3);
            for (int y = 0; y < BAND_H; y++) { const int rd = d - y; if (rd >= 5910 && rd < 5990) { const int t = rd - 5910; const int x = 285 - ((t * 105) >> 6); put(x, y, SC.detail0); if ((t & 7) == 0) put(x, y + 1, SC.accent3); } }   /* the zip wire */
            rowsIn(d, 5908, 5914, 200, 100, SC.water0);
        }
    }
}
static void paintRoof(int k)
{
    /* the HMRC roof from above, six bands tall: k 0 is the far edge, 5 the near one */
    fill(0, 0, BG_W, BAND_H, SC.blockC); speck(0, 0, BG_W, BAND_H, SC.blockCHi, 50);
    fill(0, 0, 12, BAND_H, SC.special0); fill(308, 0, 12, BAND_H, SC.special0); fill(0, 0, 4, BAND_H, SC.snow); fill(316, 0, 4, BAND_H, SC.snow);
    if (k == 0) { fill(0, 0, BG_W, 12, SC.special0); fill(0, 0, BG_W, 4, SC.snow); }
    if (k == 5) { fill(0, BAND_H - 12, BG_W, 12, SC.special0); fill(0, BAND_H - 4, BG_W, 4, SC.snow); }
    if (k == 1 || k == 4) { for (int i = 0; i < 3; i++) { const int ux = 40 + i * 96; fill(ux, 12, 32, 20, SC.detail1); fill(ux + 2, 14, 28, 16, SC.detail2); for (int g = 0; g < 28; g += 4) fill(ux + 2 + g, 14, 2, 16, SC.detail3); fill(ux, 12, 32, 2, SC.snow); } }
    if (k == 2 || k == 3) {
        const int y0 = k == 2 ? 24 : -24;
        fill(112, y0, 96, 48, SC.accent2); fill(112, y0, 96, 2, SC.accent3); fill(112, y0 + 46, 96, 2, SC.accent3); fill(112, y0, 2, 48, SC.accent3); fill(206, y0, 2, 48, SC.accent3);
        bigText("HMRC", 128, y0 + 14, 4, SC.accent0); bigText("HMRC", 129, y0 + 15, 4, SC.accent1);
    }
    if (k == 3) { fill(260, 8, 3, 32, SC.special1); put(261, 6, SC.special2); }
    if (k == 4) { fill(20, 20, 10, 16, SC.detail0); fill(22, 22, 6, 12, SC.detail2); }
}
static void paintSnow(int b)
{
    const int d = bandDist(b);
    /* the roof's six bands, k 5 down to 0. Until 5 Dec 2026 this read (5 - fx_div(...)) >> 8,
       as the JavaScript's 5 - fx.div(...) >> 8 parses, so k ran -1 to -6 and the roof never
       drew its sign, vents, mast or edges; both sides were fixed together */
    if (d >= 6312 && d < 6600) { paintRoof(5 - (fx_div(d - 6312, BAND_H) >> 8)); return; }
    if (d >= 6600) { paintRoof(0); fill(0, 0, BG_W, BAND_H, SC.ground3); speck(0, 0, BG_W, BAND_H, SC.snowShade, 60); return; }
    fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 50);
    for (int i = 0; i < 8; i++) { const int y = con_range(con, BAND_H), x = con_range(con, BG_W), l = 6 + con_range(con, 14); fill(x, y, l, 1, SC.snowShade); }
    fill(128, 0, 64, BAND_H, SC.lane); fill(140, 0, 3, BAND_H, SC.laneLo); fill(177, 0, 3, BAND_H, SC.laneLo); fill(127, 0, 1, BAND_H, SC.kerb); fill(192, 0, 1, BAND_H, SC.kerb);
    for (int y = 2; y < BAND_H; y += 8) { put(120, y, SC.snowShade); put(122, y + 3, SC.snowShade); put(197, y + 1, SC.snowShade); put(199, y + 4, SC.snowShade); }
    for (int lane = 0; lane < 4; lane++) {
        const int x0 = lane < 2 ? lane * 64 : 192 + (lane - 2) * 64, cl = 3 + ((lane * 5) & 3);
        const int pos = ((-b + lane * 3) % cl + cl) % cl;
        if (pos == cl - 1) continue;
        const int32_t h = hashBand(b, lane + 77);
        fill(x0 + 4, 0, 56, BAND_H, SC.blockA); fill(x0 + 58, 0, 2, BAND_H, SC.shadow); fill(x0 + 4, 0, 2, BAND_H, SC.snow);
        if (pos == 0) { fill(x0 + 4, BAND_H - 3, 56, 3, SC.snow); }
        if (pos == cl - 2) fill(x0 + 4, 0, 56, 3, SC.snow);
        if ((h & 3) == 0) { fill(x0 + 20, 12, 18, 14, SC.detail1); fill(x0 + 20, 12, 18, 3, SC.snow); }
        for (int y = 6; y < BAND_H - 6; y += 8) for (int x = x0 + 10; x < x0 + 52; x += 8) { const int32_t k = hashBand(b, lane * 900 + y * 50 + x); if ((k & 7) == 0) { put(x, y, SC.glassLit); put(x + 1, y, SC.glassLit); } }
        if (asr(h, 5) % 4 == 0) put(x0 + 30, 4, SC.lightRed);
    }
    if ((hashBand(b, 9) & 3) == 0) { fill(200, 30, 10, 10, SC.treeShadow); fill(198, 28, 10, 10, SC.tree); fill(199, 29, 8, 4, SC.treeHi); }
}
static void paintBand(int slot, int b)
{
    const uint32_t saved = con->rng;
    con_seed(con, (uint32_t)(hashBand(b, S->theme + 100) | 1));
    bandSlot = slot * BAND_H;
    if (S->theme == 0) paintLondon(b); else if (S->theme == 1) paintRiverside(b); else if (S->theme == 2) paintCoast(b); else paintSnow(b);
    con_seed(con, saved ? saved : (uint32_t)BG_SEED);
}
static int slotOf(int b) { return ((b % BANDS) + BANDS) % BANDS; }
void te_bgInit(con_t *c, int fromPx)
{
    con = c;
    S->bgPix = fromPx; S->bgLast = 0;
    S->topBand = -(fx_div(fromPx + BAND_H - 1, BAND_H) >> 8);
    S->bgRow = -fromPx - S->topBand * BAND_H;
    S->topSlot = slotOf(S->topBand);
    for (int k = 0; k < 5; k++) paintBand(slotOf(S->topBand + k), S->topBand + k);
    paintBand(slotOf(S->topBand - 1), S->topBand - 1);
}
void te_bgScroll(con_t *c, int px)
{
    con = c;
    for (int i = 0; i < px; i++) {
        S->bgPix++;
        if (--S->bgRow < 0) {
            S->bgRow = BAND_H - 1; S->topBand--; S->topSlot = S->topSlot == 0 ? BANDS - 1 : S->topSlot - 1;
            paintBand(slotOf(S->topBand - 1), S->topBand - 1);
        }
    }
}
void te_updateScroll(con_t *c)
{
    if (boss->alive) return;              /* the script and the picture hold while a boss flies */
    S->dist24 += S->speed;
    const int px = (S->dist24 >> 8) - S->dist;
    S->dist = S->dist24 >> 8;
    if (px > 0) te_bgScroll(c, px);
}
