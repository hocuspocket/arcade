/* Shoebox in C: the Math calls game.js makes, then the FONT section. Part of
   shoebox.c. */
#ifndef TM_UNITY
#error "tm_math.c is part of shoebox.c and is compiled through it"
#endif

/* =====================================================================
   MATH
   Math.sin feeds gameplay state: an inspector waiting in the house bobs on
   HOUSE_Y + Math.sin(bob) * 2.5, and that y is where it starts its climb out.
   node's Math.sin is fdlibm's (V8's src/base/ieee754.cc, from FreeBSD's
   msun); glibc's sin differs from it in the last bit on about 3 per cent of
   the bobs the game makes, and newlib's on the S3 is another fdlibm. So the
   C carries the same algorithm: the kernels and the argument reduction for
   |x| up to 2^19 pi/2, IEEE double for IEEE double, which matches node on
   every one of 11 million values tried (the bobs of 20,000 inspectors, a
   spread over -1e5..1e5, and the cover's tick / 30 to two million). The
   bob never passes 50 and the cover's argument passes 2^19 pi/2 after
   about 300 days of menu; past that this falls back to the C library.
   ===================================================================== */
static uint32_t hiWord(double x) { uint64_t u; memcpy(&u, &x, 8); return (uint32_t)(u >> 32); }
static double fromWords(uint32_t hi, uint32_t lo) { uint64_t u = ((uint64_t)hi << 32) | lo; double d; memcpy(&d, &u, 8); return d; }

static double kernelSin(double x, double y, int iy)
{
    const double half = 5.00000000000000000000e-01, S1 = -1.66666666666666324348e-01, S2 = 8.33333333332248946124e-03,
        S3 = -1.98412698298579493134e-04, S4 = 2.75573137070700676789e-06, S5 = -2.50507602534068634195e-08,
        S6 = 1.58969099521155010221e-10;
    const int32_t ix = (int32_t)(hiWord(x) & 0x7FFFFFFFu);
    if (ix < 0x3E400000 && (int)x == 0) return x;      /* |x| < 2^-27 */
    const double z = x * x, v = z * x, r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
    if (iy == 0) return x + v * (S1 + z * r);
    return x - ((z * (half * y - v * r) - y) - v * S1);
}

static double kernelCos(double x, double y)
{
    const double one = 1.0, C1 = 4.16666666666666019037e-02, C2 = -1.38888888888741095749e-03, C3 = 2.48015872894767294178e-05,
        C4 = -2.75573143513906633035e-07, C5 = 2.08757232129817482790e-09, C6 = -1.13596475577881948265e-11;
    const int32_t ix = (int32_t)(hiWord(x) & 0x7FFFFFFFu);
    if (ix < 0x3E400000 && (int)x == 0) return one;
    const double z = x * x, r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
    if (ix < 0x3FD33333) return one - (0.5 * z - (z * r - x * y));
    const double qx = ix > 0x3FE90000 ? 0.28125 : fromWords((uint32_t)(ix - 0x00200000), 0);
    const double iz = 0.5 * z - qx, a = one - qx;
    return a - (iz - (z * r - x * y));
}

/* __ieee754_rem_pio2 for |x| <= 2^19 pi/2: x = n pi/2 + y[0] + y[1] */
static const int32_t NPIO2_HW[32] = {
    0x3FF921FB, 0x400921FB, 0x4012D97C, 0x401921FB, 0x401F6A7A, 0x4022D97C, 0x4025FDBB, 0x402921FB,
    0x402C463A, 0x402F6A7A, 0x4031475C, 0x4032D97C, 0x40346B9C, 0x4035FDBB, 0x40378FDB, 0x403921FB,
    0x403AB41B, 0x403C463A, 0x403DD85A, 0x403F6A7A, 0x40407E4C, 0x4041475C, 0x4042106C, 0x4042D97C,
    0x4043A28C, 0x40446B9C, 0x404534AC, 0x4045FDBB, 0x4046C6CB, 0x40478FDB, 0x404858EB, 0x404921FB,
};
static int32_t remPio2(double x, double *y)
{
    const double half = 5.00000000000000000000e-01, invpio2 = 6.36619772367581382433e-01, pio2_1 = 1.57079632673412561417e+00,
        pio2_1t = 6.07710050650619224932e-11, pio2_2 = 6.07710050630396597660e-11, pio2_2t = 2.02226624879595063154e-21,
        pio2_3 = 2.02226624871116645580e-21, pio2_3t = 8.47842766036889956997e-32;
    const int32_t hx = (int32_t)hiWord(x), ix = hx & 0x7FFFFFFF;
    double z, w, t, r, fn;
    int32_t n;
    if (ix < 0x4002D97C) {                           /* |x| < 3 pi / 4: n is 1 or -1 */
        if (hx > 0) {
            z = x - pio2_1;
            if (ix != 0x3FF921FB) { y[0] = z - pio2_1t; y[1] = (z - y[0]) - pio2_1t; }
            else { z -= pio2_2; y[0] = z - pio2_2t; y[1] = (z - y[0]) - pio2_2t; }
            return 1;
        }
        z = x + pio2_1;
        if (ix != 0x3FF921FB) { y[0] = z + pio2_1t; y[1] = (z - y[0]) + pio2_1t; }
        else { z += pio2_2; y[0] = z + pio2_2t; y[1] = (z - y[0]) + pio2_2t; }
        return -1;
    }
    t = fabs(x);
    n = (int32_t)(t * invpio2 + half);
    fn = (double)n;
    r = t - fn * pio2_1;
    w = fn * pio2_1t;                                /* first round, good to 85 bits */
    if (n < 32 && ix != NPIO2_HW[n - 1]) {
        y[0] = r - w;                                /* quick check: no cancellation */
    } else {
        const int32_t j = ix >> 20;
        y[0] = r - w;
        int32_t i = j - (int32_t)((hiWord(y[0]) >> 20) & 0x7FF);
        if (i > 16) {                                /* second round, good to 118 bits */
            t = r; w = fn * pio2_2; r = t - w; w = fn * pio2_2t - ((t - r) - w); y[0] = r - w;
            i = j - (int32_t)((hiWord(y[0]) >> 20) & 0x7FF);
            if (i > 49) { t = r; w = fn * pio2_3; r = t - w; w = fn * pio2_3t - ((t - r) - w); y[0] = r - w; }
        }
    }
    y[1] = (r - y[0]) - w;
    if (hx < 0) { y[0] = -y[0]; y[1] = -y[1]; return -n; }
    return n;
}

static double tm_sin(double x)
{
    const int32_t ix = (int32_t)(hiWord(x) & 0x7FFFFFFFu);
    double y[2];
    if (ix <= 0x3FE921FB) return kernelSin(x, 0.0, 0);      /* |x| <= pi / 4 */
    if (ix >= 0x7FF00000) return x - x;                     /* inf or NaN */
    if (ix > 0x413921FB) return sin(x);                     /* past the game's reach, see above */
    switch (remPio2(x, y) & 3) {
    case 0: return kernelSin(y[0], y[1], 1);
    case 1: return kernelCos(y[0], y[1]);
    case 2: return -kernelSin(y[0], y[1], 1);
    default: return -kernelCos(y[0], y[1]);
    }
}

/* Math.random(): the console's generator over 2^32, so a replay seeds both sides alike */
static double tm_random(void) { return (double)con_next(con) / 4294967296.0; }

/* Math.round: the nearest integer, a half rounding up. x - floor(x) is exact. */
static int js_round(double x)
{
    double r = floor(x);
    if (x - r >= 0.5) r += 1.0;
    return (int)r;
}
static double js_sign(double x) { return x > 0 ? 1.0 : (x < 0 ? -1.0 : x); }
static double js_ceil(double x) { return -floor(-x); }

/* fillRect at a point that may not be whole: the pixels whose centres fall
   inside, the rule tools/sim-shoebox.js's canvas uses. A browser blends the
   edge pixels instead; the console has no blend. Whole arguments are con_rect. */
static void frect(double x, double y, double w, double h, int idx)
{
    const int x0 = (int)js_ceil(x - 0.5), x1 = (int)js_ceil(x + w - 0.5), y0 = (int)js_ceil(y - 0.5), y1 = (int)js_ceil(y + h - 0.5);
    con_rect(con, x0, y0, x1 - x0, y1 - y0, idx);
}

/* A translucent fill over what is already drawn, for the two fills game.js
   makes with an rgba colour: every pixel in the clipped rect goes through a
   remap to the entry the asset tool baked for that colour under that fill. */
static void veil(int x, int y, int w, int h, const uint8_t *table)
{
    int x0 = x, y0 = y, x1 = x + w, y1 = y + h;
    if (x0 < con->cx0) x0 = con->cx0;
    if (y0 < con->cy0) y0 = con->cy0;
    if (x1 > con->cx1) x1 = con->cx1;
    if (y1 > con->cy1) y1 = con->cy1;
    for (int yy = y0; yy < y1; yy++) {
        uint8_t *p = con->fb + yy * CON_W;
        for (int xx = x0; xx < x1; xx++) p[xx] = table[p[xx]];
    }
}

/* =====================================================================
   FONT
   game.js's own 5x7 glyphs are the console's (tools/build-shoebox.js checks
   every one), so text is con_text. drawTextC rounds as Math.round does, for
   a centre that is not whole; a popup's y may not be whole either, and its
   rows land where the canvas rule puts them: ceil(y - 0.5).
   ===================================================================== */
static int textW(const char *s) { return con_text_w(con, s, 1); }
static void drawText(const char *s, int x, int y, int col) { con_text(con, s, x, y, col, 1); }
static void drawTextC(const char *s, double cx, double y, int col)
{
    con_text(con, s, js_round(cx - textW(s) / 2.0), (int)js_ceil(y - 0.5), col, 1);
}
static void drawTextR(const char *s, int rx, int y, int col) { con_text(con, s, rx - textW(s), y, col, 1); }

/* "£" and the digits, a comma every three */
static void money(char *out, size_t n, int v)
{
    char d[16];
    snprintf(d, sizeof d, "%d", v < 0 ? 0 : v);
    const size_t len = strlen(d);
    size_t o = 0;
    if (n < 3) return;
    out[o++] = (char)0xC2; out[o++] = (char)0xA3;
    for (size_t i = 0; i < len && o + 2 < n; i++) {
        if (i > 0 && (len - i) % 3 == 0) out[o++] = ',';
        out[o++] = d[i];
    }
    out[o] = 0;
}
static void pad(char *out, size_t n, int v, int w)
{
    char d[16];
    snprintf(d, sizeof d, "%d", v);
    int len = (int)strlen(d), z = w - len, o = 0;
    while (z-- > 0 && o + 1 < (int)n) out[o++] = '0';
    for (int i = 0; i < len && o + 1 < (int)n; i++) out[o++] = d[i];
    out[o] = 0;
}
