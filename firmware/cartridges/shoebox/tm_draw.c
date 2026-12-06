/* Shoebox in C: DRAW, from the maze cache to banner(). Part of shoebox.c. */
#ifndef TM_UNITY
#error "tm_draw.c is part of shoebox.c and is compiled through it"
#endif

/* =====================================================================
   DRAW
   The maze cache is a surface from con_alloc_big, taken once and kept; init
   runs on every launch and sets mazeCacheFlash to -1 so the first draw
   paints it, which also covers memory that was never zeroed. In game.js the
   cache is transparent where there is no wall and is always drawn over the
   background fill, so here those pixels are the background.
   ===================================================================== */
static uint8_t *mazePix;
static con_surface_t mazeCache;
static int mazeCacheFlash = -1;

static void mazeRect(int x, int y, int w, int h, int idx)
{
    for (int yy = y; yy < y + h; yy++) memset(mazePix + yy * MW + x, idx, (size_t)w);
}
static int solid(int cc, int rr)
{
    if (rr < 0 || rr >= ROWS) return 1;
    return grid[rr][wrapCol(cc)] == '#';
}

static void renderMaze(int flash)
{
    memset(mazePix, TM_C_bg, (size_t)MW * ROWS * T);
    const int fill = flash ? TM_RGB_9EDCBC : TM_C_wallFill;
    const int edge = flash ? TM_C_wallFlash : TM_C_wallEdge;

    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) {
        if (grid[r][c] != '#') continue;
        mazeRect(c * T, r * T, T, T, fill);
    }
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) {
        if (grid[r][c] != '#') continue;
        const int x = c * T, y = r * T;
        if (!solid(c, r - 1)) mazeRect(x, y, T, 1, edge);
        if (!solid(c, r + 1)) mazeRect(x, y + T - 1, T, 1, edge);
        if (!solid(c - 1, r)) mazeRect(x, y, 1, T, edge);
        if (!solid(c + 1, r)) mazeRect(x + T - 1, y, 1, T, edge);
    }
    /* office door */
    mazeRect(12 * T, 7 * T + 5, 2 * T, 2, TM_C_door);
    mazeCacheFlash = flash ? 1 : 0;
}

static void drawPellets(void)
{
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) {
        const char ch = grid[r][c];
        if (ch == '.') {
            con_rect(con, OX + c * T + 5, OY + r * T + 5, 2, 2, TM_C_pellet);
        } else if (ch == 'o') {
            const int on = (S.tick / 14) % 2 == 0;
            const int x = OX + c * T + 3, y = OY + r * T + 2;
            con_rect(con, x, y, 6, 8, on ? TM_C_power : TM_RGB_B9C4BC);
            con_rect(con, x + 1, y + 2, 4, 1, TM_C_powerLine);
            con_rect(con, x + 1, y + 4, 4, 1, TM_C_powerLine);
            con_rect(con, x + 1, y + 6, 3, 1, TM_C_powerLine);
        }
    }
}

static void drawPac(void)
{
    const pac_t *p = &S.pac;
    const int frame = (p->anim / 5) % 2;
    blit(pacSprite(p->m.dir, frame), OX + p->m.x, OY + p->m.y);
}

/* hit, stagger, fall over, gone.
   game.js turns the sprite about its feet with rotate(-k * PI / 2), k going
   0 to 1 over 46 ticks, and fades it with globalAlpha over the last 20. The
   console has neither: the turn is the nearest of five frames the asset tool
   rotated the same way (upright, a quarter, a half, three quarters, flat),
   exact at upright and flat, and the fade is an ordered dither that keeps
   alpha in sixteenths of the sprite's pixels. */
static const uint8_t BAYER[4][4] = { { 0, 8, 2, 10 }, { 12, 4, 14, 6 }, { 3, 11, 1, 9 }, { 15, 7, 13, 5 } };
static void drawPacDown(void)
{
    const pac_t *p = &S.pac;
    const int t = p->dead;
    const con_sprite_t *spr = pacSprite(DOWN, 0);
    if (t < 16) {
        if ((t / 4) % 2 == 0) blit(spr, OX + p->m.x, OY + p->m.y);
        return;
    }
    const int f = t - 16 >= 46 ? 4 : ((t - 16) * 4 + 23) / 46;    /* Math.round(k * 4) */
    const int level = t > 80 ? ((100 - t) * 16 + 10) / 20 : 16;   /* alpha in sixteenths, rounded */
    if (level <= 0) return;
    const con_sprite_t *fr = &tm_spr_fall[f];
    const int fx = js_round(OX + p->m.x), fy = js_round(OY + p->m.y) + 6;
    if (level >= 16) { con_blit(con, fr, fx, fy, 0, NULL); return; }
    for (int j = 0; j < fr->h; j++) for (int i = 0; i < fr->w; i++) {
        const uint8_t v = fr->data[j * fr->w + i];
        const int sx = fx - fr->ax + i, sy = fy - fr->ay + j;
        if (v && BAYER[sy & 3][sx & 3] < level) con_pixel(con, sx, sy, v);
    }
}

static void drawInspector(const ghost_t *g)
{
    const int frame = ((S.tick + g->idx * 4) / 6) % 2;
    if (g->state == G_EYES || g->state == G_ENTER) { blit(caseSprite(), OX + g->m.x, OY + g->m.y); return; }
    if (g->fright) {
        const int flashing = S.frightT < 120 && (S.frightT / 12) % 2 == 0;
        blit(frightSprite(flashing, frame), OX + g->m.x, OY + g->m.y);
        return;
    }
    blit(insSprite(g->idx, g->m.dir, frame), OX + g->m.x, OY + g->m.y);
    if (g->idx == 0 && S.tell > 0 && (S.tell / 6) % 2 == 0) drawTextC("!", OX + g->m.x + 6, OY + g->m.y - 9, TM_C_red);
}

/* The flap is a filled triangle in game.js; the asset tool drew the whole
   envelope through the canvas rule and keeps it as a sprite on (x, y). */
static void drawEnvelope(int x, int y) { con_blit(con, &tm_spr_envelope, x, y, 0, NULL); }

static void drawLifeIcon(int x, int y) { blit(pacSprite(DOWN, 1), x, y); }

static void drawHUD(void)
{
    char buf[32], sc[24];
    const int sur = S.mode == M_PLAY && surcharge() > 0;
    drawText("OWED", 4, 6, TM_C_dim);
    money(buf, sizeof buf, S.owed);
    drawText(buf, 4 + textW("OWED "), 6, sur ? ((S.tick / 10) % 2 ? TM_C_red : TM_C_pac) : (S.owed <= 200 ? TM_C_pac : TM_C_amber));
    if (sur) drawTextC("SURCHARGE", 160, 6, (S.tick / 10) % 2 ? TM_C_red : TM_C_dim);

    pad(sc, sizeof sc, S.score, 6);
    drawTextR(sc, 316, 6, TM_C_white);
    snprintf(buf, sizeof buf, "%s ", sc);
    drawTextR("SCORE", 316 - textW(buf), 6, TM_C_dim);

    if (S.mode == M_PLAY && S.frightT > 0 && S.frightChain > 0 && S.frightChain < 4) {
        char nx[16];
        snprintf(nx, sizeof nx, "NEXT %d", 200 << S.frightChain);
        drawTextC(nx, 160, 229, (S.tick / 8) % 2 ? TM_C_cyan : TM_C_white);
    }
    for (int i = 0; i < (S.lives - 1 > 0 ? S.lives - 1 : 0); i++) drawLifeIcon(10 + i * 13, 231);
    char ty[24], yr[32];
    taxYear(ty, sizeof ty);
    snprintf(yr, sizeof yr, "YEAR %s", ty);
    drawTextR(yr, 316, 229, TM_C_dim);
}

static void draw(void)
{
    con_rect(con, 0, 0, 320, 240, TM_C_bg);

    const int flash = (S.mode == M_CLEARED && S.flash) ? 1 : 0;
    if (mazeCacheFlash != flash) renderMaze(flash);
    con_layer(con, &mazeCache, 0, 0, OX, OY, MW, ROWS * T);

    if (S.mode != M_CLEARED) drawPellets();

    if (S.bonusT > 0 && S.mode == M_PLAY) drawEnvelope(OX + 13 * T + T / 2, OY + 15 * T + T / 2);

    if (S.mode == M_ATTRACT) { drawAttract(); drawHUD(); return; }

    if (S.mode == M_READY || S.mode == M_PLAY || S.mode == M_DYING) {
        if (S.mode == M_DYING) {
            drawPacDown();
        } else {
            for (int i = 0; i < 4; i++) drawInspector(&S.ghosts[i]);
            drawPac();
        }
    }

    for (int i = 0; i < S.npopups; i++) {
        const popup_t *p = &S.popups[i];
        char txt[12];
        if (p->text == -2) snprintf(txt, sizeof txt, "ALL 4");
        else if (p->text < 0) snprintf(txt, sizeof txt, "1UP"); else snprintf(txt, sizeof txt, "%d", p->text);
        drawTextC(txt, OX + p->x, OY + p->y - 4, p->col);
    }

    if (S.mode == M_READY) {
        banner("DEADLINE 31 JAN", TM_C_dim, 118);
        if (S.t > 40) banner("READY!", TM_C_pac, 130);
    }
    if (S.mode == M_CLEARED) {
        banner("RETURN FILED", TM_C_pac, 124);
        if (!S.lost) banner("CLEAN YEAR +1000", TM_C_cyan, 138);
    }
    if (S.mode == M_OVER) {
        banner("GAME OVER", TM_C_red, 116);
        banner("PENALTY NOTICE ISSUED", TM_C_dim, 130);
    }
    if (S.paused && S.mode == M_PLAY) banner("PAUSED", TM_C_white, 124);

    drawHUD();
}

static void banner(const char *text, int col, int y)
{
    const int w = textW(text) + 8;
    frect(160 - w / 2.0, y - 2, w, 11, TM_C_bg);
    drawTextC(text, 160, y, col);
}
