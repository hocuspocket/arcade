/* Red Tape: the JavaScript Math the cartridge calls, bit for bit.

   The JS computes in IEEE doubles and so does this, but three of its calls
   are not what a C library gives:

   - Math.round rounds half up, toward plus infinity (V8's Float64Round:
     the ceiling, less one if the ceiling is more than half above).
   - Math.hypot is V8's: scale by the largest argument, sum the squares with
     Kahan compensation, square root, scale back. glibc's hypot rounds
     differently in the last bit.
   - Math.sin is V8's, which is fdlibm's (ieee754::sin in V8). glibc's sin
     differs from it in the last bit on about one input in twenty five over
     the arguments this game passes, which moves snow and the projectiles'
     bob. newlib on the ESP32-S3 is fdlibm too, but the host build is glibc,
     so the fdlibm routines are here, unchanged in their arithmetic. Past
     2^19 * pi / 2 (about 76 hours of ticks for the neon's phase) fdlibm
     needs its large argument reduction, which is not carried; those calls
     fall back to the C library and only drive drawing.

   The fdlibm code is under this notice:

   Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
   Developed at SunSoft, a Sun Microsystems, Inc. business.
   Permission to use, copy, modify, and distribute this software is freely
   granted, provided that this notice is preserved. */
static int32_t high_word(double x) { uint64_t u; memcpy(&u, &x, 8); return (int32_t)(u >> 32); }
static double with_high(int32_t hi, uint32_t lo) { uint64_t u = ((uint64_t)(uint32_t)hi << 32) | lo; double x; memcpy(&x, &u, 8); return x; }

static double tor_round(double x)
{
    double c = ceil(x);
    return (c - 0.5 <= x) ? c : c - 1.0;
}

/* Math.max and Math.min of two doubles: the larger, and +0 over -0 (the other way for min) */
static double js_max(double a, double b)
{
    if (a > b) return a;
    if (b > a) return b;
    return (a == 0 && signbit(a)) ? b : a;
}
static double js_min(double a, double b)
{
    if (a < b) return a;
    if (b < a) return b;
    return (a == 0 && !signbit(a)) ? b : a;
}

/* Math.random(): the console's xorshift32 over 2^32, as tools/sim-red-tape.js has it */
static double tor_rand(void) { return con_next(tor_con) / 4294967296.0; }

static double tor_hypot(double a, double b)
{
    double xs[2], max = 0, sum = 0, comp = 0;
    xs[0] = fabs(a); xs[1] = fabs(b);
    for (int i = 0; i < 2; i++) if (xs[i] > max) max = xs[i];
    if (max == 0) return 0;
    for (int i = 0; i < 2; i++) {
        double n = xs[i] / max;
        double summand = n * n - comp;
        double pre = sum + summand;
        comp = (pre - sum) - summand;
        sum = pre;
    }
    return sqrt(sum) * max;
}

static double k_sin(double x, double y, int iy)
{
    static const double half = 5.00000000000000000000e-01,
        S1 = -1.66666666666666324348e-01, S2 = 8.33333333332248946124e-03,
        S3 = -1.98412698298579493134e-04, S4 = 2.75573137070700676789e-06,
        S5 = -2.50507602534068634195e-08, S6 = 1.58969099521155010221e-10;
    double z, r, v;
    int32_t ix = high_word(x) & 0x7FFFFFFF;
    if (ix < 0x3E400000 && (int)x == 0) return x;
    z = x * x;
    v = z * x;
    r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
    if (iy == 0) return x + v * (S1 + z * r);
    return x - ((z * (half * y - v * r) - y) - v * S1);
}

static double k_cos(double x, double y)
{
    static const double one = 1.0,
        C1 = 4.16666666666666019037e-02, C2 = -1.38888888888741095749e-03,
        C3 = 2.48015872894767294178e-05, C4 = -2.75573143513906633035e-07,
        C5 = 2.08757232129817482790e-09, C6 = -1.13596475577881948265e-11;
    double a, iz, z, r, qx;
    int32_t ix = high_word(x) & 0x7FFFFFFF;
    if (ix < 0x3E400000 && (int)x == 0) return one;
    z = x * x;
    r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
    if (ix < 0x3FD33333) return one - (0.5 * z - (z * r - x * y));
    if (ix > 0x3FE90000) qx = 0.28125;
    else qx = with_high(ix - 0x00200000, 0);
    iz = 0.5 * z - qx;
    a = one - qx;
    return a - (iz - (z * r - x * y));
}

/* fdlibm's __ieee754_rem_pio2 for |x| up to 2^19 * pi / 2; -99 past it */
static int rem_pio2(double x, double *y)
{
    static const int32_t npio2_hw[] = {
        0x3FF921FB, 0x400921FB, 0x4012D97C, 0x401921FB, 0x401F6A7A, 0x4022D97C,
        0x4025FDBB, 0x402921FB, 0x402C463A, 0x402F6A7A, 0x4031475C, 0x4032D97C,
        0x40346B9C, 0x4035FDBB, 0x40378FDB, 0x403921FB, 0x403AB41B, 0x403C463A,
        0x403DD85A, 0x403F6A7A, 0x40407E4C, 0x4041475C, 0x4042106C, 0x4042D97C,
        0x4043A28C, 0x40446B9C, 0x404534AC, 0x4045FDBB, 0x4046C6CB, 0x40478FDB,
        0x404858EB, 0x404921FB,
    };
    static const double half = 5.00000000000000000000e-01,
        invpio2 = 6.36619772367581382433e-01,
        pio2_1 = 1.57079632673412561417e+00, pio2_1t = 6.07710050650619224932e-11,
        pio2_2 = 6.07710050630396597660e-11, pio2_2t = 2.02226624879595063154e-21,
        pio2_3 = 2.02226624871116645580e-21, pio2_3t = 8.47842766036889956997e-32;
    double z, w, t, r, fn;
    int32_t i, j, n, ix, hx = high_word(x);
    ix = hx & 0x7FFFFFFF;
    if (ix <= 0x3FE921FB) { y[0] = x; y[1] = 0; return 0; }
    if (ix < 0x4002D97C) {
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
    if (ix > 0x413921FB) return -99;
    t = fabs(x);
    n = (int32_t)(t * invpio2 + half);
    fn = (double)n;
    r = t - fn * pio2_1;
    w = fn * pio2_1t;
    if (n < 32 && ix != npio2_hw[n - 1]) {
        y[0] = r - w;
    } else {
        j = ix >> 20;
        y[0] = r - w;
        i = j - ((high_word(y[0]) >> 20) & 0x7FF);
        if (i > 16) {
            t = r;
            w = fn * pio2_2;
            r = t - w;
            w = fn * pio2_2t - ((t - r) - w);
            y[0] = r - w;
            i = j - ((high_word(y[0]) >> 20) & 0x7FF);
            if (i > 49) {
                t = r;
                w = fn * pio2_3;
                r = t - w;
                w = fn * pio2_3t - ((t - r) - w);
                y[0] = r - w;
            }
        }
    }
    y[1] = (r - y[0]) - w;
    if (hx < 0) { y[0] = -y[0]; y[1] = -y[1]; return -n; }
    return n;
}

static double tor_sin(double x)
{
    double y[2];
    int32_t ix = high_word(x) & 0x7FFFFFFF;
    if (ix <= 0x3FE921FB) return k_sin(x, 0.0, 0);
    if (ix >= 0x7FF00000) return x - x;
    int n = rem_pio2(x, y);
    if (n == -99) return sin(x);
    switch (n & 3) {
    case 0: return k_sin(y[0], y[1], 1);
    case 1: return k_cos(y[0], y[1]);
    case 2: return -k_sin(y[0], y[1], 1);
    default: return -k_cos(y[0], y[1]);
    }
}
