/* Goal Seek in C: PITCH and CAMERA, in the order games/goal-seek/game.js
   has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_paint.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   PITCH
   One indexed surface the width of the sheared world, painted once at
   kickoff from the venue and the weather, and copied to the screen with one
   layer blit a frame. The projection is sx = x + y / 4, sy = y - z: the
   quarter shear makes the goal lines diagonal, so an end-on goal still
   reads as a frame. The back of each goal is painted into the ground; the
   front (near post, crossbar, near and roof nets) is a sprite drawn in depth
   order with the players. The surface is con_alloc_big's, taken once.
   fx.div in a per pixel loop is written as the 32 bit division it is, the
   dividend being small: (a * 256) / b truncated, as fx.div truncates.
   ===================================================================== */
static uint8_t *pitchData;
static void makeGoalSprite(gs_goal_s *g, int32_t back, int32_t line)
{
    const int32_t x0 = mn(back, line), x1 = mx(back, line);
    const int32_t u0 = x0 + (GOAL_Y0 >> 2) - 2, u1 = x1 + (GOAL_Y1 >> 2) + 2, v0 = GOAL_Y0 - BAR_Z - 2, v1 = GOAL_Y1 + 2;
    const int32_t w = u1 - u0 + 1, h = v1 - v0 + 1;
    g->s.w = (int16_t)w; g->s.h = (int16_t)h; g->s.ax = (int16_t)(line + (GOAL_Y1 >> 2) - u0); g->s.ay = (int16_t)(GOAL_Y1 - v0);
    g->s.data = g->data;
    memset(g->data, 0, sizeof g->data);
    g->u0 = u0; g->v0 = v0; g->line = line; g->back = back;
}
static void plot(gs_goal_s *g, int32_t x, int32_t y, int32_t z, int c)
{
    const int32_t u = x + (y >> 2), v = y - z;
    if (g == NULL) {
        if (u >= 0 && u < SURF_W && v >= 0 && v < SURF_H) pitchData[v * SURF_W + u] = (uint8_t)c;
    } else {
        const int32_t a = u - g->u0, b = v - g->v0;
        if (a >= 0 && a < g->s.w && b >= 0 && b < g->s.h) g->data[b * g->s.w + a] = (uint8_t)c;
    }
}
static void paintGoal(int gi)
{
    gs_goal_s *g = &GOALF[gi];
    const int32_t line = g->line, back = g->back, x0 = mn(line, back), x1 = mx(line, back);
    const int32_t inner = gi == 0 ? -1 : 1;
    memset(g->data, 0, sizeof g->data);
    /* behind everything, painted into the ground */
    for (int y = GOAL_Y0; y <= GOAL_Y1; y++) for (int z = 0; z <= BAR_Z; z++) if (((y + z) & 1) == 0) plot(NULL, back, y, z, SC.netD);
    for (int x = x0; x <= x1; x++) for (int z = 0; z <= BAR_Z; z++) if (((x + z) & 1) == 0) plot(NULL, x, GOAL_Y0, z, SC.netD);
    for (int z = 0; z <= BAR_Z; z++) { plot(NULL, back, GOAL_Y0, z, SC.netD); plot(NULL, line, GOAL_Y0, z, SC.post); plot(NULL, line + inner, GOAL_Y0, z, SC.postD); }
    for (int x = x0; x <= x1; x++) plot(NULL, x, GOAL_Y0, BAR_Z, SC.netD);
    for (int y = GOAL_Y0; y <= GOAL_Y1; y++) plot(NULL, back, y, BAR_Z, SC.netD);
    /* in front, the sprite */
    for (int x = x0; x <= x1; x++) for (int y = GOAL_Y0; y <= GOAL_Y1; y++) if (((x + y) & 1) == 1) plot(g, x, y, BAR_Z, SC.net);
    for (int x = x0; x <= x1; x++) for (int z = 0; z <= BAR_Z; z++) if (((x + z) & 1) == 1) plot(g, x, GOAL_Y1, z, SC.net);
    for (int z = 0; z <= BAR_Z; z++) plot(g, back, GOAL_Y1, z, SC.netD);
    for (int x = x0; x <= x1; x++) plot(g, x, GOAL_Y1, BAR_Z, SC.netD);
    for (int y = GOAL_Y0; y <= GOAL_Y1; y++) { plot(g, line, y, BAR_Z, SC.post); plot(g, line, y, BAR_Z - 1, SC.postD); }
    for (int z = 0; z <= BAR_Z; z++) { plot(g, line, GOAL_Y1, z, SC.post); plot(g, line + inner, GOAL_Y1, z, SC.postD); }
}
static int ring(int32_t dx, int32_t dy, int32_t r) { const int32_t q = dx * dx + dy * dy; return q >= (r - 1) * (r - 1) && q <= (r + 1) * (r + 1); }
static int isLine(int32_t x, int32_t y)
{
    if (x < LEFT_X - 1 || x > RIGHT_X + 1 || y < TOP_Y || y > BOT_Y) return 0;
    if (y <= TOP_Y + 1 || y >= BOT_Y - 1) return 1;
    if (x <= LEFT_X || x >= RIGHT_X) return 1;
    if (x == MID_X || x == MID_X - 1) return 1;
    /* between the two arcs and outside the centre circle's square nothing below can be a line:
       the sides need ix <= BOX_D + ARC_R and the circle |dx| <= CIRCLE_R + 1 */
    if (x > LEFT_X + BOX_D + ARC_R && x < RIGHT_X - BOX_D - ARC_R && (x - MID_X > CIRCLE_R + 1 || x - MID_X < -(CIRCLE_R + 1))) return 0;
    for (int side = 0; side < 2; side++) {
        const int32_t ix = side ? RIGHT_X - x : x - LEFT_X;
        if (ix < 0 || ix > BOX_D + ARC_R) continue;
        if (ix <= BOX_D + 1) {
            if (y >= BOX_Y0 && y <= BOX_Y1 && (ix == BOX_D || ix == BOX_D + 1)) return 1;
            if ((y == BOX_Y0 || y == BOX_Y0 + 1 || y == BOX_Y1 || y == BOX_Y1 - 1)) return 1;
            if (ix <= AREA_D + 1) {
                if (y >= AREA_Y0 && y <= AREA_Y1 && (ix == AREA_D || ix == AREA_D + 1)) return 1;
                if ((y == AREA_Y0 || y == AREA_Y0 + 1 || y == AREA_Y1 || y == AREA_Y1 - 1)) return 1;
            }
            if (ix >= SPOT_D - 1 && ix <= SPOT_D + 1 && y >= MID_Y - 1 && y <= MID_Y) return 1;
        } else if (ring(ix - SPOT_D, y - MID_Y, ARC_R)) return 1;
    }
    const int32_t dx = x - MID_X, dy = y - MID_Y;
    if (ring(dx, dy, CIRCLE_R)) return 1;
    return dx >= -1 && dx <= 1 && dy >= -1 && dy <= 1;
}
/* The pitch's markings are the same at every venue, so which pixels are lines is worked out
   once, into a bit a pixel over the lines' box, and a paint tests a bit. isLine a pixel took
   108 of the 196 ms a paint took on the ES3N28P. */
enum { LM_X0 = LEFT_X - 1, LM_X1 = RIGHT_X + 1, LM_STRIDE = (LM_X1 - LM_X0 + 8) / 8 };
static uint8_t *lineMask;
static void buildLineMask(void)
{
    lineMask = (uint8_t *)con_alloc_big((size_t)LM_STRIDE * (BOT_Y - TOP_Y + 1));
    memset(lineMask, 0, (size_t)LM_STRIDE * (BOT_Y - TOP_Y + 1));
    for (int32_t y = TOP_Y; y <= BOT_Y; y++)
        for (int32_t x = LM_X0; x <= LM_X1; x++)
            if (isLine(x, y)) lineMask[(y - TOP_Y) * LM_STRIDE + ((x - LM_X0) >> 3)] |= (uint8_t)(1u << ((x - LM_X0) & 7));
}
static int lineAt(int32_t x, int32_t y)
{
    if (x < LM_X0 || x > LM_X1 || y < TOP_Y || y > BOT_Y) return 0;
    return (lineMask[(y - TOP_Y) * LM_STRIDE + ((x - LM_X0) >> 3)] >> ((x - LM_X0) & 7)) & 1;
}
/* odd is the mown stripe's parity at x and lo the coarse hash at (x >> 2, y >> 1): paintPitch
   works both out once a column and once every four, not once a pixel */
static int groundPixel(int odd, uint32_t lo, int kind, int32_t x, int32_t y, uint32_t h)
{
    if (lineAt(x, y)) return (h & 15) == 0 ? SC.lineD : SC.line;
    int c = SC.ground0;
    if (odd) c = SC.ground1;
    const uint32_t n = h & 63;
    if (kind == SURF_GRASS) { if (n == 0) c = SC.ground2; else if (n == 1) c = SC.ground3; }
    else if (kind == SURF_TARMAC) {
        if (n < 3) c = SC.tex1; else if (n == 3) c = SC.ground2;
        if (((x * 3 + y * 5 + (int32_t)(lo << 2)) & 127) == 0) c = SC.tex0;
        if (lo == 0 && (h & 3) == 0) c = SC.ground3;
    } else if (kind == SURF_SAND) {
        if (n < 6) c = SC.ground2; else if (n < 9) c = SC.ground3; else if (n == 9) c = SC.tex0; else if (n == 10) c = SC.tex1;
        if (lo < 2) c = SC.ground1;
    } else if (kind == SURF_MUD) {
        if (lo < 4) c = SC.ground2; else if (lo > 14) c = SC.ground3;
        if (n == 0) c = SC.tex0; else if (n == 1 && (y < TOP_Y + 30 || y > BOT_Y - 30)) c = SC.tex1;
    } else if (kind == SURF_ICE) {
        if (((x + y * 2 + (int32_t)(h & 3)) & 63) == 0) c = SC.tex0;
        if ((((x - y) >> 3) & 15) == 0 && (h & 1)) c = SC.ground3;
        if (n == 0) c = SC.tex1;
    } else {
        if (lo < 2 && (h & 2)) c = SC.ground2; else if (n < 2) c = SC.tex1; else if (n == 2) c = SC.ground3;
    }
    return c;
}
/* rows is the device's: a bit for each puddle whose rows reach this one,
   so the painter tries only those, in the same order, and a point outside a
   puddle's box is outside its ellipse. The answer is the JavaScript's; the
   multiplies are spent only near a puddle, which keeps a wet pitch about as
   quick to paint as a dry one. */
static int puddleAt(int32_t x, int32_t y, uint32_t rows)
{
    for (int i = 0; i < M.pud; i++) {
        if (!((rows >> i) & 1u)) continue;
        const int k = i * 4;
        const int32_t dx = x - PUD[k], dy = y - PUD[k + 1], rx = PUD[k + 2], ry = PUD[k + 3];
        if (dx > rx || dx < -rx) continue;
        const int32_t q = dx * dx * ry * ry + dy * dy * rx * rx, r = rx * rx * ry * ry;
        if (q <= r) return (dy < 0 && q * 4 > r * 3) ? 2 : 1;
    }
    return 0;
}
static uint32_t puddleRows(int32_t y)
{
    uint32_t rows = 0;
    for (int i = 0; i < M.pud; i++) {
        const int32_t dy = y - PUD[i * 4 + 1], ry = PUD[i * 4 + 3];
        if (dy <= ry && dy >= -ry) rows |= 1u << i;
    }
    return rows;
}
/* the 64 rows behind the far touchline: the view, a crowd, the ad boards */
static int backPixel(int kind, int32_t u, int32_t v, int32_t salt)
{
    const uint32_t h = hash2(u, v, salt);
    if (v >= 56) {
        const int32_t panel = u >> 6, k = u & 63;
        if (v == 56 || v == 63) return SC.board0;
        if (k < 4 || k > 59) return SC.board0;
        const uint32_t hp = hash2(panel, 7, salt);
        const int ink = (hp & 1) ? SC.board1 : ((hp & 2) ? SC.board3 : SC.board2);
        if (v >= 58 && v <= 61 && k >= 10 && k <= 53 && (hash2(panel, k >> 2, salt) & 3) != 0 && (k & 3) != 3) return ink;
        return SC.board0;
    }
    if (v >= 40) {
        const int32_t cell = u >> 2, cx = u & 3, rowB = v >= 48, base = rowB ? 48 : 40, r = v - base;
        const uint32_t hc = hash2(cell, rowB ? 1 : 0, salt);
        if ((hc & 7) == 0) return rowB ? SC.stand1 : SC.stand2;
        if (r <= 2 && cx >= 1 && cx <= 2) return (hc & 8) ? SC.crowd1 : SC.crowd0;
        if (r >= 3 && cx <= 3) return SC.crowd2 + (int)((hc >> 4) % 6);
        return rowB ? SC.stand0 : SC.stand1;
    }
    const int sky = (v < 14 || (v == 14 && (u & 1))) ? SC.sky0 : SC.sky1;
    if (kind == 1) {                                            /* office */
        if (v < 4) return sky;
        if (v == 4) return SC.wallD;
        if ((v & 7) == 7) return SC.wallD;
        return (u % 12 < 8 && (v & 7) >= 2 && (v & 7) <= 5) ? SC.wallHi : SC.wall;
    }
    if (kind == 2) {                                            /* sea */
        if (v < 16) return sky;
        if (v < 28) return ((u + v * 3) % 9 == 0) ? SC.wallHi : (v < 20 ? SC.wallD : SC.wall);
        if (v < 30) return SC.wallHi;
        const int32_t hut = u % 18;
        const uint32_t which = hash2((u * 256) / (18 * ONE), 3, salt) % 3;
        if (hut >= 14) return SC.ground0;
        if (v < 32) return SC.wallD;
        return which == 0 ? SC.stand0 : (which == 1 ? SC.stand1 : SC.stand2);
    }
    if (kind == 3) {                                            /* marquee */
        if (v < 12) return sky;
        const int32_t k = u % 48;
        if (k < 40) {
            const int32_t roof = 12 + (k < 20 ? 20 - k : k - 20) - 4;
            if (v < roof) return sky;
            if (v < roof + 4) return ((k >> 2) & 1) ? SC.stand2 : SC.stand0;
            return ((k & 7) == 0) ? SC.stand1 : SC.stand0;
        }
        return v < 26 ? sky : ((h & 3) == 0 ? SC.wallD : SC.wall);
    }
    if (kind == 4 || kind == 6 || kind == 9) {                  /* towers, flats, skyline */
        const int32_t col = ((u * 256) / (28 * ONE)) >> 8;
        const uint32_t hc = hash2(col, 11, salt);
        const int32_t top = kind == 4 ? 2 + (int32_t)(hc % 22) : (kind == 6 ? 8 + (int32_t)(hc % 18) : 6 + (int32_t)(hc % 26));
        if (v < top) {
            if (kind == 9 && (h % 61) == 0) return SC.wallHi;
            return kind == 9 ? SC.sky0 : sky;
        }
        const int32_t wx = u % 28;
        if (wx >= 24) return kind == 9 ? SC.sky0 : sky;
        if (kind == 4) return ((wx >> 2) & 1) ? SC.wall : (((v & 3) == 0) ? SC.wallHi : SC.wallD);
        const int lit = (wx & 3) != 0 && (v & 3) != 0 && (hash2(u >> 2, v >> 2, salt) & 3) == 0;
        return lit ? SC.wallHi : (((wx & 3) == 0) ? SC.wallD : SC.wall);
    }
    if (kind == 5) {                                            /* trees */
        const int32_t bump = (u & 15) < 8 ? (u & 15) : 15 - (u & 15);
        const int32_t top = 14 + (int32_t)(hash2(u >> 4, 5, salt) & 7) - (bump >> 1);
        if (v < top) return sky;
        const uint32_t n = h & 7;
        return n == 0 ? SC.wallHi : (n < 3 ? SC.wallD : SC.wall);
    }
    if (kind == 7) {                                            /* palace */
        if (v < 6) return sky;
        if (v < 9) return SC.wallHi;
        if (u % 16 < 3) return SC.wallHi;
        if (v >= 14 && v <= 30 && u % 16 >= 6 && u % 16 <= 12) return (v < 18) ? SC.wallD : SC.sky1;
        return SC.wall;
    }
    if (kind == 8) {                                            /* fair */
        if (v < 18) return sky;
        if (v == 18) return (u % 6 == 0) ? SC.wallHi : sky;
        if (v < 24) return ((u >> 3) & 1) ? SC.wall : SC.stand0;
        return ((u & 31) < 2) ? SC.wallD : (((u >> 2) & 3) == 0 && v < 30 ? SC.wallHi : SC.wallD);
    }
    /* crowd: the stands go all the way up */
    const int32_t cell = u >> 2, rowK = v >> 3, r = v & 7, cx = u & 3;
    const uint32_t hc = hash2(cell, rowK + 9, salt);
    if (r <= 2 && cx >= 1 && cx <= 2) return (hc & 8) ? SC.crowd1 : SC.crowd0;
    if (r >= 3 && r <= 6) return SC.crowd2 + (int)((hc >> 4) % 6);
    return SC.stand2;
}
static void makePuddles(int32_t count, uint32_t seed)
{
    M.pud = 0;
    uint32_t s = seed ^ 0x51Du;
    for (int i = 0; i < count && i < 16; i++) {
        s = xorshift(s); const int32_t x = LEFT_X + 40 + (int32_t)(s % (uint32_t)(PITCH_L - 80));
        s = xorshift(s); const int32_t y = TOP_Y + 24 + (int32_t)(s % (uint32_t)(BOT_Y - TOP_Y - 48));
        s = xorshift(s); const int32_t rx = 12 + (int32_t)(s % 14u);
        s = xorshift(s); const int32_t ry = 5 + (int32_t)(s % 6u);
        PUD[M.pud * 4] = x; PUD[M.pud * 4 + 1] = y; PUD[M.pud * 4 + 2] = rx; PUD[M.pud * 4 + 3] = ry;
        M.pud++;
    }
}
/* the stripe parity of every column on the pitch, (x - LEFT_X) * 256 / stripes as the
   JavaScript divides, once a paint */
enum { PX0 = LEFT_X - 6, PX1 = RIGHT_X + 6 };
typedef struct { const gs_venue_t *V0; int32_t salt; uint8_t odd[PX1 - PX0 + 1]; } paint_job_t;
static paint_job_t PJ;
/* every second row, from part: rows read only the venue, the puddles and the line mask,
   and write only their own bytes, so the two parts give the same picture in any order */
static void paintRows(void *arg, int part)
{
    const paint_job_t *J = (const paint_job_t *)arg;
    const gs_venue_t *V0 = J->V0;
    const int kind = V0->surface;
    const int32_t salt = J->salt;
    uint8_t *d = pitchData;
    for (int v = part; v < SURF_H; v += 2) {
        const int row = v * SURF_W;
        if (v < BACK_H) { for (int u = 0; u < SURF_W; u++) d[row + u] = (uint8_t)backPixel(V0->backdrop, u, v, salt); continue; }
        const int sh = v >> 2;
        const uint32_t rows = puddleRows(v);
        const int rowOnPitch = v >= TOP_Y - 4 && v <= BOT_Y + 4;
        int32_t loAt = INT32_MIN; uint32_t lo = 0;
        for (int u = 0; u < SURF_W; u++) {
            const int32_t x = u - sh;
            const uint32_t h = hash2(x, v, salt);
            int c;
            if (!rowOnPitch || x < PX0 || x > PX1) c = (h & 7) == 0 ? SC.apronD : SC.apron;
            else {
                if (kind != SURF_GRASS && (x >> 2) != loAt) { loAt = x >> 2; lo = hash2(loAt, v >> 1, salt ^ 0x5A5A) & 15; }
                c = groundPixel(J->odd[x - PX0], lo, kind, x, v, h);
            }
            if (rows && c != SC.line && c != SC.lineD) { const int pk = puddleAt(x, v, rows); if (pk) c = pk == 2 ? SC.puddleHi : SC.puddle; }
            d[row + u] = (uint8_t)c;
        }
    }
}
static void paintPitch(int vi, int wi, uint32_t seed)
{
    const gs_venue_t *V0 = &VENUES[vi];
    makePuddles(WEATHERS[wi].puddles, seed);
    if (!lineMask) buildLineMask();
    PJ.V0 = V0;
    PJ.salt = (int32_t)((seed & 0xFFFFu) ^ ((uint32_t)vi << 16));
    for (int32_t x = PX0; x <= PX1; x++) PJ.odd[x - PX0] = V0->stripes && ((((x - LEFT_X) * 256 / V0->stripes) >> 8) & 1);
    con_parallel(paintRows, &PJ);
    paintGoal(0);
    paintGoal(1);
}

/* =====================================================================
   CAMERA
   Follows the ball with a little lead, inside a dead zone, an eighth a tick.
   ===================================================================== */
static void camTarget(void)
{
    const int32_t bx = B.x >> 8, by = B.y >> 8, bz = B.z >> 8;
    V.x = bx + (by >> 2) - 160 + clamp(B.vx >> 5, -48, 48);
    V.y = by - bz - 124;
}
static void camera(int snap)
{
    camTarget();
    int32_t gx = M.camX, gy = M.camY;
    if (snap) { gx = V.x; gy = V.y; }
    else {
        if (V.x > M.camX + 28) gx = V.x - 28; else if (V.x < M.camX - 28) gx = V.x + 28;
        if (V.y > M.camY + 18) gy = V.y - 18; else if (V.y < M.camY - 18) gy = V.y + 18;
        const int32_t dx = gx - M.camX, dy = gy - M.camY;
        gx = M.camX + (dx >> 3) + (dx > 0 && (dx >> 3) == 0 ? 1 : 0) + (dx < 0 && (dx >> 3) == -1 ? 0 : 0);
        gy = M.camY + (dy >> 3) + (dy > 0 && (dy >> 3) == 0 ? 1 : 0);
    }
    M.camX = clamp(gx, 0, CAM_MAX_X);
    M.camY = clamp(gy, 0, CAM_MAX_Y);
}
